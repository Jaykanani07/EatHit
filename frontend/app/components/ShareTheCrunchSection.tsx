"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import BavetWaveText from "./BavetWaveText";

// ============================================================================
// 1. APPROVED FLAVOUR PLATES & EDITORIAL CONTENT
// ============================================================================

export interface FlavourPlateItem {
  id: string;
  num: string;
  name: string;
  gujarati: string;
  title: string; // Exact approved heading
  desc: string; // Exact approved description
  image: string;
  alt: string;
  tag: string;
  accent: string;
  spiceLevel: number;
  bestFor: string;
}

export const FLAVOUR_PLATES: FlavourPlateItem[] = [
  {
    id: "masala",
    num: "01",
    name: "Masala Khakhra",
    gujarati: "મસાલા ખાખરા",
    title: "THE SPICY CRUNCH",
    desc: "Big spice. Bigger crunch.",
    image: "/images/story-plates/masala-plate.webp",
    alt: "Masala Khakhra on ceramic plate — The Spicy Crunch",
    tag: "SPICY & BOLD",
    accent: "#C33130",
    spiceLevel: 3,
    bestFor: "Afternoon Chai & Masala Chai Breaks",
  },
  {
    id: "methi",
    num: "02",
    name: "Methi Khakhra",
    gujarati: "મેથી ખાખરા",
    title: "THE HERBAL CRUNCH",
    desc: "Earthy, herby and unmistakably Gujarati.",
    image: "/images/story-plates/methi-plate.webp",
    alt: "Methi Khakhra on ceramic plate — The Herbal Crunch",
    tag: "HERBAL CLASSIC",
    accent: "#2E7D32",
    spiceLevel: 1,
    bestFor: "Morning Breakfast & Light Snacking",
  },
  {
    id: "jeera",
    num: "03",
    name: "Jeera Khakhra",
    gujarati: "જીરા ખાખરા",
    title: "THE AROMATIC CRUNCH",
    desc: "A little cumin. A lot of character.",
    image: "/images/story-plates/jeera-plate.webp",
    alt: "Jeera Khakhra on ceramic plate — The Aromatic Crunch",
    tag: "TOASTED CUMIN",
    accent: "#D97706",
    spiceLevel: 1,
    bestFor: "Digestive Bite & Evening Tea",
  },
  {
    id: "lasan",
    num: "04",
    name: "Lasan Khakhra",
    gujarati: "લસણ ખાખરા",
    title: "THE GARLIC CRUNCH",
    desc: "A bold garlic hit in every bite.",
    image: "/images/story-plates/lasan-plate.webp",
    alt: "Lasan Khakhra on ceramic plate — The Garlic Crunch",
    tag: "ROASTED GARLIC",
    accent: "#C2410C",
    spiceLevel: 2,
    bestFor: "Party Nibbles & Savory Cravings",
  },
  {
    id: "plain",
    num: "05",
    name: "Plain Khakhra",
    gujarati: "સાદા ખાખરા",
    title: "THE CLASSIC",
    desc: "Pure, simple and timeless.",
    image: "/images/story-plates/plain-plate.webp",
    alt: "Plain Khakhra on ceramic plate — The Classic",
    tag: "TIMELESS HERITAGE",
    accent: "#8C4A28",
    spiceLevel: 0,
    bestFor: "Pickle Pairing & All-Day Snacking",
  },
];

// ============================================================================
// 2. REUSABLE SCROLL-CHOREOGRAPHED PLATE COMPONENTS
// ============================================================================

interface PlateMotionSpec {
  input: number[];
  x: string[];
  y: string[];
  rotate: number[];
  scale: number[];
}

interface ScrollPlateProps {
  id?: string;
  plate: FlavourPlateItem;
  positionClass: string;
  sizeClass: string;
  sizesAttr: string;
  smoothProgress: MotionValue<number>;
  motionSpec: PlateMotionSpec;
  prefersReducedMotion: boolean;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onToggle: () => void;
}

function ScrollPlate({
  id,
  plate,
  positionClass,
  sizeClass,
  sizesAttr,
  smoothProgress,
  motionSpec,
  prefersReducedMotion,
  isHovered,
  onHoverStart,
  onHoverEnd,
  onToggle,
}: ScrollPlateProps) {
  const zeroX = motionSpec.input.map(() => "0vw");
  const zeroY = motionSpec.input.map(() => "0vh");
  const zeroNums = motionSpec.input.map(() => 0);
  const oneNums = motionSpec.input.map(() => 1);

  const x = useTransform(
    smoothProgress,
    motionSpec.input,
    prefersReducedMotion ? zeroX : motionSpec.x
  );
  const y = useTransform(
    smoothProgress,
    motionSpec.input,
    prefersReducedMotion ? zeroY : motionSpec.y
  );
  const rotate = useTransform(
    smoothProgress,
    motionSpec.input,
    prefersReducedMotion ? zeroNums : motionSpec.rotate
  );
  const scale = useTransform(
    smoothProgress,
    motionSpec.input,
    prefersReducedMotion ? oneNums : motionSpec.scale
  );

  return (
    <motion.div
      id={id}
      style={{
        x,
        y,
        scale,
        willChange: "transform",
      }}
      className={`absolute ${positionClass} pointer-events-auto select-none ${isHovered ? "z-[35]" : "z-[20]"
        }`}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onToggle}
    >
      <motion.div
        style={{
          rotate,
          willChange: "transform",
        }}
        className={`relative block rounded-full select-none ${sizeClass}`}
      >
        <motion.div
          animate={{
            scale: isHovered ? 1.15 : 1,
            rotate: isHovered ? 90 : 0,
          }}
          whileHover={{
            scale: 1.15,
            rotate: 90,
          }}
          whileTap={{
            scale: 1.18,
            rotate: 105,
          }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 18,
            mass: 0.8,
          }}
          className="relative w-full h-full rounded-full cursor-pointer"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5%] translate-y-[7%] rounded-full transition-opacity duration-300"
            style={{
              background:
                "radial-gradient(circle, rgba(74, 45, 35, 0.34) 40%, rgba(74, 45, 35, 0.14) 58%, transparent 73%)",
              opacity: isHovered ? 1 : 0.72,
            }}
          />
          <Image
            src={plate.image}
            alt={plate.alt}
            fill
            sizes={sizesAttr}
            className="object-contain pointer-events-none select-none"
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// Mobile & Desktop Beat 3 interactive scroll-fanned plate arc
interface FanPlateProps {
  plate: FlavourPlateItem;
  index: number;
  spreadScale: number;
  archScale: number;
  beat3Smooth: MotionValue<number>;
  prefersReducedMotion: boolean;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

const FAN_SLOTS = [
  { x: -112, y: 20, rot: -24, z: 12 },
  { x: -56, y: 7, rot: -12, z: 16 },
  { x: 0, y: 0, rot: 0, z: 22 },
  { x: 56, y: 7, rot: 12, z: 16 },
  { x: 112, y: 20, rot: 24, z: 12 },
];

function FanPlate({
  plate,
  index,
  spreadScale,
  archScale,
  beat3Smooth,
  prefersReducedMotion,
  isSelected,
  isHovered,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: FanPlateProps) {
  const slot = FAN_SLOTS[index];
  const targetX = slot.x * spreadScale;
  const targetY = slot.y * archScale;

  const x = useTransform(
    beat3Smooth,
    [0.05, 0.42, 0.85],
    prefersReducedMotion ? [targetX, targetX, targetX] : [targetX * 0.42, targetX, targetX * 1.04]
  );
  const y = useTransform(
    beat3Smooth,
    [0.05, 0.42, 0.85],
    prefersReducedMotion ? [targetY, targetY, targetY] : [targetY + 28 * archScale, targetY, targetY - 4]
  );
  const rotate = useTransform(
    beat3Smooth,
    [0.05, 0.42, 0.85],
    prefersReducedMotion ? [0, 0, 0] : [slot.rot * 0.35, slot.rot, slot.rot * 1.15]
  );

  const isHighlighted = isHovered || isSelected;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      aria-label={`${plate.name}: ${plate.desc}`}
      aria-pressed={isSelected}
      style={{
        x,
        y,
        rotate,
        zIndex: isHovered ? 40 : isSelected ? 30 : slot.z,
        willChange: "transform",
      }}
      className="absolute left-1/2 top-2 md:top-4 -translate-x-1/2 w-[clamp(102px,27vw,120px)] h-[clamp(102px,27vw,120px)] md:w-[165px] md:h-[165px] lg:w-[210px] lg:h-[210px] xl:w-[235px] xl:h-[235px] rounded-full cursor-pointer focus:outline-none select-none"
    >
      {/* Keep y fixed so hover/select never distorts the symmetric arch curve */}
      <motion.div
        animate={{
          scale: isHovered ? 1.1 : isSelected ? 1.06 : 1,
          rotate: isHovered ? 90 : isSelected ? 45 : 0,
        }}
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 1.14, rotate: 105 }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 18,
          mass: 0.75,
        }}
        className="relative w-full h-full rounded-full"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5%] translate-y-[7%] rounded-full transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle, rgba(74, 45, 35, 0.38) 40%, rgba(74, 45, 35, 0.16) 60%, transparent 74%)",
            opacity: isHighlighted ? 1 : 0.78,
          }}
        />
        <Image
          src={plate.image}
          alt={plate.alt}
          fill
          sizes="(max-width: 768px) 120px, (max-width: 1024px) 165px, 235px"
          className="object-contain pointer-events-none select-none"
        />
      </motion.div>
    </motion.button>
  );
}

// ============================================================================
// 3. MOBILE UPPER-SECTION EDGE PLATES (4 staggered plates for Beat 1 & Beat 2)
// ============================================================================

const MOBILE_UPPER_PLATES: Array<{
  plateIndex: number;
  positionClass: string;
  sizeClass: string;
  motionSpec: PlateMotionSpec;
}> = [
    {
      // 1. Top-Right: Methi
      plateIndex: 1,
      positionClass: "top-[-2%] right-[-14%]",
      sizeClass: "w-[clamp(146px,40vw,172px)] h-[clamp(146px,40vw,172px)]",
      motionSpec: {
        input: [0, 0.35, 0.75],
        x: ["4vw", "-2.5vw", "2vw"],
        y: ["-3vh", "0vh", "2.5vh"],
        rotate: [34, -4, -38],
        scale: [0.88, 1.05, 0.94],
      },
    },
    {
      // 2. Top-Left: Masala
      plateIndex: 0,
      positionClass: "top-[5%] left-[-16%]",
      sizeClass: "w-[clamp(142px,39vw,166px)] h-[clamp(142px,39vw,166px)]",
      motionSpec: {
        input: [0, 0.38, 0.78],
        x: ["-4vw", "2.5vw", "-2vw"],
        y: ["-2vh", "0vh", "3vh"],
        rotate: [-30, 8, 40],
        scale: [0.88, 1.06, 0.94],
      },
    },
    {
      // 3. Mid-Right: Jeera (bridges Beat 1 -> Beat 2 cleanly above THE ULTIMATE CRUNCH)
      plateIndex: 2,
      positionClass: "top-[28%] right-[-14%]",
      sizeClass: "w-[clamp(138px,37vw,162px)] h-[clamp(138px,37vw,162px)]",
      motionSpec: {
        input: [0.08, 0.45, 0.85],
        x: ["4vw", "-3vw", "2.5vw"],
        y: ["-3vh", "0vh", "3vh"],
        rotate: [-24, 14, 42],
        scale: [0.86, 1.06, 0.94],
      },
    },
    {
      // 4. Mid-Left: Plain (diagonal partner below Beat 1, cleanly above Beat 2)
      plateIndex: 4,
      positionClass: "top-[32%] left-[-15%]",
      sizeClass: "w-[clamp(140px,38vw,166px)] h-[clamp(140px,38vw,166px)]",
      motionSpec: {
        input: [0.16, 0.52, 0.9],
        x: ["-4vw", "3vw", "-2.5vw"],
        y: ["-3vh", "0vh", "2.5vh"],
        rotate: [28, -8, -40],
        scale: [0.86, 1.06, 0.94],
      },
    },
  ];

// ============================================================================
// 4. MAIN SECTION COMPONENT: SHARE THE CRUNCH SECTION (SECTION 3)
// ============================================================================

export default function ShareTheCrunchSection() {
  const containerRef = useRef<HTMLElement>(null);
  const beat1Ref = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = !!useReducedMotion();

  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedFanIndex, setSelectedFanIndex] = useState<number>(2); // Jeera centered by default
  const [hoveredFanIndex, setHoveredFanIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Full-section normalized scroll progress
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 24,
    mass: 0.55,
    restDelta: 0.0005,
  });

  // ==========================================================================
  // BEAT 1: INTRODUCTORY HEADLINE ("CHAI IN ONE HAND...")
  // ==========================================================================
  const { scrollYProgress: beat1Scroll } = useScroll({
    target: beat1Ref,
    offset: ["start end", "end start"],
  });
  const beat1Smooth = useSpring(beat1Scroll, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  const beat1Opacity = useTransform(
    beat1Scroll,
    [0.05, 0.25, 0.75, 0.95],
    isMobile ? [0.78, 1, 1, 0.78] : [0.25, 1, 1, 0.35]
  );
  const beat1Scale = useTransform(
    beat1Smooth,
    [0.12, 0.5, 0.88],
    prefersReducedMotion ? [1, 1, 1] : isMobile ? [0.94, 1.03, 0.96] : [0.92, 1.02, 0.95]
  );
  const beat1Y = useTransform(
    beat1Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["20px", "0px", "-18px"] : ["36px", "0px", "-28px"]
  );
  const beat1Line1X = useTransform(
    beat1Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["-16px", "0px", "16px"] : ["-36px", "0px", "36px"]
  );
  const beat1Line2X = useTransform(
    beat1Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["18px", "0px", "-18px"] : ["42px", "0px", "-42px"]
  );
  const beat1Line3X = useTransform(
    beat1Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["-12px", "0px", "12px"] : ["-26px", "0px", "26px"]
  );

  // ==========================================================================
  // BEAT 2: CENTRAL SINE-WAVE BANNER HEADLINE ("THE ULTIMATE CRUNCH")
  // ==========================================================================
  const { scrollYProgress: beat2Scroll } = useScroll({
    target: beat2Ref,
    offset: ["start end", "end start"],
  });
  const beat2Smooth = useSpring(beat2Scroll, {
    stiffness: 140,
    damping: 24,
    mass: 0.5,
  });

  const headlineOpacity = useTransform(
    beat2Scroll,
    [0.05, 0.25, 0.75, 0.95],
    isMobile ? [0.75, 1, 1, 0.75] : [0.2, 1, 1, 0.3]
  );
  const headlineScale = useTransform(
    beat2Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? [1, 1, 1] : isMobile ? [0.9, 1.06, 0.95] : [0.88, 1.04, 0.93]
  );
  const headlineY = useTransform(
    beat2Smooth,
    [0.1, 0.5, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["20px", "0px", "-18px"] : ["42px", "0px", "-36px"]
  );

  // ==========================================================================
  // BEAT 3: FINAL FLAVOUR CTA ("FIND YOUR CRUNCH")
  // ==========================================================================
  const { scrollYProgress: beat3Scroll } = useScroll({
    target: beat3Ref,
    offset: ["start end", "end start"],
  });
  const beat3Smooth = useSpring(beat3Scroll, {
    stiffness: 140,
    damping: 24,
    mass: 0.5,
  });

  const ctaOpacity = useTransform(
    beat3Scroll,
    [0.04, 0.25, 0.85, 1],
    isMobile ? [0.78, 1, 1, 1] : [0.45, 1, 1, 1]
  );
  const ctaScale = useTransform(
    beat3Smooth,
    [0.08, 0.48, 0.88],
    prefersReducedMotion ? [1, 1, 1] : isMobile ? [0.92, 1.03, 1] : [0.9, 1.03, 1]
  );
  const ctaY = useTransform(
    beat3Smooth,
    [0.08, 0.48, 0.9],
    prefersReducedMotion ? ["0px", "0px", "0px"] : isMobile ? ["18px", "0px", "-6px"] : ["36px", "0px", "-12px"]
  );

  // ==========================================================================
  // DESKTOP / TABLET UPPER FLANKING PLATES (4 plates framing Beat 1 & Beat 2;
  // Beat 3 features all 5 flavours in the interactive scroll-fanned arc)
  // ==========================================================================
  const desktopPlateLayouts: Array<{
    plateIndex: number;
    positionClass: string;
    motionSpec: PlateMotionSpec;
  }> = [
      {
        plateIndex: 0, // masala
        positionClass: "top-[5%] left-[-1%] lg:left-[2%]",
        motionSpec: {
          input: [0, 0.35, 0.7, 1],
          x: ["-4vw", "3.5vw", "0vw", "-4vw"],
          y: ["-8vh", "4vh", "12vh", "18vh"],
          rotate: [-32, -4, 22, 44],
          scale: [0.84, 1.04, 1.0, 0.9],
        },
      },
      {
        plateIndex: 1, // methi
        positionClass: "top-[3%] right-[-1%] lg:right-[2%]",
        motionSpec: {
          input: [0, 0.35, 0.7, 1],
          x: ["5vw", "-3.5vw", "0vw", "4vw"],
          y: ["-10vh", "2vh", "10vh", "16vh"],
          rotate: [36, 2, -22, -44],
          scale: [0.82, 1.04, 0.98, 0.88],
        },
      },
      {
        plateIndex: 2, // jeera
        positionClass: "top-[44%] right-[-3%] lg:right-[-1%]",
        motionSpec: {
          input: [0.1, 0.42, 0.75, 1],
          x: ["4vw", "-2.5vw", "0vw", "3vw"],
          y: ["-8vh", "3vh", "10vh", "14vh"],
          rotate: [-24, 12, 34, 48],
          scale: [0.84, 1.02, 1.05, 0.92],
        },
      },
      {
        plateIndex: 4, // plain
        positionClass: "top-[28%] left-[-3%] lg:left-[-1%]",
        motionSpec: {
          input: [0, 0.38, 0.72, 1],
          x: ["-4vw", "2.5vw", "0vw", "-3vw"],
          y: ["-8vh", "4vh", "11vh", "16vh"],
          rotate: [-22, 12, 32, 46],
          scale: [0.84, 1.02, 1.05, 0.9],
        },
      },
    ];

  const fanSpreadScale = isMobile ? 1 : isTablet ? 1.95 : 2.95;
  const fanArchScale = isMobile ? 1 : isTablet ? 1.65 : 2.15;

  const toggleHover = (key: string) => {
    setHoveredKey((prev) => (prev === key ? null : key));
  };

  const activeFanPlate = FLAVOUR_PLATES[hoveredFanIndex ?? selectedFanIndex];

  return (
    <section
      ref={containerRef}
      id="share-the-crunch"
      aria-label="Chai in one hand, Khakhra in the other. That's the Eat Hit way."
      className="relative w-full bg-[#F2F0E6] overflow-x-clip select-none pt-20 pb-8 sm:pt-24 sm:pb-10 md:pt-20 md:pb-16"
    >
      {/* Subtle authentic paper grain texture overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `radial-gradient(#19120D 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
        aria-hidden="true"
      />

      {/* ==================================================================== */}
      {/* MOBILE UPPER PLATES: 4 edge-cropped plates framing Beat 1 & Beat 2   */}
      {/* ==================================================================== */}
      <div className="md:hidden">
        {MOBILE_UPPER_PLATES.map((item, idx) => {
          const plate = FLAVOUR_PLATES[item.plateIndex];
          const key = `mobile-${plate.id}-${idx}`;
          return (
            <ScrollPlate
              key={key}
              plate={plate}
              positionClass={item.positionClass}
              sizeClass={item.sizeClass}
              sizesAttr="172px"
              smoothProgress={smoothProgress}
              motionSpec={item.motionSpec}
              prefersReducedMotion={prefersReducedMotion}
              isHovered={hoveredKey === key}
              onHoverStart={() => setHoveredKey(key)}
              onHoverEnd={() => setHoveredKey(null)}
              onToggle={() => toggleHover(key)}
            />
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* DESKTOP / TABLET PLATES: 5 floating plates                           */}
      {/* ==================================================================== */}
      <div className="hidden md:block">
        {desktopPlateLayouts.map((item) => {
          const plate = FLAVOUR_PLATES[item.plateIndex];
          const key = `desktop-${plate.id}`;
          return (
            <ScrollPlate
              key={key}
              id={`plate-${plate.id}`}
              plate={plate}
              positionClass={item.positionClass}
              sizeClass="w-[clamp(220px,22vw,350px)] h-[clamp(220px,22vw,350px)]"
              sizesAttr="(max-width: 1200px) 280px, 350px"
              smoothProgress={smoothProgress}
              motionSpec={item.motionSpec}
              prefersReducedMotion={prefersReducedMotion}
              isHovered={hoveredKey === key}
              onHoverStart={() => setHoveredKey(key)}
              onHoverEnd={() => setHoveredKey(null)}
              onToggle={() => toggleHover(key)}
            />
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* NATURAL FLOWING EDITORIAL BEATS (NO STICKY LOCK)                     */}
      {/* ==================================================================== */}
      <div className="relative z-25 flex flex-col items-center w-full">
        {/* BEAT 1: INTRODUCTORY HEADLINE & COPY */}
        <motion.div
          ref={beat1Ref}
          style={{
            y: beat1Y,
            opacity: beat1Opacity,
            scale: beat1Scale,
          }}
          className="pt-8 pb-24 sm:pt-10 sm:pb-28 md:py-0 md:min-h-[82svh] w-full flex flex-col items-center justify-center text-center px-6 sm:px-10 max-w-5xl mx-auto pointer-events-none select-none"
        >
          {/* Subtle top radiating burst motif matching Bavet */}
          <div className="w-10 h-5 sm:w-14 sm:h-7 mb-2.5 sm:mb-3 pointer-events-none flex items-center justify-center text-[#C33130]">
            <svg viewBox="0 0 40 22" fill="none" className="w-full h-full">
              <line x1="10" y1="20" x2="16" y2="4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="20" y1="20" x2="20" y2="2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="30" y1="20" x2="24" y2="4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <h2 className="text-[clamp(2.1rem,8.4vw,3.1rem)] md:text-[clamp(3.2rem,6.8vw,6.6rem)] font-['Krisha',var(--font-bebas),Impact,sans-serif] uppercase tracking-tight leading-[0.88] text-center m-0 font-normal">
            <motion.span style={{ x: beat1Line1X }} className="block text-[#C33130] will-change-transform">
              CHAI IN ONE HAND,
            </motion.span>
            <motion.span
              style={{ x: beat1Line2X }}
              className="block mt-1 sm:mt-2 bavet-outline-text will-change-transform"
            >
              KHAKHRA IN THE OTHER.
            </motion.span>
            <motion.span
              style={{ x: beat1Line3X }}
              className="block mt-1 sm:mt-2 text-[#C33130] will-change-transform"
            >
              THAT&apos;S THE EAT HIT WAY.
            </motion.span>
          </h2>
        </motion.div>

        {/* BEAT 2: CENTRAL SINE-WAVE BANNER HEADLINE (BAVET FLAG RIPPLE) */}
        <motion.div
          ref={beat2Ref}
          style={{
            y: headlineY,
            opacity: headlineOpacity,
            scale: headlineScale,
          }}
          className="pt-14 pb-8 sm:pt-16 sm:pb-10 md:py-0 md:min-h-[64svh] w-full flex flex-col items-center justify-center text-center px-1 sm:px-4 pointer-events-none select-none will-change-transform"
        >
          <BavetWaveText
            line1="THE ULTIMATE"
            line2="CRUNCH"
            className="w-full max-w-[1240px] scale-[1.12] md:scale-100"
          />
        </motion.div>

        {/* BEAT 3: FINAL FLAVOUR CTA ("FIND YOUR CRUNCH") + INTERACTIVE FANNED DECK */}
        <motion.div
          ref={beat3Ref}
          style={{
            y: ctaY,
            opacity: ctaOpacity,
            scale: ctaScale,
          }}
          className="pt-4 pb-2 md:pt-8 md:pb-6 w-full flex flex-col items-center justify-center text-center px-4 select-none will-change-transform"
        >
              {/* Stacked high-impact Bavet poster lockup across mobile & desktop */}
              <h3 className="font-['Krisha',var(--font-bebas),Impact,sans-serif] uppercase tracking-tight leading-[0.86] text-center m-0 font-normal select-none pointer-events-none">
                <span className="block bavet-outline-text text-[clamp(2.5rem,11vw,3.6rem)] md:text-[clamp(3.2rem,5vw,5.2rem)]">
                  FIND YOUR
                </span>
                  <span className="block text-[#C33130] text-[clamp(4.1rem,18vw,5.6rem)] md:text-[clamp(5.2rem,9.2vw,9.4rem)] mt-0.5 md:mt-1">
                    CRUNCH
                  </span>
              </h3>

                  {/* Interactive 5-Plate Scroll-Fanned Arc (Mobile & Web) */}
                  <div className="w-full flex flex-col items-center mt-4 md:mt-8">
                    <div className="relative w-full max-w-[390px] md:max-w-[780px] lg:max-w-[1040px] h-[152px] md:h-[235px] lg:h-[285px]">
                      {FLAVOUR_PLATES.map((plate, index) => (
                        <FanPlate
                          key={plate.id}
                          plate={plate}
                          index={index}
                          spreadScale={fanSpreadScale}
                          archScale={fanArchScale}
                          beat3Smooth={beat3Smooth}
                          prefersReducedMotion={prefersReducedMotion}
                          isSelected={selectedFanIndex === index}
                          isHovered={hoveredFanIndex === index}
                          onSelect={() => setSelectedFanIndex(index)}
                          onHoverStart={() => {
                            setHoveredFanIndex(index);
                            setSelectedFanIndex(index);
                          }}
                          onHoverEnd={() => setHoveredFanIndex(null)}
                        />
                      ))}
                    </div>

                    {/* Active Flavour Editorial Readout */}
                      <div className="mt-2 md:mt-5 min-h-[48px] md:min-h-[64px] flex flex-col items-center justify-center px-4">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeFanPlate.id}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                            transition={{ duration: 0.22 }}
                            className="flex flex-col items-center text-center"
                          >
                              <span className="font-['Krisha',var(--font-bebas),Impact,sans-serif] text-[1.35rem] md:text-[2.1rem] tracking-wide uppercase text-[#C33130] leading-none">
                                {activeFanPlate.name}
                              </span>
                                <span className="mt-1 md:mt-1.5 text-xs md:text-sm font-medium tracking-wide text-[#6B5E52]">
                                  {activeFanPlate.desc}
                                </span>
                              </motion.div>
                            </AnimatePresence>
                          </div>
                      </div>
                    </motion.div>
                  </div>
                </section>
                );
}
