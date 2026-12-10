"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Home, Search, SquarePlus, Heart, Menu, X, ChevronLeft, MessageCircle, Send, Check } from "lucide-react";
import { INSTAGRAM_URL } from "../site";
import { PRODUCTS } from "../data/products";
import styles from "./InstagramPhone.module.css";

/* A phone showing the EatHit Instagram profile. Tap a highlight to watch its
   story, tap a post to open it (double-tap to like), and Follow toggles. */

const STORY_MS = 4000;
const byId = (id: string) => PRODUCTS.find((p) => p.id === id)!;

/* Finale images use "lasun" in their file names; the product id is "lasan". */
const file = (id: string) => (id === "lasan" ? "lasun" : id);

const HIGHLIGHTS = ["masala", "methi", "jeera", "lasan", "plain"].map((id) => ({
  product: byId(id),
  src: `/images/finale/disc-${file(id)}.webp`,
}));

type Post = { id: string | null; src?: string; bg: string; kind: "pouch" | "disc" | "soon" };

const RAW_POSTS: Post[] = [
  { id: "masala", kind: "pouch", bg: "#C4301A" },
  { id: "methi", kind: "pouch", bg: "#477528" },
  { id: "jeera", kind: "pouch", bg: "#A9541C" },
  { id: "lasan", kind: "pouch", bg: "#5A3763" },
  { id: "plain", kind: "pouch", bg: "#F2BE3A" },
  { id: "jeera", kind: "disc", bg: "#A9541C" },
  { id: "masala", kind: "disc", bg: "#C4301A" },
  { id: "methi", kind: "disc", bg: "#477528" },
  { id: null, kind: "soon", bg: "#2B1810" },
];

const POSTS: Post[] = RAW_POSTS.map((p) => (p.id ? { ...p, src: `/images/finale/${p.kind}-${file(p.id)}.webp` } : p));

const caption = (p: Post) => {
  if (!p.id) return "Bhakhri is coming soon. Follow us to hear first.";
  const prod = byId(p.id);
  return `${prod.name} Khakhra, ${prod.line}. ${prod.desc}`;
};

type View = { type: "grid" } | { type: "story"; i: number } | { type: "post"; i: number };

export default function InstagramPhone() {
  const [view, setView] = useState<View>({ type: "grid" });
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState<boolean[]>(() => POSTS.map(() => false));
  const [burst, setBurst] = useState(0);
  const [paused, setPaused] = useState(false);
  const stillMotion = !!useReducedMotion();

  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const nextStory = () =>
    setView((v) => (v.type === "story" && v.i < HIGHLIGHTS.length - 1 ? { type: "story", i: v.i + 1 } : { type: "grid" }));
  const prevStory = () => setView((v) => (v.type === "story" ? { type: "story", i: Math.max(0, v.i - 1) } : v));

  // Opening a story or post moves focus into it; closing returns focus to what opened it.
  useEffect(() => {
    if (view.type === "grid") {
      triggerRef.current?.focus();
      return;
    }
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setView({ type: "grid" });
      if (view.type === "story" && e.key === "ArrowRight") nextStory();
      if (view.type === "story" && e.key === "ArrowLeft") prevStory();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view]);

  // Stories advance when their progress bar finishes (held down = paused). Visitors who
  // prefer less motion get no running bar and move between stories by tapping.
  const open = (next: View, e: React.MouseEvent<HTMLElement>) => {
    triggerRef.current = e.currentTarget;
    setPaused(false);
    setBurst(0);
    setView(next);
  };

  const toggleLike = (i: number) => setLiked((l) => l.map((v, j) => (j === i ? !v : v)));
  const likeByDoubleTap = (i: number) => {
    setLiked((l) => l.map((v, j) => (j === i ? true : v)));
    setBurst((b) => b + 1);
  };

  const story = view.type === "story" ? HIGHLIGHTS[view.i] : null;
  const post = view.type === "post" ? POSTS[view.i] : null;

  return (
    <div className={styles.phone}>
      <div className={styles.notch} aria-hidden="true" />
      <div className={styles.screen}>
        <div className={styles.top}>
          <b>eathitfoods</b>
          <Menu className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className={styles.profile}>
          <button
            type="button"
            className={styles.avatar}
            onClick={(e) => open({ type: "story", i: 0 }, e)}
            aria-label="Watch EatHit flavour stories"
          >
            <Image src="/images/eathit-logo.jpg" alt="" width={76} height={76} sizes="76px" />
          </button>
          <div>
            <b>EatHit Foods</b>
            <span>Roasted khakhra · never fried</span>
            <span>A little taste of home 🏡</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.follow} ${following ? styles.following : ""}`}
            onClick={() => setFollowing((f) => !f)}
            aria-pressed={following}
          >
            {following ? (
              <>
                Following <Check className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              "Follow"
            )}
          </button>
          <a className={styles.message} href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Message<span className="sr-only"> EatHit on Instagram (opens in a new tab)</span>
          </a>
        </div>

        <ul className={styles.highlights} aria-label="Flavour stories">
          {HIGHLIGHTS.map((h, i) => (
            <li key={h.product.id}>
              <button type="button" onClick={(e) => open({ type: "story", i }, e)} aria-label={`Watch the ${h.product.name} story`}>
                <span className={styles.ring}>
                  <Image src={h.src} alt="" width={50} height={50} sizes="50px" />
                </span>
                {h.product.name}
              </button>
            </li>
          ))}
        </ul>

        <ul className={styles.grid} aria-label="Posts">
          {POSTS.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                className={`${styles.tile} ${p.kind === "disc" ? styles.disc : ""} ${p.kind === "soon" ? styles.soon : ""}`}
                style={{ background: p.bg }}
                onClick={(e) => open({ type: "post", i }, e)}
                aria-label={`Open post: ${p.id ? `${byId(p.id).name} khakhra` : "Bhakhri coming soon"}`}
              >
                {p.src ? (
                  <Image src={p.src} alt="" width={110} height={120} sizes="110px" />
                ) : (
                  <span>
                    Bhakhri
                    <br />
                    <em>soon</em>
                  </span>
                )}
                <Heart className={styles.heart} aria-hidden="true" fill="currentColor" />
                {liked[i] && <Heart className={styles.likedMark} aria-hidden="true" fill="currentColor" />}
              </button>
            </li>
          ))}
        </ul>

        <div className={styles.tabs} aria-hidden="true">
          <Home />
          <Search />
          <SquarePlus />
          <Heart />
          <span className={styles.me} />
        </div>

        {/* Story view */}
        {story && view.type === "story" && (
          <div
            className={styles.story}
            style={{ background: story.product.color }}
            role="dialog"
            aria-label={`${story.product.name} story`}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            onPointerLeave={() => setPaused(false)}
          >
            <div className={styles.bars} aria-hidden="true">
              {HIGHLIGHTS.map((h, i) => (
                <span key={h.product.id} className={styles.bar}>
                  <span
                    key={`${view.i}-${i}`}
                    className={`${styles.barFill} ${i < view.i ? styles.barDone : ""} ${i === view.i && !stillMotion ? styles.barRun : ""} ${i === view.i && stillMotion ? styles.barDone : ""}`}
                    style={{ animationDuration: `${STORY_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                    onAnimationEnd={i === view.i ? nextStory : undefined}
                  />
                </span>
              ))}
            </div>

            <div className={styles.storyHead}>
              <span className={styles.storyAva}>
                <Image src="/images/eathit-logo.jpg" alt="" width={28} height={28} sizes="28px" />
              </span>
              <b>eathitfoods</b>
              <button ref={closeRef} type="button" className={styles.iconBtn} onClick={() => setView({ type: "grid" })} aria-label="Close story">
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <div key={view.i} className={styles.storyBody}>
              <Image src={story.src} alt={`${story.product.name} khakhra`} width={220} height={220} sizes="220px" className={styles.storyDisc} />
              <p className={styles.storyName}>{story.product.name}</p>
              <p className={styles.storyLine}>{story.product.line}</p>
              <p className={styles.storyDesc}>{story.product.desc}</p>
            </div>

            <button type="button" className={styles.tapPrev} onClick={prevStory} aria-label="Previous story" />
            <button type="button" className={styles.tapNext} onClick={nextStory} aria-label="Next story" />
          </div>
        )}

        {/* Post view */}
        {post && view.type === "post" && (
          <div className={styles.post} role="dialog" aria-label="Post">
            <div className={styles.postHead}>
              <button ref={closeRef} type="button" className={styles.iconBtn} onClick={() => setView({ type: "grid" })} aria-label="Back to profile">
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
              <b>Posts</b>
            </div>

            <div className={styles.postUser}>
              <span className={styles.storyAva}>
                <Image src="/images/eathit-logo.jpg" alt="" width={28} height={28} sizes="28px" />
              </span>
              <b>eathitfoods</b>
            </div>

            <div
              className={`${styles.postImg} ${post.kind === "disc" ? styles.disc : ""} ${post.kind === "soon" ? styles.soon : ""}`}
              style={{ background: post.bg }}
              onDoubleClick={() => likeByDoubleTap(view.i)}
            >
              {post.src ? (
                <Image src={post.src} alt={post.id ? `${byId(post.id).name} khakhra` : ""} width={260} height={290} sizes="260px" />
              ) : (
                <span>
                  Bhakhri
                  <br />
                  <em>soon</em>
                </span>
              )}
              {burst > 0 && <Heart key={burst} className={styles.burst} aria-hidden="true" fill="currentColor" />}
            </div>

            <div className={styles.postBar}>
              <button
                type="button"
                className={`${styles.iconBtn} ${liked[view.i] ? styles.likedBtn : ""}`}
                onClick={() => toggleLike(view.i)}
                aria-pressed={liked[view.i]}
                aria-label="Like"
              >
                <Heart className="h-6 w-6" aria-hidden="true" fill={liked[view.i] ? "currentColor" : "none"} />
              </button>
              <a className={styles.iconBtn} href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Comment on Instagram (opens in a new tab)">
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
              </a>
              <a className={styles.iconBtn} href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Share on Instagram (opens in a new tab)">
                <Send className="h-6 w-6" aria-hidden="true" />
              </a>
            </div>

            <p className={styles.caption}>
              {liked[view.i] && <span className={styles.likedBy}>Liked by you</span>}
              <b>eathitfoods</b> {caption(post)}
            </p>
            <p className={styles.hint}>Double-tap the photo to like</p>
          </div>
        )}
      </div>
    </div>
  );
}
