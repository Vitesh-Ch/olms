import { FormDReceivalReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/formd-receival-report"
import { Header } from "../../components/layout/header"

export default function LicenseCountPage() {
  return (
    <div>
        <Header 
          title="Form-D Receivals Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <FormDReceivalReport userRole={"admin"} />
        </div>
      </div>
    )
}