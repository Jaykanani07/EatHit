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

    // High-resolution logical coordinate system
    const CANVAS_WIDTH = 2000;
    const CANVAS_HEIGHT = 900;
    const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;
    const scale = isSmallScreen ? 0.5 : 1;
    const pixelWidth = CANVAS_WIDTH * scale;
    const pixelHeight = CANVAS_HEIGHT * scale;

    canvas.width = pixelWidth;
    canvas.height = pixelHeight;

    // Offscreen buffer canvas matched 1:1 to display canvas pixels (4x less memory & no per-slice downscale on mobile)
    if (!bufferRef.current) {
      bufferRef.current = document.createElement("canvas");
    }
    const buffer = bufferRef.current;
    buffer.width = pixelWidth;
    buffer.height = pixelHeight;

    const bCtx = buffer.getContext("2d", { alpha: true });
    const renderCtx = canvas.getContext("2d");
    if (!bCtx || !renderCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isVisible = false;

    function drawSourceText() {
      if (!bCtx) return;
      bCtx.setTransform(scale, 0, 0, scale, 0, 0);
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

      if (reducedMotion || !isVisible) {
        renderCtx?.clearRect(0, 0, pixelWidth, pixelHeight);
        renderCtx?.drawImage(buffer, 0, 0);
      }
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

    if (reducedMotion) return;

    // Continuous Sine-Wave (Flag-Ripple) Text Distortion Parameters
    let time = 0;
    let lastTime = 0;
    const sliceWidth = isSmallScreen ? 5 : 3; // 1:1 pixel blit on half-res mobile buffer (~200 calls)
    const amplitudeY = 18 * scale; // Vertical wave displacement (flag ripple)
    const amplitudeScale = 0.038; // 3D depth expansion/contraction
    const frequency = 0.005 / scale; // Wave width matching logical 2000px coordinate space
    const radPerSec = 1.8; // 0.03 * 60fps

    function renderWave(now: number) {
      if (!isVisible || !canvas || !buffer || !renderCtx) {
        animRef.current = null;
        return;
      }

      // Cap mobile ProMotion (120Hz) canvas repaints to ~60fps
      if (isSmallScreen && lastTime && now - lastTime < 15) {
        animRef.current = requestAnimationFrame(renderWave);
        return;
      }

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      renderCtx.clearRect(0, 0, pixelWidth, pixelHeight);

      for (let x = 0; x < pixelWidth; x += sliceWidth) {
        const phase = x * frequency + time;
        const yOffset = Math.sin(phase) * amplitudeY;
        const scaleY = 1 + Math.cos(phase) * amplitudeScale;

        const destHeight = pixelHeight * scaleY;
        const destY = (pixelHeight - destHeight) / 2 + yOffset;

        renderCtx.drawImage(
          buffer,
          x,
          0,
          sliceWidth,
          pixelHeight, // Source vertical slice
          x,
          destY,
          sliceWidth,
          destHeight // Warped destination slice
        );
      }

      time += radPerSec * dt;
      animRef.current = requestAnimationFrame(renderWave);
    }

    const startLoop = () => {
      if (!isVisible && animRef.current === null) {
        isVisible = true;
        lastTime = 0;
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
