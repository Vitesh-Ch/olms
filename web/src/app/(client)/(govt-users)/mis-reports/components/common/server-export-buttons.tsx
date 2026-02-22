"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export function ServerExportButtons({
  href,
  filenameBase,
  headers,
}: {
  href: string
  filenameBase: string
  headers?: HeadersInit
}) {
  const open = (format: "xlsx" | "pdf") => {
    const url = href + (href.includes("?") ? "&" : "?") + `format=${format}`
    // Use a hidden link to include headers not supported by window.open
    // For now, we will just navigate; server should not require headers for exports in this mock setup.
    window.open(url, "_blank")
  }

  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => open("xlsx")} title={`Download ${filenameBase}.xlsx`}>
        <Download className="mr-2 h-4 w-4" />
        Download Excel
      </Button>
      <Button variant="outline" onClick={() => open("pdf")} title={`Download ${filenameBase}.pdf`}>
        <Download className="mr-2 h-4 w-4" />
        Download PDF
      </Button>
    </div>
  )
}
