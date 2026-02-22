"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { KpiCard } from "./widgets/kpi-card"
import { StackedBarChartCard } from "./widgets/stacked-bar-chart-card"
import { APMapCard } from "./widgets/ap-map-card"
import { TopFirmsCard } from "./widgets/top-firms-card"
import { GaugeCard } from "./widgets/gauge-card"

type Module = "seeds" | "pesticides" | "fertilizers"

type DashboardPayload = {
  kpis: {
    key: string
    title: string
    totalLabel: string
    total: number
    stats: { label: string; value: number; color?: string }[]
    icon: string
  }[]
  stateSales: {
    title: string
    series: { key: string; label: string; color: string }[]
    data: Record<string, number | string>[]
  }
  licenseHolders: { title: string; count: number }
  topFirms: {
    title: string
    district: string
    rows: { subdivision: string; mandal: string; crop: string; variety: string; quantity: string }[]
  }
  districtGauge: { title: string; total: number; balance: number; sales: number }
}

export function ModuleDashboard({ module }: { module: Module }) {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/${module}/dashboard`, { cache: "no-store" })
        if (!res.ok) throw new Error(`Failed to load ${module} dashboard`)
        const json = (await res.json()) as DashboardPayload
        if (mounted) setData(json)
      } catch (e: any) {
        if (mounted) setError(e?.message || "Unknown error")
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [module])

  if (loading) {
    return (
      <div className="p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-36 animate-pulse bg-white" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="h-[360px] animate-pulse bg-white" />
          <Card className="h-[360px] animate-pulse bg-white" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return <div className="p-6 text-red-600">Error: {error ?? "No data"}</div>
  }

  return (
    <main className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Button variant="outline" className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 bg-transparent">
          Export
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.kpis.map((k) => (
          <KpiCard
            key={k.key}
            title={k.title}
            totalLabel={k.totalLabel}
            total={k.total}
            stats={k.stats}
            iconName={k.icon}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <StackedBarChartCard
          title={data.stateSales.title}
          series={data.stateSales.series}
          data={data.stateSales.data}
        />
        <APMapCard title={data.licenseHolders.title} count={data.licenseHolders.count} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TopFirmsCard title={data.topFirms.title} district={data.topFirms.district} rows={data.topFirms.rows} />
        <GaugeCard
          title={data.districtGauge.title}
          total={data.districtGauge.total}
          balance={data.districtGauge.balance}
          sales={data.districtGauge.sales}
        />
      </div>
    </main>
  )
}
