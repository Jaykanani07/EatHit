/* Page-turning for the menu book. React renders every page once into a hidden
   store; this moves those nodes between the visible layers and folds the paper.
   Wide screens show two pages, phones show one. */

type Point = { x: number; y: number };
type Mode = "drag" | "peek" | "finish" | "cancel";
type Turn = {
  from: number;
  to: number;
  dir: 1 | -1;
  cy: number; // the corner being held: 0 = top, H = bottom
  mode: Mode;
  P: Point;
  V: Point;
  target: Point;
};

export type MenuBookParts = {
  stage: HTMLElement;
  book: HTMLElement;
  store: HTMLElement;
  ground: HTMLElement;
  ribbon: HTMLElement;
  edgeLeft: HTMLElement;
  edgeRight: HTMLElement;
  baseLeft: HTMLElement;
  baseRight: HTMLElement;
  under: HTMLElement;
  front: HTMLElement;
  flap: HTMLElement;
  flapWrap: HTMLElement;
  binding: SVGSVGElement;
  shadeUnder: HTMLElement;
  shadeFlap: HTMLElement;
  blank: HTMLElement;
};

export type MenuBookClasses = { left: string; right: string; dragging: string; ready: string };

const PAGE_W = 440;
const PAGE_H = 600;
const PHONE = 760;

export function startMenuBook(parts: MenuBookParts, classes: MenuBookClasses, productIds: string[]) {
  const {
    stage, book, store, ground, ribbon, edgeLeft, edgeRight, baseLeft, baseRight,
    under, front, flap, flapWrap, binding, shadeUnder, shadeFlap, blank,
  } = parts;

  const pages = Array.from(store.querySelectorAll<HTMLElement>("[data-page]"));
  const N = pages.length;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0;
  let H = 0;
  let single = false;
  // Phones turn pages bottom/top. The fold maths stays as it is, in a transposed space:
  // W is the length along the turn, H the length across it.
  let vertical = false;
  let PW = 0; // real page width on screen
  let PH = 0; // real page height on screen
  let pos = 0; // a spread number on wide screens, a page number on phones
  let turn: Turn | null = null;
  let raf = 0;
  let last = 0;
  let grab: {
    id: number; x: number; y: number; sx: number; moved: number; lastX: number; at: number; vx: number;
    cy: number; tapDir: 1 | -1;
  } | null = null;

  const maxPos = () => (single ? N - 1 : N / 2 - 1);
  const leftOf = (s: number) => pages[2 * s];
  const rightOf = (s: number) => pages[2 * s + 1];
  const pageToPos = (i: number) => (single ? i : Math.floor(i / 2));
  const spine = () => (single ? 0 : W);
  const productPos = (id: string) => {
    const k = productIds.indexOf(id);
    return k < 0 ? null : pageToPos(2 + 2 * k); // two intro pages come first
  };
  const progressOf = (x: number) => Math.min(1, Math.max(0, (W - x) / (2 * W)));

  /* ---- layers ------------------------------------------------------------ */

  function fill(layer: HTMLElement, el: HTMLElement | null, side?: "l" | "r") {
    while (layer.firstChild) {
      const child = layer.firstChild as HTMLElement;
      if (child.hasAttribute("data-page")) store.appendChild(child);
      else layer.removeChild(child);
    }
    layer.style.display = el ? "block" : "none";
    if (!el) return;
    el.classList.toggle(classes.left, side === "l");
    el.classList.toggle(classes.right, side === "r");
    layer.appendChild(el);
  }

  function place(layer: HTMLElement, x: number) {
    layer.style.width = `${PW}px`;
    layer.style.height = `${PH}px`;
    layer.style.left = `${x}px`;
  }

  // leather cover, ribbon and the stack of paper on each side
  function chrome(s: number) {
    const pad = Math.round(PW * 0.045);
    const width = single ? PW : 2 * PW;
    Object.assign(ground.style, {
      left: `${-pad}px`, top: `${-pad}px`, width: `${width + 2 * pad}px`, height: `${PH + 2 * pad}px`,
    });
    ribbon.style.left = `${spine() + PW * 0.28}px`;
    ribbon.style.top = `${PH - 20}px`;
    edgeLeft.style.display = !single && s > 0 ? "block" : "none";
    edgeLeft.style.left = "-7px";
    edgeRight.style.display = s < maxPos() ? "block" : "none";
    edgeRight.style.left = vertical ? "" : `${spine() + PW - 2}px`;
  }

  // subtle center crease down the book spine
  function drawBinding() {
    binding.setAttribute("height", String(PH));
    binding.innerHTML =
      `<g transform="${vertical
        ? `matrix(0 ${PW / PAGE_H} ${PW / PAGE_H} 0 0 0)`
        : `translate(${spine()} 0) scale(${PW / PAGE_W})`}" fill="none">` +
      `<line x1="0" y1="0" x2="0" y2="${PAGE_H}" stroke="rgba(68, 36, 16, 0.35)" stroke-width="1.5" />` +
      `<line x1="-1.5" y1="0" x2="-1.5" y2="${PAGE_H}" stroke="rgba(90, 52, 24, 0.12)" stroke-width="1" />` +
      `<line x1="1.5" y1="0" x2="1.5" y2="${PAGE_H}" stroke="rgba(255, 250, 240, 0.45)" stroke-width="1" />` +
      `</g>`;
  }

  function rest() {
    turn = null;
    fill(front, null);
    fill(flap, null);
    flap.style.willChange = "";
    fill(under, null);
    flapWrap.style.display = "none";
    fill(baseLeft, null);
    fill(baseRight, null);
    binding.style.display = "";
    if (single) {
      fill(baseRight, pages[pos], "r");
      place(baseRight, 0);
    } else {
      fill(baseLeft, leftOf(pos), "l");
      place(baseLeft, 0);
      fill(baseRight, rightOf(pos), "r");
      place(baseRight, W);
    }
    chrome(pos);
  }

  /* ---- folding ----------------------------------------------------------- */

  function begin(to: number, cy: number): Turn {
    const dir = to > pos ? 1 : -1;
    if (single) {
      // going back is the previous page being laid down again
      fill(front, pages[dir > 0 ? pos : to], "r");
      fill(baseRight, pages[dir > 0 ? to : pos], "r");
      fill(flap, blank);
      place(front, 0);
      place(under, 0);
    } else if (dir > 0) {
      fill(baseRight, rightOf(to), "r");
      fill(front, rightOf(pos), "r");
      fill(flap, leftOf(to), "l");
      place(front, W);
      place(under, W);
    } else {
      fill(baseLeft, leftOf(to), "l");
      fill(front, leftOf(pos), "l");
      fill(flap, rightOf(to), "r");
      place(front, 0);
      place(under, 0);
    }
    fill(under, shadeUnder);
    flap.appendChild(shadeFlap);
    flap.style.width = `${PW}px`;
    flap.style.height = `${PH}px`;
    flap.style.willChange = "transform";
    binding.style.display = "none";

    const x = single && dir < 0 ? -W : W - 0.5;
    const started: Turn = {
      from: pos, to, dir, cy, mode: "drag",
      P: { x, y: cy }, V: { x: 0, y: 0 }, target: { x, y: cy },
    };
    turn = started;
    chrome(single ? pos : Math.min(pos, to));
    draw();
    return started;
  }

  function clip(poly: Point[], M: Point, n: Point, sign: 1 | -1) {
    const out: Point[] = [];
    const side = (p: Point) => sign * ((p.x - M.x) * n.x + (p.y - M.y) * n.y);
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const da = side(a);
      const db = side(b);
      if (da >= 0) out.push(a);
      if (da * db < 0) {
        const t = da / (da - db);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return out;
  }

  const polygon = (poly: Point[], mirror: boolean) =>
    poly.length < 3
      ? "polygon(0 0,0 0,0 0)"
      : `polygon(${poly.map((p) => {
          const x = (mirror ? W - p.x : p.x).toFixed(2);
          const y = p.y.toFixed(2);
          return vertical ? `${y}px ${x}px` : `${x}px ${y}px`;
        }).join(",")})`;

  // a gradient whose stops are measured in pixels from the fold line, along normal n
  function shade(m: Point, n: Point, stops: [number, string][]) {
    const angle = vertical ? Math.atan2(n.y, -n.x) : Math.atan2(n.x, -n.y);
    const length = Math.abs(W * n.x) + Math.abs(H * n.y);
    const at = length / 2 + (m.x - W / 2) * n.x + (m.y - H / 2) * n.y;
    const list = stops.map(([offset, color]) => `rgba(${color}) ${(at + offset).toFixed(1)}px`);
    return `linear-gradient(${angle}rad,${list.join(",")})`;
  }

  function draw() {
    if (!turn) return;
    const { P, cy, dir } = turn;
    const mirrored = !single && dir < 0;
    const corner = { x: W, y: cy };
    let dx = corner.x - P.x;
    let dy = corner.y - P.y;
    let d = Math.hypot(dx, dy);
    if (d < 0.01) {
      dx = 1;
      dy = 0;
      d = 0.01;
    }
    const n = { x: dx / d, y: dy / d };
    const M = { x: (corner.x + P.x) / 2, y: (corner.y + P.y) / 2 };
    const sheet = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }];
    const lifted = clip(sheet, M, n, 1);

    front.style.clipPath = polygon(clip(sheet, M, n, -1), mirrored);
    under.style.clipPath = polygon(lifted, mirrored);

    // reflect the sheet across the fold, then draw the back of the page there
    const T = (u: number, v: number) => {
      const x = mirrored ? u : W - u;
      const k = 2 * ((x - M.x) * n.x + (v - M.y) * n.y);
      const rx = x - k * n.x;
      return { x: spine() + (mirrored ? -rx : rx), y: v - k * n.y };
    };
    const o = T(0, 0);
    const a = T(1, 0);
    const b = T(0, 1);
    const m = [a.x - o.x, a.y - o.y, b.x - o.x, b.y - o.y, o.x, o.y];
    const matrix = vertical ? [m[3], m[2], m[1], m[0], m[5], m[4]] : m;
    flap.style.transform = `matrix(${matrix.map((v) => v.toFixed(5)).join(",")})`;
    flap.style.clipPath = polygon(lifted, !mirrored);
    flapWrap.style.display = d > 1 ? "block" : "none";

    const progress = progressOf(P.x);
    const strength = Math.min(1, Math.sin(Math.PI * progress) * 1.4 + 0.15);
    const wide = 30 + 90 * Math.sin(Math.PI * progress);

    shadeUnder.style.background = shade(
      mirrored ? { x: W - M.x, y: M.y } : M,
      mirrored ? { x: -n.x, y: n.y } : n,
      [[0, `45,24,8,${0.42 * strength}`], [wide * 0.45, `45,24,8,${0.14 * strength}`], [wide, "45,24,8,0"]],
    );
    shadeFlap.style.background = shade(
      mirrored ? M : { x: W - M.x, y: M.y },
      mirrored ? n : { x: -n.x, y: n.y },
      [
        [0, `60,36,14,${0.3 * strength}`],
        [wide * 0.16, `255,255,255,${0.34 * strength}`],
        [wide * 0.55, `60,36,14,${0.08 * strength}`],
        [wide * 1.5, "60,36,14,0"],
      ],
    );
  }

  // keeps the paper from stretching or tearing away from the spine
  function hold(p: Point, cy: number) {
    const limit = (q: Point, c: Point, r: number) => {
      const d = Math.hypot(q.x - c.x, q.y - c.y);
      return d > r ? { x: c.x + ((q.x - c.x) * r) / d, y: c.y + ((q.y - c.y) * r) / d } : q;
    };
    return limit(limit(p, { x: 0, y: cy }, W), { x: 0, y: H - cy }, Math.hypot(W, H));
  }

  /* ---- spring physics ---------------------------------------------------- */

  function tick(now: number) {
    raf = 0;
    const t = turn;
    if (!t) return;
    const dt = Math.min(0.064, (now - last) / 1000 || 0.016);
    last = now;
    const stiffness = t.mode === "drag" ? 700 : t.mode === "peek" ? 160 : 90;
    const damping = t.mode === "drag" ? 48 : t.mode === "peek" ? 22 : 18.5;
    const target = { ...t.target };
    const released = t.mode === "finish" || t.mode === "cancel";
    if (released) {
      target.y = t.cy + (t.cy ? -1 : 1) * H * 0.16 * Math.sin(Math.PI * progressOf(t.P.x));
    }
    for (let i = 0; i < 8; i++) {
      const h = dt / 8;
      t.V.x += (stiffness * (target.x - t.P.x) - damping * t.V.x) * h;
      t.V.y += (stiffness * (target.y - t.P.y) - damping * t.V.y) * h;
      t.P.x += t.V.x * h;
      t.P.y += t.V.y * h;
    }
    t.P = hold(t.P, t.cy);
    draw();
    const settled =
      Math.hypot(target.x - t.P.x, target.y - t.P.y) < 1.2 && Math.hypot(t.V.x, t.V.y) < 14;
    if (settled && released) end(t.mode === "finish");
    else if (!settled) run();
  }

  function run() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function end(done: boolean) {
    cancelAnimationFrame(raf);
    raf = 0;
    if (done && turn) pos = turn.to;
    rest();
  }

  function settle(done: boolean) {
    if (!turn) return;
    // on phones going back, "done" means the old page has landed flat again
    const reverse = single && turn.dir < 0;
    turn.target = { x: done === reverse ? W : -W, y: turn.cy };
    turn.mode = done ? "finish" : "cancel";
    last = performance.now();
    run();
  }

  function flush() {
    if (turn) end(turn.mode === "finish");
  }

  function go(to: number) {
    flush();
    const next = Math.max(0, Math.min(maxPos(), to));
    if (next === pos) return;
    if (still) {
      pos = next;
      rest();
      return;
    }
    begin(next, H);
    settle(true);
  }

  /* ---- input ------------------------------------------------------------- */

  function local(e: PointerEvent) {
    const r = book.getBoundingClientRect();
    return vertical
      ? { x: e.clientY - r.top, y: e.clientX - r.left }
      : { x: e.clientX - r.left - spine(), y: e.clientY - r.top };
  }

  // finger position along the turn, and across it
  const along = (e: PointerEvent) => (vertical ? e.clientY : e.clientX);
  const across = (e: PointerEvent) => (vertical ? e.clientX : e.clientY);

  function onDown(e: PointerEvent) {
    if ((e.target as Element).closest("button, a") || e.button > 0) return;
    const p = local(e);
    const cy = p.y < H / 2 ? 0 : H;
    const tapDir: 1 | -1 = single ? (p.x > W * 0.35 ? 1 : -1) : p.x > 0 ? 1 : -1;

    if (single) {
      // Wait for swipe direction (or tap on pointerup) before starting the turn
      // so swiping along the turn axis works from anywhere on the mobile page.
      grab = {
        id: e.pointerId, x: along(e), y: across(e), sx: W,
        moved: 0, lastX: along(e), at: performance.now(), vx: 0,
        cy, tapDir,
      };
      book.setPointerCapture(e.pointerId);
      book.classList.add(classes.dragging);
      return;
    }

    const peeking = turn?.mode === "peek" && turn.dir === tapDir ? turn : null;
    if (!peeking) flush();
    const to = pos + tapDir;
    if (to < 0 || to > maxPos()) return;
    const active = peeking ?? begin(to, cy);
    active.mode = "drag";
    grab = {
      id: e.pointerId, x: along(e), y: across(e), sx: Math.abs(p.x),
      moved: 0, lastX: along(e), at: performance.now(), vx: 0,
      cy, tapDir,
    };
    book.setPointerCapture(e.pointerId);
    book.classList.add(classes.dragging);
    last = performance.now();
    run();
  }

  function onMove(e: PointerEvent) {
    if (!grab) {
      hover(e);
      return;
    }
    if (e.pointerId !== grab.id) return;
    const dx = along(e) - grab.x;
    const dy = across(e) - grab.y;
    grab.moved = Math.max(grab.moved, Math.hypot(dx, dy));
    const now = performance.now();
    grab.vx = ((along(e) - grab.lastX) / Math.max(1, now - grab.at)) * 1000;
    grab.lastX = along(e);
    grab.at = now;

    if (single && !turn) {
      if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx) * 1.4) return;
      const dir: 1 | -1 = dx < 0 ? 1 : -1;
      const to = pos + dir;
      if (to < 0 || to > maxPos()) return;
      flush();
      begin(to, grab.cy);
      last = performance.now();
    }

    if (!turn) return;
    const gain = Math.max(1, Math.min(2.2, W / Math.max(1, grab.sx)));
    const x = single ? (turn.dir > 0 ? W : -W) + dx * 2 : W + dx * turn.dir * gain;
    const cx = Math.max(-W, Math.min(W - 0.5, x));
    const lift = (turn.cy ? -1 : 1) * H * 0.08 * Math.sin(Math.PI * progressOf(cx));
    turn.target = hold({ x: cx, y: turn.cy + dy * 0.7 + lift }, turn.cy);
    run();
  }

  function onUp(e: PointerEvent) {
    if (!grab || e.pointerId !== grab.id) return;
    book.classList.remove(classes.dragging);
    const g = grab;
    grab = null;
    // the browser took the gesture to scroll the page
    if (e.type === "pointercancel") {
      if (turn) settle(false);
      return;
    }
    if (single && !turn) {
      if (g.moved < 10) go(pos + g.tapDir);
      return;
    }
    if (!turn) return;
    if (g.moved < 6) {
      settle(true);
      return;
    }
    const speed = performance.now() - g.at < 90 ? g.vx : 0;
    const sign = single && turn.dir < 0 ? 1 : turn.dir;
    const thrown = turn.P.x + speed * sign * 0.22;
    settle(single ? (turn.dir < 0 ? thrown > -W * 0.45 : thrown < W * 0.45) : thrown < W * 0.2);
  }

  // lifts a corner a little when the mouse is near it
  function hover(e: PointerEvent) {
    if (e.pointerType !== "mouse" || still) return;
    if (turn && turn.mode !== "peek") return;
    const p = local(e);
    const reach = 90;
    const cy = p.y > H - reach && p.y < H + 10 ? H : p.y < reach && p.y > -10 ? 0 : null;
    let dir = 0;
    if (cy !== null) {
      if (p.x > W - reach && p.x < W + 10 && pos < maxPos()) dir = 1;
      else if (!single && p.x < -W + reach && p.x > -W - 10 && pos > 0) dir = -1;
    }
    if (!dir || cy === null) {
      if (turn) settle(false);
      return;
    }
    let active = turn;
    if (!active || active.dir !== dir || active.cy !== cy) {
      flush();
      active = begin(pos + dir, cy);
    }
    active.mode = "peek";
    active.target = { x: W - 46, y: cy + (cy ? -34 : 34) };
    last = performance.now();
    run();
  }

  function onLeave() {
    if (!grab && turn?.mode === "peek") settle(false);
  }

  function onClick(e: MouseEvent) {
    const trigger = (e.target as Element).closest<HTMLElement>("[data-go]");
    const to = trigger ? productPos(trigger.dataset.go ?? "") : null;
    if (to !== null) go(to);
  }

  function onKey(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const r = stage.getBoundingClientRect();
    if (!step || r.bottom < window.innerHeight * 0.4) return;
    go((turn?.mode === "finish" ? turn.to : pos) + step);
  }

  /* ---- sizing ------------------------------------------------------------ */

  let shape = "";
  function layout() {
    // one page on phones and upright tablets, where two pages would be too small to read
    const phone = window.innerWidth <= PHONE || window.innerHeight > window.innerWidth;
    const narrow = window.innerWidth <= PHONE;
    const size = `${stage.clientWidth}x${stage.clientHeight}x${phone}x${narrow}`;
    if (size === shape) return;
    shape = size;
    const pageIndex = PW ? (single ? pos : 2 * pos) : 0;
    flush();
    single = phone;
    vertical = narrow; // phones only, not upright tablets or desktop
    const room = stage.clientHeight - 40;
    const widest = single ? stage.clientWidth - 44 : (stage.clientWidth - 200) / 2;
    PW = Math.floor(Math.max(150, Math.min(widest, (room * PAGE_W) / PAGE_H, 760)));
    PH = Math.round((PW * PAGE_H) / PAGE_W);
    W = vertical ? PH : PW;
    H = vertical ? PW : PH;
    pos = pageToPos(pageIndex);
    book.style.width = `${single ? PW : 2 * PW}px`;
    book.style.height = `${PH}px`;
    book.style.setProperty("--s", String(PW / PAGE_W));
    book.style.touchAction = vertical ? "none" : "";
    book.toggleAttribute("data-vertical", vertical);
    drawBinding();
    rest();
  }

  // /products#masala opens that flavour
  function openFromHash() {
    const to = productPos(window.location.hash.slice(1));
    if (to === null) return;
    flush();
    pos = to;
    rest();
  }

  book.addEventListener("pointerdown", onDown);
  book.addEventListener("pointermove", onMove);
  book.addEventListener("pointerup", onUp);
  book.addEventListener("pointercancel", onUp);
  book.addEventListener("pointerleave", onLeave);
  book.addEventListener("click", onClick);
  window.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", openFromHash);
  const observer = new ResizeObserver(layout);
  observer.observe(stage);
  layout();
  openFromHash();
  book.classList.add(classes.ready);

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    book.removeEventListener("pointerdown", onDown);
    book.removeEventListener("pointermove", onMove);
    book.removeEventListener("pointerup", onUp);
    book.removeEventListener("pointercancel", onUp);
    book.removeEventListener("pointerleave", onLeave);
    book.removeEventListener("click", onClick);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", openFromHash);
    for (const layer of [front, flap, under, baseLeft, baseRight]) fill(layer, null);
    // back into reading order, so a restart finds the pages as React rendered them
    for (const page of pages) store.appendChild(page);
  };
}
