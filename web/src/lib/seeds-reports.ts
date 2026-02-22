// // Seeds report registry, filter flags, and geo constants shared by UI and APIs.

// export type SeedsReportId =
//   | "dealer-license-summary"
//   | "seed-producer-licenses"
//   | "seed-processing-units"
//   | "seed-distribution-licenses"
//   | "stock-and-sales"
//   | "inspection-reports"
//   | "expired-valid-licenses"
//   | "application-status"

// export type ColumnSpec = { key: string; label: string; numeric?: boolean }
// export type FilterFlags = {
//   district?: boolean
//   division?: boolean
//   mandal?: boolean
//   dateRange?: boolean
//   month?: boolean
// }

// // Geo lists used in FiltersBars across Seeds module
// export const DISTRICTS = [
//   "Anantapur",
//   "Chittoor",
//   "East Godavari",
//   "Guntur",
//   "Krishna",
//   "Kurnool",
//   "Nellore",
//   "Prakasam",
//   "Srikakulam",
//   "Visakhapatnam",
//   "Vizianagaram",
//   "West Godavari",
//   "YSR Kadapa",
// ]

// export const DIVISIONS = [
//   "Anantapur",
//   "Chittoor",
//   "Eluru",
//   "Guntur",
//   "Kakinada",
//   "Kurnool",
//   "Nellore",
//   "Rajahmundry",
//   "Tirupati",
//   "Vijayawada",
//   "Visakhapatnam",
//   "Vizianagaram",
// ]

// export const MANDALS = [
//   "Adoni",
//   "Machilipatnam",
//   "Bantumilli",
//   "Mopidevi",
//   "Movva",
//   "Vuyyuru",
//   "Nidadavole",
//   "Kovvur",
//   "Tadepalligudem",
//   "Bhimadole",
//   "Bhimavaram",
//   "Palacole",
// ]

// export type ReportConfig = {
//   id: SeedsReportId
//   title: string
//   filters: FilterFlags
//   columns: ColumnSpec[]
// }

// // Central registry of Seeds reports
// export const seedsReportRegistry: Record<SeedsReportId, ReportConfig> = {
//   "dealer-license-summary": {
//     id: "dealer-license-summary",
//     title: "Seeds – Dealer License Summary",
//     filters: { district: true, division: true, mandal: true },
//     columns: [
//       { key: "district", label: "District" },
//       { key: "division", label: "Division" },
//       { key: "mandal", label: "Mandal" },
//       { key: "licenseCount", label: "License Count", numeric: true },
//     ],
//   },
//   "seed-producer-licenses": {
//     id: "seed-producer-licenses",
//     title: "Seeds – Seed Producer Licenses",
//     filters: { district: true, mandal: true },
//     columns: [
//       { key: "producerName", label: "Producer Name" },
//       { key: "licenseNo", label: "License No." },
//       { key: "district", label: "District" },
//       { key: "mandal", label: "Mandal" },
//     ],
//   },
//   "seed-processing-units": {
//     id: "seed-processing-units",
//     title: "Seeds – Seed Processing Units",
//     filters: { district: true, mandal: true },
//     columns: [
//       { key: "unitName", label: "Unit Name" },
//       { key: "location", label: "Location" },
//       { key: "capacity", label: "Capacity", numeric: true },
//     ],
//   },
//   "seed-distribution-licenses": {
//     id: "seed-distribution-licenses",
//     title: "Seeds – Seed Distribution Licenses",
//     filters: { district: true, mandal: true },
//     columns: [
//       { key: "dealerName", label: "Dealer Name" },
//       { key: "licenseNo", label: "License No." },
//       { key: "district", label: "District" },
//       { key: "mandal", label: "Mandal" },
//     ],
//   },
//   "stock-and-sales": {
//     id: "stock-and-sales",
//     title: "Seeds – Stock and Sales Reports",
//     filters: { district: true, mandal: true, dateRange: true },
//     columns: [
//       { key: "party", label: "Dealer/Producer" },
//       { key: "stockQty", label: "Stock Quantity", numeric: true },
//       { key: "salesQty", label: "Sales Quantity", numeric: true },
//       { key: "period", label: "Period" },
//     ],
//   },
//   "inspection-reports": {
//     id: "inspection-reports",
//     title: "Seeds – Inspection Reports",
//     filters: { district: true, mandal: true, dateRange: true },
//     columns: [
//       { key: "district", label: "District" },
//       { key: "mandal", label: "Mandal" },
//       { key: "inspectionDate", label: "Date of Inspection" },
//       { key: "findings", label: "Findings" },
//     ],
//   },
//   "expired-valid-licenses": {
//     id: "expired-valid-licenses",
//     title: "Seeds – Expired and Valid Licenses",
//     filters: { district: true, mandal: true, dateRange: true },
//     columns: [
//       { key: "licenseNo", label: "License No." },
//       { key: "party", label: "Dealer/Producer" },
//       { key: "status", label: "Status" },
//       { key: "expiryDate", label: "Expiry Date" },
//     ],
//   },
//   "application-status": {
//     id: "application-status",
//     title: "Seeds – Application Status",
//     filters: { district: true, mandal: true, dateRange: true },
//     columns: [
//       { key: "applicationId", label: "Application ID" },
//       { key: "applicant", label: "Applicant" },
//       { key: "district", label: "District" },
//       { key: "mandal", label: "Mandal" },
//       { key: "status", label: "Status" },
//       { key: "submittedOn", label: "Submitted On" },
//       { key: "lastUpdatedBy", label: "Last Updated By" },
//     ],
//   },
// }

// // Aliases to support legacy or friendly slugs
// const seedsAliases: Record<string, SeedsReportId> = {
//   "state-sales": "stock-and-sales",
//   "district-sales": "stock-and-sales",
//   "license-count": "dealer-license-summary",
//   "license-list": "seed-distribution-licenses",
// }

// export function resolveSeedsReportSlug(slug: string): SeedsReportId | null {
//   console.log('calling1')
//   const normalized = String(slug || "")
//     .trim()
//     .toLowerCase()
//   const id = (seedsAliases[normalized] ?? normalized) as SeedsReportId
//   return id in seedsReportRegistry ? id : null
// }

// export function getSeedsReportConfig(slug: string) {
//     console.log('calling2')
//   const id = resolveSeedsReportSlug(slug)
//   if (!id) return null
//   return seedsReportRegistry[id]
// }
