"use client";

import * as React from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { DistrictTrendPoint } from "@/types";
import { useI18n } from "@/lib/i18n";

interface DistrictTrendChartProps {
  data: DistrictTrendPoint[];
  height?: number;
}

const emptySubscribe = () => () => {};

export function DistrictTrendChart({
  data,
  height = 290,
}: DistrictTrendChartProps) {
  const { t } = useI18n();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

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
        <ComposedChart
          data={data}
          margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EDE6" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#55665C", fontSize: 12 }}
            axisLine={{ stroke: "#DCE7DF" }}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: "#55665C", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            domain={[0, 10]}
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
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", paddingTop: "10px", color: "#47584E" }}
          />
          <Bar
            yAxisId="left"
            dataKey="interventionsCompleted"
            name={t("Interventions Completed")}
            fill="#8BAF96"
            radius={[6, 6, 0, 0]}
            barSize={26}
          />
          <Bar
            yAxisId="left"
            dataKey="followUpsPending"
            name={t("Follow-ups Pending")}
            fill="#D8E5DC"
            radius={[6, 6, 0, 0]}
            barSize={26}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="avgWellbeingIndex"
            name={t("Avg Well-being (0-10)")}
            stroke="#174B35"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#174B35" }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
