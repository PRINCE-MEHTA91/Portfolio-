"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

type OutlineShape = "pill" | "rounded" | "circle" | "oval";

interface LiquidShapeStrokeProps {
  shape?: OutlineShape;
  radius?: number;
  strokeWidth?: number;
  inset?: number;
  durationSec?: number;
  reverse?: boolean;
  className?: string;
}

/**
 * Shape-aware SVG liquid-glass stroke that wraps its parent element's
 * exact geometry (circle, oval, pill, or rounded rectangle) with a
 * continuous white/silver flowing highlight and soft glow.
 */
export const LiquidShapeStroke = ({
  shape = "pill",
  radius = 16,
  strokeWidth = 1.6,
  inset = 1,
  durationSec = 4.6,
  reverse = false,
  className = "",
}: LiquidShapeStrokeProps) => {
  const uid = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const parent = svgRef.current?.parentElement;
    if (!parent) return;

    const update = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize((prev) =>
          Math.abs(prev.w - rect.width) < 0.5 && Math.abs(prev.h - rect.height) < 0.5
            ? prev
            : { w: rect.width, h: rect.height }
        );
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  const gradId = `liq-grad-${uid}`;
  const glowId = `liq-glow-${uid}`;

  const w = size.w;
  const h = size.h;
  const innerW = Math.max(0, w - inset * 2);
  const innerH = Math.max(0, h - inset * 2);
  const rx =
    shape === "pill"
      ? innerH / 2
      : Math.min(radius, innerW / 2, innerH / 2);

  const renderGeometry = (
    extraProps: Omit<React.SVGProps<SVGGraphicsElement>, "ref">
  ) => {
    if (shape === "circle") {
      const r = Math.max(0, Math.min(innerW, innerH) / 2);
      return <circle cx={w / 2} cy={h / 2} r={r} pathLength={100} {...extraProps} />;
    }
    if (shape === "oval") {
      return (
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={innerW / 2}
          ry={innerH / 2}
          pathLength={100}
          {...extraProps}
        />
      );
    }
    return (
      <rect
        x={inset}
        y={inset}
        width={innerW}
        height={innerH}
        rx={rx}
        ry={rx}
        pathLength={100}
        {...extraProps}
      />
    );
  };

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox={w > 0 && h > 0 ? `0 0 ${w} ${h}` : undefined}
      className={`pointer-events-none absolute inset-0 w-full h-full overflow-visible ${className}`}
    >
      {w > 0 && h > 0 && (
        <>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="45%" stopColor="rgba(241,245,249,0.95)" />
              <stop offset="55%" stopColor="rgba(255,255,255,1)" />
              <stop offset="100%" stopColor="rgba(186,230,253,0.35)" />
            </linearGradient>
            <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle base glass rim following exact shape */}
          {renderGeometry({
            fill: "none",
            stroke: "rgba(226, 232, 240, 0.22)",
            strokeWidth: Math.max(0.8, strokeWidth - 0.6),
          })}

          {/* Primary flowing liquid-glass stroke */}
          {renderGeometry({
            fill: "none",
            stroke: `url(#${gradId})`,
            strokeWidth,
            strokeLinecap: "round",
            strokeDasharray: "22 78",
            filter: `url(#${glowId})`,
            className: reverse ? "liquid-stroke-flow-reverse" : "liquid-stroke-flow",
            style: { animationDuration: `${durationSec}s` },
          })}

          {/* Secondary subtle reflection glint on opposite side */}
          {renderGeometry({
            fill: "none",
            stroke: "rgba(255, 255, 255, 0.55)",
            strokeWidth: Math.max(0.9, strokeWidth - 0.4),
            strokeLinecap: "round",
            strokeDasharray: "8 92",
            strokeDashoffset: 50,
            className: reverse ? "liquid-stroke-flow-reverse" : "liquid-stroke-flow",
            style: {
              animationDuration: `${durationSec}s`,
              animationDelay: `-${durationSec / 2}s`,
            },
          })}
        </>
      )}
    </svg>
  );
};

interface LiquidTextStrokeProps {
  text: string;
  variant?: "gradient" | "blue";
  strokeWidth?: number;
  durationSec?: number;
  className?: string;
}

/**
 * Renders text with an animated white/silver liquid-glass outline stroke
 * that traces the actual glyph contours (no horizontal bars).
 */
export const LiquidTextStroke = ({
  text,
  variant = "gradient",
  strokeWidth = 1.25,
  durationSec = 6.2,
  className = "",
}: LiquidTextStrokeProps) => {
  const uid = useId().replace(/:/g, "");
  const textRef = useRef<SVGTextElement | null>(null);
  const [bbox, setBbox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    let active = true;

    const measure = () => {
      const node = textRef.current;
      if (!node || !active) return;
      try {
        const box = node.getBBox();
        if (box.width > 0 && box.height > 0) {
          setBbox({ x: box.x, y: box.y, w: box.width, h: box.height });
        }
      } catch {
        // Ignore measurement errors before SVG enters layout
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (textRef.current?.parentElement) {
      ro.observe(textRef.current.parentElement);
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      active = false;
      ro.disconnect();
    };
  }, [text]);

  const fillGradId = `liq-txt-fill-${uid}`;
  const strokeGradId = `liq-txt-stroke-${uid}`;
  const glowId = `liq-txt-glow-${uid}`;
  const pad = Math.max(4, strokeWidth * 3.5);

  const viewBox = bbox
    ? `${bbox.x - pad} ${bbox.y - pad} ${bbox.w + pad * 2} ${bbox.h + pad * 2}`
    : undefined;

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Accessible HTML text kept visible until SVG bbox measures */}
      <span className={bbox ? "sr-only" : variant === "gradient" ? "hero-gradient-text" : ""}>
        {text}
      </span>

      <svg
        aria-hidden="true"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className={`block overflow-visible select-none ${
          bbox ? "opacity-100 h-[1.18em] w-auto max-w-full" : "absolute opacity-0 pointer-events-none"
        }`}
      >
        <defs>
          {variant === "gradient" ? (
            <linearGradient id={fillGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6">
                <animate
                  attributeName="stop-color"
                  values="#3b82f6;#8b5cf6;#ec4899;#38bdf8;#3b82f6"
                  dur="9s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="50%" stopColor="#8b5cf6">
                <animate
                  attributeName="stop-color"
                  values="#8b5cf6;#ec4899;#38bdf8;#3b82f6;#8b5cf6"
                  dur="9s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%" stopColor="#ec4899">
                <animate
                  attributeName="stop-color"
                  values="#ec4899;#38bdf8;#3b82f6;#8b5cf6;#ec4899"
                  dur="9s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>
          ) : null}

          <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="45%" stopColor="rgba(241,245,249,0.92)" />
            <stop offset="55%" stopColor="rgba(255,255,255,1)" />
            <stop offset="100%" stopColor="rgba(186,230,253,0.42)" />
          </linearGradient>

          <filter id={glowId} x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Primary text fill (preserves readability & original colors) */}
        <text
          ref={textRef}
          x="0"
          y="0"
          fontSize="64"
          fontFamily="inherit"
          fontWeight="inherit"
          letterSpacing="inherit"
          fill={variant === "gradient" ? `url(#${fillGradId})` : "currentColor"}
        >
          {text}
        </text>

        {/* Soft base silver contour along actual glyph outlines */}
        <text
          x="0"
          y="0"
          fontSize="64"
          fontFamily="inherit"
          fontWeight="inherit"
          letterSpacing="inherit"
          fill="none"
          stroke="rgba(226, 232, 240, 0.16)"
          strokeWidth={Math.max(0.45, strokeWidth * 0.45)}
          strokeLinejoin="round"
        >
          {text}
        </text>

        {/* Flowing liquid-glass stroke tracing individual letter outlines */}
        <text
          x="0"
          y="0"
          fontSize="64"
          fontFamily="inherit"
          fontWeight="inherit"
          letterSpacing="inherit"
          fill="none"
          stroke={`url(#${strokeGradId})`}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="68 230"
          filter={`url(#${glowId})`}
          className="liquid-text-stroke-flow"
          style={{ animationDuration: `${durationSec}s` }}
        >
          {text}
        </text>
      </svg>
    </span>
  );
};
