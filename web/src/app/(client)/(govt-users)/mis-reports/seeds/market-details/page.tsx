import { MarketingDetailsReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/marketing-details-report"
import { Header } from "../../components/layout/header"

export default function MarketDetailsPage() {
  return (
    <div>
        <Header 
          title="Market Details Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <MarketingDetailsReport userRole={"admin"} />
        </div>
      </div>
    )
}