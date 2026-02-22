
import { Header } from "../../components/layout/header"
import { TotalLicensesReport } from "../../components/fertilizer-reports/total-licenses-report"

export default function TotalLicensesPage() {
  return (
    <div>
        <Header 
          title="Total Licenses Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < TotalLicensesReport userRole={"admin"} />
        </div>
      </div>
    )
}