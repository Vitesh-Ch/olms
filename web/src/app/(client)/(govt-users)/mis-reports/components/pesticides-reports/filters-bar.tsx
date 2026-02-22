"use client"

import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DISTRICTS, DIVISIONS, MANDALS, type FilterSpec } from "@/lib/pesticides-reports"

export type Filters = {
  district?: string
  division?: string
  mandal?: string
  dateFrom?: string
  dateTo?: string
  month?: string
  search?: string
}

export function FiltersBar({
  flags,
  filters,
  onChange,
  onApply,
}: {
  flags: FilterSpec
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  onApply: () => void
}) {
  const months = useMemo(() => {
    const arr: string[] = []
    const d = new Date()
    for (let i = 0; i < 12; i++) {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, "0")
      arr.push(`${y}-${m}`)
      d.setMonth(d.getMonth() - 1)
    }
    return arr
  }, [])

  return (
    <Card className="mb-4">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          {flags.district && (
            <select
              aria-label="District"
              className="h-9 rounded-md border px-2 bg-white"
              value={filters.district ?? "all"}
              onChange={(e) => onChange({ district: e.target.value })}
            >
              <option value="all">All Districts</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
          {flags.division && (
            <select
              aria-label="Division"
              className="h-9 rounded-md border px-2 bg-white"
              value={filters.division ?? "all"}
              onChange={(e) => onChange({ division: e.target.value })}
            >
              <option value="all">All Divisions</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
          {flags.mandal && (
            <select
              aria-label="Mandal"
              className="h-9 rounded-md border px-2 bg-white"
              value={filters.mandal ?? "all"}
              onChange={(e) => onChange({ mandal: e.target.value })}
            >
              <option value="all">All Mandals</option>
              {MANDALS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
          {flags.dateRange && (
            <>
              <Input
                type="date"
                aria-label="From date"
                value={filters.dateFrom ?? ""}
                onChange={(e) => onChange({ dateFrom: e.target.value })}
                className="bg-white"
              />
              <Input
                type="date"
                aria-label="To date"
                value={filters.dateTo ?? ""}
                onChange={(e) => onChange({ dateTo: e.target.value })}
                className="bg-white"
              />
            </>
          )}
          {flags.month && (
            <select
              aria-label="Month"
              className="h-9 rounded-md border px-2 bg-white"
              value={filters.month ?? ""}
              onChange={(e) => onChange({ month: e.target.value })}
            >
              <option value="">Select Month</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
          <div className="md:col-span-1 flex items-center gap-2">
            <Button onClick={onApply} className="w-full md:w-auto">
              Apply
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
