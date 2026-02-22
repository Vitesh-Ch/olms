import {
  DISTRICTS,
  DIVISIONS,
  MANDALS,
  type ReportConfig,
  seedsReportRegistry,
  type SeedsReportId,
} from "./seeds-reports"

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(arr: T[], rand: () => number) {
  return arr[Math.floor(rand() * arr.length)]
}

function dateInRange(rand: () => number, from?: string, to?: string) {
  const start = from ? new Date(from).getTime() : new Date(new Date().getFullYear(), 0, 1).getTime()
  const end = to ? new Date(to).getTime() : Date.now()
  const ts = start + Math.floor(rand() * Math.max(1, end - start))
  const d = new Date(ts)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

export type SeedsRole = "Super Admin" | "Admin" | "Dept Head"

export type SeedsFilters = {
  district?: string
  division?: string
  mandal?: string
  dateFrom?: string
  dateTo?: string
  search?: string
  page?: number
  pageSize?: number
}

export function getReportConfig(id: SeedsReportId): ReportConfig {
  return seedsReportRegistry[id]
}

export function listReportIds(): SeedsReportId[] {
  return Object.keys(seedsReportRegistry) as SeedsReportId[]
}

export function generateRows(
  id: SeedsReportId,
  filters: SeedsFilters,
  role: SeedsRole,
  assignments?: { district?: string; division?: string },
) {
  const effectiveFilters = { ...filters }
  if (role === "Admin") {
    if (assignments?.district) effectiveFilters.district = assignments.district
    if (assignments?.division) effectiveFilters.division = assignments.division
  }

  const page = Math.max(1, Number(effectiveFilters.page) || 1)
  const pageSize = Math.max(1, Math.min(500, Number(effectiveFilters.pageSize) || 10))
  const search = (effectiveFilters.search || "").toLowerCase()

  const rand = mulberry32(42 + id.length)
  const rows: any[] = []

  const districts =
    effectiveFilters.district && effectiveFilters.district !== "all" ? [effectiveFilters.district] : DISTRICTS
  const divisions =
    effectiveFilters.division && effectiveFilters.division !== "all"
      ? [effectiveFilters.division]
      : DIVISIONS.slice(0, 6)
  const mandals =
    effectiveFilters.mandal && effectiveFilters.mandal !== "all" ? [effectiveFilters.mandal] : MANDALS.slice(0, 8)

  switch (id) {
    case "dealer-license-summary": {
      for (const d of districts) {
        for (const v of divisions) {
          for (const m of mandals) {
            const licenseCount = Math.floor(rand() * 100) + 10
            rows.push({ district: d, division: v, mandal: m, licenseCount })
          }
        }
      }
      break
    }
    case "seed-producer-licenses": {
      let i = 1
      for (const d of districts) {
        for (const m of mandals) {
          const n = Math.floor(rand() * 8) + 3
          for (let k = 0; k < n; k++) {
            rows.push({
              producerName: `Producer ${String.fromCharCode(64 + (i % 26 || 26))} ${i}`,
              licenseNo: `PRD-${d.substring(0, 3).toUpperCase()}-${1000 + i}`,
              district: d,
              mandal: m,
            })
            i++
          }
        }
      }
      break
    }
    case "seed-processing-units": {
      let i = 1
      for (const d of districts) {
        for (const m of mandals) {
          const n = Math.floor(rand() * 5) + 2
          for (let k = 0; k < n; k++) {
            rows.push({
              unitName: `SPU-${d.substring(0, 2).toUpperCase()}-${i}`,
              location: `${m}, ${d}`,
              capacity: `${Math.floor(rand() * 500) + 100} TPA`,
            })
            i++
          }
        }
      }
      break
    }
    case "seed-distribution-licenses": {
      let i = 1
      for (const d of districts) {
        for (const m of mandals) {
          const n = Math.floor(rand() * 8) + 5
          for (let k = 0; k < n; k++) {
            rows.push({
              dealerName: `Dealer ${i}`,
              licenseNo: `DSL-${d.substring(0, 3).toUpperCase()}-${2000 + i}`,
              district: d,
              mandal: m,
            })
            i++
          }
        }
      }
      break
    }
    case "stock-and-sales": {
      for (let i = 1; i <= 400; i++) {
        const d = pick(districts, rand)
        const m = pick(mandals, rand)
        const party = rand() > 0.5 ? `Dealer ${i}` : `Producer ${i}`
        const period = dateInRange(rand, effectiveFilters.dateFrom, effectiveFilters.dateTo).slice(0, 7)
        rows.push({
          party,
          stockQty: Math.floor(rand() * 1000) + 100,
          salesQty: Math.floor(rand() * 800),
          period,
          district: d,
          mandal: m,
        })
      }
      break
    }
    case "inspection-reports": {
      for (let i = 1; i <= 250; i++) {
        const d = pick(districts, rand)
        const m = pick(mandals, rand)
        rows.push({
          district: d,
          mandal: m,
          inspectionDate: dateInRange(rand, effectiveFilters.dateFrom, effectiveFilters.dateTo),
          findings: rand() > 0.7 ? "Non-compliance observed" : "Compliant",
        })
      }
      break
    }
    case "expired-valid-licenses": {
      for (let i = 1; i <= 300; i++) {
        const d = pick(districts, rand)
        const m = pick(mandals, rand)
        const status = rand() > 0.8 ? "Expired" : "Valid"
        rows.push({
          licenseNo: `LIC-${d.substring(0, 2).toUpperCase()}-${3000 + i}`,
          party: rand() > 0.5 ? `Dealer ${i}` : `Producer ${i}`,
          status,
          expiryDate: dateInRange(rand, effectiveFilters.dateFrom, effectiveFilters.dateTo),
          district: d,
          mandal: m,
        })
      }
      break
    }
    case "application-status": {
      const statuses = ["Submitted", "Under Review", "Approved", "Rejected"]
      for (let i = 1; i <= 250; i++) {
        const d = pick(districts, rand)
        const m = pick(mandals, rand)
        rows.push({
          applicationId: `APP-${d.substring(0, 2).toUpperCase()}-${4000 + i}`,
          applicant: rand() > 0.5 ? `Dealer ${i}` : `Producer ${i}`,
          district: d,
          mandal: m,
          status: pick(statuses, rand),
          submittedOn: dateInRange(rand, effectiveFilters.dateFrom, effectiveFilters.dateTo),
          lastUpdatedBy: `Officer ${String.fromCharCode(65 + (i % 26))}`,
        })
      }
      break
    }
  }

  const filtered = search
    ? rows.filter((r) => Object.values(r).some((v) => String(v).toLowerCase().includes(search)))
    : rows

  const total = filtered.length
  const start = (page - 1) * pageSize
  const pageRows = filtered.slice(start, start + pageSize)

  return { rows: pageRows, total }
}
