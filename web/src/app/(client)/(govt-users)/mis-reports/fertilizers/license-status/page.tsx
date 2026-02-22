
import { Header } from "../../components/layout/header"
import { FertilizerInspectionReport } from "../../components/fertilizer-reports/fertilizer-inspection-report"
import { LicenseStatusReport } from "../../components/fertilizer-reports/license-status-report"

export default function LicensesStatusPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Licenses Status Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < LicenseStatusReport userRole={"admin"} />
        </div>
      </div>
    )
}