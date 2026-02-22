import { ApplicationStatusReport } from "@/app/(client)/(govt-users)/mis-reports/components/fertilizer-reports/application-status-report"
import { Header } from "../../components/layout/header"
import { Department } from "@/sharedutilities/enum/department"

export default function FertilizerApplicationStatusPage() {
  return (
    <div>
        <Header 
          title="Application Status Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-2">
        <ApplicationStatusReport userRole={"admin"}  department={Department.FERTILIZERS}/>
        </div>
      </div>
    )
}
