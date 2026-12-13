"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import {
  NEURAL_EDGES,
  NEURAL_LAYERS,
  NODE_LOOKUP,
  getConnectedNodeIds,
  type LayerId,
} from "@/lib/skills-network";

interface Point {
  x: number;
  y: number;
}

interface ComputedEdge {
  id: string;
  source: string;
  target: string;
  path: string;
  color: string;
  targetColor: string;
  ambientPulse: boolean;
  durationSec: number;
  beginSec: number;
}

const buildBezierPath = (a: Point, b: Point): string => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const cx = dx * 0.52;
    return `M ${a.x} ${a.y} C ${a.x + cx} ${a.y}, ${b.x - cx} ${b.y}, ${b.x} ${b.y}`;
  }
  const cy = dy * 0.52;
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + cy}, ${b.x} ${b.y - cy}, ${b.x} ${b.y}`;
};

const CONNECTION_COUNT_BY_NODE: Record<string, number> = Object.fromEntries(
  Object.keys(NODE_LOOKUP).map((id) => [id, getConnectedNodeIds(id).size - 1])
);

const Skills = () => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isNetworkVisible = useInView(canvasRef, { amount: "some" });

  const [positions, setPositions] = useState<Record<string, Point>>({});
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeLayerId, setActiveLayerId] = useState<LayerId | null>(null);
  const [rippleNodeId, setRippleNodeId] = useState<string | null>(null);
  const rippleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const measureNodes = useCallback(() => {
    const container = canvasRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    if (containerRect.width === 0 || containerRect.height === 0) return;

    const nextPositions: Record<string, Point> = {};
    for (const [id, el] of Object.entries(nodeRefs.current)) {
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      nextPositions[id] = {
        x: rect.left - containerRect.left + rect.width / 2,
        y: rect.top - containerRect.top + rect.height / 2,
      };
    }

    setCanvasSize({ width: containerRect.width, height: containerRect.height });
    setPositions(nextPositions);
  }, []);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const rafId = requestAnimationFrame(measureNodes);
    const observer = new ResizeObserver(() => {
      requestAnimationFrame(measureNodes);
    });
    observer.observe(container);
    window.addEventListener("resize", measureNodes);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", measureNodes);
    };
  }, [measureNodes]);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
    };
  }, []);

  const focusedNodeId = hoveredNodeId ?? selectedNodeId;

  const connectedNodes = useMemo(() => {
    if (!focusedNodeId) return null;
    return getConnectedNodeIds(focusedNodeId);
  }, [focusedNodeId]);

  const computedEdges = useMemo<ComputedEdge[]>(() => {
    return NEURAL_EDGES.reduce<ComputedEdge[]>((acc, edge, index) => {
      const a = positions[edge.source];
      const b = positions[edge.target];
      if (!a || !b) return acc;

      const sourceInfo = NODE_LOOKUP[edge.source];
      const targetInfo = NODE_LOOKUP[edge.target];
      if (!sourceInfo || !targetInfo) return acc;

      acc.push({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        path: buildBezierPath(a, b),
        color: sourceInfo.layer.accentHex,
        targetColor: targetInfo.layer.accentHex,
        ambientPulse: Boolean(edge.ambientPulse),
        durationSec: 3.1 + (index % 5) * 0.35,
        beginSec: (index % 7) * 0.4,
      });
      return acc;
    }, []);
  }, [positions]);

  const activeNodeInfo = focusedNodeId ? NODE_LOOKUP[focusedNodeId] : null;
  const activeNodeConnections = useMemo(() => {
    if (!focusedNodeId) return [];
    const neighbors = getConnectedNodeIds(focusedNodeId);
    neighbors.delete(focusedNodeId);
    return Array.from(neighbors)
      .map((id) => NODE_LOOKUP[id])
      .filter(Boolean);
  }, [focusedNodeId]);

  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveLayerId(null);
    setSelectedNodeId((prev) => (prev === nodeId ? null : nodeId));
    setRippleNodeId(nodeId);
    if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
    rippleTimerRef.current = setTimeout(() => setRippleNodeId(null), 650);
  };

  const handleLayerToggle = (layerId: LayerId, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNodeId(null);
    setActiveLayerId((prev) => (prev === layerId ? null : layerId));
  };

  const clearSelection = () => {
    setSelectedNodeId(null);
    setActiveLayerId(null);
  };

  const isEdgeHighlighted = (edge: ComputedEdge): boolean => {
    if (focusedNodeId) {
      return edge.source === focusedNodeId || edge.target === focusedNodeId;
    }
    if (activeLayerId) {
      return (
        NODE_LOOKUP[edge.source]?.layerId === activeLayerId ||
        NODE_LOOKUP[edge.target]?.layerId === activeLayerId
      );
    }
    return false;
  };

  const isNodeHighlighted = (nodeId: string, layerId: LayerId): boolean => {
    if (connectedNodes) return connectedNodes.has(nodeId);
    if (activeLayerId) return layerId === activeLayerId;
    return true;
  };

  const hasActiveFilter = Boolean(focusedNodeId || activeLayerId);

  return (
    <section id="skills" className="py-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Technical{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Skills
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
            An interactive neural architecture mapping my languages, full-stack
            frameworks, AI/ML stack, and core computer science foundations.
          </p>
        </motion.div>

        {/* Neural Network Canvas Container */}
        <div
          onClick={clearSelection}
          className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/20 dark:border-white/10"
          style={{
            background:
              "linear-gradient(145deg, #0b1020 0%, #12182d 50%, #0d1324 100%)",
          }}
        >
          {/* Subtle neural dot-grid background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(148, 163, 184, 0.2) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div
            className="absolute -top-28 -left-28 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-28 -right-28 w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(147, 51, 234, 0.14) 0%, transparent 70%)",
            }}
          />

          {/* Top Bar: Layer Filter Pills */}
          <div className="relative z-20 px-4 sm:px-6 pt-5 pb-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {NEURAL_LAYERS.map((layer) => {
                const isSelectedLayer = activeLayerId === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={(e) => handleLayerToggle(layer.id, e)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      isSelectedLayer
                        ? "bg-white/15 border-white/40 text-white shadow-sm"
                        : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: layer.accentHex,
                        boxShadow: `0 0 8px ${layer.accentHex}`,
                      }}
                    />
                    <span className="hidden sm:inline">
                      L{layer.index}: {layer.label}
                    </span>
                    <span className="sm:hidden">
                      L{layer.index}: {layer.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearSelection();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>

          {/* Interactive Neural Network Graph Area */}
          <div
            ref={canvasRef}
            className="relative px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
          >
            {/* SVG Synaptic Connections & Flowing Signal Particles */}
            {canvasSize.width > 0 && canvasSize.height > 0 && (
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
                viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  {computedEdges.map((edge) => (
                    <linearGradient
                      key={`grad-${edge.id}`}
                      id={`grad-${edge.id}`}
                      gradientUnits="userSpaceOnUse"
                      x1={positions[edge.source]?.x ?? 0}
                      y1={positions[edge.source]?.y ?? 0}
                      x2={positions[edge.target]?.x ?? 0}
                      y2={positions[edge.target]?.y ?? 0}
                    >
                      <stop offset="0%" stopColor={edge.color} />
                      <stop offset="100%" stopColor={edge.targetColor} />
                    </linearGradient>
                  ))}
                </defs>

                {computedEdges.map((edge, idx) => {
                  const highlighted = isEdgeHighlighted(edge);
                  const dimmed = hasActiveFilter && !highlighted;
                  const showAmbientParticle =
                    !hasActiveFilter && edge.ambientPulse && idx % 2 === 0;

                  return (
                    <g key={edge.id}>
                      {/* Soft outer halo for highlighted synapses */}
                      {highlighted && (
                        <path
                          d={edge.path}
                          fill="none"
                          stroke={`url(#grad-${edge.id})`}
                          strokeWidth={4.5}
                          strokeOpacity={0.22}
                          strokeLinecap="round"
                        />
                      )}

                      {/* Primary synapse curve (plain SVG path for high FPS) */}
                      <path
                        d={edge.path}
                        fill="none"
                        stroke={`url(#grad-${edge.id})`}
                        strokeWidth={highlighted ? 2 : 1.15}
                        strokeLinecap="round"
                        style={{
                          opacity: dimmed ? 0.08 : highlighted ? 0.92 : 0.26,
                          transition: "opacity 300ms ease",
                        }}
                      />

                      {/* Flowing particle only while section is in viewport */}
                      {isNetworkVisible && (highlighted || showAmbientParticle) && (
                        <circle
                          r={highlighted ? 2.7 : 1.9}
                          fill={highlighted ? "#ffffff" : edge.color}
                          opacity={highlighted ? 0.95 : 0.72}
                        >
                          <animateMotion
                            dur={`${highlighted ? 1.65 : edge.durationSec}s`}
                            begin={`${highlighted ? 0 : edge.beginSec}s`}
                            repeatCount="indefinite"
                            path={edge.path}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            {/* 6-Layer Neural Architecture */}
            <div className="relative z-10 flex flex-col gap-9 lg:grid lg:grid-cols-6 lg:gap-4 xl:gap-6 lg:items-center">
              {NEURAL_LAYERS.map((layer) => {
                const isDenseLayer = layer.nodes.length > 8;
                return (
                  <div
                    key={layer.id}
                    className="flex flex-col items-center"
                  >
                    {/* Layer Header Pill */}
                    <div
                      className={`mb-4 lg:mb-5 px-3 py-1 rounded-full border text-[11px] font-semibold tracking-wide uppercase text-center ${layer.badgeClass}`}
                    >
                      <span className="opacity-75 mr-1">L{layer.index}</span>
                      <span className="lg:hidden">{layer.label}</span>
                      <span className="hidden lg:inline">{layer.shortLabel}</span>
                    </div>

                    {/* Layer Nodes */}
                    <div
                      className={`flex flex-wrap justify-center gap-4 sm:gap-5 lg:flex-col lg:flex-nowrap lg:items-center ${
                        isDenseLayer ? "lg:gap-2.5" : "lg:gap-4"
                      }`}
                    >
                      {layer.nodes.map((node) => {
                        const Icon = node.icon;
                        const isDirectFocus = focusedNodeId === node.id;
                        const isSelected = selectedNodeId === node.id;
                        const isHighlighted = isNodeHighlighted(
                          node.id,
                          layer.id
                        );
                        const isRippling = rippleNodeId === node.id;
                        const showTooltip = hoveredNodeId === node.id;
                        const connectionCount =
                          CONNECTION_COUNT_BY_NODE[node.id] ?? 0;

                        return (
                          <div
                            key={node.id}
                            className={`relative flex flex-col items-center transition-opacity duration-200 ${
                              hasActiveFilter && !isHighlighted
                                ? "opacity-25"
                                : "opacity-100"
                            }`}
                          >
                            {/* Floating Tooltip on Hover */}
                            {showTooltip && (
                              <div
                                role="tooltip"
                                className="hidden sm:flex flex-col items-center absolute -top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none whitespace-nowrap px-3 py-1.5 rounded-xl bg-slate-950/95 border border-white/20 shadow-xl"
                              >
                                <span className="text-xs font-bold text-white">
                                  {node.name}
                                </span>
                                <span
                                  className="text-[10px] font-medium"
                                  style={{ color: layer.accentHex }}
                                >
                                  {layer.label} • {connectionCount} links
                                </span>
                              </div>
                            )}

                            {/* Circular Neural Node */}
                            <motion.button
                              ref={(el) => {
                                nodeRefs.current[node.id] = el;
                              }}
                              type="button"
                              aria-label={`${node.name} (${layer.label})`}
                              aria-pressed={isSelected}
                              onMouseEnter={() => setHoveredNodeId(node.id)}
                              onMouseLeave={() =>
                                setHoveredNodeId((prev) =>
                                  prev === node.id ? null : prev
                                )
                              }
                              onFocus={() => setHoveredNodeId(node.id)}
                              onBlur={() =>
                                setHoveredNodeId((prev) =>
                                  prev === node.id ? null : prev
                                )
                              }
                              onClick={(e) => handleNodeClick(node.id, e)}
                              whileHover={{ scale: 1.12 }}
                              whileTap={{ scale: 0.94 }}
                              style={{
                                boxShadow:
                                  isDirectFocus || isSelected
                                    ? `0 0 24px ${layer.accentHex}`
                                    : layer.glowStyle,
                              }}
                              className={`relative flex items-center justify-center rounded-full border bg-gradient-to-br ${layer.bgGradient} ${layer.ringClass} transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                                isDenseLayer
                                  ? "w-11 h-11 sm:w-12 sm:h-12 lg:w-10 lg:h-10 xl:w-11 xl:h-11"
                                  : "w-12 h-12 sm:w-14 sm:h-14 lg:w-12 lg:h-12 xl:w-14 xl:h-14"
                              } ${
                                isDirectFocus || isSelected
                                  ? "ring-2 ring-white/80 bg-slate-900"
                                  : "bg-slate-950/90"
                              }`}
                            >
                              {/* Subtle inner ring (pulses only when focused/selected) */}
                              <span
                                className={`absolute inset-0 rounded-full pointer-events-none ${
                                  isDirectFocus || isSelected ? "animate-pulse" : ""
                                }`}
                                style={{
                                  border: `1px solid ${layer.accentHex}`,
                                  opacity: isDirectFocus ? 0.75 : 0.22,
                                }}
                              />

                              {/* Interactive click ripple */}
                              {isRippling && (
                                <motion.span
                                  initial={{ scale: 0.9, opacity: 0.9 }}
                                  animate={{ scale: 1.85, opacity: 0 }}
                                  transition={{ duration: 0.6, ease: "easeOut" }}
                                  className="absolute inset-0 rounded-full pointer-events-none"
                                  style={{
                                    border: `2px solid ${layer.accentHex}`,
                                  }}
                                />
                              )}

                              <Icon
                                className={`relative z-10 ${
                                  isDenseLayer
                                    ? "w-4 h-4 xl:w-5 xl:h-5"
                                    : "w-5 h-5"
                                }`}
                                style={{
                                  color: isDirectFocus
                                    ? "#ffffff"
                                    : layer.accentHex,
                                }}
                              />
                            </motion.button>

                            {/* Skill Label */}
                            <span
                              className={`mt-1.5 text-center leading-tight font-medium transition-colors max-w-[92px] sm:max-w-[104px] ${
                                isDenseLayer
                                  ? "text-[10px] sm:text-[11px]"
                                  : "text-[11px] sm:text-xs"
                              } ${
                                isDirectFocus
                                  ? "text-white font-semibold"
                                  : "text-slate-300"
                              }`}
                            >
                              {node.name}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Interactive Inspector Strip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 px-4 sm:px-6 py-4 border-t border-white/10 bg-black/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            {activeNodeInfo ? (
              <>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: activeNodeInfo.layer.accentHex,
                      boxShadow: `0 0 10px ${activeNodeInfo.layer.accentHex}`,
                    }}
                  />
                  <span className="text-sm font-bold text-white">
                    {activeNodeInfo.name}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${activeNodeInfo.layer.badgeClass}`}
                  >
                    Layer {activeNodeInfo.layer.index}:{" "}
                    {activeNodeInfo.layer.label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-400 mr-1">
                    Connected:
                  </span>
                  {activeNodeConnections.map((neighbor) => (
                    <button
                      key={neighbor.id}
                      type="button"
                      onClick={() => setSelectedNodeId(neighbor.id)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 transition-colors"
                    >
                      {neighbor.name}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  Hover or tap any skill node to trace its neural connections
                  across layers.
                </span>
                <span className="text-slate-300 font-medium">
                  6 Layers • 40 Skill Nodes • {NEURAL_EDGES.length} Synapses
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
