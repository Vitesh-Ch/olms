"use client"
import { getSeedsReportConfig, resolveSeedsReportSlug } from "@/lib/seeds-reports"
import ReportClient from "@/app/(client)/(govt-users)/mis-reports/components/seeds/report-client"
import { Header } from "@/app/(client)/(govt-users)/mis-reports/components/layout/header"

export default function SeedsReportPage({ params }: { params: { report: string } }) {
  // Use alias resolution to find the correct report ID
  const resolvedId = resolveSeedsReportSlug(params.report)
  const cfg = resolvedId ? getSeedsReportConfig(params.report) : null
  console.log('seedsReport page')

  if (!cfg || !resolvedId) {
    return (
      <>
        <Header title="Report Not Found" showBackButton showHomeButton showBreadcrumbs />
        <main className="p-4 md:p-6">
          <div className="text-center py-8">
            <h1 className="text-2xl font-semibold mb-2">Report Not Found</h1>
            <p className="text-muted-foreground">The report "{params.report}" could not be found.</p>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Header title={cfg.title} showBackButton showHomeButton showBreadcrumbs />
      <main className="p-4 md:p-6">
        {/* Pass the resolved ID to the client component */}
        <ReportClient reportId={resolvedId} />
      </main>
    </>
  )
}
