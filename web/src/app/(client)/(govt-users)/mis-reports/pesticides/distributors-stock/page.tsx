"use client"

import { DistributorsStockReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/distributors-stock-report"
import { Header } from "../../components/layout/header"

export default function DistributorsStockPage() {
  return (
      <div>
          <Header 
            title="Distributors Stock Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
           <DistributorsStockReport userRole="super-admin" />
          </div>
        </div>
      )
}
