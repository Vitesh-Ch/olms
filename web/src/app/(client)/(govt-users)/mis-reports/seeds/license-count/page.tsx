

import { LicenseCountReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/license-count-report"
import { Header } from "../../components/layout/header"


export default function LicenseCountPage() {
  return (
    <div>
      <Header 
        title="License Count Report"
        showBackButton={true}       
        showHomeButton={true}       
        showBreadcrumbs={true}     
      />
      <div className="mt-6">
        <LicenseCountReport userRole="admin" />
      </div>
    </div>
  )
}
