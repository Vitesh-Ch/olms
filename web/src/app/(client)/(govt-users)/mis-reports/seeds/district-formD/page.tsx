import { DistrictFormDReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/district-formD-report"
import { Header } from "../../components/layout/header"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="District form- D Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
         <DistrictFormDReport userRole={"admin"} />
         
        </div>
      </div>
    )
}