"use client";
import { Text } from "@/components/ui/typography";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import { Type } from "@/sharedutilities/enum/type";
import { useLoading } from "@/hooks/use-loading";
import { getFileByUrl } from "@/actions/documents/uploadedImage";
import OlmsShowModal from "@/components/utils/olmsShowModal";
import { PesticidesReportApplication } from "@/sharedinterfaces/pesticides/reports/pesticidesReportApplication.interface";
import { findPesticidesReportsByLicenseId, createPesticidesReports } from "@/actions/pesticides/reports/pesticidesReport";
import { ApplicationForm } from "@/sharedinterfaces/applicationForm/applicationForm.interface";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import Image from "next/image";
import { AiOutlineBarChart, AiOutlineEye } from "react-icons/ai";

export default function AppendixReports({
  id,
  applicationForm,
}: {
  id: string;
  applicationForm?: ApplicationForm;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const handleApiError = useApiErrorHandler();
  const router = useRouter();
  const { showLoading, hideLoading } = useLoading();

  const [existingReports, setReports] = useState<PesticidesReportApplication[]>([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [base64url, setBase64url] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      showLoading();
      const reports = await findPesticidesReportsByLicenseId(
        id,
        accessToken,
      );
      setReports(reports);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (id) {
      void fetchReports();
    }
  }, [id]);

  const handleNewReport = async () => {
    if (!applicationForm) return;
    try {
      const searchParams = {
        department: applicationForm.department,
        level: applicationForm.level,
        category: applicationForm.category,
        subCategory: applicationForm.subCategory,
        type: Type.REPORTS,
        licenseId: id,
        applicantId: session?.user.id || "",
      };

      const response = await createPesticidesReports(searchParams, accessToken);

      if (response.id) {
        router.push(
          `/applicant/reports/pesticides/new-report?id=${response.id}`
        );
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleNewReportClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    void handleNewReport();
  };

  const handleEditReportClick = (reportId?: string) => {
    return () => {
      router.push(
        `/applicant/reports/pesticides/new-report?id=${reportId}`
      );
    };
  };

  const handlePreview = useCallback(async () => {
    if (!selectedReportId) return;

    const report = existingReports.find((r) => r.id === selectedReportId);
    const url = report?.reportsData?.uploadSignedDoc?.[0]?.url;
    if (!url) {
      handleApiError(new Error("No signed Form-D file found."));
      return;
    }

    try {
      const file = await getFileByUrl(url);
      const constructedBase64 = `data:${file?.contentType};base64,${file?.base64}`;
      setBase64url(constructedBase64);
    } catch (error) {
      handleApiError(error);
    }
  }, [selectedReportId, existingReports, handleApiError]);

  useEffect(() => {
    if (isPreviewModalOpen && selectedReportId) {
      void handlePreview();
    }
  }, [isPreviewModalOpen, selectedReportId, handlePreview]);

  // Disable button if a report exists today
  const today = new Date().toDateString();
  const reportCreatedToday = existingReports.some((report) =>
    new Date(report.createdTimeStamp).toDateString() === today
  );

  const isDisabled = reportCreatedToday;

  const handlePreviewClick = (reportId: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedReportId(reportId);
    setIsPreviewModalOpen(true);
  };

  return (
    <div>
      <Text className="tracking-[0px] text-left font-medium text-[12px] text-[#000000] m-6">
        REGISTER FOR SALE/DISTRIBUTION OF INSECTICIDES (TECHNICAL AND FORMULATIONS) BY THE PESTICIDE MANUFACTURER/RETAILER/DISTRIBUTOR/STOCKIEST/PEST CONTROL OPERATORS (Sub Rule (2) of Rule 15)
      </Text>

      <div className="flex justify-end m-6">
        <Button
          onClick={handleNewReportClick}
          className="bg-olms-linear-gradient mt-7 text-white rounded-md hover:opacity-90 focus:outline-none p-4"
          style={{
            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
          }}
          disabled={isDisabled}
        >
          + New Report
        </Button>
      </div>

      <div className="mt-8">
        <Text className="text-xl font-bold text-[#0B5F72] mb-4">
          Resume Reports
        </Text>
        {existingReports && existingReports.length > 0 ? (
          existingReports
            .filter((report) => report.status === FormStatus.IN_PROGRESS)
            .map((report) => (
              <div
                key={report.id}
                className="flex items-center bg-white justify-between p-4 mb-4 border rounded-lg shadow-sm cursor-pointer"
                onClick={handleEditReportClick(report?.id)}
              >
                <div className="flex items-center space-x-3">
                  <AiOutlineBarChart className="w-14 h-14" />
                  <Text className="text-lg font-semibold text-[#0B5F72]">
                    {report?.reportsData?.month
                      ? `${report.reportsData.month.toUpperCase()} ${report.reportsData.year || ""}`.trim()
                      : report.reportsData?.year
                        ? report.reportsData.year
                        : new Date()
                          .toLocaleString("default", {
                            month: "short",
                            year: "numeric",
                          })
                          .toUpperCase()}
                  </Text>
                </div>
                <div>
                  <Image
                    src="/api/image?name=draft.svg"
                    width={20}
                    height={20}
                    alt="Draft"
                    className="max-w-full max-h-full object-cover"
                  />
                </div>
              </div>
            ))
        ) : (
          <Text className="text-gray-500 text-center">
            No in-progress reports available
          </Text>
        )}
        {existingReports &&
          existingReports.some((report) => report.status === FormStatus.IN_PROGRESS) && (
            <Text className="text-sm text-[#008F83] text-right mt-2">
              Save as Draft
            </Text>
          )}

        <Text className="text-xl font-bold text-[#0B5F72] mt-8 mb-4">
          Submitted Reports
        </Text>
        {(() => {
          const submittedOrApprovedReports = existingReports
            ? existingReports.filter(
              (report) =>
                report.status === FormStatus.SUBMITTED ||
                report.status === FormStatus.APPROVED
            )
            : [];

          return submittedOrApprovedReports.length > 0 ? (
            submittedOrApprovedReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center bg-[#2F4859] justify-between p-4 mb-4 border rounded-lg shadow-sm cursor-pointer"
                onClick={handleEditReportClick(report?.id)}
              >
                <div className="flex items-center space-x-3">
                  <AiOutlineBarChart className="w-14 h-14 text-[#ffffff]" />
                  <Text className="text-lg font-semibold text-[#ffffff]">
                    {report?.reportsData?.month
                      ? `${report.reportsData.month.toUpperCase()} ${report.reportsData.year || ""}`.trim()
                      : report.reportsData?.year
                        ? report.reportsData.year
                        : new Date()
                          .toLocaleString("default", {
                            month: "short",
                            year: "numeric",
                          })
                          .toUpperCase()}
                  </Text>
                </div>
                <div>
                  <AiOutlineEye
                    className="w-5 h-5 text-[#ffffff] cursor-pointer"
                    onClick={handlePreviewClick(report.id!)}
                  />
                </div>
              </div>
            ))
          ) : (
            <Text className="text-gray-500 text-center">
              No submitted or approved reports available
            </Text>
          );
        })()}
      </div>

      <OlmsShowModal
        open={isPreviewModalOpen}
        onOpenChange={setIsPreviewModalOpen}
        base64url={base64url}
      />

    </div>
  );
}
