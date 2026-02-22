"use client"

import { ManufacturingStockReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/manufacturing-stock-report"
import { Header } from "../../components/layout/header"

export default function ManufacturingStockPage() {
  return (
      <div>
          <Header 
            title="Manufacturing Stock Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
          <ManufacturingStockReport userRole="super-admin" />
          </div>
        </div>
      )
}
