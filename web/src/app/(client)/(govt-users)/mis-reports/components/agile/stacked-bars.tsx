"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartLegend, ChartTooltip } from "@/components/ui/chart"

type Series = { key: string; label: string; color: string }
export function StackedBars({
  title,
  data,
  series,
}: {
  title: string
  data: Record<string, number | string>[]
  series: Series[]
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer>
          <BarChart data={data} stackOffset="expand">
            <CartesianGrid vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(v) => `${Math.round(v * 100)}%`} />
            <Tooltip content={<ChartTooltip formatter={(v) => v} />} />
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} stackId="a" fill={s.color} name={s.label} />
            ))}
          </BarChart>
        </ChartContainer>
        <ChartLegend />
      </CardContent>
    </Card>
  )
}
