"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Code2, ExternalLink, Flame, RefreshCw } from "lucide-react";
import {
  LEETCODE_PROFILE_URL,
  LEETCODE_USERNAME,
  build52WeekHeatmap,
  fetchLiveSubmissionCalendar,
  type HeatmapDay,
  type IntensityLevel,
} from "@/lib/leetcode-heatmap";

const FOCUS_TOPICS = [
  "Data Structures",
  "Algorithms",
  "Dynamic Programming",
  "Graphs & Trees",
  "Binary Search & Greedy",
] as const;

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const INTENSITY_CLASSES: Record<IntensityLevel, string> = {
  0: "bg-slate-200/80 dark:bg-[#161b22] border-slate-300/60 dark:border-slate-700/60",
  1: "bg-emerald-200 dark:bg-[#0e4429] border-emerald-300/70 dark:border-[#145c38]",
  2: "bg-emerald-400 dark:bg-[#006d32] border-emerald-500/70 dark:border-[#058841]",
  3: "bg-emerald-500 dark:bg-[#26a641] border-emerald-600/70 dark:border-[#2ec24e]",
  4: "bg-emerald-600 dark:bg-[#39d353] border-emerald-700/70 dark:border-[#56e36e]",
};

type LoadState = "loading" | "loaded" | "error";

interface LeetCodeProps {
  theme?: string;
}

const getStatsCardUrl = (theme: string, retryCount: number) => {
  const cardTheme = theme === "light" ? "light" : "dark";
  const base = `https://leetcard.jacoblin.cool/${LEETCODE_USERNAME}?theme=${cardTheme}&font=Inter&ext=heatmap`;
  return retryCount > 0 ? `${base}&_retry=${retryCount}` : base;
};

const formatSubmissionLabel = (day: HeatmapDay) =>
  `${day.count} ${day.count === 1 ? "submission" : "submissions"} on ${day.tooltipDate}`;

const LeetCode = ({ theme = "dark" }: LeetCodeProps) => {
  const prefersReducedMotion = useReducedMotion();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const lastAnnouncementRef = useRef("");
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // LeetCard image state
  const [imgRetryCount, setImgRetryCount] = useState(0);
  const [imageState, setImageState] = useState<LoadState>("loading");
  const [statusMessage, setStatusMessage] = useState("");

  // Live 52-week heatmap state
  const [calendarState, setCalendarState] = useState<LoadState>("loading");
  const [calendarRetryCount, setCalendarRetryCount] = useState(0);
  const [submissionsByDate, setSubmissionsByDate] = useState<Record<string, number>>({});
  const [activeDay, setActiveDay] = useState<HeatmapDay | null>(null);
  const [focusedDayIndex, setFocusedDayIndex] = useState<number>(364);

  const statsUrl = getStatsCardUrl(theme, imgRetryCount);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setImageState("loaded");
      return;
    }
    setImageState("loading");
  }, [statsUrl]);

  useEffect(() => {
    const controller = new AbortController();
    setCalendarState("loading");

    fetchLiveSubmissionCalendar(controller.signal)
      .then((calendar) => {
        if (controller.signal.aborted) return;
        setSubmissionsByDate(calendar);
        setCalendarState("loaded");
      })
      .catch((error) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) {
          return;
        }
        setCalendarState("error");
      });

    return () => controller.abort();
  }, [calendarRetryCount]);

  useEffect(() => {
    let nextMessage = "";
    if (imageState === "loading" || calendarState === "loading") {
      nextMessage = "Loading Prince Mehta's live LeetCode statistics.";
    } else if (imageState === "error" && calendarState === "error") {
      nextMessage = "Live LeetCode statistics could not be loaded.";
    }

    if (!nextMessage) {
      setStatusMessage("");
      return;
    }

    if (nextMessage === lastAnnouncementRef.current) {
      nextMessage = `${nextMessage}\u00A0`;
    }
    lastAnnouncementRef.current = nextMessage;
    setStatusMessage(nextMessage);
  }, [imageState, calendarState]);

  const heatmap = useMemo(
    () => build52WeekHeatmap(submissionsByDate),
    [submissionsByDate]
  );

  const handleImageRetry = () => {
    setImageState("loading");
    setImgRetryCount((prev) => prev + 1);
  };

  const handleCalendarRetry = () => {
    setCalendarRetryCount((prev) => prev + 1);
  };

  const moveFocusToDay = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(heatmap.days.length - 1, nextIndex));
      setFocusedDayIndex(clamped);
      const targetDay = heatmap.days[clamped];
      if (targetDay) setActiveDay(targetDay);
      cellRefs.current[clamped]?.focus();
    },
    [heatmap.days]
  );

  const handleCellKeyDown = (dayIndex: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | null = null;
    switch (e.key) {
      case "ArrowRight":
        nextIndex = dayIndex + 7;
        break;
      case "ArrowLeft":
        nextIndex = dayIndex - 7;
        break;
      case "ArrowDown":
        nextIndex = dayIndex + 1;
        break;
      case "ArrowUp":
        nextIndex = dayIndex - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = heatmap.days.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    moveFocusToDay(nextIndex);
  };

  const getTooltipAlignmentClass = (weekIndex: number) => {
    const totalWeeks = heatmap.weeks.length;
    if (weekIndex <= 4) return "left-0 translate-x-0";
    if (weekIndex >= totalWeeks - 5) return "right-0 translate-x-0";
    return "left-1/2 -translate-x-1/2";
  };

  return (
    <section id="leetcode" className="py-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Problem Solving &amp;{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              DSA
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
            Sharpening algorithmic thinking and coding speed through consistent practice.
          </p>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5 }}
          whileHover={prefersReducedMotion ? undefined : { y: -4 }}
          className="backdrop-blur-sm bg-white/75 dark:bg-slate-900/75 rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200/60 dark:border-slate-800/70 shadow-xl hover:shadow-2xl hover:border-blue-500/30 dark:hover:border-purple-500/30 transition-[box-shadow,border-color] duration-300"
        >
          <p className="sr-only" role="status" aria-live="polite">
            {statusMessage}
          </p>

          {/* Top 2-column profile & live LeetCard stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left column: profile highlights & primary CTA */}
            <div className="lg:col-span-5 flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 dark:bg-blue-400/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 dark:border-blue-400/20">
                <Code2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>Competitive Programming · LeetCode</span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-3">
                  <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                    LeetCode Profile
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700/70">
                    @{LEETCODE_USERNAME}
                  </span>
                </div>
                <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
                  Consistently practicing Data Structures, Algorithms, and problem-solving on LeetCode.
                </p>
              </div>

              <ul className="flex flex-wrap gap-2" aria-label="Core problem solving topics">
                {FOCUS_TOPICS.map((topic) => (
                  <li
                    key={topic}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 dark:bg-white/10 text-blue-700 dark:text-slate-200 border border-blue-500/20 dark:border-white/15"
                  >
                    {topic}
                  </li>
                ))}
              </ul>

              <div className="pt-1 w-full sm:w-auto">
                <a
                  href={LEETCODE_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 px-7 py-3.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
                >
                  <span>View LeetCode Profile</span>
                  <ExternalLink className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right column: live stats card with skeleton and error fallback */}
            <div className="lg:col-span-7 w-full">
              <div
                aria-busy={imageState === "loading"}
                className="relative rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/70 p-3 sm:p-4 shadow-inner"
              >
                {imageState === "loading" && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 sm:inset-4 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 p-5 flex flex-col justify-between gap-4 motion-safe:animate-pulse pointer-events-none"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="h-5 w-40 rounded-md bg-slate-300/90 dark:bg-slate-700/80" />
                      <div className="h-5 w-20 rounded-full bg-slate-300/90 dark:bg-slate-700/80" />
                    </div>
                    <div className="flex items-center gap-5">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-8 border-slate-300/90 dark:border-slate-700/80 flex-shrink-0" />
                      <div className="flex-1 space-y-3">
                        <div className="h-3 w-full rounded bg-slate-300/90 dark:bg-slate-700/80" />
                        <div className="h-3 w-5/6 rounded bg-slate-300/90 dark:bg-slate-700/80" />
                        <div className="h-3 w-4/6 rounded bg-slate-300/90 dark:bg-slate-700/80" />
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-1.5 pt-2">
                      {Array.from({ length: 24 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-3 rounded-sm bg-slate-300/80 dark:bg-slate-700/70"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {imageState === "error" ? (
                  <div className="min-h-[260px] sm:min-h-[300px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 p-6 flex flex-col items-center justify-center text-center gap-4">
                    <Code2 className="w-10 h-10 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        Live stats card is temporarily unavailable
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
                        You can retry loading the widget or view my full submission history directly on LeetCode.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleImageRetry}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-[0.98] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
                      >
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                        Retry
                      </button>
                      <a
                        href={LEETCODE_PROFILE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-blue-700 dark:text-blue-300 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
                      >
                        Open Profile
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-[500/350] flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element -- External dynamic SVG stats endpoint */}
                    <img
                      key={statsUrl}
                      ref={imgRef}
                      src={statsUrl}
                      alt="Prince Mehta's LeetCode Stats"
                      loading="lazy"
                      decoding="async"
                      onLoad={() => setImageState("loaded")}
                      onError={() => setImageState("error")}
                      className={`w-full h-full object-contain rounded-xl transition-opacity duration-300 ${
                        imageState === "loaded" ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive 52-Week Live Submission Heatmap */}
          <div className="mt-8 pt-8 border-t border-slate-200/70 dark:border-slate-800/80">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    Heatmap (Last 52 Weeks)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {calendarState === "loaded"
                      ? `${heatmap.totalSubmissions} submissions across ${heatmap.activeDays} active days`
                      : `Live daily submission activity for @${LEETCODE_USERNAME}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 min-h-[1.25rem]">
                  <Flame className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" aria-hidden="true" />
                  <span>
                    {activeDay
                      ? formatSubmissionLabel(activeDay)
                      : "Hover a square to inspect submissions"}
                  </span>
                </span>
              </div>
            </div>

            <div
              aria-busy={calendarState === "loading"}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/70 p-4 sm:p-5 shadow-inner"
            >
              {calendarState === "loading" && (
                <div
                  aria-hidden="true"
                  className="space-y-3 motion-safe:animate-pulse"
                >
                  <div className="overflow-x-auto pb-1">
                    <div className="min-w-[680px] grid grid-cols-[28px_1fr] gap-2">
                      <div className="grid grid-rows-7 gap-[3px] py-0.5">
                        {DAY_LABELS.map((day) => (
                          <div key={day} className="h-3 w-6 rounded bg-slate-300/70 dark:bg-slate-800" />
                        ))}
                      </div>
                      <div className="grid grid-cols-[repeat(52,minmax(0,1fr))] gap-[3px]">
                        {Array.from({ length: 52 }).map((_, colIdx) => (
                          <div key={colIdx} className="grid grid-rows-7 gap-[3px]">
                            {Array.from({ length: 7 }).map((__, rowIdx) => (
                              <div
                                key={rowIdx}
                                className="aspect-square w-full rounded-[3px] bg-slate-300/80 dark:bg-slate-800/90"
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="h-3 w-20 rounded bg-slate-300/80 dark:bg-slate-800" />
                    <div className="h-3 w-28 rounded bg-slate-300/80 dark:bg-slate-800" />
                    <div className="h-3 w-20 rounded bg-slate-300/80 dark:bg-slate-800" />
                  </div>
                </div>
              )}

              {calendarState === "error" && (
                <div className="py-8 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 flex flex-col items-center justify-center text-center gap-3">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Unable to fetch live LeetCode submission calendar
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
                    The public LeetCode calendar API timed out or is temporarily unavailable.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleCalendarRetry}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-[0.98] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      Retry Calendar
                    </button>
                    <a
                      href={LEETCODE_PROFILE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-blue-700 dark:text-blue-300 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400"
                    >
                      View on LeetCode
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              {calendarState === "loaded" && (
                <div>
                  <div className="overflow-x-auto pb-2">
                    <div
                      className="min-w-[680px] grid grid-cols-[28px_1fr] gap-2 items-stretch"
                      onMouseLeave={() => setActiveDay(null)}
                    >
                      {/* Weekday labels */}
                      <div
                        aria-hidden="true"
                        className="grid grid-rows-7 gap-[3px] text-[10px] font-medium text-slate-500 dark:text-slate-400 select-none"
                      >
                        {DAY_LABELS.map((label, idx) => (
                          <span key={label} className="flex items-center leading-none">
                            {idx === 1 || idx === 3 || idx === 5 ? label : ""}
                          </span>
                        ))}
                      </div>

                      {/* 52-week x 7-day grid */}
                      <div
                        role="group"
                        aria-label="LeetCode submission heatmap over the last 52 weeks"
                        className="relative grid gap-[3px]"
                        style={{
                          gridTemplateColumns: `repeat(${heatmap.weeks.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {heatmap.weeks.map((week, weekIdx) => (
                          <div key={weekIdx} className="grid grid-rows-7 gap-[3px]">
                            {week.map((day, rowIdx) => {
                              if (!day) {
                                return (
                                  <span
                                    key={`empty-${weekIdx}-${rowIdx}`}
                                    aria-hidden="true"
                                    className="aspect-square w-full"
                                  />
                                );
                              }

                              const isActive = activeDay?.isoDate === day.isoDate;
                              const showTooltipBelow = day.dayOfWeek <= 1;

                              return (
                                <div key={day.isoDate} className="relative">
                                  <button
                                    ref={(el) => {
                                      cellRefs.current[day.dayIndex] = el;
                                    }}
                                    type="button"
                                    tabIndex={focusedDayIndex === day.dayIndex ? 0 : -1}
                                    aria-label={formatSubmissionLabel(day)}
                                    onMouseEnter={() => setActiveDay(day)}
                                    onFocus={() => {
                                      setFocusedDayIndex(day.dayIndex);
                                      setActiveDay(day);
                                    }}
                                    onBlur={() => setActiveDay(null)}
                                    onKeyDown={(e) => handleCellKeyDown(day.dayIndex, e)}
                                    className={`block aspect-square w-full rounded-[3px] border transition-transform duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 ${
                                      INTENSITY_CLASSES[day.level]
                                    } ${
                                      day.isToday
                                        ? "ring-2 ring-amber-500 dark:ring-amber-400 !border-amber-500 dark:!border-amber-400"
                                        : ""
                                    }`}
                                  />

                                  {isActive && (
                                    <div
                                      role="tooltip"
                                      className={`pointer-events-none absolute z-30 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-lg border border-slate-200/80 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 ${getTooltipAlignmentClass(
                                        weekIdx
                                      )} ${
                                        showTooltipBelow
                                          ? "top-full mt-2"
                                          : "bottom-full mb-2"
                                      }`}
                                    >
                                      {formatSubmissionLabel(day)}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom bar: start date, legend, today's date */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{heatmap.startDateDot}</span>

                    <div
                      className="flex items-center gap-1.5"
                      aria-label="Submission intensity legend"
                    >
                      <span>Less</span>
                      {([0, 1, 2, 3, 4] as const).map((lvl) => (
                        <span
                          key={lvl}
                          aria-hidden="true"
                          className={`w-3 h-3 rounded-[3px] border ${INTENSITY_CLASSES[lvl]}`}
                        />
                      ))}
                      <span>More</span>
                    </div>

                    <span className="font-mono inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-[2px] border border-amber-500 dark:border-amber-400 ring-1 ring-amber-500/60"
                      />
                      {heatmap.endDateDot}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LeetCode;
