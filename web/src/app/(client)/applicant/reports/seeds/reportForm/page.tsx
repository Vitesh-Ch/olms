"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import { NewFormDReport } from "../formD/NewFormDReport";
import {
  findSeedsReportsById,
  updateSeedsReports,
} from "@/actions/seeds/reports/seedsReports";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import {
  SeedsReportsData,
  SeedsReportType,
} from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { NewProductionReport } from "../production/NewProductionReport";
import { NewMarketPlanReport } from "../market-plan/NewMarketPlanReport";

export default function ReportsFormScreen() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const handleApiError = useApiErrorHandler();

  const searchParams = useSearchParams();
  const reportType = searchParams.get("type") as SeedsReportType;
  const level = searchParams.get("level") as Level;
  const subCategory = searchParams.get("subCategory") as SubCategory;
  const id = searchParams.get("id");
  const licenseId = searchParams.get("licenseId") as string;

  const [reports, setReports] = useState<SeedsReportsApplication>(
    {} as SeedsReportsApplication
  );
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchReports();
    }
  }, [id]);

  async function fetchReports() {
    try {
      showLoading();
      const response = await findSeedsReportsById(id as string, accessToken);
      setReports(response);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }
  const route = useRouter();

  const handleSubmit = async (newData: Partial<SeedsReportsData>) => {
    if (!reports.id) return;

    const updatedFormData: SeedsReportsApplication = {
      ...reports,
      status: FormStatus.SUBMITTED,
      reportsData: {
        ...reports.reportsData,
        ...newData,
      },
    };

    try {
      showLoading();
      const response = await updateSeedsReports(
        reports.id as string,
        updatedFormData,
        accessToken
      );
      setReports(response);
      setIsModalOpen(true);
      // route.back();
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  return (
    <div className="container my-10">
      <div className="over-flow-auto">
        {reportType === SeedsReportType.PRODUCTION ? (
          <NewProductionReport
            id={id as string}
            onNext={handleSubmit}
            level={level}
            licenseId={licenseId}
            subCategory={subCategory}
            reportsApplicationData={reports}
          />
        ) : reportType === SeedsReportType.MARKET_PLAN ? (
          <NewMarketPlanReport
            id={id as string}
            onNext={handleSubmit}
            level={level}
            licenseId={licenseId}
            subCategory={subCategory}
            reportsApplicationData={reports}
          />
        ) : (
          <NewFormDReport
            id={id as string}
            onNext={handleSubmit}
            level={level}
            licenseId={licenseId}
            subCategory={subCategory}
            reportsApplicationData={reports}
          />
        )}
      </div>
      <ConfirmLicenseSubmission
        selectedType="REPORTS"
        reportType={reportType}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mobileNumber={session?.user.phoneNumber}
        applicationId={reports?.id}
        accessToken={accessToken}
        isReports={true}
      />
    </div>
  );
}
