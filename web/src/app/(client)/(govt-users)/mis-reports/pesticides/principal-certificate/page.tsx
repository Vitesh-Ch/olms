"use client"

import { PrincipalCertificateReport } from "@/app/(client)/(govt-users)/mis-reports/components/pesticides-reports/principal-certificate-report"
import { Header } from "../../components/layout/header"

export default function PrincipalCertificatePage() {
  return (
      <div>
          <Header 
            title="Principal Certificate Report"
            showBackButton={true}       
            showHomeButton={true}       
            showBreadcrumbs={true}     
          />
          <div className="mt-6">
           <PrincipalCertificateReport userRole="super-admin" />
          </div>
        </div>
      )
}
