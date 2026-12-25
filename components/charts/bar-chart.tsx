"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, compact, tooltipProps } from "@/components/charts/chart-style";

type SapBarChartProps = {
  data: Array<{ label: string; amount: number }>;
  height?: number;
  /** What the bars count, shown when pointing at one. */
  name?: string;
};

export default function SapBarChart({ data, height = 220, name = "Outstanding" }: SapBarChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" interval={0} {...axisProps} />
          <YAxis allowDecimals={false} width={44} tickFormatter={compact} {...axisProps} />
          <Tooltip cursor={{ fill: "var(--muted)" }} {...tooltipProps} />
          <Bar dataKey="amount" name={name} fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
