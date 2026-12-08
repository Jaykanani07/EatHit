"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import { useReducedMotion } from "framer-motion";

export interface BrandStatementConfig {
  headlineLine1: string;
  headlineLine2: string;
}

export const BRAND_STATEMENT_COPY: BrandStatementConfig = {
  headlineLine1: "100% ROASTED.",
  headlineLine2: "NEVER FRIED.",
};

// Bavet signature crimson red / EatHit brand red
const BRAND_RED = "#C33130";

interface RayLine {
  angle: number; // in radians [0, 2*PI]
  dist: number; // current travel distance from inner clearance (0 to maxTravel)
  maxTravel: number; // total travel distance for this ray
  speed: number; // px per second
  length: number; // length of the dash line
  width: number; // stroke width
  alphaMax: number; // peak opacity
}

interface ArchedLineProps {
  text: string;
  isTopLine: boolean;
}

/**
 * Renders a line of text warped in Bavet's signature arched woodblock typography:
 * - Top line: Top contour dips into a parabolic bowl in the center, baseline is flat.
 * - Bottom line: Bottom contour arches UP in the center, top baseline is flat.
 * - Outer characters tilt subtly outward for that handcrafted vintage block flare.
 */
function ArchedLine({ text, isTopLine }: ArchedLineProps) {
  const chars = text.split("");
  const total = chars.length;

  return (
    <div
      className="inline-flex items-center justify-center select-none whitespace-nowrap leading-[0.84]"
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      {chars.map((char, i) => {
        if (char === " ") {
          return <span key={i} className="inline-block w-[0.24em]" />;
        }

        // Normalized horizontal position: -1 (left edge) to 0 (center) to +1 (right edge)
        const t = total > 1 ? (i / (total - 1) - 0.5) * 2 : 0;
        // Parabolic arch: 0 at edges, 1 at center
        const curve = 1 - t * t;

        // Scale factor: outer letters are 100% height, center letters are ~84% height
        const scaleY = 1 - curve * 0.16;

        // Subtle rotation flare towards edges (like a vintage woodblock arch)
        const rotateDeg = t * 2.6;

        return (
          <span
            key={i}
            className="inline-block"
            style={{
              transform: `scaleY(${scaleY}) rotate(${rotateDeg}deg)`,
              transformOrigin: isTopLine ? "center bottom" : "center top",
              display: "inline-block",
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
}

interface RibbonSegmentProps {
  outlineText: string;
  solidText: string;
}

function RibbonSegment({ outlineText, solidText }: RibbonSegmentProps) {
  return (
    <span className="inline-flex items-center gap-5 sm:gap-7 font-black text-6xl sm:text-8xl lg:text-[10rem] tracking-wide uppercase font-[family-name:var(--font-bebas)] leading-none">
      <span
        className="text-transparent"
        style={{
          WebkitTextStroke: "1.5px #C33130",
        }}
      >
        {outlineText}
      </span>
      <span className="text-[#C33130] text-[0.4em]">•</span>
      <span className="text-[#C33130]">{solidText}</span>
      <span className="text-[#C33130] text-[0.4em]">•</span>
    </span>
  );
}

function loopWhileVisible(el: Element, tick: (now: number) => void) {
  let id = 0;
  const frame = (now: number) => {
    tick(now);
    id = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    if (e.isIntersecting) id = requestAnimationFrame(frame);
  });
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(id);
  };
}

interface BrandStatementSectionProps {
  copy?: Partial<BrandStatementConfig>;
  className?: string;
}

export default function BrandStatementSection({
  copy,
  className = "",
}: BrandStatementSectionProps) {
  const headlineLine1 = copy?.headlineLine1 ?? BRAND_STATEMENT_COPY.headlineLine1;
  const headlineLine2 = copy?.headlineLine2 ?? BRAND_STATEMENT_COPY.headlineLine2;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textStageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setIsVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mouse tracking state for 3D cursor-facing tilt
  const mouseState = useRef({
    targetX: 0, // normalized [-1, 1]
    targetY: 0,
    currentRotateX: 0,
    currentRotateY: 0,
    currentZ: 0,
    isHovered: false,
    cursorAngle: 0,
  });

  // =========================================================================
  // 1. CONTINUOUS RADIATING RAYS CANVAS ENGINE
  // Lines are continuously emitted outward from behind the arched text
  // =========================================================================
  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const sectionEl = sectionRef.current;
    if (!canvas || !sectionEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    // Track size and DPR to avoid layout thrashing in render loop
    const sizeRef = {
      width: 0,
      height: 0,
      dpr: 1,
    };

    // Responsive line count: 84 lines on desktop, 44 on mobile for dense energetic burst
    const lineCount = window.innerWidth < 768 ? 44 : 84;

    const createRay = (startProgress?: number): RayLine => {
      const maxTravel =
        window.innerWidth < 768
          ? 220 + Math.random() * 180
          : 360 + Math.random() * 320;
      const speed = 120 + Math.random() * 160; // px/sec
      const length =
        window.innerWidth < 768
          ? 16 + Math.random() * 26
          : 22 + Math.random() * 42;
      const width =
        window.innerWidth < 768
          ? Math.random() < 0.3 ? 2.0 : 2.8
          : Math.random() < 0.25 ? 2.4 : 3.4;

      return {
        angle: Math.random() * Math.PI * 2,
        dist: startProgress !== undefined ? startProgress * maxTravel : 0,
        maxTravel,
        speed,
        length,
        width,
        alphaMax: 0.8 + Math.random() * 0.2,
      };
    };

    // Initialize lines scattered at various progress stages
    const rays: RayLine[] = [];
    for (let i = 0; i < lineCount; i++) {
      // Disperse uniformly so rays are continuously visible immediately
      rays.push(createRay(i / lineCount + Math.random() * (1 / lineCount)));
    }

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      sizeRef.width = w;
      sizeRef.height = h;
      sizeRef.dpr = dpr;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    updateSize();

    // ResizeObserver catches layout shifts like vertical scrollbars appearing
    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(canvas);
    window.addEventListener("resize", updateSize);

    // Animation render loop
    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const { width, height, dpr } = sizeRef;
      if (width <= 0 || height <= 0) {
        return;
      }

      // 1. Reset transform to identity and wipe 100% of the canvas backing store buffer
      // This completely prevents ghost pixels / uncleared artifacts on right edge
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 2. Set DPR scale transform for crisp drawing
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Center with subtle cursor parallax tracking
      const cx = width / 2 + mouseState.current.targetX * 16;
      const cy = height / 2 + mouseState.current.targetY * 16;

      // Clearance ellipse around text bounds so lines emerge from behind the text
      const wRadius = Math.min(width * 0.30, 260);
      const hRadius = Math.min(height * 0.20, 115);

      // Render all active radiating lines
      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];

        // Move outward along ray
        ray.dist += ray.speed * dt;

        // Reset when reaching outer boundary
        if (ray.dist >= ray.maxTravel) {
          ray.dist = 0;
          ray.angle = Math.random() * Math.PI * 2;
          ray.maxTravel =
            window.innerWidth < 768
              ? 220 + Math.random() * 180
              : 360 + Math.random() * 320;
          ray.speed = 120 + Math.random() * 160;
          ray.length =
            window.innerWidth < 768
              ? 16 + Math.random() * 26
              : 22 + Math.random() * 42;
          ray.alphaMax = 0.8 + Math.random() * 0.2;
        }

        // Calculate clearance offset at this specific angle
        const cosA = Math.cos(ray.angle);
        const sinA = Math.sin(ray.angle);
        const innerClearance = Math.hypot(cosA * wRadius, sinA * hRadius) * 0.86;

        const currentR = innerClearance + ray.dist;
        const progress = Math.max(0, Math.min(1, ray.dist / ray.maxTravel));

        // Position of the line segment
        const xMid = cx + cosA * currentR;
        const yMid = cy + sinA * currentR;
        const halfLen = ray.length / 2;

        const x1 = xMid - cosA * halfLen;
        const y1 = yMid - sinA * halfLen;
        const x2 = xMid + cosA * halfLen;
        const y2 = yMid + sinA * halfLen;

        // Smooth edge fade-out: ensures ray tips naturally extinguish before touching viewport edges
        const fadeMarginX = 90;
        const fadeMarginY = Math.max(140, height * 0.2);
        const extentX = Math.abs(cosA) * halfLen;
        const extentY = Math.abs(sinA) * halfLen;

        const fadeTop = Math.min(1, Math.max(0, (yMid - extentY) / fadeMarginY));
        const fadeBottom = Math.min(1, Math.max(0, (height - (yMid + extentY)) / fadeMarginY));
        const fadeLeft = Math.min(1, Math.max(0, (xMid - extentX) / fadeMarginX));
        const fadeRight = Math.min(1, Math.max(0, (width - (xMid + extentX)) / fadeMarginX));
        const edgeFade = fadeTop * fadeBottom * fadeLeft * fadeRight;

        // Smooth sine opacity envelope: 0 at start -> 1 at middle -> 0 at end
        const alpha = Math.sin(progress * Math.PI) * ray.alphaMax * edgeFade;

        // Strict bounds test: never draw outside logical canvas area
        if (alpha > 0.01 && x2 > 0 && x1 < width && y2 > 0 && y1 < height) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle = `rgba(195, 49, 48, ${alpha})`;
          ctx.lineWidth = ray.width;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }
    };

    const stop = loopWhileVisible(sectionEl, render);

    return () => {
      stop();
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [prefersReducedMotion]);

  // =========================================================================
  // 2. 3D CURSOR-TRACKING TILT ENGINE (BAVET MATHEMATICAL MODEL)
  // Text physically turns and faces towards wherever the cursor is located
  // =========================================================================
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;

    // Normalized mouse position from center [-1, 1]
    const nx = Math.max(-1, Math.min(1, dx / (window.innerWidth * 0.5)));
    const ny = Math.max(-1, Math.min(1, dy / (window.innerHeight * 0.5)));

    mouseState.current.targetX = nx;
    mouseState.current.targetY = ny;
    mouseState.current.isHovered = true;
    mouseState.current.cursorAngle = Math.atan2(dy, dx);
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseState.current.targetX = 0;
    mouseState.current.targetY = 0;
    mouseState.current.isHovered = false;
  }, []);

  // Smooth lerp frame loop for 3D perspective orientation
  useEffect(() => {
    if (prefersReducedMotion) return;
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const update3DTilt = () => {
      const state = mouseState.current;

      // Bavet degrees:
      // When cursor is at right (targetX > 0), rotateY turns positive to face right
      // When cursor is at top (targetY < 0), rotateX turns positive to face up
      const targetRotateY = state.isHovered ? state.targetX * 18 : 0;
      const targetRotateX = state.isHovered ? -state.targetY * 18 : 0;
      const targetZ = state.isHovered ? 36 : 0;

      // Smooth interpolation factor (0.12)
      state.currentRotateX += (targetRotateX - state.currentRotateX) * 0.12;
      state.currentRotateY += (targetRotateY - state.currentRotateY) * 0.12;
      state.currentZ += (targetZ - state.currentZ) * 0.12;

      if (textStageRef.current) {
        textStageRef.current.style.transform = `rotateX(${state.currentRotateX.toFixed(
          2
        )}deg) rotateY(${state.currentRotateY.toFixed(
          2
        )}deg) translateZ(${state.currentZ.toFixed(2)}px)`;
      }
    };

    const stop = loopWhileVisible(sectionEl, update3DTilt);

    sectionEl.addEventListener("mousemove", handleMouseMove);
    sectionEl.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      stop();
      sectionEl.removeEventListener("mousemove", handleMouseMove);
      sectionEl.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [handleMouseMove, handleMouseLeave, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="brand-statement"
      aria-label="Brand Statement: 100% Roasted Never Fried"
      className={`relative w-full min-h-screen min-h-[100svh] bg-[#F2F0E6] flex flex-col items-center justify-center px-4 sm:px-8 lg:px-12 py-12 sm:py-16 overflow-hidden select-none cursor-default ${className}`}
    >
      {/* ========================================================= */}
      {/* 1. SLANTED KINETIC BACKGROUND TYPOGRAPHY RIBBONS          */}
      {/* Adds rich living rhythm and eliminates empty negative space */}
      {/* ========================================================= */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0 flex items-center justify-center opacity-[0.045]"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
        }}
      >
        <div className="w-[160vw] -rotate-[7deg] flex flex-col gap-6 sm:gap-10">
          {/* Row 1: Leftward Infinite Scroll */}
          <div
            className="animate-marquee-left whitespace-nowrap flex items-center"
            style={{ animationPlayState: isVisible ? "running" : "paused" }}
          >
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7">
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
            </div>
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7" aria-hidden="true">
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
            </div>
          </div>

          {/* Row 2: Rightward Infinite Scroll */}
          <div
            className="animate-marquee-right whitespace-nowrap flex items-center"
            style={{ animationPlayState: isVisible ? "running" : "paused" }}
          >
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7">
              <RibbonSegment outlineText="THE CRUNCH OF INDIA" solidText="EATHIT" />
              <RibbonSegment outlineText="100% ROASTED" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="THE CRUNCH OF INDIA" solidText="EATHIT" />
            </div>
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7" aria-hidden="true">
              <RibbonSegment outlineText="THE CRUNCH OF INDIA" solidText="EATHIT" />
              <RibbonSegment outlineText="100% ROASTED" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="THE CRUNCH OF INDIA" solidText="EATHIT" />
            </div>
          </div>

          {/* Row 3: Leftward Infinite Scroll */}
          <div
            className="animate-marquee-left whitespace-nowrap flex items-center"
            style={{ animationPlayState: isVisible ? "running" : "paused" }}
          >
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7">
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="AUTHENTIC KHAKHRA" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="AUTHENTIC KHAKHRA" solidText="EATHIT" />
            </div>
            <div className="flex items-center gap-5 sm:gap-7 shrink-0 pr-5 sm:pr-7" aria-hidden="true">
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="AUTHENTIC KHAKHRA" solidText="EATHIT" />
              <RibbonSegment outlineText="MADE FOR FRIENDS" solidText="EATHIT" />
              <RibbonSegment outlineText="AUTHENTIC KHAKHRA" solidText="EATHIT" />
            </div>
          </div>
        </div>
      </div>


      {/* Continuous Radiating Rays Canvas spanning the full section */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-[1]"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* Top seamless transition gradient from Hero into pure #F2F0E6 */}
      <div
        className="absolute top-0 left-0 right-0 h-32 sm:h-48 pointer-events-none select-none z-[5]"
        style={{
          background:
            "linear-gradient(to bottom, #F2F0E6 0%, rgba(242, 240, 230, 0.5) 45%, rgba(242, 240, 230, 0) 100%)",
        }}
      />

      {/* Bottom seamless transition gradient into Section 3 (#F2F0E6) */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 sm:h-48 pointer-events-none select-none z-[5]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(242, 240, 230, 0) 0%, rgba(242, 240, 230, 0.5) 55%, #F2F0E6 100%)",
        }}
      />

      {/* ========================================================= */}
      {/* 2. 3D PERSPECTIVE STAGE: FACING TEXT                      */}
      {/* ========================================================= */}
      <div
        ref={stageRef}
        className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-center py-10 sm:py-16 pointer-events-none"
        style={{
          perspective: "1000px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* 3D Cursor-Facing Headline Box */}
        <div
          ref={textStageRef}
          className="relative z-10 flex flex-col items-center justify-center text-center pointer-events-none select-none px-4"
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
        >
          <h2
            style={{
              fontSize: "clamp(3.2rem, 9.2vw, 8.5rem)",
              color: BRAND_RED,
            }}
            className="m-0 font-black uppercase text-center tracking-tight font-[family-name:var(--font-bebas),var(--font-outfit),Impact,sans-serif] flex flex-col items-center justify-center"
          >
            {/* Top Line: Arched Bowl Contour */}
            <ArchedLine text={headlineLine1} isTopLine={true} />

            {/* Bottom Line: Arched Crown Contour */}
            <ArchedLine text={headlineLine2} isTopLine={false} />
          </h2>
        </div>
      </div>
    </section>
  );
}
