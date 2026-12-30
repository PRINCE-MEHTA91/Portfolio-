"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Snowflake } from "lucide-react";

interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  sticky: boolean;
}

interface IceDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  length: number;
}

type ShelfKind = "card" | "text" | "component";

interface ShelfState {
  key: string;
  el: Element;
  kind: ShelfKind;
  bins: Float32Array;
  left: number;
  right: number;
  top: number;
  width: number;
  maxHeight: number;
  stickChance: number;
}

interface WinterSnowProps {
  theme?: string;
}

const BOTTOM_BIN_WIDTH = 10;
const SHELF_BIN_WIDTH = 12;
const MAX_ICE_DROPS = 64;
const FULL_THRESHOLD = 0.9;

function smoothDeposit(bins: Float32Array, index: number, amount: number, maxH: number) {
  const len = bins.length;
  if (len === 0) return;

  const clamped = Math.max(0, Math.min(len - 1, index));
  bins[clamped] = Math.min(maxH, bins[clamped] + amount);

  if (clamped > 0) {
    bins[clamped - 1] = Math.min(maxH, bins[clamped - 1] + amount * 0.55);
  }
  if (clamped < len - 1) {
    bins[clamped + 1] = Math.min(maxH, bins[clamped + 1] + amount * 0.55);
  }
  if (clamped > 1) {
    bins[clamped - 2] = Math.min(maxH, bins[clamped - 2] + amount * 0.22);
  }
  if (clamped < len - 2) {
    bins[clamped + 2] = Math.min(maxH, bins[clamped + 2] + amount * 0.22);
  }
}

function relaxBins(bins: Float32Array, pass = 0.12) {
  for (let i = 1; i < bins.length - 1; i++) {
    const avg = (bins[i - 1] + bins[i + 1]) * 0.5;
    if (bins[i] > avg + 1.2) {
      const diff = (bins[i] - avg) * pass;
      bins[i] -= diff;
      bins[i - 1] += diff * 0.5;
      bins[i + 1] += diff * 0.5;
    }
  }
}

function createFlake(width: number, height: number, scatterY: boolean): SnowflakeParticle {
  const radius = 1.2 + Math.random() * 2.4;
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -8 - Math.random() * 40,
    radius,
    speedY: 0.55 + radius * 0.42 + Math.random() * 0.35,
    swayAmp: 0.3 + Math.random() * 0.65,
    swayFreq: 0.008 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.5,
    sticky: Math.random() < 0.72,
  };
}

function drawSmoothDrift(
  ctx: CanvasRenderingContext2D,
  bins: Float32Array,
  startX: number,
  endX: number,
  baseY: number,
  isDark: boolean,
  isShelf: boolean
) {
  const len = bins.length;
  if (len < 2) return;

  let hasSnow = false;
  let peak = 0;
  for (let i = 0; i < len; i++) {
    if (bins[i] > 0.35) {
      hasSnow = true;
      if (bins[i] > peak) peak = bins[i];
    }
  }
  if (!hasSnow) return;

  ctx.beginPath();
  ctx.moveTo(startX, baseY + (isShelf ? 2 : 0));

  for (let i = 0; i < len; i++) {
    const x = startX + (i / (len - 1)) * (endX - startX);
    const y = baseY - bins[i];
    if (i === 0) {
      ctx.lineTo(x, isShelf ? baseY : y);
    } else {
      const prevX = startX + ((i - 1) / (len - 1)) * (endX - startX);
      const prevY = i - 1 === 0 && isShelf ? baseY : baseY - bins[i - 1];
      const midX = (prevX + x) * 0.5;
      const midY = (prevY + (i === len - 1 && isShelf ? baseY : y)) * 0.5;
      ctx.quadraticCurveTo(prevX, prevY, midX, midY);
    }
  }

  ctx.lineTo(endX, baseY + (isShelf ? 2 : 0));
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, baseY - peak, 0, baseY + 2);
  if (isDark) {
    grad.addColorStop(0, "rgba(248, 250, 252, 0.94)");
    grad.addColorStop(0.55, "rgba(226, 232, 240, 0.86)");
    grad.addColorStop(1, "rgba(186, 206, 230, 0.78)");
  } else {
    grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    grad.addColorStop(0.6, "rgba(224, 242, 254, 0.88)");
    grad.addColorStop(1, "rgba(186, 230, 253, 0.78)");
  }

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = isShelf ? 0.9 : 1.2;
  ctx.strokeStyle = isDark
    ? "rgba(255, 255, 255, 0.55)"
    : "rgba(148, 163, 184, 0.45)";
  ctx.stroke();
}

function drawLeftCornerIceFlow(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  snowAmount: number,
  dripProgress: number,
  isDark: boolean,
  kind: ShelfKind
) {
  const kindFactor = kind === "card" ? 1 : kind === "text" ? 0.62 : 0.72;
  const scale = Math.min(1.25, (0.65 + snowAmount / 10) * kindFactor);
  const icicleLen = (9 + dripProgress * 9) * scale;
  const lipWidth = 10 * scale;

  // Translucent overhanging ice tongue curling off the left corner
  ctx.beginPath();
  ctx.moveTo(cornerX + lipWidth, cornerY - 1);
  ctx.quadraticCurveTo(cornerX - 1, cornerY - 1, cornerX - 2, cornerY + 4 * scale);
  ctx.quadraticCurveTo(cornerX - 2.5, cornerY + icicleLen * 0.72, cornerX - 0.5, cornerY + icicleLen);
  ctx.quadraticCurveTo(cornerX + 2.2, cornerY + icicleLen * 0.65, cornerX + 2.8, cornerY + 4.5 * scale);
  ctx.quadraticCurveTo(cornerX + 4.5, cornerY + 1, cornerX + lipWidth, cornerY - 1);
  ctx.closePath();

  const iceGrad = ctx.createLinearGradient(cornerX, cornerY, cornerX, cornerY + icicleLen);
  if (isDark) {
    iceGrad.addColorStop(0, "rgba(241, 245, 249, 0.92)");
    iceGrad.addColorStop(0.5, "rgba(186, 230, 253, 0.78)");
    iceGrad.addColorStop(1, "rgba(125, 211, 252, 0.55)");
  } else {
    iceGrad.addColorStop(0, "rgba(255, 255, 255, 0.94)");
    iceGrad.addColorStop(0.5, "rgba(186, 230, 253, 0.85)");
    iceGrad.addColorStop(1, "rgba(56, 189, 248, 0.62)");
  }
  ctx.fillStyle = iceGrad;
  ctx.fill();

  ctx.lineWidth = 0.75;
  ctx.strokeStyle = isDark
    ? "rgba(224, 242, 254, 0.65)"
    : "rgba(56, 189, 248, 0.45)";
  ctx.stroke();

  // Swelling droplet at the tip just before releasing
  if (dripProgress > 0.35) {
    const dropR = (1.1 + (dripProgress - 0.35) * 2.1) * scale;
    const dropY = cornerY + icicleLen + dropR * 0.65;
    ctx.beginPath();
    ctx.arc(cornerX - 0.5, dropY, dropR, 0, Math.PI * 2);
    ctx.fillStyle = isDark
      ? "rgba(186, 230, 253, 0.88)"
      : "rgba(56, 189, 248, 0.72)";
    ctx.fill();
  }
}

function drawIceDrop(
  ctx: CanvasRenderingContext2D,
  drop: IceDrop,
  isDark: boolean
) {
  ctx.save();
  ctx.translate(drop.x, drop.y);
  ctx.rotate(Math.atan2(drop.vx, Math.max(0.1, drop.vy)) * -0.5);

  ctx.beginPath();
  ctx.moveTo(0, -drop.length);
  ctx.quadraticCurveTo(drop.radius * 1.15, -drop.radius * 0.2, 0, drop.radius * 1.25);
  ctx.quadraticCurveTo(-drop.radius * 1.15, -drop.radius * 0.2, 0, -drop.length);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -drop.length, 0, drop.radius * 1.25);
  if (isDark) {
    grad.addColorStop(0, `rgba(224, 242, 254, ${drop.alpha * 0.18})`);
    grad.addColorStop(0.65, `rgba(186, 230, 253, ${drop.alpha * 0.78})`);
    grad.addColorStop(1, `rgba(248, 250, 252, ${drop.alpha})`);
  } else {
    grad.addColorStop(0, `rgba(125, 211, 252, ${drop.alpha * 0.15})`);
    grad.addColorStop(0.65, `rgba(56, 189, 248, ${drop.alpha * 0.7})`);
    grad.addColorStop(1, `rgba(14, 165, 233, ${drop.alpha * 0.88})`);
  }

  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

const WinterSnow = ({ theme = "dark" }: WinterSnowProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDarkRef = useRef(theme !== "light");
  const activeRef = useRef(true);
  const drainingRef = useRef(false);
  const hasSnowRef = useRef(false);
  const shelfBinsMapRef = useRef<WeakMap<Element, Map<string, Float32Array>>>(new WeakMap());
  const shelfDripMapRef = useRef<WeakMap<Element, Map<string, number>>>(new WeakMap());
  const bottomBinsRef = useRef<Float32Array>(new Float32Array(0));
  const flakesRef = useRef<SnowflakeParticle[]>([]);
  const iceDropsRef = useRef<IceDrop[]>([]);
  const shelvesRef = useRef<ShelfState[]>([]);
  const shelvesDirtyRef = useRef(true);

  const [isActive, setIsActive] = useState(true);
  const [isFull, setIsFull] = useState(false);
  const [hasSnow, setHasSnow] = useState(false);

  useEffect(() => {
    isDarkRef.current = theme !== "light";
  }, [theme]);

  const clearAllSnow = useCallback(() => {
    bottomBinsRef.current.fill(0);
    shelvesRef.current.forEach((shelf) => shelf.bins.fill(0));
    shelfBinsMapRef.current = new WeakMap();
    shelfDripMapRef.current = new WeakMap();
    iceDropsRef.current = [];
    shelvesDirtyRef.current = true;
    hasSnowRef.current = false;
    drainingRef.current = false;
    setHasSnow(false);
    setIsFull(false);
  }, []);

  const handleToggle = () => {
    if (!isActive) {
      if (isFull) {
        clearAllSnow();
      }
      drainingRef.current = false;
      activeRef.current = true;
      setIsActive(true);
    } else {
      activeRef.current = false;
      drainingRef.current = false;
      setIsActive(false);
    }
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      activeRef.current = false;
      setIsActive(false);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let maxBottomHeight = Math.min(52, Math.max(32, Math.round(height * 0.065)));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;

      const prevBins = bottomBinsRef.current;
      const nextBinCount = Math.max(20, Math.ceil(nextWidth / BOTTOM_BIN_WIDTH));
      const nextBins = new Float32Array(nextBinCount);

      if (prevBins.length > 0) {
        for (let i = 0; i < nextBinCount; i++) {
          const srcIdx = Math.floor((i / nextBinCount) * prevBins.length);
          nextBins[i] = prevBins[srcIdx];
        }
      }

      width = nextWidth;
      height = nextHeight;
      maxBottomHeight = Math.min(52, Math.max(32, Math.round(height * 0.065)));
      bottomBinsRef.current = nextBins;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(130, Math.max(54, Math.floor(width / 12)));
      if (flakesRef.current.length === 0) {
        flakesRef.current = Array.from({ length: targetCount }, () =>
          createFlake(width, height, true)
        );
      } else if (flakesRef.current.length < targetCount) {
        while (flakesRef.current.length < targetCount) {
          flakesRef.current.push(createFlake(width, height, true));
        }
      } else if (flakesRef.current.length > targetCount) {
        flakesRef.current.length = targetCount;
      }

      shelvesDirtyRef.current = true;
    };

    const getOrCreateBins = (el: Element, key: string, shelfWidth: number) => {
      let byKey = shelfBinsMapRef.current.get(el);
      if (!byKey) {
        byKey = new Map();
        shelfBinsMapRef.current.set(el, byKey);
      }

      const binCount = Math.max(6, Math.ceil(shelfWidth / SHELF_BIN_WIDTH));
      let bins = byKey.get(key);
      if (!bins || bins.length !== binCount) {
        const updated = new Float32Array(binCount);
        if (bins && bins.length > 0) {
          for (let b = 0; b < binCount; b++) {
            updated[b] = bins[Math.floor((b / binCount) * bins.length)];
          }
        }
        bins = updated;
        byKey.set(key, bins);
      }
      return bins;
    };

    const isElementVisible = (el: Element, minW: number, minH: number) => {
      if (
        el.closest('[aria-hidden="true"]') ||
        el.closest("nav") ||
        el.closest("[data-winter-control]")
      ) {
        return null;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width < minW || rect.height < minH) return null;
      if (rect.top < 52 || rect.top > height - 38) return null;

      const style = window.getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) < 0.5
      ) {
        return null;
      }

      return rect;
    };

    const refreshShelves = () => {
      const nextShelves: ShelfState[] = [];

      // Keep snow accumulation cleanly on card/container top edges only
      // (avoid flat horizontal bars across text, circular avatars, and pill buttons).
      const cards = document.querySelectorAll(
        'section [class*="rounded-3xl"], section [class*="rounded-2xl"], footer'
      );
      for (let i = 0; i < cards.length && nextShelves.length < 16; i++) {
        const el = cards[i];
        const rect = isElementVisible(el, 160, 56);
        if (!rect) continue;

        const inset = el.tagName === "FOOTER" ? 4 : 14;
        const left = rect.left + inset;
        const right = rect.right - inset;
        const shelfWidth = right - left;
        if (shelfWidth < 110) continue;

        const key = "card";
        nextShelves.push({
          key,
          el,
          kind: "card",
          bins: getOrCreateBins(el, key, shelfWidth),
          left,
          right,
          top: rect.top,
          width: shelfWidth,
          maxHeight: el.tagName === "FOOTER" ? 8 : 12,
          stickChance: 0.34,
        });
      }

      shelvesRef.current = nextShelves;
      shelvesDirtyRef.current = false;
    };

    const onScroll = () => {
      shelvesDirtyRef.current = true;
    };

    let tabVisible = !document.hidden;
    const onVisibility = () => {
      tabVisible = !document.hidden;
      lastTime = performance.now();
    };

    resize();
    refreshShelves();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    let lastTime = performance.now();
    let tick = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!tabVisible) return;

      const dt = Math.min(2.2, Math.max(0.5, (now - lastTime) / 16.667));
      lastTime = now;
      tick += 1;

      if (shelvesDirtyRef.current || tick % 24 === 0) {
        refreshShelves();
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = isDarkRef.current;
      const bottomBins = bottomBinsRef.current;
      const shelves = shelvesRef.current;
      const flakes = flakesRef.current;

      // Update falling snowflakes when active or draining remaining flakes
      const shouldMove = activeRef.current || drainingRef.current;
      let anyVisibleFlake = false;

      if (shouldMove) {
        let depositedThisFrame = false;

        for (let i = 0; i < flakes.length; i++) {
          const flake = flakes[i];
          if (flake.y > height + 20) {
            if (!drainingRef.current) {
              Object.assign(flake, createFlake(width, height, false));
              anyVisibleFlake = true;
            }
            continue;
          }

          anyVisibleFlake = true;
          const prevY = flake.y;
          flake.phase += flake.swayFreq * dt;
          flake.x += Math.sin(flake.phase) * flake.swayAmp * dt;
          flake.y += flake.speedY * dt;

          if (flake.x < -10) flake.x = width + 8;
          if (flake.x > width + 10) flake.x = -8;

          let landed = false;

          // Check cards, text headings & component ledges first
          if (flake.sticky && prevY >= 0) {
            for (let s = 0; s < shelves.length; s++) {
              const shelf = shelves[s];
              if (flake.x >= shelf.left && flake.x <= shelf.right) {
                const ratio = (flake.x - shelf.left) / shelf.width;
                const binIdx = Math.min(
                  shelf.bins.length - 1,
                  Math.max(0, Math.floor(ratio * shelf.bins.length))
                );
                const surfaceY = shelf.top - shelf.bins[binIdx];
                if (prevY <= surfaceY + 2.5 && flake.y >= surfaceY) {
                  if (Math.random() > shelf.stickChance) {
                    continue;
                  }
                  if (shelf.bins[binIdx] < shelf.maxHeight) {
                    const depositScale = shelf.kind === "card" ? 0.5 : 0.36;
                    smoothDeposit(
                      shelf.bins,
                      binIdx,
                      flake.radius * depositScale,
                      shelf.maxHeight
                    );
                    depositedThisFrame = true;
                  }
                  if (drainingRef.current) {
                    flake.y = height + 40;
                  } else {
                    Object.assign(flake, createFlake(width, height, false));
                  }
                  landed = true;
                  break;
                }
              }
            }
          }

          if (landed) continue;

          // Check bottom viewport snowdrift
          const bottomIdx = Math.min(
            bottomBins.length - 1,
            Math.max(0, Math.floor((flake.x / width) * bottomBins.length))
          );
          const bottomSurfaceY = height - bottomBins[bottomIdx];
          if (flake.y >= bottomSurfaceY) {
            if (bottomBins[bottomIdx] < maxBottomHeight) {
              smoothDeposit(bottomBins, bottomIdx, flake.radius * 0.55, maxBottomHeight);
              depositedThisFrame = true;
            }
            if (drainingRef.current) {
              flake.y = height + 40;
            } else {
              Object.assign(flake, createFlake(width, height, false));
            }
          }
        }

        if (depositedThisFrame) {
          relaxBins(bottomBins, 0.14);
          for (let s = 0; s < shelves.length; s++) {
            relaxBins(shelves[s].bins, 0.16);
          }

          if (!hasSnowRef.current) {
            hasSnowRef.current = true;
            setHasSnow(true);
          }
        }

        // Auto-stop once the bottom snowdrift reaches overload threshold
        if (tick % 30 === 0 && activeRef.current && !drainingRef.current && bottomBins.length > 0) {
          let sum = 0;
          for (let i = 0; i < bottomBins.length; i++) {
            sum += bottomBins[i];
          }
          const avgFill = sum / (bottomBins.length * maxBottomHeight);
          if (avgFill >= FULL_THRESHOLD) {
            drainingRef.current = true;
            activeRef.current = false;
            setIsActive(false);
            setIsFull(true);
          }
        }

        if (drainingRef.current && !anyVisibleFlake) {
          drainingRef.current = false;
        }
      }

      // Draw snow accumulated along visible section/card top edges + left-corner ice flow
      const iceDrops = iceDropsRef.current;
      const canSpawnIce = activeRef.current;

      for (let s = 0; s < shelves.length; s++) {
        const shelf = shelves[s];
        drawSmoothDrift(
          ctx,
          shelf.bins,
          shelf.left,
          shelf.right,
          shelf.top + 1,
          isDark,
          true
        );

        const edgeSnow = Math.max(
          shelf.bins[0] ?? 0,
          shelf.bins[1] ?? 0,
          shelf.bins[2] ?? 0
        );
        const minEdgeForDrip = shelf.kind === "card" ? 1.8 : 1.4;
        if (edgeSnow >= minEdgeForDrip) {
          let dripMap = shelfDripMapRef.current.get(shelf.el);
          if (!dripMap) {
            dripMap = new Map();
            shelfDripMapRef.current.set(shelf.el, dripMap);
          }

          let dripProgress = dripMap.get(shelf.key) ?? Math.random() * 0.7;
          if (canSpawnIce) {
            const flowSpeed =
              (shelf.kind === "card" ? 0.0055 : 0.0045) +
              Math.min(0.009, edgeSnow * 0.00075);
            dripProgress += flowSpeed * dt;
            if (dripProgress >= 1) {
              dripProgress = 0;
              if (iceDrops.length < MAX_ICE_DROPS) {
                const isCard = shelf.kind === "card";
                const r = isCard
                  ? 1.8 + Math.random() * 1.3
                  : 1.2 + Math.random() * 0.9;
                iceDrops.push({
                  x: shelf.left - 1,
                  y: shelf.top + (isCard ? 14 : 9),
                  vx: -0.22 - Math.random() * 0.3,
                  vy: 0.65 + Math.random() * 0.4,
                  radius: r,
                  alpha: (isCard ? 0.74 : 0.62) + Math.random() * 0.2,
                  length: isCard ? 8 + Math.random() * 7 : 5 + Math.random() * 5,
                });
              }
            }
            dripMap.set(shelf.key, dripProgress);
          }

          drawLeftCornerIceFlow(
            ctx,
            shelf.left,
            shelf.top + 1,
            edgeSnow,
            dripProgress,
            isDark,
            shelf.kind
          );
        }
      }

      // Draw bottom viewport snowdrift
      drawSmoothDrift(
        ctx,
        bottomBins,
        0,
        width,
        height,
        isDark,
        false
      );

      // Update & draw flowing ice droplets falling from left corners
      for (let i = iceDrops.length - 1; i >= 0; i--) {
        const drop = iceDrops[i];
        drop.vy += 0.085 * dt;
        drop.vx *= Math.pow(0.96, dt);
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        drop.length = Math.min(18, drop.length + 0.14 * dt);

        const bottomIdx = Math.min(
          bottomBins.length - 1,
          Math.max(0, Math.floor((drop.x / width) * bottomBins.length))
        );
        const bottomSurfaceY = height - bottomBins[bottomIdx];

        if (drop.y >= bottomSurfaceY || drop.y > height + 20) {
          if (drop.y >= bottomSurfaceY && bottomBins[bottomIdx] < maxBottomHeight) {
            smoothDeposit(bottomBins, bottomIdx, drop.radius * 0.2, maxBottomHeight);
          }
          iceDrops.splice(i, 1);
          continue;
        }

        drawIceDrop(ctx, drop, isDark);
      }

      // Draw active snowflakes
      if (activeRef.current || drainingRef.current) {
        for (let i = 0; i < flakes.length; i++) {
          const flake = flakes[i];
          if (flake.y < -20 || flake.y > height + 10) continue;

          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(241, 245, 249, ${flake.alpha})`
            : `rgba(125, 165, 212, ${flake.alpha * 0.8})`;
          ctx.fill();
        }
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none"
      />

      {/* Compact bottom-right winter effect control */}
      <div
        data-winter-control="true"
        className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-slate-300/70 dark:border-slate-700/80 shadow-lg px-2 py-1.5"
      >
        <button
          type="button"
          onClick={handleToggle}
          aria-label={isActive ? "Stop snowfall" : isFull ? "Restart snowfall" : "Start snowfall"}
          aria-pressed={isActive}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
        >
          <Snowflake
            className={`w-3.5 h-3.5 text-sky-500 ${isActive ? "motion-safe:animate-spin" : ""}`}
            style={isActive ? { animationDuration: "8s" } : undefined}
            aria-hidden="true"
          />
          {isActive ? (
            <>
              <Pause className="w-3 h-3" aria-hidden="true" />
              <span>Stop Snow</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" aria-hidden="true" />
              <span>{isFull ? "Snow Full · Restart" : "Start Snow"}</span>
            </>
          )}
        </button>

        {hasSnow && (
          <button
            type="button"
            onClick={clearAllSnow}
            aria-label="Clear accumulated snow"
            title="Clear snow"
            className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
};

export default WinterSnow;
