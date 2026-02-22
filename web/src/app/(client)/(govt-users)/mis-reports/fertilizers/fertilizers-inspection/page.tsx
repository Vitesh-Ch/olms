
import { Header } from "../../components/layout/header"
import { FertilizerInspectionReport } from "../../components/fertilizer-reports/fertilizer-inspection-report"

export default function FertilizersInspectionPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Inspection Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < FertilizerInspectionReport userRole={"admin"} />
        </div>
      </div>
    )
}