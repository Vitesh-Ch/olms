import { ApplicationStatusReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/application-status-report"
import { Header } from "../../components/layout/header"
import { Department } from "@/sharedutilities/enum/department"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="Application Status Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <ApplicationStatusReport userRole={"admin"}  department={Department.SEEDS}/>
        </div>
      </div>
    )
}