"use client";

import React, { useRef, useEffect } from "react";

interface BavetWaveTextProps {
  className?: string;
  style?: React.CSSProperties;
  line1?: string;
  line2?: string;
}

export default function BavetWaveText({
  className = "",
  style = {},
  line1 = "THE ULTIMATE",
  line2 = "CRUNCH",
}: BavetWaveTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufferRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // High-resolution canvas coordinate system
    const CANVAS_WIDTH = 2000;
    const CANVAS_HEIGHT = 900;

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Offscreen buffer canvas to hold unwarped crisp vector text
    if (!bufferRef.current) {
      bufferRef.current = document.createElement("canvas");
    }
    const buffer = bufferRef.current;
    buffer.width = CANVAS_WIDTH;
    buffer.height = CANVAS_HEIGHT;

    const bCtx = buffer.getContext("2d", { alpha: true });
    const renderCtx = canvas.getContext("2d");
    if (!bCtx || !renderCtx) return;

    function drawSourceText() {
      if (!bCtx) return;
      bCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      bCtx.textAlign = "center";
      bCtx.textBaseline = "middle";

      // Bake the soft drop-shadow once into the offscreen buffer instead of
      // running a CSS filter: drop-shadow across 2000x900 every animation frame.
      bCtx.shadowColor = "rgba(195, 49, 48, 0.12)";
      bCtx.shadowBlur = 32;
      bCtx.shadowOffsetX = 0;
      bCtx.shadowOffsetY = 16;

      // IMPORTANT: Standard CSS font string ONLY. Never include var(--...) in canvas font.
      bCtx.font = 'normal 290px "Krisha", "Bebas Neue", "Anton", Impact, sans-serif';

      try {
        bCtx.letterSpacing = "6px";
      } catch {
        // letterSpacing fallback for older browsers
      }

      const cx = CANVAS_WIDTH / 2;
      const yTop = 320;
      const yBottom = 590;

      // Top Line: Hollow Outline ("THE ULTIMATE") with crisp, bold red border line matching Bavet
      bCtx.lineWidth = 4.2;
      bCtx.strokeStyle = "#C33130";
      bCtx.lineJoin = "miter";
      bCtx.miterLimit = 2;
      bCtx.strokeText(line1, cx, yTop);

      // Bottom Line: Solid Fill ("CRUNCH") matching Bavet
      bCtx.fillStyle = "#C33130";
      bCtx.fillText(line2, cx, yBottom);
    }

    // Initial draw
    drawSourceText();

    // 1. Explicitly load Krisha font into document.fonts to ensure immediate vector rendering
    if (typeof window !== "undefined" && typeof FontFace !== "undefined") {
      try {
        const krishaFont = new FontFace(
          "Krisha",
          "url(/images/bavet/Krisha-Regular.woff2)"
        );
        krishaFont.load().then((font) => {
          document.fonts.add(font);
          drawSourceText();
        }).catch(() => {
          // Fallback font already rendered
        });
      } catch {
        // Fallback for browsers without FontFace constructor
      }
    }

    // 2. Redraw as soon as all fonts are ready in the document
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        drawSourceText();
      });
    }

    // Continuous Sine-Wave (Flag-Ripple) Text Distortion Parameters
    let time = 0;
    const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;
    const sliceWidth = isSmallScreen ? 6 : 3; // Visually identical ripple with 3x fewer drawImage calls on mobile
    const amplitudeY = 18; // Vertical wave displacement (flag ripple)
    const amplitudeScale = 0.038; // 3D depth expansion/contraction
    const frequency = 0.005; // Wave width across the letters
    const speed = 0.03; // Smooth continuous waving banner motion
    let isVisible = false;

    function renderWave() {
      if (!isVisible || !canvas || !buffer || !renderCtx) {
        animRef.current = null;
        return;
      }

      renderCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      for (let x = 0; x < CANVAS_WIDTH; x += sliceWidth) {
        const wave = Math.sin(x * frequency + time);
        const yOffset = wave * amplitudeY;
        const scaleY = 1 + Math.cos(x * frequency + time) * amplitudeScale;

        const destHeight = CANVAS_HEIGHT * scaleY;
        const destY = (CANVAS_HEIGHT - destHeight) / 2 + yOffset;

        renderCtx.drawImage(
          buffer,
          x,
          0,
          sliceWidth,
          CANVAS_HEIGHT, // Source vertical slice
          x,
          destY,
          sliceWidth,
          destHeight // Warped destination slice
        );
      }

      time += speed;
      animRef.current = requestAnimationFrame(renderWave);
    }

    const startLoop = () => {
      if (!isVisible && animRef.current === null) {
        isVisible = true;
        animRef.current = requestAnimationFrame(renderWave);
      }
    };

    const stopLoop = () => {
      isVisible = false;
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };

    // Only run the canvas wave loop while the canvas is actually visible in the viewport
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      stopLoop();
    };
  }, [line1, line2]);

  return (
    <div
      className={`relative w-full flex items-center justify-center pointer-events-none select-none ${className}`}
      style={style}
    >
      {/* Screen reader & SEO accessibility */}
      <h2 className="sr-only">
        {line1} {line2}
      </h2>

      {/* 2D Canvas centered dead in the middle without asymmetric tilting */}
      <canvas
        ref={canvasRef}
        className="w-full max-w-[1240px] h-auto"
        style={{
          aspectRatio: "2000 / 900",
          transform: "none",
        }}
      />
    </div>
  );
}
