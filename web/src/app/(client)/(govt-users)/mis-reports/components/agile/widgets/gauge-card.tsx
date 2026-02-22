"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts"
import { ChartContainer } from "@/components/ui/chart"

export function GaugeCard({
  title,
  total,
  balance,
  sales,
}: {
  title: string
  total: number
  balance: number
  sales: number
}) {
  const pct = Math.min(100, Math.round((sales / Math.max(1, total)) * 100))
  const chartData = [{ name: "Sales", value: pct }]

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-[220px]">
            <ChartContainer>
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={chartData} startAngle={180} endAngle={0}>
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={6} fill="#22c55e" background />
              </RadialBarChart>
            </ChartContainer>
            <div className="-mt-14 text-center">
              <div className="text-sm text-gray-500">Total Receipts</div>
              <div className="text-3xl font-bold tabular-nums">{total.toLocaleString()}</div>
            </div>
          </div>
          <div className="grid gap-3">
            <div className="flex items-center gap-2 rounded-md bg-gray-100 px-3 py-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-red-100 text-red-600">▼</span>
              <div>
                <p className="text-xs text-gray-500">Total Balance</p>
                <p className="text-sm font-semibold tabular-nums">{balance.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-gray-100 px-3 py-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-green-100 text-green-600">
                ▲
              </span>
              <div>
                <p className="text-xs text-gray-500">Total Sales</p>
                <p className="text-sm font-semibold tabular-nums">{sales.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
