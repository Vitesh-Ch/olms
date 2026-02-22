"use client"

import { useEffect, useMemo, useState } from "react"
import { getFertilizerReportBySlug, type ColumnSpec } from "@/lib/fertilizers-reports"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FiltersBar, type Filters } from "@/components/reports/filters-bar"
import { DataTable } from "@/components/reports/data-table"
import type { ColumnDef } from "@tanstack/react-table"
import { ServerExportButtons } from "@/components/common/server-export-buttons"
import { DISTRICTS } from "@/lib/geo"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Role = "super-admin" | "admin" | "dept-head"

export default function ReportClient({ slug }: { slug: string }) {
  const def = getFertilizerReportBySlug(slug)!
  const [filters, setFilters] = useState<Filters>({
    district: "all",
    division: "all",
    mandal: "all",
    search: "",
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<Role>("super-admin")
  const [assignedDistrict, setAssignedDistrict] = useState<string>("defaultDistrict")
  const [assignedDivision, setAssignedDivision] = useState<string>("defaultDivision")

  const flags = def.flags

  const columns = useMemo<ColumnDef<any, any>[]>(() => {
    const cols: ColumnSpec[] = def.columns
    return cols.map((c) => ({
      accessorKey: c.key,
      header: c.label,
      cell: ({ row }) => <span className="tabular-nums">{row.getValue(c.key) as any}</span>,
    }))
  }, [def.columns])

  async function fetchData(nextPage = page, nextPageSize = pageSize) {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set("page", String(nextPage))
      params.set("pageSize", String(nextPageSize))
      if (filters.district) params.set("district", filters.district)
      if (filters.division) params.set("division", filters.division)
      if (filters.mandal) params.set("mandal", filters.mandal)
      if (filters.search) params.set("search", filters.search)
      if (filters.dateFrom) params.set("dateFrom", filters.dateFrom)
      if (filters.dateTo) params.set("dateTo", filters.dateTo)
      if (filters.month) params.set("month", filters.month)

      const res = await fetch(`/api/fertilizers/${slug}?` + params.toString(), {
        headers: {
          "x-role": role,
          "x-assigned-district": assignedDistrict,
          "x-assigned-division": assignedDivision,
        },
      })
      const data = await res.json()
      setRows(data.rows)
      setTotal(data.total)
      setPage(nextPage)
      setPageSize(nextPageSize)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData(1, pageSize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, role, assignedDistrict, assignedDivision])

  const apiUrlForExport = useMemo(() => {
    const p = new URLSearchParams()
    p.set("page", "1")
    p.set("pageSize", String(Math.max(5000, total || 5000)))
    if (filters.district) p.set("district", filters.district)
    if (filters.division) p.set("division", filters.division)
    if (filters.mandal) p.set("mandal", filters.mandal)
    if (filters.search) p.set("search", filters.search)
    if (filters.dateFrom) p.set("dateFrom", filters.dateFrom)
    if (filters.dateTo) p.set("dateTo", filters.dateTo)
    if (filters.month) p.set("month", filters.month)
    return `/api/fertilizers/${slug}/export?` + p.toString()
  }, [filters, slug, total])

  return (
    <div className="container mx-auto p-4 space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl font-semibold">{def.title}</CardTitle>
            <div className="text-sm text-muted-foreground">Fertilizers Module • MIS Report</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger className="h-8 w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super-admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="dept-head">Dept Head</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {role === "admin" && (
              <>
                <div className="flex items-center gap-2">
                  <Label>Assigned District</Label>
                  <Select value={assignedDistrict} onValueChange={setAssignedDistrict}>
                    <SelectTrigger className="h-8 w-[180px]">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="defaultDistrict">None</SelectItem>
                      {DISTRICTS.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Label>Assigned Division</Label>
                  <Select value={assignedDivision} onValueChange={setAssignedDivision}>
                    <SelectTrigger className="h-8 w-[180px]">
                      <SelectValue placeholder="Optional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="defaultDivision">None</SelectItem>
                      {/* Divisions can mirror districts list for demo */}
                      {DISTRICTS.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            <Badge variant="secondary" className="h-8 flex items-center">
              {rows.length.toLocaleString()} rows
            </Badge>
            <ServerExportButtons
              apiUrl={apiUrlForExport}
              filename={def.slug}
              headers={{
                "x-role": role,
                "x-assigned-district": assignedDistrict,
                "x-assigned-division": assignedDivision,
              }}
            />
          </div>
        </CardHeader>
        <CardContent>
          <FiltersBar
            flags={flags}
            divisionLabel={def.divisionLabel || "Division"}
            filters={filters}
            onChange={(p) => setFilters((f) => ({ ...f, ...p }))}
            onApply={() => fetchData(1, pageSize)}
          />

          <DataTable
            columns={columns}
            data={rows}
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={(p) => fetchData(p, pageSize)}
            onPageSizeChange={(s) => fetchData(1, s)}
          />

          {loading && <div className="text-sm text-muted-foreground mt-2">Loading…</div>}
        </CardContent>
      </Card>
    </div>
  )
}
