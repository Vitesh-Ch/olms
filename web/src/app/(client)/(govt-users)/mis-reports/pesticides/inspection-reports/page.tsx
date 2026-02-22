"use client"

import { InspectionReportsReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/inspection-reports-report"
import { Header } from "../../components/layout/header"

export default function InspectionReportsPage() {
  return (
      <div>
          <Header 
            title="Inspection Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
           <InspectionReportsReport userRole="super-admin" />
          </div>
        </div>
      )
}
