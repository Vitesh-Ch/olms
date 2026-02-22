import { Department } from "@/sharedutilities/enum/department"
import { Header } from "../../components/layout/header"
import { ApplicationReportStatus } from "../../components/pesticides-reports/application-reports-status"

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
        <ApplicationReportStatus userRole={"admin"} department={Department.PESTICIDES} />
        </div>
      </div>
    )
}