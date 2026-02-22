"use client"

import { HouseholdPestControlReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/household-pest-control-report"
import { Header } from "../../components/layout/header"

export default function HouseholdPestControlPage() {
  return (

        <div>
            <Header 
              title="Household Pest control Reports"
              showBackButton={true}       
              showHomeButton={true}       
              showBreadcrumbs={true}     
            />
            <div className="mt-6">
            <HouseholdPestControlReport userRole="super-admin" />
            </div>
          </div>
  )
}
