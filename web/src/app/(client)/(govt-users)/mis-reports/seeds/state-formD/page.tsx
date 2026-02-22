import { StateFormDReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/state-formD-report"
import { Header } from "../../components/layout/header"

export default function StateFormDPage() {
  return (
    <div>
        <Header 
          title="State Form D Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
         <StateFormDReport userRole={"admin"} />
        </div>
      </div>
    )
}