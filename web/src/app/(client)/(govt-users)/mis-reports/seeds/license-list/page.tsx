import { LicenseListReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/license-list-report"
import { Header } from "../../components/layout/header"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="Licenses List"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <LicenseListReport userRole={"admin"} />
        </div>
      </div>
    )
}