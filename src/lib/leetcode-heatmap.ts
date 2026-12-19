export const LEETCODE_USERNAME = "Princemehta91";
export const LEETCODE_PROFILE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;
export const LEETCODE_CALENDAR_API = `https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/calendar`;
export const LEETCODE_FALLBACK_API = `https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`;

export type IntensityLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapDay {
  isoDate: string;
  dotDate: string;
  tooltipDate: string;
  count: number;
  level: IntensityLevel;
  isToday: boolean;
  weekIndex: number;
  dayOfWeek: number;
  dayIndex: number;
}

export interface HeatmapGridData {
  weeks: Array<Array<HeatmapDay | null>>;
  days: HeatmapDay[];
  startDateDot: string;
  endDateDot: string;
  totalSubmissions: number;
  activeDays: number;
}

const TOOLTIP_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDotDate(utcDate: Date): string {
  const year = utcDate.getUTCFullYear();
  const month = String(utcDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utcDate.getUTCDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

export function getIntensityLevel(count: number): IntensityLevel {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 6) return 3;
  return 4;
}

/**
 * Parses LeetCode's submissionCalendar (either JSON string or timestamp->count object)
 * into a YYYY-MM-DD (UTC) -> count map.
 */
export function parseSubmissionCalendar(raw: unknown): Record<string, number> | null {
  if (!raw) return null;

  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return null;
  }

  const byDate: Record<string, number> = {};
  for (const [timestampKey, value] of Object.entries(parsed as Record<string, unknown>)) {
    const seconds = Number(timestampKey);
    const count = Number(value);
    if (!Number.isFinite(seconds) || !Number.isFinite(count) || count < 0) continue;

    const isoDate = new Date(seconds * 1000).toISOString().slice(0, 10);
    byDate[isoDate] = (byDate[isoDate] ?? 0) + count;
  }

  return byDate;
}

/**
 * Builds a weekday-aligned 7-row heatmap grid covering the last 365 days (52 weeks + today).
 */
export function build52WeekHeatmap(
  submissionsByDate: Record<string, number>,
  referenceNow: Date = new Date()
): HeatmapGridData {
  const todayUtc = new Date(
    Date.UTC(referenceNow.getFullYear(), referenceNow.getMonth(), referenceNow.getDate())
  );
  const startUtc = new Date(todayUtc);
  startUtc.setUTCDate(todayUtc.getUTCDate() - 364);

  const leadingEmpty = startUtc.getUTCDay();
  const totalSlots = leadingEmpty + 365;
  const weekCount = Math.ceil(totalSlots / 7);

  const weeks: Array<Array<HeatmapDay | null>> = Array.from({ length: weekCount }, () =>
    Array<HeatmapDay | null>(7).fill(null)
  );
  const days: HeatmapDay[] = [];

  let totalSubmissions = 0;
  let activeDays = 0;

  for (let i = 0; i < 365; i++) {
    const current = new Date(startUtc);
    current.setUTCDate(startUtc.getUTCDate() + i);

    const isoDate = current.toISOString().slice(0, 10);
    const count = submissionsByDate[isoDate] ?? 0;
    const slot = leadingEmpty + i;
    const weekIndex = Math.floor(slot / 7);
    const dayOfWeek = slot % 7;

    if (count > 0) activeDays += 1;
    totalSubmissions += count;

    const day: HeatmapDay = {
      isoDate,
      dotDate: formatDotDate(current),
      tooltipDate: TOOLTIP_FORMATTER.format(current),
      count,
      level: getIntensityLevel(count),
      isToday: i === 364,
      weekIndex,
      dayOfWeek,
      dayIndex: i,
    };

    weeks[weekIndex][dayOfWeek] = day;
    days.push(day);
  }

  return {
    weeks,
    days,
    startDateDot: formatDotDate(startUtc),
    endDateDot: formatDotDate(todayUtc),
    totalSubmissions,
    activeDays,
  };
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number,
  outerSignal?: AbortSignal
): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onOuterAbort = () => controller.abort();
  outerSignal?.addEventListener("abort", onOuterAbort, { once: true });

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${url}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
    outerSignal?.removeEventListener("abort", onOuterAbort);
  }
}

export async function fetchLiveSubmissionCalendar(
  outerSignal?: AbortSignal
): Promise<Record<string, number>> {
  const endpoints = [LEETCODE_CALENDAR_API, LEETCODE_FALLBACK_API];
  let lastError: unknown = null;

  for (const url of endpoints) {
    if (outerSignal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    try {
      const payload = (await fetchJsonWithTimeout(url, 8000, outerSignal)) as Record<
        string,
        unknown
      > | null;
      const calendar = parseSubmissionCalendar(payload?.submissionCalendar);
      if (calendar) {
        return calendar;
      }
      lastError = new Error(`Missing submissionCalendar in response from ${url}`);
    } catch (error) {
      if (outerSignal?.aborted) throw error;
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to fetch live LeetCode submission calendar.");
}
