export type Role = "super-admin" | "admin" | "dept-head"

export type ReportRow = {
  id: string
  slNo: number
  district: string
  division?: string | null
  mandal: string
  firmName: string
  licenseNo: string
  product: string
  variety: string
  quantity: number
  unit: "Tons" | "Kg" | "L"
  applicationDate: string // ISO date
  status: "Approved" | "Pending" | "Rejected"
}

export type ReportQueryType = {
  page?: number
  pageSize?: number
  search?: string
  district?: string
  division?: string
  mandal?: string
  dateFrom?: string
  dateTo?: string
}

export type ReportResponse = {
  data: ReportRow[]
  page: number
  pageSize: number
  total: number
}

const districts = [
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
const divisions = [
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
const mandals = [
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

const firms = [
  "Sri Lakshmi Agro",
  "GreenLeaf Traders",
  "Krishna Seeds",
  "Coastal Agri",
  "Sunrise Fert & Seeds",
  "Annapurna Agencies",
  "Delta Distributors",
  "Sai Krupa Stores",
]

const products = ["Cotton", "Paddy", "Tomato", "Mirchi", "Groundnut", "Sunflower"]
const varieties = ["Variety 1", "Variety 2", "Variety 3", "Variety 4", "Variety 5", "Variety 6", "Variety 7"]
const statuses: ReportRow["status"][] = ["Approved", "Pending", "Rejected"]

function random(seed: number) {
  // simple LCG for deterministic mock data
  let t = seed % 2147483647
  return () => (t = (t * 48271) % 2147483647) / 2147483647
}

/**
 * Generates a deterministic dataset per module/report pair.
 * Only the server calls this. Client never generates mock data.
 */
export function generateDataset(module: string, report: string, count = 500): ReportRow[] {
  const rand = random((module + report).split("").reduce((a, c) => a + c.charCodeAt(0), 0) + count)
  const rows: ReportRow[] = []
  for (let i = 0; i < count; i++) {
    const district = districts[Math.floor(rand() * districts.length)]
    const division = divisions[Math.floor(rand() * divisions.length)]
    const mandal = mandals[Math.floor(rand() * mandals.length)]
    const firmName = firms[Math.floor(rand() * firms.length)]
    const product = products[Math.floor(rand() * products.length)]
    const variety = varieties[Math.floor(rand() * varieties.length)]
    const qty = Math.floor(rand() * 4500) + 120
    const unit: ReportRow["unit"] = rand() > 0.7 ? "Kg" : rand() > 0.4 ? "L" : "Tons"
    const status = statuses[Math.floor(rand() * statuses.length)]
    const daysAgo = Math.floor(rand() * 365)
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)

    rows.push({
      id: `${module}-${report}-${i + 1}`,
      slNo: i + 1,
      district,
      division,
      mandal,
      firmName,
      licenseNo: `${district.slice(0, 3).toUpperCase()}-${String(10000 + Math.floor(rand() * 90000))}`,
      product,
      variety,
      quantity: qty,
      unit,
      applicationDate: date.toISOString().slice(0, 10),
      status,
    })
  }
  return rows
}

export function applyRoleRestriction(
  rows: ReportRow[],
  role: Role,
  assignedDistrict?: string | null,
  assignedDivision?: string | null,
) {
  if (role === "super-admin") return rows
  if (role === "admin") {
    return rows.filter((r) => {
      const dOk = assignedDistrict ? r.district.toLowerCase() === assignedDistrict.toLowerCase() : true
      const vOk = assignedDivision ? r.division?.toLowerCase() === assignedDivision.toLowerCase() : true
      return dOk && vOk
    })
  }
  // dept-head: read-only, but can see all data
  return rows
}

export function filterRows(rows: ReportRow[], q: ReportQueryType) {
  let out = rows
  if (q.district && q.district !== "all") out = out.filter((r) => r.district === q.district)
  if (q.division && q.division !== "all") out = out.filter((r) => (r.division || "") === q.division)
  if (q.mandal && q.mandal !== "all") out = out.filter((r) => r.mandal === q.mandal)
  if (q.search && q.search.trim()) {
    const s = q.search.toLowerCase()
    out = out.filter((r) =>
      [r.district, r.division, r.mandal, r.firmName, r.licenseNo, r.product, r.variety, r.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(s)),
    )
  }
  if (q.dateFrom) {
    out = out.filter((r) => r.applicationDate >= q.dateFrom!)
  }
  if (q.dateTo) {
    out = out.filter((r) => r.applicationDate <= q.dateTo!)
  }
  return out
}

export function paginate(rows: ReportRow[], page = 1, pageSize = 10): ReportResponse {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    data: rows.slice(start, end),
    page,
    pageSize,
    total: rows.length,
  }
}

/**
 * Generic Report Utilities using the data adapter.
 */
import { getDataAdapter, type AuthContext, type Paged, type ReportRow } from "./data-adapter"

export async function fetchReportRows(params: {
  module: string
  report: string
  query: ReportQueryType
  auth: AuthContext
}): Promise<Paged<ReportRow>> {
  const adapter = getDataAdapter()
  return adapter.queryReport(params)
}

export async function exportReportRows(params: {
  module: string
  report: string
  query: ReportQueryType
  auth: AuthContext
}) {
  const adapter = getDataAdapter()
  return adapter.exportReport(params)
}
