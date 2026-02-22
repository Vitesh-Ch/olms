/**
 * Data Adapter Abstraction
 *
 * Swap this default mock adapter with a real database-backed adapter without
 * touching API routes or UI. Implement the DataAdapter interface and export
 * your adapter via getDataAdapter().
 */

export type Role = "super-admin" | "admin" | "dept-head"

export type AuthContext = {
  userId: string
  role: Role
  assignedDistrict?: string | null
  assignedDivision?: string | null
}

export type ReportQuery = {
  page?: number
  pageSize?: number
  search?: string
  district?: string | null
  division?: string | null
  mandal?: string | null
  dateFrom?: string | null
  dateTo?: string | null
  month?: string | null // YYYY-MM
}

/**
 * Generic row shape used by the General Prompt Base table.
 * Modules can return additional fields; unknown fields are ignored by generic columns.
 */
export type ReportRow = {
  id?: string
  slNo?: number
  district?: string
  division?: string | null
  mandal?: string
  firmName?: string
  licenseNo?: string
  product?: string
  variety?: string
  quantity?: number
  unit?: string
  applicationDate?: string // ISO YYYY-MM-DD
  status?: string
  // allow arbitrary additional fields per report
  [key: string]: unknown
}

export type Paged<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface DataAdapter {
  /**
   * Return rows for a given module/report slug with server-side filtering.
   * Apply role-based scoping here if your DB queries can do it efficiently.
   */
  queryReport(params: {
    module: string
    report: string
    query: ReportQuery
    auth: AuthContext
  }): Promise<Paged<ReportRow>>

  /**
   * Return all rows for export. Typically removes pagination limits.
   */
  exportReport(params: {
    module: string
    report: string
    query: ReportQuery
    auth: AuthContext
  }): Promise<ReportRow[]>
}

/* -------------------------------------------------------------------------- */
/* Default Mock Adapter (Server-side only; deterministic)                      */
/* Replace with a real SQL adapter (e.g., Neon/Postgres) when ready.          */
/* -------------------------------------------------------------------------- */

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
  "Sunrise Agencies",
  "Annapurna Stores",
  "Delta Distributors",
  "Sai Krupa Enterprises",
]
const products = ["Cotton", "Paddy", "Tomato", "Mirchi", "Groundnut", "Sunflower"]
const varieties = ["Variety 1", "Variety 2", "Variety 3", "Variety 4", "Variety 5", "Variety 6", "Variety 7"]
const statuses = ["Approved", "Pending", "Rejected"] as const

function random(seed: number) {
  let t = seed % 2147483647
  return () => (t = (t * 48271) % 2147483647) / 2147483647
}
function seedFor(s: string) {
  return s.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
}

function applyRoleScope(rows: ReportRow[], auth: AuthContext) {
  if (auth.role === "super-admin" || auth.role === "dept-head") return rows
  // admin restricted to assigned district/division
  return rows.filter((r) => {
    const dOk = auth.assignedDistrict ? (r.district || "").toLowerCase() === auth.assignedDistrict.toLowerCase() : true
    const vOk = auth.assignedDivision ? (r.division || "").toLowerCase() === auth.assignedDivision.toLowerCase() : true
    return dOk && vOk
  })
}

function filterRows(rows: ReportRow[], q: ReportQuery) {
  let out = [...rows]
  if (q.district && q.district !== "all") out = out.filter((r) => r.district === q.district)
  if (q.division && q.division !== "all") out = out.filter((r) => (r.division || "") === q.division)
  if (q.mandal && q.mandal !== "all") out = out.filter((r) => r.mandal === q.mandal)
  if (q.search && q.search.trim()) {
    const s = q.search.toLowerCase()
    out = out.filter((r) =>
      Object.values(r).some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(s),
      ),
    )
  }
  if (q.dateFrom) out = out.filter((r) => !r.applicationDate || r.applicationDate >= q.dateFrom!)
  if (q.dateTo) out = out.filter((r) => !r.applicationDate || r.applicationDate <= q.dateTo!)
  return out
}

function paginate<T>(rows: T[], page = 1, pageSize = 10): Paged<T> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return { data: rows.slice(start, end), total: rows.length, page, pageSize }
}

class MockAdapter implements DataAdapter {
  async queryReport({
    module,
    report,
    query,
    auth,
  }: {
    module: string
    report: string
    query: ReportQuery
    auth: AuthContext
  }): Promise<Paged<ReportRow>> {
    const seed = seedFor(`${module}:${report}`)
    const rand = random(seed)
    const rows: ReportRow[] = []
    const count = 600

    for (let i = 0; i < count; i++) {
      const district = districts[Math.floor(rand() * districts.length)]
      const division = divisions[Math.floor(rand() * divisions.length)]
      const mandal = mandals[Math.floor(rand() * mandals.length)]
      const firmName = firms[Math.floor(rand() * firms.length)]
      const product = products[Math.floor(rand() * products.length)]
      const variety = varieties[Math.floor(rand() * varieties.length)]
      const qty = Math.floor(rand() * 4500) + 120
      const unit = rand() > 0.7 ? "Kg" : rand() > 0.4 ? "L" : "Tons"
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

    const scoped = applyRoleScope(rows, auth)
    const filtered = filterRows(scoped, query)
    return paginate(filtered, query.page || 1, query.pageSize || 10)
  }

  async exportReport({
    module,
    report,
    query,
    auth,
  }: {
    module: string
    report: string
    query: ReportQuery
    auth: AuthContext
  }): Promise<ReportRow[]> {
    const page = await this.queryReport({ module, report, query: { ...query, page: 1, pageSize: 5000 }, auth })
    return page.data
  }
}

/**
 * Swap this to your real DB adapter. Example skeleton:
 *
 * export class SqlAdapter implements DataAdapter {
 *   constructor(private sql: (strings: TemplateStringsArray, ...args: any[]) => Promise<any>) {}
 *   async queryReport({ module, report, query, auth }): Promise<Paged<ReportRow>> {
 *     // Build SQL using module/report mapping. Apply role scoping in WHERE.
 *     // Return rows & pagination.
 *   }
 *   async exportReport(...) { ... }
 * }
 */

let adapter: DataAdapter | null = null

export function getDataAdapter(): DataAdapter {
  if (!adapter) {
    adapter = new MockAdapter()
  }
  return adapter
}
