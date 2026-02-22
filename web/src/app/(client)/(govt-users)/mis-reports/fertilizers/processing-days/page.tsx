
import { Header } from "../../components/layout/header"
import { ProcessingDaysReport } from "../../components/fertilizer-reports/processing-days-report"

export default function ProcessingDaysCountPage() {
  return (
    <div>
        <Header 
          title="Fertilizers Processing Days Count Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        < ProcessingDaysReport userRole={"admin"} />
        </div>
      </div>
    )
}