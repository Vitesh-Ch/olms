"use client";
import { Text } from "@/components/ui/typography";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Level } from "@/sharedutilities/enum/level";
import {
  findSeedReportsByCategory,
  findSeedsReportsByLicenseId,
} from "@/actions/seeds/reports/seedsReports";
import { useLoading } from "@/hooks/use-loading";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import { AiOutlineEye, AiOutlineBarChart } from "react-icons/ai";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import Image from "next/image";
import { Category } from "@/sharedutilities/enum/category";
import { SeedsReportType } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { SubCategory } from "@/sharedutilities/enum/type";

export default function ReportsDisplay({
  level,
  type,
  reports,
  licenseId,
  subCategory,
  onPreviewClick,
}: {
  level: Level;
  type: SeedsReportType;
  reports: SeedsReportsApplication[];
  licenseId: string;
  subCategory: SubCategory;
  onPreviewClick: (reportId: string) => void;
}) {
  const router = useRouter();

  const handleEditReportClick = (reportId?: string) => {
    return () => {
      router.push(
        `/applicant/reports/seeds/reportForm?licenseId=${licenseId}&type=${type}&id=${reportId}&level=${level}&subCategory=${subCategory}`
      );
    };
  };

  const handlePreviewClick = (reportId: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onPreviewClick(reportId);
  };

  return (
    <div className="mt-8">
      <Text className="text-xl font-bold text-[#0B5F72] mb-4">
        Resume Reports
      </Text>
      {reports && reports.length > 0 ? (
        reports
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
      {reports &&
        reports.some((report) => report.status === FormStatus.IN_PROGRESS) && (
          <Text className="text-sm text-[#008F83] text-right mt-2">
            Save as Draft
          </Text>
        )}

      <Text className="text-xl font-bold text-[#0B5F72] mt-8 mb-4">
        Submitted Reports
      </Text>
      {(() => {
        const submittedOrApprovedReports = reports
          ? reports.filter(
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
              // onClick={handleEditReportClick(report?.id)}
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
  );
}
