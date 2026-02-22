"use client"

import { RetailersStockReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/retailers-stock-report"
import { Header } from "../../components/layout/header"

export default function RetailersStockPage() {
  return (
      <div>
          <Header 
            title="Retailers Stock Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
          <RetailersStockReport userRole="super-admin" />
          </div>
        </div>
      )
}
