"use client"

import { RetailLicensesReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/retail-licenses-report"
import { Header } from "../../components/layout/header"

export default function RetailLicensesPage() {
  return (
      <div>
          <Header 
            title="Retail Licenses Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
          <RetailLicensesReport userRole={"super-admin"}  />
          </div>
        </div>
      )
}
