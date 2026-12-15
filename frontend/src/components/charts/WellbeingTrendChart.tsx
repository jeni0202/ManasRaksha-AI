"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { EmptyState } from "@/components/ui/feedback";
import type { CheckInEntry } from "@/types";
import { getMoodMeta } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

interface WellbeingTrendChartProps {
  entries: CheckInEntry[];
  height?: number;
}

const emptySubscribe = () => () => {};

export function WellbeingTrendChart({
  entries,
  height = 240,
}: WellbeingTrendChartProps) {
  const { t } = useI18n();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const chartData = React.useMemo(
    () =>
      entries.map((entry) => ({
        date: entry.dateLabel,
        score: entry.wellbeingScore,
        moodLabel: t(getMoodMeta(entry.mood).label),
        sleep: entry.sleepRested,
      })),
    [entries, t]
  );

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No check-in data points yet"
        description="Submit your first daily or text-based check-in above to begin plotting your personal well-being trend."
      />
    );
  }

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-xl bg-[#F5F8F5] animate-pulse border border-[#E4EDE6]"
      />
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="wellbeingFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#174B35" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#8BAF96" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EDE6" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#55665C", fontSize: 12 }}
            axisLine={{ stroke: "#DCE7DF" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 10]}
            ticks={[2, 4, 6, 8, 10]}
            tick={{ fill: "#55665C", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#DCE7DF",
              borderRadius: "12px",
              boxShadow: "0 8px 24px -6px rgba(23, 75, 53, 0.12)",
              fontSize: "12px",
              color: "#26332B",
            }}
            formatter={(value) => [`${value} / 10`, t("Well-being Index")]}
            labelFormatter={(label, payload) => {
              const mood = payload?.[0]?.payload?.moodLabel;
              return mood ? `${label} • ${mood}` : String(label);
            }}
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#174B35"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#wellbeingFill)"
            activeDot={{ r: 5, fill: "#174B35", stroke: "#FFFFFF", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
