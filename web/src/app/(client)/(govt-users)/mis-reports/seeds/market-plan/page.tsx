import { MarketPlanReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/market-plan-report"
import { Header } from "../../components/layout/header"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="Market Plan Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <MarketPlanReport userRole={"admin"} />
        </div>
      </div>
    )
}