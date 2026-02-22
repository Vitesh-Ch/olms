"use client"

import { MarketersStockReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/marketers-stock-report"
import { Header } from "../../components/layout/header"

export default function MarketersStockPage() {
  return (
      <div>
          <Header 
            title="Marketers Stock Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
          <MarketersStockReport userRole="super-admin" />
          </div>
        </div>
      )
}
