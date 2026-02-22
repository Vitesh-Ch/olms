import { ProductionPlanReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/production-plan-report"
import { Header } from "../../components/layout/header"

export default function ProductionPlanPage() {
  return (
    <div>
        <Header 
          title="Production Plan Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <ProductionPlanReport userRole={"admin"} />
        </div>
      </div>
    )
}