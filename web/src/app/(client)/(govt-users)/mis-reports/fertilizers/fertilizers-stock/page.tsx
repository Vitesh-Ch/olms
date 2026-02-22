
import { Header } from "../../components/layout/header"
import { FertilizerStockReport } from "../../components/fertilizer-reports/fertilizer-stock-report"

export default function FertilizersStockPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Stock Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < FertilizerStockReport userRole={"admin"} />
        </div>
      </div>
    )
}