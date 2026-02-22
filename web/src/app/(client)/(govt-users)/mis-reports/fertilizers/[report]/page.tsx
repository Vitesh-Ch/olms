"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Header } from "../../components/layout/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"

import { FiltersBar, type Filters } from "../../components/pesticides-reports/filters-bar"
import { ServerExportButtons } from "../../components/common/server-export-buttons"
import { getFertilizerReportBySlug, type ReportConfig, type ColumnSpec } from "@/lib/fertilizers-reports"
import type { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "../../components/pesticides-reports/data-table"

export default function FertilizersReportScreen() {
  const params = useParams<{ report: string }>()
  const slug = decodeURIComponent(params.report)
  const cfg = getFertilizerReportBySlug(slug)

  const [filters, setFilters] = useState<Filters>({
    district: cfg?.filters.district ? "all" : undefined,
    division: cfg?.filters.division ? "all" : undefined,
    mandal: cfg?.filters.mandal ? "all" : undefined,
    month: cfg?.filters.month ? "" : undefined,
    dateFrom: cfg?.filters.dateRange ? "" : undefined,
    dateTo: cfg?.filters.dateRange ? "" : undefined,
    search: "",
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const columns = useMemo<ColumnDef<any>[]>(() => toColumns(cfg?.columns || []), [cfg?.columns])

  const fetchData = useCallback(async () => {
    if (!cfg) return
    setLoading(true)
    try {
      const qs = new URLSearchParams()
      qs.set("page", String(page))
      qs.set("pageSize", String(pageSize))
      if (filters.district) qs.set("district", String(filters.district))
      if (filters.division) qs.set("division", String(filters.division))
      if (filters.mandal) qs.set("mandal", String(filters.mandal))
      if (filters.dateFrom) qs.set("dateFrom", String(filters.dateFrom))
      if (filters.dateTo) qs.set("dateTo", String(filters.dateTo))
      if (filters.month) qs.set("month", String(filters.month))
      if (filters.search) qs.set("q", String(filters.search))

      const res = await fetch(`/api/fertilizers/${cfg.key}?${qs.toString()}`)
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`)
      const json = (await res.json()) as { data: any[]; page: number; pageSize: number; total: number }
      setRows(json.data)
      setTotal(json.total)
    } finally {
      setLoading(false)
    }
  }, [cfg, page, pageSize, filters])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const exportBaseUrl =
    `/api/fertilizers/${cfg?.key}?` +
    new URLSearchParams({
      district: String(filters.district || ""),
      division: String(filters.division || ""),
      mandal: String(filters.mandal || ""),
      dateFrom: String(filters.dateFrom || ""),
      dateTo: String(filters.dateTo || ""),
      month: String(filters.month || ""),
      q: String(filters.search || ""),
    }).toString()

  return (
    <>
      {cfg ? (
        <>
          <Header title={cfg.title} showBackButton showHomeButton showBreadcrumbs />
          <div className="px-4 py-4 md:py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">{cfg.title}</h1>
                <p className="text-sm text-muted-foreground">MIS Report</p>
              </div>
              <div className="flex items-center gap-2">
                <Separator orientation="vertical" className="h-6" />
                <ServerExportButtons href={exportBaseUrl} filenameBase={cfg.key} />
              </div>
            </div>

            <FiltersBar
              flags={cfg.filters}
              filters={filters}
              onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              onApply={() => {
                setPage(1)
                fetchData()
              }}
            />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Report Data</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3">
                  <Input
                    placeholder="Search in results..."
                    value={filters.search || ""}
                    onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && (setPage(1), fetchData())}
                    className="bg-white"
                  />
                </div>
                {loading ? (
                  <div className="py-10 text-center text-muted-foreground">Loading...</div>
                ) : (
                  <DataTable
                    columns={columns}
                    data={rows}
                    page={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={(p) => setPage(p)}
                    onPageSizeChange={(ps) => {
                      setPageSize(ps)
                      setPage(1)
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <div className="px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Report not found</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">The report “{slug}” is not recognized.</p>
              <p className="text-sm">
                Please go back to{" "}
                <Link className="underline" href="/">
                  Dashboard
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

function toColumns(cols: ReportConfig["columns"]): ColumnDef<any>[] {
  return cols.map((c: ColumnSpec) => ({
    accessorKey: c.key,
    header: c.label,
    cell: ({ row }) => {
      const val = row.original[c.key]
      return c.numeric ? Number(val).toLocaleString() : String(val ?? "-")
    },
    enableSorting: true,
  }))
}
