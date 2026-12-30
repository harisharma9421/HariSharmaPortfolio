"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Clock, GitCommitHorizontal } from "lucide-react";
import type { ProphetContributionDay, ProphetPayload } from "@/types/prophet";
import { formatProphetDateTime } from "@/components/sections/prophet/ProphetHeadlineUtils";

const LEVEL_BG: Record<ProphetContributionDay["level"], string> = {
  0: "var(--prophet-cell-0)",
  1: "var(--prophet-cell-1)",
  2: "var(--prophet-cell-2)",
  3: "var(--prophet-cell-3)",
  4: "var(--prophet-cell-4)",
};

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

export function ProphetContributionCalendar({
  data,
  revealStats,
  revealCalendar,
  revealChart,
  reducedMotion,
}: {
  data: ProphetPayload;
  revealStats: boolean;
  revealCalendar: boolean;
  revealChart: boolean;
  reducedMotion: boolean;
}) {
  const [hoveredDay, setHoveredDay] = useState<ProphetContributionDay | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<{ label: string; count: number } | null>(null);

  // Organize days into Sunday-aligned columns with month transition headers
  const { weeks, monthMarkers } = useMemo(() => {
    const cols: ProphetContributionDay[][] = [];
    for (let i = 0; i < data.calendar.length; i += 7) {
      cols.push(data.calendar.slice(i, i + 7));
    }
    const markers: { index: number; label: string }[] = [];
    let prevMonth = "";
    cols.forEach((week, idx) => {
      const first = week[0];
      if (!first) return;
      const m = first.date.slice(0, 7);
      if (m !== prevMonth) {
        prevMonth = m;
        const [y, mm] = m.split("-").map(Number);
        const label = new Date(y, mm - 1, 1).toLocaleDateString("en-US", { month: "short" });
        if (markers.length === 0 || idx - markers[markers.length - 1].index >= 3) {
          markers.push({ index: idx, label });
        }
      }
    });
    return { weeks: cols, monthMarkers: markers };
  }, [data.calendar]);

  const maxMonth = Math.max(1, ...data.monthlyStats.map((m) => m.count));

  return (
    <div className="space-y-4">
      {/* Almanac Heatmap + Monthly Dispatch Chart (no duplicate KPI strip!) */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-6 items-stretch transition-opacity duration-500 ${
          revealStats || reducedMotion ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Contribution Almanac */}
        <div
          className="border-t-2 border-b pb-4 pt-3 flex flex-col justify-between"
          style={{
            borderTopColor: "var(--prophet-rule-strong)",
            borderBottomColor: "var(--prophet-rule)",
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h3
              className="font-magical text-xl sm:text-2xl tracking-[0.04em] flex items-center gap-2"
              style={{ color: "var(--prophet-gold-bright)" }}
            >
              <Calendar className="w-4 h-4 shrink-0" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
              <span>
                {data.isCompleteCalendar ? "365-Day Contribution Almanac" : "Contribution Almanac"}
              </span>
            </h3>
            <span
              className="font-mono text-[10px]"
              style={{ color: "var(--prophet-ink-muted)" }}
            >
              {hoveredDay
                ? `${hoveredDay.date}: ${hoveredDay.count} commit${hoveredDay.count === 1 ? "" : "s"}`
                : data.isCompleteCalendar
                ? "Complete GraphQL year"
                : `Partial sample · ${data.reposScanned} repos`}
            </span>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="inline-block min-w-max">
              {/* Month labels aligned above week columns */}
              <div className="flex pl-7 mb-1 relative h-3.5">
                {monthMarkers.map((m) => (
                  <span
                    key={`${m.index}-${m.label}`}
                    className="absolute font-mono text-[9px] uppercase tracking-wider"
                    style={{
                      left: `${28 + m.index * 15}px`,
                      color: "var(--prophet-ink-muted)",
                    }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              <div className="flex gap-1.5">
                {/* Day-of-week labels */}
                <div className="flex flex-col gap-[3px] pr-1 w-6">
                  {DAY_LABELS.map((lbl, idx) => (
                    <span
                      key={idx}
                      className="h-3 flex items-center font-mono text-[8.5px] leading-none"
                      style={{ color: "var(--prophet-ink-muted)" }}
                    >
                      {lbl}
                    </span>
                  ))}
                </div>

                {/* Weeks grid */}
                <div
                  className="inline-flex gap-[3px]"
                  role="img"
                  aria-label="GitHub contribution heatmap"
                >
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[3px]">
                      {week.map((day) => (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onMouseLeave={() => setHoveredDay(null)}
                          title={`${day.date}: ${day.count} commit${day.count === 1 ? "" : "s"}`}
                          aria-label={`${day.date}: ${day.count} commits`}
                          className="w-3 h-3 rounded-[1px] border transition-all duration-300 hover:scale-125 cursor-pointer"
                          style={{
                            backgroundColor: LEVEL_BG[day.level],
                            borderColor: "var(--prophet-rule)",
                            opacity: revealCalendar || reducedMotion ? 1 : 0,
                            transform: revealCalendar || reducedMotion ? "scale(1)" : "scale(0.5)",
                            transitionDelay: reducedMotion ? "0ms" : `${Math.min(wIdx * 16, 480)}ms`,
                          }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px]"
            style={{ color: "var(--prophet-ink-muted)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
              <span>Synced {formatProphetDateTime(data.lastSyncedAt)} · {data.periodLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              Less
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className="inline-block w-2.5 h-2.5 border"
                  style={{
                    backgroundColor: LEVEL_BG[lvl],
                    borderColor: "var(--prophet-rule)",
                  }}
                />
              ))}
              More
            </span>
          </div>
        </div>

        {/* Monthly Dispatch Volume Column Chart */}
        <div
          className="border-t-2 border-b pb-4 pt-3 flex flex-col justify-between"
          style={{
            borderTopColor: "var(--prophet-rule-strong)",
            borderBottomColor: "var(--prophet-rule)",
          }}
        >
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3
              className="font-magical text-xl sm:text-2xl tracking-[0.04em] flex items-center gap-2"
              style={{ color: "var(--prophet-gold-bright)" }}
            >
              <GitCommitHorizontal className="w-4 h-4 shrink-0" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
              <span>Monthly Dispatches</span>
            </h3>
            <span
              className="font-mono text-[10px]"
              style={{ color: "var(--prophet-ink-muted)" }}
            >
              {hoveredMonth
                ? `${hoveredMonth.label}: ${hoveredMonth.count}`
                : data.isCompleteCalendar
                ? "6-Month Total"
                : "Sampled"}
            </span>
          </div>

          <div
            className="grid grid-cols-6 gap-2.5 items-end pt-3 border-b"
            style={{ borderColor: "var(--prophet-rule-strong)" }}
          >
            {data.monthlyStats.map((m, idx) => {
              const targetPct = m.count > 0 ? Math.max(8, Math.round((m.count / maxMonth) * 100)) : 3;
              const activePct = revealChart || reducedMotion ? targetPct : 0;
              return (
                <button
                  key={m.month}
                  type="button"
                  onMouseEnter={() => setHoveredMonth({ label: m.label, count: m.count })}
                  onFocus={() => setHoveredMonth({ label: m.label, count: m.count })}
                  onMouseLeave={() => setHoveredMonth(null)}
                  aria-label={`${m.label}: ${m.count} commits`}
                  className="group flex flex-col items-center justify-end gap-1 cursor-pointer focus:outline-none"
                >
                  <span
                    className="font-mono text-[10px] font-bold tabular-nums transition-opacity duration-500"
                    style={{
                      color: "var(--prophet-ink)",
                      opacity: revealChart || reducedMotion ? 1 : 0,
                    }}
                  >
                    {m.count}
                  </span>
                  <div
                    className="relative w-full h-[108px] border-x border-t overflow-hidden"
                    style={{
                      backgroundColor: "var(--prophet-paper-deep)",
                      borderColor: "var(--prophet-rule)",
                    }}
                  >
                    <span
                      className="block absolute inset-x-0 bottom-0 transition-all duration-700 ease-out group-hover:brightness-110"
                      style={{
                        height: `${activePct}%`,
                        transitionDelay: reducedMotion ? "0ms" : `${idx * 70}ms`,
                        backgroundColor:
                          idx % 2 === 0 ? "var(--prophet-bar-a)" : "var(--prophet-bar-b)",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-6 gap-2.5 pt-1.5 text-center">
            {data.monthlyStats.map((m) => (
              <span
                key={m.month}
                className="font-mono text-[9.5px] uppercase tracking-wider"
                style={{ color: "var(--prophet-ink-muted)" }}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
