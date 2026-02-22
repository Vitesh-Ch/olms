"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { LucideIcon } from "lucide-react"

export type StatRow = { label: string; value: number; color?: string }
export function KpiCard({
  title,
  subtitle,
  totalLabel = "Total",
  total,
  stats,
  Icon,
}: {
  title: string
  subtitle?: string
  totalLabel?: string
  total: number
  stats: StatRow[]
  Icon: LucideIcon
}) {
  const first = stats[0]?.value ?? 0
  const percent = Math.min(100, Math.round((first / Math.max(total, 1)) * 100))
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-emerald-50 p-2 text-emerald-700">
            <Icon size={18} />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-gray-600">
          <span className="font-semibold">{totalLabel}:</span>{" "}
          <span className="font-bold tabular-nums">{total.toLocaleString()}</span>
        </p>
        <ul className="space-y-1 text-xs">
          {stats.map((s, i) => (
            <li key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 rounded"
                  style={{ backgroundColor: s.color ?? ["#16a34a", "#f59e0b", "#ef4444"][i % 3] }}
                />
                <span className="text-gray-600">{s.label}</span>
              </div>
              <span className="font-medium tabular-nums">{s.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
        <Progress value={percent} className="h-2" />
      </CardContent>
    </Card>
  )
}
