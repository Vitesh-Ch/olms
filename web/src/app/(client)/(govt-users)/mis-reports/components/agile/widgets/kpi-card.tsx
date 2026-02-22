"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { FileText, ClipboardList, Package, TrendingUp, Sprout, Bug, Leaf } from "lucide-react"

const colorDefaults = ["#16a34a", "#f59e0b", "#ef4444"]

export function KpiCard({
  title,
  totalLabel,
  total,
  stats,
  iconName = "FileText",
}: {
  title: string
  totalLabel: string
  total: number
  stats: { label: string; value: number; color?: string }[]
  iconName?: "FileText" | "ClipboardList" | "Package" | "TrendingUp" | "Sprout" | "Bug" | "Leaf"
}) {
  const pct = total > 0 ? Math.min(100, Math.round(((stats?.[0]?.value ?? 0) / total) * 100)) : 0

  const Icon =
    iconName === "ClipboardList"
      ? ClipboardList
      : iconName === "Package"
        ? Package
        : iconName === "TrendingUp"
          ? TrendingUp
          : iconName === "Sprout"
            ? Sprout
            : iconName === "Bug"
              ? Bug
              : iconName === "Leaf"
                ? Leaf
                : FileText

  return (
    <Card className="shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-xs text-gray-600">
              <span className="font-semibold">{totalLabel}</span>:{" "}
              <span className="font-bold tabular-nums">{total.toLocaleString()}</span>
            </p>
            <ul className="mt-2 space-y-1 text-xs">
              {stats.map((s, i) => (
                <li key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2 w-2 rounded"
                      style={{ backgroundColor: s.color ?? colorDefaults[i % colorDefaults.length] }}
                    />
                    <span className="text-gray-600">{s.label}</span>
                  </div>
                  <span className="font-medium tabular-nums">{s.value.toLocaleString()}</span>
                </li>
              ))}
            </ul>
            <Progress value={pct} className="mt-3 h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
