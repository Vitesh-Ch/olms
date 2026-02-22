// Central registry and helpers for Pesticides reports.
// Exposes geo lists, report configs, alias resolution, and mock server generators.
// Replace generateRows() with DB queries later via a data adapter.

export type Role = "super-admin" | "admin" | "dept-head"

export type ColumnSpec = { key: string; label: string; numeric?: boolean }
export type FilterSpec = {
  district?: boolean
  division?: boolean
  mandal?: boolean
  dateRange?: boolean
  month?: boolean
}

export type ReportKey =
  | "manufacturing-licenses-summary"
  | "commercial-pest-control-operations"
  | "principal-certificate-appendix"
  | "retail-licenses-summary"
  | "household-pest-control-licenses"
  | "half-yearly-inspection-manufacturing"
  | "stock-report-manufacturing"
  | "stock-report-marketers"
  | "stock-report-distributors"
  | "stock-report-retailers"

export type ReportConfig = {
  key: ReportKey
  title: string
  filters: FilterSpec
  columns: ColumnSpec[]
}

// Geo lists used by filters
export const DISTRICTS = [
  "Anantapur",
  "Chittoor",
  "East Godavari",
  "Guntur",
  "Krishna",
  "Kurnool",
  "Nellore",
  "Prakasam",
  "Srikakulam",
  "Visakhapatnam",
  "Vizianagaram",
  "West Godavari",
  "YSR Kadapa",
]

export const DIVISIONS = [
  "Anantapur",
  "Chittoor",
  "Eluru",
  "Guntur",
  "Kakinada",
  "Kurnool",
  "Nellore",
  "Rajahmundry",
  "Tirupati",
  "Vijayawada",
  "Visakhapatnam",
  "Vizianagaram",
]

export const MANDALS = [
  "Adoni",
  "Machilipatnam",
  "Bantumilli",
  "Mopidevi",
  "Movva",
  "Vuyyuru",
  "Nidadavole",
  "Kovvur",
  "Tadepalligudem",
  "Bhimadole",
  "Bhimavaram",
  "Palacole",
]

// Canonical report registry
export const PESTICIDES_REPORTS: Record<ReportKey, ReportConfig> = {
  "manufacturing-licenses-summary": {
    key: "manufacturing-licenses-summary",
    title: "Pesticides – Manufacturing Licenses Summary",
    filters: { district: true, mandal: true },
    columns: [
      { key: "district", label: "District" },
      { key: "mandal", label: "Mandal" },
      { key: "totalLicenses", label: "Total Manufacturing Licenses", numeric: true },
    ],
  },
  "commercial-pest-control-operations": {
    key: "commercial-pest-control-operations",
    title: "Pesticides – Commercial Pest Control Operations (Fumigation)",
    filters: { district: true, mandal: true },
    columns: [
      { key: "company", label: "Company Name" },
      { key: "district", label: "District" },
      { key: "mandal", label: "Mandal" },
      { key: "alp", label: "ALP Operations", numeric: true },
      { key: "mbr", label: "MBR Operations", numeric: true },
      { key: "both", label: "Both", numeric: true },
    ],
  },
  "principal-certificate-appendix": {
    key: "principal-certificate-appendix",
    title: "Pesticides – Principal Certificate (Appendix)",
    filters: { district: true, mandal: true },
    columns: [
      { key: "company", label: "Company Name" },
      { key: "distributors", label: "No. of Distributors", numeric: true },
      { key: "products", label: "Total Products", numeric: true },
    ],
  },
  "retail-licenses-summary": {
    key: "retail-licenses-summary",
    title: "Pesticides – Retail Licenses Summary",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "district", label: "District" },
      { key: "division", label: "Division" },
      { key: "mandal", label: "Mandal" },
      { key: "privateOutlets", label: "Private Outlets", numeric: true },
      { key: "societies", label: "Societies", numeric: true },
      { key: "rsks", label: "RSKs", numeric: true },
      { key: "fpos", label: "FPOs", numeric: true },
      { key: "total", label: "Total", numeric: true },
    ],
  },
  "household-pest-control-licenses": {
    key: "household-pest-control-licenses",
    title: "Pesticides – Pest Control Operations (Household)",
    filters: { district: true, mandal: true },
    columns: [
      { key: "district", label: "District" },
      { key: "mandal", label: "Mandal" },
      { key: "totalLicenses", label: "Total Household Pest Control Licenses", numeric: true },
    ],
  },
  "half-yearly-inspection-manufacturing": {
    key: "half-yearly-inspection-manufacturing",
    title: "Pesticides – Half Yearly Inspection Report Status (Manufacturing Units)",
    filters: { district: true, mandal: true, dateRange: true },
    columns: [
      { key: "district", label: "District" },
      { key: "mandal", label: "Mandal" },
      { key: "totalUnits", label: "Total Units", numeric: true },
      { key: "submitted", label: "Reports Submitted", numeric: true },
      { key: "notSubmitted", label: "Reports Not Submitted", numeric: true },
    ],
  },
  "stock-report-manufacturing": {
    key: "stock-report-manufacturing",
    title: "Pesticides – Stock Report (Manufacturing Units)",
    filters: { district: true, mandal: true, month: true },
    columns: [
      { key: "district", label: "District" },
      { key: "mandal", label: "Mandal" },
      { key: "submitted", label: "Firms Submitted", numeric: true },
      { key: "notSubmitted", label: "Firms Not Submitted", numeric: true },
    ],
  },
  "stock-report-marketers": {
    key: "stock-report-marketers",
    title: "Pesticides – Stock Report (Marketers)",
    filters: { month: true },
    columns: [
      { key: "totalMarketers", label: "Total Marketers", numeric: true },
      { key: "submitted", label: "Firms Submitted", numeric: true },
      { key: "notSubmitted", label: "Firms Not Submitted", numeric: true },
    ],
  },
  "stock-report-distributors": {
    key: "stock-report-distributors",
    title: "Pesticides – Stock Report (Distributors)",
    filters: { month: true },
    columns: [
      { key: "totalDistributors", label: "Total Distributors", numeric: true },
      { key: "submitted", label: "Firms Submitted", numeric: true },
      { key: "notSubmitted", label: "Firms Not Submitted", numeric: true },
    ],
  },
  "stock-report-retailers": {
    key: "stock-report-retailers",
    title: "Pesticides – Stock Report (Retailer Dealers)",
    filters: { district: true, month: true },
    columns: [
      { key: "district", label: "District" },
      { key: "totalRetailers", label: "Total Retail Dealers", numeric: true },
      { key: "submitted", label: "Firms Submitted", numeric: true },
      { key: "notSubmitted", label: "Firms Not Submitted", numeric: true },
    ],
  },
}

// Slug aliases for friendlier URLs
const ALIASES: Record<string, ReportKey> = {
  "manufacturing-licenses": "manufacturing-licenses-summary",
  "retail-licenses": "retail-licenses-summary",
  "inspection-reports": "half-yearly-inspection-manufacturing",
  "half-yearly-inspection": "half-yearly-inspection-manufacturing",
  "marketers-stock": "stock-report-marketers",
  "manufacturing-stock": "stock-report-manufacturing",
  "distributors-stock": "stock-report-distributors",
  "retailers-stock": "stock-report-retailers",
  "principal-certificate": "principal-certificate-appendix",
  "commercial-pest-control-operations-fumigation": "commercial-pest-control-operations",
}

export function resolveReportKey(slug: string): ReportKey | null {
  const s = decodeURIComponent(slug || "").toLowerCase()
  const keys = Object.keys(PESTICIDES_REPORTS) as ReportKey[]
  if ((keys as string[]).includes(s)) return s as ReportKey
  return ALIASES[s] ?? null
}

export function getReportConfigBySlug(slug: string): ReportConfig | undefined {
  const key = resolveReportKey(slug)
  return key ? PESTICIDES_REPORTS[key] : undefined
}

export function getReportConfig(slug: string): ReportConfig | undefined {
  return getReportConfigBySlug(slug)
}

// ---------------- Server-side utilities (mock generator until DB integration) ----------------
function random(seed: number) {
  let t = seed % 2147483647
  return () => (t = (t * 48271) % 2147483647) / 2147483647
}
function seedFor(key: string) {
  return key.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
}
function pick<T>(arr: T[], r: () => number) {
  return arr[Math.floor(r() * arr.length)]
}
export type Query = {
  page?: number
  pageSize?: number
  search?: string
  district?: string | null
  division?: string | null
  mandal?: string | null
  dateFrom?: string | null
  dateTo?: string | null
  month?: string | null
}
export function generateRows(report: ReportKey, q: Query): any[] {
  const r = random(seedFor(report + JSON.stringify(q || {})))
  const dOk = (v: string) => (!q.district || q.district === "all" ? true : v === q.district)
  const vOk = (v?: string | null) => (!q.division || q.division === "all" ? true : v === q.division)
  const mOk = (v: string) => (!q.mandal || q.mandal === "all" ? true : v === q.mandal)

  switch (report) {
    case "manufacturing-licenses-summary": {
      const rows: any[] = []
      for (let i = 0; i < 160; i++) {
        const district = pick(DISTRICTS, r)
        const mandal = pick(MANDALS, r)
        if (dOk(district) && mOk(mandal)) rows.push({ district, mandal, totalLicenses: Math.floor(r() * 50) + 5 })
      }
      return rows
    }
    case "commercial-pest-control-operations": {
      const companies = ["Sri Lakshmi Agro", "GreenLeaf Traders", "Coastal Fumigation", "Sunrise Agencies"]
      const rows: any[] = []
      for (let i = 0; i < 120; i++) {
        const district = pick(DISTRICTS, r)
        const mandal = pick(MANDALS, r)
        if (dOk(district) && mOk(mandal)) {
          rows.push({
            company: pick(companies, r),
            district,
            mandal,
            alp: Math.floor(r() * 6),
            mbr: Math.floor(r() * 6),
            both: Math.floor(r() * 3),
          })
        }
      }
      return rows
    }
    case "principal-certificate-appendix": {
      const companies = ["Delta Pesticides Pvt Ltd", "AP Agro Inputs", "Kisan Plus", "Sun Agro Chemicals"]
      const rows: any[] = []
      for (let i = 0; i < 100; i++) {
        if (dOk(pick(DISTRICTS, r)) && mOk(pick(MANDALS, r))) {
          rows.push({
            company: pick(companies, r),
            distributors: Math.floor(r() * 40) + 5,
            products: Math.floor(r() * 120) + 10,
          })
        }
      }
      return rows
    }
    case "retail-licenses-summary": {
      const rows: any[] = []
      for (let i = 0; i < 220; i++) {
        const district = pick(DISTRICTS, r)
        const division = pick(DIVISIONS, r)
        const mandal = pick(MANDALS, r)
        if (dOk(district) && vOk(division) && mOk(mandal)) {
          const privateOutlets = Math.floor(r() * 120) + 10
          const societies = Math.floor(r() * 50)
          const rsks = Math.floor(r() * 20)
          const fpos = Math.floor(r() * 15)
          const total = privateOutlets + societies + rsks + fpos
          rows.push({ district, division, mandal, privateOutlets, societies, rsks, fpos, total })
        }
      }
      return rows
    }
    case "household-pest-control-licenses": {
      const rows: any[] = []
      for (let i = 0; i < 160; i++) {
        const district = pick(DISTRICTS, r)
        const mandal = pick(MANDALS, r)
        if (dOk(district) && mOk(mandal)) rows.push({ district, mandal, totalLicenses: Math.floor(r() * 80) + 5 })
      }
      return rows
    }
    case "half-yearly-inspection-manufacturing": {
      const rows: any[] = []
      for (let i = 0; i < 200; i++) {
        const district = pick(DISTRICTS, r)
        const mandal = pick(MANDALS, r)
        const totalUnits = Math.floor(r() * 60) + 10
        const submitted = Math.min(totalUnits, Math.floor(totalUnits * (0.4 + r() * 0.6)))
        const notSubmitted = totalUnits - submitted
        if (dOk(district) && mOk(mandal)) rows.push({ district, mandal, totalUnits, submitted, notSubmitted })
      }
      return rows
    }
    case "stock-report-manufacturing": {
      const rows: any[] = []
      for (let i = 0; i < 160; i++) {
        const district = pick(DISTRICTS, r)
        const mandal = pick(MANDALS, r)
        if (dOk(district) && mOk(mandal)) {
          rows.push({ district, mandal, submitted: Math.floor(r() * 40) + 5, notSubmitted: Math.floor(r() * 20) })
        }
      }
      return rows
    }
    case "stock-report-marketers": {
      const totalMarketers = 800 + Math.floor(r() * 140)
      const submitted = Math.floor(totalMarketers * (0.55 + r() * 0.35))
      const notSubmitted = totalMarketers - submitted
      return [{ totalMarketers, submitted, notSubmitted }]
    }
    case "stock-report-distributors": {
      const totalDistributors = 1200 + Math.floor(r() * 160)
      const submitted = Math.floor(totalDistributors * (0.5 + r() * 0.4))
      const notSubmitted = totalDistributors - submitted
      return [{ totalDistributors, submitted, notSubmitted }]
    }
    case "stock-report-retailers": {
      const rows: any[] = []
      for (const district of DISTRICTS) {
        if (!dOk(district)) continue
        const totalRetailers = 300 + Math.floor(r() * 220)
        const submitted = Math.floor(totalRetailers * (0.5 + r() * 0.4))
        const notSubmitted = totalRetailers - submitted
        rows.push({ district, totalRetailers, submitted, notSubmitted })
      }
      return rows
    }
  }
}

export function searchRows<T extends Record<string, any>>(rows: T[], q?: string | null) {
  if (!q || !q.trim()) return rows
  const s = q.toLowerCase()
  return rows.filter((r) =>
    Object.values(r).some((v) =>
      String(v ?? "")
        .toLowerCase()
        .includes(s),
    ),
  )
}
export function applyRoleRestriction<T extends { district?: string; division?: string | null }>(
  rows: T[],
  role: Role,
  assignedDistrict?: string | null,
  assignedDivision?: string | null,
) {
  if (role === "super-admin") return rows
  if (role === "admin") {
    return rows.filter((r) => {
      const dOk = assignedDistrict ? (r.district || "").toLowerCase() === assignedDistrict.toLowerCase() : true
      const vOk = assignedDivision ? (r.division || "").toLowerCase() === assignedDivision.toLowerCase() : true
      return dOk && vOk
    })
  }
  return rows
}
export type Paged<T> = { data: T[]; page: number; pageSize: number; total: number }
export function paginate<T>(rows: T[], page = 1, pageSize = 10): Paged<T> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return { data: rows.slice(start, end), total: rows.length, page, pageSize }
}
