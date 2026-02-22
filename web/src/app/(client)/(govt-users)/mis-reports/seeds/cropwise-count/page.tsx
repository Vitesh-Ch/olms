import { CropwiseLicenseReport } from "@/app/(client)/(govt-users)/mis-reports/components/seed-reports/cropwise-license-report"
import { Header } from "../../components/layout/header"

export default function CropWiseLicensePage() {
  return (
    <div>
        <Header 
          title="Crop wise CSL License Report"
          showBackButton={true}       
          showHomeButton={true}       
          showBreadcrumbs={true}     
        />
        <div className="mt-6">
        <CropwiseLicenseReport userRole={"admin"} />
        </div>
      </div>
    )
}