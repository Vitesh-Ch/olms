
import { Header } from "../../components/layout/header"
import { LicenseProcessingReport } from "../../components/fertilizer-reports/license-processing-report"


export default function LicensesProcessingPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Processing Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < LicenseProcessingReport userRole={"admin"} />
        </div>
      </div>
    )
}