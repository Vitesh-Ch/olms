import type { ReportQuery } from "./data-adapter"
import { exportReportRows, fetchReportRows } from "./report-data"
import { getAuthContext } from "./server-auth"
import * as XLSX from "xlsx"

export async function getReportJSON(module: string, report: string, searchParams: URLSearchParams) {
  const q: ReportQuery = {
    page: Number(searchParams.get("page") || "1"),
    pageSize: Number(searchParams.get("pageSize") || "10"),
    search: searchParams.get("q") || undefined,
    district: searchParams.get("district"),
    division: searchParams.get("division"),
    mandal: searchParams.get("mandal"),
    dateFrom: searchParams.get("dateFrom"),
    dateTo: searchParams.get("dateTo"),
    month: searchParams.get("month"),
  }
  const auth = await getAuthContext()
  return fetchReportRows({ module, report, query: q, auth })
}

export async function buildExportResponse(
  module: string,
  report: string,
  searchParams: URLSearchParams,
  format: "xlsx" | "csv",
) {
  const q: ReportQuery = {
    search: searchParams.get("q") || undefined,
    district: searchParams.get("district"),
    division: searchParams.get("division"),
    mandal: searchParams.get("mandal"),
    dateFrom: searchParams.get("dateFrom"),
    dateTo: searchParams.get("dateTo"),
    month: searchParams.get("month"),
    page: 1,
    pageSize: 100000, // pull all
  }
  const auth = await getAuthContext()
  const rows = await exportReportRows({ module, report, query: q, auth })
  const filenameBase = `${module}-${report}-${new Date().toISOString().slice(0, 10)}`

  if (format === "xlsx") {
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Report")
    const binary = XLSX.write(wb, { type: "array", bookType: "xlsx" })
    return new Response(binary, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filenameBase}.xlsx"`,
      },
    })
  }

  // CSV streaming for large datasets
  const headers = Object.keys(rows[0] || {})
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(headers.join(",") + "\n"))
      for (const r of rows) {
        const line = headers.map((h) => csvSafe(r[h])).join(",") + "\n"
        controller.enqueue(encoder.encode(line))
      }
      controller.close()
    },
  })
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filenameBase}.csv"`,
    },
  })
}

function csvSafe(v: unknown) {
  const s = v == null ? "" : String(v)
  return `"${s.replace(/"/g, '""')}"`
}
