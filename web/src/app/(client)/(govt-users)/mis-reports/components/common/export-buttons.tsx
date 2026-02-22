"use client"

import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react'

interface ExportButtonsProps {
  data: any[]
  filename: string
  reportTitle?: string
}

export function ExportButtons({ data, filename, reportTitle }: ExportButtonsProps) {
  const exportToExcel = () => {
    // Implementation for Excel export
    console.log("Exporting to Excel:", { data, filename })
    alert(`Exporting ${data.length} records to Excel as ${filename}.xlsx`)
  }

  const exportToPDF = () => {
    // Implementation for PDF export
    console.log("Exporting to PDF:", { data, filename, reportTitle })
    alert(`Exporting ${data.length} records to PDF as ${filename}.pdf`)
  }

  const printReport = () => {
    // Implementation for printing
    console.log("Printing report:", { data, reportTitle })
    window.print()
  }

  return (
    <div className="flex space-x-2">
      <Button onClick={exportToExcel} variant="outline" size="sm">
        <FileSpreadsheet className="h-4 w-4 mr-2" />
        Excel
      </Button>
      <Button onClick={exportToPDF} variant="outline" size="sm">
        <FileText className="h-4 w-4 mr-2" />
        PDF
      </Button>
      <Button onClick={printReport} variant="outline" size="sm">
        <Printer className="h-4 w-4 mr-2" />
        Print
      </Button>
    </div>
  )
}
