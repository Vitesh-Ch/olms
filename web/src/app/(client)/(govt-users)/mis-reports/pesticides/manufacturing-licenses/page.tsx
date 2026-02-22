"use client"

import { ManufacturingLicensesReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/manufacturing-licenses-report"
import { Header } from "../../components/layout/header"

export default function ManufacturingLicensesPage() {
  return (
      <div>
          <Header 
            title="Manufacturing Licenses Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
           <ManufacturingLicensesReport userRole="super-admin" />
          </div>
        </div>
      )

}
