"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { DataTable } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/data-table"
import { FiltersBar, type Filters } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/filters-bar"
import { ServerExportButtons } from "@/app/(client)/(govt-users)/mis-reports/components/common/server-export-buttons"
import {
  resolveReportKey,
  getReportConfigBySlug,
  type ReportKey,
  type Role,
  type ColumnSpec,
  DISTRICTS,
  DIVISIONS,
} from "@/lib/pesticides-reports"
import type { ColumnDef } from "@tanstack/react-table"

export default function PesticidesReportScreen() {
  const params = useParams<{ report: string }>()
  const slug = decodeURIComponent(params.report)
  const resolvedKey = resolveReportKey(slug)
  const cfg = getReportConfigBySlug(slug)

  const [role, setRole] = useState<Role>("dept-head")
  const [assignedDistrict, setAssignedDistrict] = useState<string>("")
  const [assignedDivision, setAssignedDivision] = useState<string>("")

  // Guard: if slug is unknown, show a friendly message BEFORE touching cfg.*
  const [isReportFound, setIsReportFound] = useState<boolean>(!!resolvedKey && !!cfg)

  const defaults: Filters = {
    district: cfg?.filters.district ? "all" : undefined,
    division: cfg?.filters.division ? "all" : undefined,
    mandal: cfg?.filters.mandal ? "all" : undefined,
    month: cfg?.filters.month ? "" : undefined,
    dateFrom: cfg?.filters.dateRange ? "" : undefined,
    dateTo: cfg?.filters.dateRange ? "" : undefined,
    search: "",
  }
  const [filters, setFilters] = useState<Filters>(defaults)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const columns = useMemo<ColumnDef<any>[]>(() => toTableColumns(cfg?.columns || []), [cfg?.columns])
  const reportKey = resolvedKey as ReportKey

  const fetchData = useCallback(async () => {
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

      const res = await fetch(`/api/pesticides/${reportKey}?${qs.toString()}`, {
        headers: {
          "x-role": role,
          ...(assignedDistrict ? { "x-assigned-district": assignedDistrict } : {}),
          ...(assignedDivision ? { "x-assigned-division": assignedDivision } : {}),
        },
      })
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`)
      const json = (await res.json()) as { data: any[]; page: number; pageSize: number; total: number }
      setRows(json.data)
      setTotal(json.total)
    } finally {
      setLoading(false)
    }
  }, [reportKey, page, pageSize, filters, role, assignedDistrict, assignedDivision])

  useEffect(() => {
    setIsReportFound(!!resolvedKey && !!cfg)
  }, [resolvedKey, cfg])

  useEffect(() => {
    if (isReportFound) {
      fetchData()
    }
  }, [fetchData, isReportFound])

  const exportBaseUrl =
    `/api/pesticides/${reportKey}?` +
    new URLSearchParams({
      district: String(filters.district || ""),
      division: String(filters.division || ""),
      mandal: String(filters.mandal || ""),
      dateFrom: String(filters.dateFrom || ""),
      dateTo: String(filters.dateTo || ""),
      month: String(filters.month || ""),
      q: String(filters.search || ""),
    }).toString()

  const exportHeaders: HeadersInit = {
    "x-role": role,
    ...(assignedDistrict ? { "x-assigned-district": assignedDistrict } : {}),
    ...(assignedDivision ? { "x-assigned-division": assignedDivision } : {}),
  }

  return (
    <div className="px-4 py-4 md:py-6">
      {!isReportFound ? (
        <div className="px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Report not found</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">The report “{slug}” is not recognized.</p>
              <p className="text-sm">Try one of these:</p>
              <ul className="list-disc pl-6 text-sm">
                <li>
                  <Link className="underline" href="/pesticides/marketers-stock">
                    /pesticides/marketers-stock
                  </Link>{" "}
                  (alias of Stock Report — Marketers)
                </li>
                <li>
                  <Link className="underline" href="/pesticides/retail-licenses">
                    /pesticides/retail-licenses
                  </Link>
                </li>
                <li>
                  <Link className="underline" href="/pesticides/inspection-reports">
                    /pesticides/inspection-reports
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{cfg.title}</h1>
              <p className="text-sm text-muted-foreground">MIS Report</p>
            </div>
            <div className="flex items-center gap-2">
              <RolePicker role={role} onChange={setRole} />
              {role === "admin" && (
                <>
                  <Assigned
                    value={assignedDistrict}
                    onChange={setAssignedDistrict}
                    label="Assigned District"
                    list={DISTRICTS}
                  />
                  <Assigned
                    value={assignedDivision}
                    onChange={setAssignedDivision}
                    label="Assigned Division"
                    list={DIVISIONS}
                  />
                </>
              )}
              <Separator orientation="vertical" className="h-6" />
              <ServerExportButtons href={exportBaseUrl} filenameBase={reportKey} headers={exportHeaders} />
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
        </>
      )}
    </div>
  )
}

function toTableColumns(cols: ColumnSpec[]): ColumnDef<any>[] {
  return cols.map((c) => ({
    accessorKey: c.key,
    header: c.label,
    cell: ({ row }) => {
      const val = row.original[c.key]
      return c.numeric ? Number(val).toLocaleString() : String(val ?? "-")
    },
    enableSorting: true,
  }))
}

function RolePicker({ role, onChange }: { role: Role; onChange: (r: Role) => void }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Role:</span>
      <select
        value={role}
        onChange={(e) => onChange(e.target.value as Role)}
        className="h-8 rounded-md border px-2 bg-white"
      >
        <option value="super-admin">Super Admin</option>
        <option value="admin">Admin</option>
        <option value="dept-head">Dept Head</option>
      </select>
    </div>
  )
}

function Assigned({
  value,
  onChange,
  label,
  list,
}: {
  value: string
  onChange: (v: string) => void
  label: string
  list: string[]
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{label}:</span>
      <input
        list={`${label}-list`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="type to filter"
        className="h-8 w-40 rounded-md border px-2 bg-white"
      />
      <datalist id={`${label}-list`}>
        {list.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>
    </div>
  )
}
