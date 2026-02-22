
import { Header } from "../../components/layout/header"
import { FertilizerRetailReport } from "../../components/fertilizer-reports/fertilizer-retail-report"

export default function FertilizersRetailPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Retail Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < FertilizerRetailReport userRole={"admin"} />
        </div>
      </div>
    )
}