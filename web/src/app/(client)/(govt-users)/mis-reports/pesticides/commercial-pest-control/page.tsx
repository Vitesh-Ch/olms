"use client"

import { CommercialPestControlReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/commercial-pest-control-report"
import { Header } from "../../components/layout/header"

export default function CommercialPestControlPage() {
  return (
      <div>
          <Header 
            title="Commercial Pest Control Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
           <CommercialPestControlReport userRole="super-admin" />
          </div>
        </div>
      )
}
