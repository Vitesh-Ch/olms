"use client";
import { Text } from "@/components/ui/typography";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import { Department } from "@/sharedutilities/enum/department";
import { Level } from "@/sharedutilities/enum/level";
import { Category } from "@/sharedutilities/enum/category";
import { SubCategory, Type } from "@/sharedutilities/enum/type";
import {
  createSeedsReports,
  findSeedReportsByCategory,
} from "@/actions/seeds/reports/seedsReports";
import { useLoading } from "@/hooks/use-loading";
import { SeedsReportsApplication } from "@/sharedinterfaces/seeds/reports/SeedsReportsApplication.interface";
import OlmsPreviewModal from "@/components/olmsPreviewModal";
import { generateFormD } from "@/actions/pdf-forms/seed/form-D/formD";
import ReportsDisplay from "../ReportsDisplay";
import { SeedsReportType } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import { productionDoc } from "@/actions/pdf-forms/seed/reports/production";
import { getFileByUrl } from "@/actions/documents/uploadedImage";
import OlmsShowModal from "@/components/utils/olmsShowModal";

export default function ProductionReports({
  id,
  department,
  category,
  subCategory,
  level,
}: {
  id: string;
  department: Department;
  category: Category;
  subCategory: SubCategory;
  level: Level;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const handleApiError = useApiErrorHandler();
  const router = useRouter();
  const { showLoading, hideLoading } = useLoading();
  const [existingReports, setReports] = useState<SeedsReportsApplication[]>([]);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [base64url, setBase64url] = useState<string | null>(null);

  const handleNewReportClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    void handleNewReport();
  };

  const handleNewReport = async () => {
    const searchParams = {
      department: department as Department,
      level: level as Level,
      category: category as Category,
      subCategory: subCategory as SubCategory,
      type: Type.REPORTS,
      licenseId: id as string,
      applicantId: session?.user.id || "",
      reportType: SeedsReportType.PRODUCTION,
    };

    const response: SeedsReportsApplication = await createSeedsReports(
      searchParams,
      accessToken
    );

    if (response.id)
      router.push(
        `/applicant/reports/seeds/reportForm?licenseId=${id}&type=${SeedsReportType.PRODUCTION}&id=${response.id}&level=${level}&subCategory=${subCategory}`
      );
  };

  useEffect(() => {
    if (id) {
      void fetchReports();
    }
  }, [id]);

  async function fetchReports() {
    try {
      showLoading();
      const existingReports: SeedsReportsApplication[] =
        await findSeedReportsByCategory(
          SeedsReportType.PRODUCTION,
          accessToken,
          id
        );
      setReports(existingReports);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }


  const handlePreview = useCallback(async () => {
    if (!selectedReportId) return;

    const report = existingReports.find((r) => r.id === selectedReportId);
    const url = report?.reportsData?.uploadSignedFormD?.[0]?.url;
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

  // const today = new Date();
  // const currentMonth = today.getMonth(); // 0 = January, 2 = March
  // const currentYear = today.getFullYear();

  // // Check if the current month is March
  // const isMarch = currentMonth === 2;

  // // Check if a report was created in March of the current year
  // const marchReportExists = existingReports.some((report) => {
  //   const createdDate = new Date(report.createdTimeStamp);
  //   return (
  //     createdDate.getMonth() === 2 && createdDate.getFullYear() === currentYear
  //   );
  // });

  // // Disable the button if it's not March or if a report already exists
  // const isDisabled = !isMarch || marchReportExists;

  const today = new Date();
  const currentDateString = today.toDateString(); // Get today's date as a string

  // Check if a report was created today
  const reportCreatedToday = existingReports.some((report) => {
    const createdDate = new Date(report.createdTimeStamp);
    return createdDate.toDateString() === currentDateString; // Compare dates as strings
  });

  // Disable the button if a report was created today
  const isDisabled = reportCreatedToday;

  return (
    <div>
      <Text className="tracking-[0px] text-left font-medium text-[12px] text-[#000000] m-6">
        Production programme (Yearly reports) should be submitted in the month
        of March every year
      </Text>
      <div className="flex justify-end m-6">
        <Button
          onClick={handleNewReportClick}
          className="bg-olms-linear-gradient mt-7 text-white rounded-md hover:opacity-90 focus:outline-none p-4"
          style={{
            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
          }}
        // disabled={isDisabled}
        >
          + New Report
        </Button>
      </div>

      <ReportsDisplay
        level={level}
        type={SeedsReportType.PRODUCTION}
        reports={existingReports}
        licenseId={id}
        subCategory={subCategory}
        onPreviewClick={(reportId: string) => {
          setSelectedReportId(reportId);
          setIsPreviewModalOpen(true);
        }}
      />

      <OlmsShowModal
        open={isPreviewModalOpen}
        onOpenChange={setIsPreviewModalOpen}
        base64url={base64url}
      />
    </div>
  );
}
