
import { Header } from "../../components/layout/header"
import { ManufacturingA2Report } from "../../components/fertilizer-reports/manufacturing-a2-report"

export default function ManufacturingA2LicensesPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Manufacturing-A2 Licenses Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < ManufacturingA2Report userRole={"admin"} />
        </div>
      </div>
    )
}