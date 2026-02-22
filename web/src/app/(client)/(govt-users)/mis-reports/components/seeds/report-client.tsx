"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChevronLeft, ChevronRight, Download } from "lucide-react"
import { seedsReportRegistry, DISTRICTS, DIVISIONS, MANDALS, type SeedsReportId } from "@/lib/seeds-reports"
import { cn } from "@/lib/utils"

type ApiResponse = {
  rows: any[]
  total: number
}

export default function ReportClient({ reportId }: { reportId: SeedsReportId }) {
  const cfg = seedsReportRegistry[reportId]
  const [district, setDistrict] = useState<string>("all")
  const [division, setDivision] = useState<string>("all")
  const [mandal, setMandal] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState<string>("")
  const [dateTo, setDateTo] = useState<string>("")
  const [search, setSearch] = useState<string>("")
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")
  const [data, setData] = useState<ApiResponse>({ rows: [], total: 0 })

  const [sortKey, setSortKey] = useState<string>("")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      if (district !== "all") params.set("district", district)
      if (division !== "all") params.set("division", division)
      if (mandal !== "all") params.set("mandal", mandal)
      if (dateFrom) params.set("dateFrom", dateFrom)
      if (dateTo) params.set("dateTo", dateTo)
      if (search) params.set("search", search)
      params.set("page", String(page))
      params.set("pageSize", String(pageSize))

      const res = await fetch(`/api/seeds/${reportId}?` + params.toString(), { cache: "no-store" })
      if (!res.ok) throw new Error(`Server returned ${res.status}`)
      const json = (await res.json()) as ApiResponse
      setData(json)
    } catch (e: any) {
      setError(e.message || "Failed to load")
    } finally {
      setLoading(false)
    }
  }, [district, division, mandal, dateFrom, dateTo, search, page, pageSize, reportId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const sortedRows = useMemo(() => {
    if (!sortKey) return data.rows
    const rows = [...data.rows]
    rows.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av === bv) return 0
      return (av > bv ? 1 : -1) * (sortDir === "asc" ? 1 : -1)
    })
    return rows
  }, [data.rows, sortDir, sortKey])

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams()
    if (district !== "all") params.set("district", district)
    if (division !== "all") params.set("division", division)
    if (mandal !== "all") params.set("mandal", mandal)
    if (dateFrom) params.set("dateFrom", dateFrom)
    if (dateTo) params.set("dateTo", dateTo)
    if (search) params.set("search", search)
    return params.toString()
  }, [district, division, mandal, dateFrom, dateTo, search])


  console.log('license list reports')

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
            {cfg.filters.district && (
              <div className="space-y-1">
                <Label>District</Label>
                <Select value={district} onValueChange={(v) => setDistrict(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {DISTRICTS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {cfg.filters.division && (
              <div className="space-y-1">
                <Label>Division</Label>
                <Select value={division} onValueChange={(v) => setDivision(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {DIVISIONS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {cfg.filters.mandal && (
              <div className="space-y-1">
                <Label>Mandal</Label>
                <Select value={mandal} onValueChange={(v) => setMandal(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select mandal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    {MANDALS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {cfg.filters.dateRange && (
              <>
                <div className="space-y-1">
                  <Label>From</Label>
                  <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>To</Label>
                  <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                </div>
              </>
            )}
            <div className="space-y-1">
              <Label>Search</Label>
              <Input placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              onClick={() => {
                setPage(1)
                fetchData()
              }}
            >
              Apply
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDistrict("all")
                setDivision("all")
                setMandal("all")
                setDateFrom("")
                setDateTo("")
                setSearch("")
                setPage(1)
              }}
            >
              Reset
            </Button>
            <div className="ml-auto flex gap-2">
              <a
                className={cn("inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm", "hover:bg-accent")}
                href={`/api/seeds/${reportId}/export?format=xlsx&${exportUrl}`}
              >
                <Download className="h-4 w-4" /> Download Excel
              </a>
              <a
                className={cn("inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm", "hover:bg-accent")}
                href={`/api/seeds/${reportId}/export?format=csv&${exportUrl}`}
              >
                <Download className="h-4 w-4" /> Download CSV
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {cfg.columns.map((c) => (
                    <TableHead
                      key={c.key}
                      className="cursor-pointer select-none"
                      onClick={() => {
                        if (sortKey === c.key) {
                          setSortDir(sortDir === "asc" ? "desc" : "asc")
                        } else {
                          setSortKey(c.key)
                          setSortDir("asc")
                        }
                      }}
                      aria-sort={sortKey === c.key ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      {c.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={cfg.columns.length}>Loading…</TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={cfg.columns.length} className="text-red-600">
                      {error}
                    </TableCell>
                  </TableRow>
                ) : sortedRows.length ? (
                  sortedRows.map((row, idx) => (
                    <TableRow key={idx}>
                      {cfg.columns.map((c) => (
                        <TableCell key={c.key}>{String(row[c.key] ?? "")}</TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={cfg.columns.length}>No results</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {data.total === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, data.total)} of{" "}
              {data.total}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">{page}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => p + 1)}
                disabled={page * pageSize >= data.total || loading}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(Number(v))
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-[90px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 20, 50, 100].map((s) => (
                    <SelectItem key={s} value={String(s)}>
                      {s}/page
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
