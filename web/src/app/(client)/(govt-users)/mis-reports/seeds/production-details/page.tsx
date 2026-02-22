import { ProductionDetailsReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/production-details-report"
import { Header } from "../../components/layout/header"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="Production Details Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <ProductionDetailsReport userRole={"admin"} />
        </div>
      </div>
    )
}