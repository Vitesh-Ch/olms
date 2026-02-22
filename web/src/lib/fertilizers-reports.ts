export type ColumnSpec = {
  key: string
  label: string
  numeric?: boolean
}
export type FilterFlags = {
  district?: boolean
  division?: boolean
  mandal?: boolean
  dateRange?: boolean
  month?: boolean
}
export type FertReportKey =
  | "total-licenses"
  | "manufacturing-f-licenses"
  | "manufacturing-a2-licenses"
  | "state-wholesale-licenses"
  | "retail-licenses"
  | "licenses-processed"
  | "valid-grace-expired-licenses"
  | "half-yearly-inspection-manufacturing"
  | "applications-pending-beyond-x-days"
  | "stock-report-form-n"

export type ReportConfig = {
  key: FertReportKey
  title: string
  filters: FilterFlags
  columns: ColumnSpec[]
}

export const DISTRICTS = [
  "Alluri Sitarama Raju",
  "Anakapalle",
  "Anantapur",
  "Bapatla",
  "Chittoor",
  "Dr. B.R. Ambedkar Konaseema",
  "East Godavari",
  "Eluru",
  "Guntur",
  "Kakinada",
  "Krishna",
  "Kurnool",
  "Nandyal",
  "NTR",
  "Palnadu",
  "Prakasam",
  "Sri Potti Sriramulu Nellore",
  "Sri Sathya Sai",
  "Srikakulam",
  "Tirupati",
  "Visakhapatnam",
  "Vizianagaram",
  "West Godavari",
  "YSR Kadapa",
]
export const DIVISIONS = ["Division A", "Division B", "Division C"]

const REPORTS: Record<FertReportKey, ReportConfig> = {
  "total-licenses": {
    key: "total-licenses",
    title: "Fertilizers – Total Number of Licenses",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "manufacturing_form_f", label: "Manufacturing Form F", numeric: true },
      { key: "manufacturing_form_a2", label: "Manufacturing Form A2", numeric: true },
      { key: "state_wholesale", label: "State Wholesale", numeric: true },
      { key: "district_wholesale", label: "District Wholesale", numeric: true },
      { key: "divisional_wholesale", label: "Divisional Wholesale", numeric: true },
      { key: "retail", label: "Retail", numeric: true },
    ],
  },
  "manufacturing-f-licenses": {
    key: "manufacturing-f-licenses",
    title: "Fertilizers – Manufacturing F Licenses",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "npk_mixture", label: "NPK Mixture", numeric: true },
      { key: "ap_micronutrients", label: "AP Micronutrients", numeric: true },
      { key: "other_state_micronutrients", label: "Other State Micronutrients", numeric: true },
      { key: "total", label: "Total", numeric: true },
    ],
  },
  "manufacturing-a2-licenses": {
    key: "manufacturing-a2-licenses",
    title: "Fertilizers – Manufacturing A2 Licenses",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "organic_fertilizers", label: "Organic Fertilizers", numeric: true },
      { key: "biofertilizers", label: "Biofertilizers", numeric: true },
      { key: "straight_micronutrients", label: "Straight Micronutrients", numeric: true },
      { key: "ws_complex_fert", label: "WS Complex Fert", numeric: true },
      { key: "ws_mixture_fert", label: "WS Mixture Fert", numeric: true },
      { key: "biostimulants", label: "Biostimulants", numeric: true },
      { key: "fortified_fertilizers", label: "Fortified Fertilizers", numeric: true },
      { key: "other", label: "Other", numeric: true },
    ],
  },
  "state-wholesale-licenses": {
    key: "state-wholesale-licenses",
    title: "Fertilizers – State Wholesale Licenses",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "ap_state_sources", label: "AP State Sources", numeric: true },
      { key: "other_state_form_os", label: "Other State Form Os", numeric: true },
      { key: "imported_fertilizers", label: "Imported Fertilizers", numeric: true },
    ],
  },
  "retail-licenses": {
    key: "retail-licenses",
    title: "Fertilizers – Retail Licenses",
    filters: { district: true, division: true, mandal: true },
    columns: [
      { key: "private_outlets", label: "Private Outlets", numeric: true },
      { key: "societies", label: "Societies", numeric: true },
      { key: "rsks", label: "RSKs", numeric: true },
      { key: "fpos", label: "FPOs", numeric: true },
      { key: "total", label: "Total", numeric: true },
    ],
  },
  "licenses-processed": {
    key: "licenses-processed",
    title: "Fertilizers – Licenses Processed",
    filters: { district: true, division: true, mandal: true, dateRange: true },
    columns: [
      { key: "licenses_received", label: "Licenses Received", numeric: true },
      { key: "under_process", label: "Under Process", numeric: true },
      { key: "sanctioned", label: "Sanctioned", numeric: true },
      { key: "rejected", label: "Rejected", numeric: true },
    ],
  },
  "valid-grace-expired-licenses": {
    key: "valid-grace-expired-licenses",
    title: "Fertilizers – Valid, Grace Period, Expired Licenses",
    filters: { district: true, division: true, mandal: true, dateRange: true },
    columns: [
      { key: "total_licenses", label: "Total Licenses", numeric: true },
      { key: "grace_period", label: "Grace Period", numeric: true },
      { key: "expired", label: "Expired", numeric: true },
    ],
  },
  "half-yearly-inspection-manufacturing": {
    key: "half-yearly-inspection-manufacturing",
    title: "Fertilizers – Half Yearly Inspection Report Status",
    filters: { district: true, division: true, mandal: true, dateRange: true },
    columns: [
      { key: "total_units", label: "Total Units", numeric: true },
      { key: "reports_submitted", label: "Reports Submitted", numeric: true },
      { key: "reports_not_submitted", label: "Reports Not Submitted", numeric: true },
    ],
  },
  "applications-pending-beyond-x-days": {
    key: "applications-pending-beyond-x-days",
    title: "Fertilizers – Applications Pending Beyond X Days",
    filters: { district: true, mandal: true, division: true },
    columns: [
      { key: "firm_name", label: "Firm Name" },
      { key: "application_id", label: "Application ID" },
      { key: "license_category", label: "License Category" },
      { key: "days_pending", label: "Days Pending", numeric: true },
    ],
  },
  "stock-report-form-n": {
    key: "stock-report-form-n",
    title: "Fertilizers – Stock Report (Form N)",
    filters: { district: true, division: true, mandal: true, month: true },
    columns: [
      { key: "retail_dealers_updated", label: "Retail Dealers Updated", numeric: true },
      { key: "biostimulants", label: "Biostimulants", numeric: true },
      { key: "organic_fertilizers", label: "Organic Fertilizers", numeric: true },
      { key: "biofertilizers", label: "Biofertilizers", numeric: true },
    ],
  },
}

export function getFertilizerReportBySlug(slug: string | undefined | null): ReportConfig | undefined {
  if (!slug) return undefined
  return REPORTS[slug as FertReportKey]
}
