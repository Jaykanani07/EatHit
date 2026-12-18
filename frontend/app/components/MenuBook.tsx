"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "../data/products";
import { isRemoteImage } from "../lib/api";
import { startMenuBook, type MenuBookState } from "./menuBookEngine";
import styles from "./MenuBook.module.css";

const EMAIL = "hello@eathitfoods.com";

const DOODLES = {
  chilli: "M14 20c4 22 18 34 40 38-6-4-14-14-16-24-2-9-10-17-24-14zM14 20c-2-6 0-11 5-14",
  leaf: "M32 60V30M32 34C14 36 8 22 10 10c16 0 24 10 22 24zM32 30c0-18 10-24 24-24 2 16-8 26-24 24z",
  seed: "M10 24c8-8 16-6 18 2-8 8-16 6-18-2zM34 10c9 4 10 13 4 18-8-5-9-13-4-18zM30 40c10-4 18 1 18 9-10 4-18-1-18-9z",
  garlic: "M32 8c0 12-22 14-22 32 0 10 10 16 22 16s22-6 22-16C54 22 32 20 32 8zM32 22c-10 10-12 22-6 34M32 22c10 10 12 22 6 34",
  wheat: "M32 60V14M32 20c-10-2-12-8-12-12 8 0 12 5 12 12zm0 0c10-2 12-8 12-12-8 0-12 5-12 12zM32 34c-10-2-12-8-12-12 8 0 12 5 12 12zm0 0c10-2 12-8 12-12-8 0-12 5-12 12zM32 48c-10-2-12-8-12-12 8 0 12 5 12 12zm0 0c10-2 12-8 12-12-8 0-12 5-12 12z",
  cup: "M10 26h34v14c0 10-8 16-17 16S10 50 10 40zM44 30h4c10 0 8 16-6 14M20 18c-4-5 4-7 0-12M32 18c-4-5 4-7 0-12",
};

function Doodle({ name, color, size, style }: {
  name: keyof typeof DOODLES;
  color: string;
  size: number;
  style: CSSProperties;
}) {
  return (
    <svg aria-hidden="true" className={styles.doodle} viewBox="0 0 64 64" width={size} height={size} style={{ stroke: color, ...style }}>
      <path d={DOODLES[name]} />
    </svg>
  );
}

function Tape({ style }: { style: CSSProperties }) {
  return <i aria-hidden="true" className={styles.tape} style={style} />;
}

/* A decorative khakhra round placed loosely on a page */
function Round({ flavour, size, style }: { flavour: string; size: number; style: CSSProperties }) {
  return (
    <Image
      src={`/images/products/${flavour}-khakhra.webp`}
      alt=""
      width={size}
      height={size}
      loading="eager"
      draggable={false}
      className={styles.loose}
      style={{ width: size, height: size, ...style }}
    />
  );
}

function Page({ number, children }: { number: number; children: ReactNode }) {
  return (
    <div data-page="" className={styles.page}>
      <div className={styles.in}>
        {children}
        {number > 1 && <div className={styles.folio}>&ndash; {number} &ndash;</div>}
      </div>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

function ArtPage({ product, index }: { product: Product; index: number }) {
  const { name, color, doodle } = product;
  return (
    <Page number={3 + index * 2}>
      <div className={styles.grid} />
      <div className={styles.band}><b>{pad(index + 1)}</b> {name} Khakhra</div>
      <div className={styles.blob} style={{ left: 44, top: 116, width: 350, height: 330, background: color, opacity: 0.17 }} />
      <div className={styles.blob} style={{ left: 110, top: 230, width: 290, height: 250, background: color, opacity: 0.12, transform: "rotate(60deg)" }} />
      <Image src={product.pouch} alt={`${name} Khakhra pack`} width={300} height={360} loading="eager" draggable={false} unoptimized={isRemoteImage(product.pouch)} className={styles.pouch} />
      <Tape style={{ left: 50, top: 106, transform: "rotate(-38deg)" }} />
      <Tape style={{ right: 52, top: 96, transform: "rotate(34deg)" }} />
      <Image src={product.disc} alt="" width={178} height={178} loading="eager" draggable={false} unoptimized={isRemoteImage(product.disc)} className={styles.disc} />
      <p className={styles.hand} style={{ position: "absolute", left: 36, bottom: 70, zIndex: 2, fontSize: 30, lineHeight: 0.95, transform: "rotate(-7deg)", color }}>
        roasted till<br />it snaps!
      </p>
      <Doodle name={doodle} color={color} size={62} style={{ right: 18, top: 76, transform: "rotate(12deg)" }} />
      <Doodle name={doodle} color={color} size={42} style={{ left: 164, bottom: 26, transform: "rotate(-20deg)" }} />
    </Page>
  );
}

function DetailPage({ product, index }: { product: Product; index: number }) {
  const { name, color } = product;
  return (
    <Page number={4 + index * 2}>
      <div className={styles.ruled} />
      <div className={`${styles.band} ${styles.bandEnd}`}>Khakhra no. <b>{pad(index + 1)}</b></div>
      <div className={styles.body}>
        <h2 className={`${styles.display} font-krisha`} style={{ fontSize: 74, lineHeight: 0.9, color }}>
          {name}<br /><span style={{ color: "#2B1B12" }}>Khakhra</span>
        </h2>
        <p className={styles.hand} style={{ fontSize: 31, lineHeight: "36px", color: "#B8761C" }}>{product.line}</p>
        <p style={{ margin: "6px 0 0", lineHeight: "28px", color: "#4A3729" }}>{product.desc}</p>
        <p className={styles.hand} style={{ marginTop: 20, fontSize: 25, lineHeight: "28px" }}>what&apos;s in it:</p>
        <ul className={styles.items} aria-label={`${name} Khakhra ingredients`}>
          {product.notes.map((note) => (
            <li key={note}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round">
                <path d="M3 10l4 4 9-11" />
              </svg>
              {note}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.sticky}>
        <Tape style={{ left: 36, top: -12, transform: "rotate(-3deg)" }} />
        <p className={styles.hand} style={{ fontSize: 20, color: "#7A5410" }}>best with</p>
        <p className={styles.hand} style={{ fontSize: 28, lineHeight: 1 }}>{product.pair.toLowerCase()}</p>
      </div>
      <div style={{ position: "absolute", left: 62, bottom: 34, width: 96, height: 96, borderRadius: "50%", border: "5px solid rgba(150,92,40,.14)", boxShadow: "0 0 0 2px rgba(150,92,40,.07)" }} />
      <Doodle name="cup" color="#9A6A3C" size={48} style={{ left: 86, bottom: 56 }} />
    </Page>
  );
}

export default function MenuBook({ products }: { products: Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ prev: () => void; next: () => void } | null>(null);
  const [bookState, setBookState] = useState<MenuBookState>({ pos: 0, maxPos: 0, single: false });

  useEffect(() => {
    const stage = root.current;
    if (!stage) return;
    const part = <T extends Element = HTMLElement>(name: string) =>
      stage.querySelector(`[data-part="${name}"]`) as unknown as T;

    const book = startMenuBook(
      {
        stage,
        book: part("book"),
        store: part("store"),
        ground: part("ground"),
        ribbon: part("ribbon"),
        edgeLeft: part("edgeLeft"),
        edgeRight: part("edgeRight"),
        baseLeft: part("baseLeft"),
        baseRight: part("baseRight"),
        under: part("under"),
        front: part("front"),
        flap: part("flap"),
        flapWrap: part("flapWrap"),
        binding: part<SVGSVGElement>("binding"),
        shadeUnder: part("shadeUnder"),
        shadeFlap: part("shadeFlap"),
        blank: part("blank"),
      },
      { left: styles.left, right: styles.right, dragging: styles.dragging, ready: styles.ready },
      products.map((p) => p.id),
      setBookState,
    );
    controlsRef.current = { prev: book.prev, next: book.next };

    return () => {
      controlsRef.current = null;
      book.destroy();
    };
  }, [products]);

  return (
    <div ref={root} className={styles.stage}>
      <div data-part="book" className={styles.book} aria-label="Product menu book. Use the left and right arrow keys to turn pages.">
        <div data-part="ground" className={styles.ground} />
        <div data-part="ribbon" className={styles.ribbon} />
        <div data-part="edgeLeft" className={styles.edge} />
        <div data-part="edgeRight" className={styles.edge} />
        <div data-part="baseLeft" className={styles.layer} />
        <div data-part="baseRight" className={styles.layer} />
        <div data-part="under" className={styles.layer} style={{ zIndex: 2, pointerEvents: "none" }} />
        <div data-part="front" className={styles.layer} style={{ zIndex: 3 }} />
        <div data-part="flapWrap" className={styles.flapWrap}>
          <div data-part="flap" className={styles.layer} />
        </div>
        <svg data-part="binding" aria-hidden="true" className={styles.binding} />

        {/* Spare pieces the page-turn borrows */}
        <div hidden>
          <div data-part="shadeUnder" className={styles.shade} />
          <div data-part="shadeFlap" className={styles.shade} />
          <div data-part="blank" className={styles.page}><div className={styles.in} /></div>
        </div>

        {/* Every page, in reading order, until it is turned to */}
        <div data-part="store" hidden>
          <Page number={1}>
            <div className={styles.grid} />
            <div className={styles.blob} style={{ left: 60, top: 70, width: 320, height: 300, background: "rgba(255,190,150,.38)" }} />
            <Round flavour="masala" size={128} style={{ left: -34, top: 34 }} />
            <Round flavour="methi" size={112} style={{ right: -22, top: 58 }} />
            <Round flavour="plain" size={140} style={{ left: 30, bottom: -44 }} />
            <Round flavour="jeera" size={118} style={{ right: 22, bottom: 22 }} />
            <div className={styles.centre}>
              <Image src="/images/eathit-logo.jpg" alt="" width={92} height={92} loading="eager" style={{ borderRadius: "50%", boxShadow: "0 8px 16px rgba(70,30,10,.3)" }} />
              <p className={styles.hand} style={{ marginTop: 14, fontSize: 30, color: "#B8761C" }}>the crunch diary</p>
              <h2 className={`${styles.display} font-krisha`} style={{ marginTop: 6, fontSize: 76, lineHeight: 0.9 }}>
                Roasted,<br /><span style={{ color: "#C33130" }}>never fried.</span>
              </h2>
              <p style={{ margin: "16px 0 0", maxWidth: 270, lineHeight: 1.65, color: "#5C4636" }}>
                Thin, crisp khakhra for chai breaks, desk drawers and passing around with friends.
              </p>
            </div>
          </Page>

          <Page number={2}>
            <div className={styles.ruled} />
            <div className={`${styles.band} ${styles.bandEnd}`}>On the menu <b>Flavours</b></div>
            <div className={styles.body}>
              {products.map((p, i) => (
                <button key={p.id} type="button" data-go={p.id} className={styles.toc}>
                  <i style={{ background: p.color }} />
                  <b className="font-krisha">{p.name}</b>
                  <span />
                  <em>{3 + i * 2}</em>
                </button>
              ))}
              {products.length === 0 && <p style={{ lineHeight: "28px" }}>New flavours are on the way. Please check back soon.</p>}
            </div>
            <Doodle name="cup" color="#C79A63" size={70} style={{ right: 40, bottom: 46 }} />
          </Page>

          {products.flatMap((p, i) => [
            <ArtPage key={`${p.id}-art`} product={p} index={i} />,
            <DetailPage key={`${p.id}-detail`} product={p} index={i} />,
          ])}

          <Page number={3 + products.length * 2}>
            <div className={styles.grid} />
            <div className={styles.centre}>
              <h2 className={`${styles.display} font-krisha`} style={{ fontSize: 92, lineHeight: 0.88, color: "#C33130" }}>
                Stay<br />crunchy.
              </h2>
              <p className={styles.hand} style={{ marginTop: 12, fontSize: 32, color: "#B8761C" }}>see you at chai time</p>
            </div>
            <Round flavour="methi" size={150} style={{ left: -30, top: -26 }} />
            <Round flavour="masala" size={150} style={{ right: -28, bottom: -24 }} />
          </Page>

          <Page number={4 + products.length * 2}>
            <div className={styles.ruled} />
            <div className={`${styles.band} ${styles.bandEnd}`}>Notes <b>Say hello</b></div>
            <div className={styles.body}>
              <p className={styles.hand} style={{ fontSize: 30, lineHeight: "56px" }}>Questions or feedback?</p>
              <p style={{ margin: 0, lineHeight: "28px", fontWeight: 600 }}>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a><br />Instagram @eathitfoods
              </p>
              <p className={styles.hand} style={{ marginTop: 28, fontSize: 30, lineHeight: "56px" }}>Want EatHit in your store?</p>
              <p style={{ margin: 0, lineHeight: "28px" }}>Email us with &ldquo;Wholesale&rdquo; in the subject.</p>
            </div>
            <Doodle name="wheat" color="#B8761C" size={90} style={{ right: 44, bottom: 48 }} />
          </Page>
        </div>

        {bookState.single && (
          <>
            <button
              type="button"
              onClick={() => controlsRef.current?.prev()}
              disabled={bookState.pos <= 0}
              aria-label="Previous page"
              className="absolute bottom-2.5 left-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-[#FFFBF2]/90 border border-[#6E2D1F]/25 text-[#2B1B12] shadow-sm transition active:scale-95 active:bg-[#C33130] active:text-white active:border-[#C33130] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.4} />
            </button>
            <button
              type="button"
              onClick={() => controlsRef.current?.next()}
              disabled={bookState.pos >= bookState.maxPos}
              aria-label="Next page"
              className="absolute bottom-2.5 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-[#FFFBF2]/90 border border-[#6E2D1F]/25 text-[#2B1B12] shadow-sm transition active:scale-95 active:bg-[#C33130] active:text-white active:border-[#C33130] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.4} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
