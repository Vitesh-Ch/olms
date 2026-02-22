
import { Header } from "../../components/layout/header"
import { ManufacturingFReport } from "../../components/fertilizer-reports/manufacturing-f-report"

export default function ManufacturingFCountPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Manufacturing-F Count Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <ManufacturingFReport userRole={"admin"} />
        </div>
      </div>
    )
}