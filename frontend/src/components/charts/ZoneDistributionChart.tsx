"use client";

import * as React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { DistrictZoneSummary } from "@/types";
import { useI18n } from "@/lib/i18n";

interface ZoneDistributionChartProps {
  zones: DistrictZoneSummary[];
  height?: number;
}

const emptySubscribe = () => () => {};

export function ZoneDistributionChart({
  zones,
  height = 290,
}: ZoneDistributionChartProps) {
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
        <BarChart
          data={zones}
          margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E4EDE6" vertical={false} />
          <XAxis
            dataKey="zoneName"
            tick={{ fill: "#55665C", fontSize: 11 }}
            axisLine={{ stroke: "#DCE7DF" }}
            tickLine={false}
          />
          <YAxis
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
            dataKey="beneficiariesCount"
            name={t("Registered Beneficiaries (Anon)")}
            fill="#174B35"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
          <Bar
            dataKey="interventionsCompleted"
            name={t("Interventions Completed")}
            fill="#8BAF96"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
