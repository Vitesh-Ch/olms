
import { Header } from "../../components/layout/header"
import { StateWholesaleReport } from "../../components/fertilizer-reports/state-wholesale-report"

export default function StateWholesalePage() {
  return (
    <div>
        <Header 
          title="Fertilizers Wholesale License Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < StateWholesaleReport userRole={"admin"} />
        </div>
      </div>
    )
}