"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { ColumnDef } from "@tanstack/react-table"
import type { ReportRow } from "@/lib/report-data"
import { reportRegistry } from "@/lib/report-frontend-registry"
import { Filters, FiltersBar } from "../../../components/pesticides-reports/filters-bar"
import { ServerExportButtons } from "../../../components/common/server-export-buttons"
import { DataTable } from "../../../components/pesticides-reports/data-table"

type ReportResponse = {
  data: ReportRow[]
  page: number
  pageSize: number
  total: number
}

export default function ReportPage() {
  const params = useParams<{ module: string; report: string }>()
  const searchParams = useSearchParams()

  const moduleName = decodeURIComponent(params.module)
  const reportName = decodeURIComponent(params.report)
  const registryKey = `${moduleName}:${reportName}`
  const meta = reportRegistry[registryKey]

  const [filters, setFilters] = useState<Filters>({
    district: searchParams.get("district") || "all",
    division: searchParams.get("division") || "all",
    mandal: searchParams.get("mandal") || "all",
    dateFrom: searchParams.get("dateFrom") || "",
    dateTo: searchParams.get("dateTo") || "",
    search: searchParams.get("q") || "",
  })
  const [page, setPage] = useState(Number(searchParams.get("page") || "1"))
  const [pageSize, setPageSize] = useState(Number(searchParams.get("pageSize") || "10"))
  const [rows, setRows] = useState<ReportRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const columns = useMemo<ColumnDef<ReportRow>[]>(
    () => [
      { accessorKey: "slNo", header: "Sl No", cell: ({ row }) => row.original.slNo, enableSorting: true },
      { accessorKey: "district", header: "District", cell: ({ row }) => row.original.district, enableSorting: true },
      {
        accessorKey: "division",
        header: "Division",
        cell: ({ row }) => row.original.division || "-",
        enableSorting: true,
      },
      { accessorKey: "mandal", header: "Mandal", cell: ({ row }) => row.original.mandal, enableSorting: true },
      { accessorKey: "firmName", header: "Firm/Dealer", cell: ({ row }) => row.original.firmName, enableSorting: true },
      {
        accessorKey: "licenseNo",
        header: "License No",
        cell: ({ row }) => row.original.licenseNo,
        enableSorting: true,
      },
      { accessorKey: "product", header: "Product/Crop", cell: ({ row }) => row.original.product, enableSorting: true },
      { accessorKey: "variety", header: "Variety/Type", cell: ({ row }) => row.original.variety, enableSorting: true },
      {
        accessorKey: "quantity",
        header: "Quantity",
        cell: ({ row }) => (row.original.quantity != null ? row.original.quantity.toLocaleString() : ""),
        enableSorting: true,
      },
      { accessorKey: "unit", header: "Unit", cell: ({ row }) => row.original.unit, enableSorting: true },
      {
        accessorKey: "applicationDate",
        header: "Application Date",
        cell: ({ row }) => row.original.applicationDate,
        enableSorting: true,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.status ? (
            <Badge
              variant={
                row.original.status === "Approved"
                  ? "default"
                  : row.original.status === "Pending"
                    ? "secondary"
                    : "destructive"
              }
            >
              {row.original.status}
            </Badge>
          ) : null,
        enableSorting: true,
      },
    ],
    [],
  )

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const qs = new URLSearchParams()
      qs.set("page", String(page))
      qs.set("pageSize", String(pageSize))
      if (filters.district) qs.set("district", filters.district)
      if (filters.division) qs.set("division", String(filters.division))
      if (filters.mandal) qs.set("mandal", filters.mandal)
      if (filters.dateFrom) qs.set("dateFrom", String(filters.dateFrom))
      if (filters.dateTo) qs.set("dateTo", String(filters.dateTo))
      if (filters.search) qs.set("q", String(filters.search))
      const url = `/api/reports/${encodeURIComponent(moduleName)}/${encodeURIComponent(reportName)}?${qs.toString()}`
      const res = await fetch(url)
      const json = (await res.json()) as ReportResponse
      setRows(json.data)
      setTotal(json.total)
    } finally {
      setLoading(false)
    }
  }, [moduleName, reportName, page, pageSize, filters])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const titleText = meta?.title || `${capitalize(moduleName)} – ${formatReportName(reportName)}`
  const exportBaseUrl =
    `/api/reports/${encodeURIComponent(moduleName)}/${encodeURIComponent(reportName)}?` +
    new URLSearchParams({
      district: filters.district || "",
      division: String(filters.division || ""),
      mandal: filters.mandal || "",
      dateFrom: String(filters.dateFrom || ""),
      dateTo: String(filters.dateTo || ""),
      q: String(filters.search || ""),
    }).toString()

  return (
    <div className="px-4 py-4 md:py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{titleText}</h1>
          <p className="text-sm text-muted-foreground">MIS Report</p>
        </div>
        <ServerExportButtons href={exportBaseUrl} filenameBase={`${moduleName}-${reportName}`} />
      </div>

      <FiltersBar
        filters={filters}
        onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
        showDivision={meta?.showDivision}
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
              onPageChange={(p) => {
                setPage(p)
              }}
              onPageSizeChange={(ps) => {
                setPageSize(ps)
                setPage(1)
              }}
            />
          )}
        </CardContent>
      </Card>

      <Separator className="my-6" />
      <div className="text-xs text-muted-foreground">
        Data is fetched from server Route Handlers in the App Router [^3].
      </div>
    </div>
  )
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
function formatReportName(s: string) {
  return s.split("-").map(capitalize).join(" ")
}
