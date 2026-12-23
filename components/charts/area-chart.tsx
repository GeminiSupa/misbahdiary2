"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, compact, tooltipProps } from "@/components/charts/chart-style";

type SapAreaChartProps = {
  data: Array<{ month: string; total: number; outstanding: number }>;
  height?: number;
};

export default function SapAreaChart({ data, height = 240 }: SapAreaChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="month" tickFormatter={(month: string) => month.split(" ")[0]} {...axisProps} />
          <YAxis width={44} tickFormatter={compact} {...axisProps} />
          <Tooltip cursor={{ stroke: "var(--border)" }} {...tooltipProps} />
          <Area type="monotone" dataKey="total" name="Invoiced" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.12} />
          <Area type="monotone" dataKey="outstanding" name="Outstanding" stroke="var(--chart-2)" strokeWidth={2} fill="var(--chart-2)" fillOpacity={0.12} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
