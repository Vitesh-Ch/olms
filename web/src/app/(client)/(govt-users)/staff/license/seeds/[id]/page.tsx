"use client";

import React, { useEffect, useState } from "react";
import { Text } from "@/components/ui/typography";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TabComponent } from "@/components/shared/tab-component";
import { DocumentsToVerify } from "../../../shared/DocumentsToVerify";
import { ApplicationTracker } from "../../../shared/ApplicationTracker";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { OverviewApplication } from "../../../shared/OverviewApplication";
import { findApplicationStatusById } from "@/actions/applicationStatus/applicationStatus";
import { ApplicationStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import IndividualApprovingTab from "../../../shared/IndividualApprovingTab";
import { Action } from "@/sharedinterfaces/applicationForm/applicationForm.interface";

export default function LicenseScreen() {
  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus
  );
  const [url, setUrl] = useState<string>("");
  const [amendmentUrl, setAmendmentUrl] = useState<string>("");

  const params = useParams();
  const router = useRouter();
  const licenseId = params.id as string;
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";

  const handleApiError = useApiErrorHandler();
  const { showLoading, hideLoading } = useLoading();

  useEffect(() => {
    if (accessToken && licenseId) {
      fetchAllApplications(licenseId);
    }
  }, [accessToken, licenseId]);

  const fetchAllApplications = async (licenseId: string) => {
    try {
      showLoading();
      const applicationStatus = await findApplicationStatusById(
        licenseId,
        accessToken
      );
      setApplicationData(applicationStatus);
      if (applicationStatus) {
        const url = (applicationStatus.application?.formData as SeedsFormDataType)?.snapShot?.url;
        const amendmentUrl = applicationStatus.application?.amendmentData?.snapShot?.url;
        if (url) {
          setUrl(url);
        }
        if (amendmentUrl) {
          setAmendmentUrl(amendmentUrl);
        }
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const checkApprovalsVisibility = () => {
    const actions = applicationData?.actionTaken?.actions;
    
    // Check if the current actions allow Approve Premises OR Approve Crop
    if (actions) {
      return (
        actions.includes(Action.APPROVE_PREMISES) ||
        actions.includes(Action.APPROVE_VARIETIES)
      );
    }

    return false;
  };

  const tabs = [
    { name: "Application", content: <OverviewApplication url={url} amendmentUrl={amendmentUrl} /> },
    {
      name: "Documents to verify",
      content: (
        <DocumentsToVerify
          applicationStatus={applicationData}
          onUpdate={(data) => setApplicationData(data)}
          onUpdateApplicationStatus={() => fetchAllApplications(licenseId)}
        />
      ),
    },
    {
      name: "Approve(Premises/Varieties)",
       content: (
        <IndividualApprovingTab onUpdate={() => fetchAllApplications(licenseId)} />
      ),
    },
    {
      name: "History",
      content: <ApplicationTracker id={applicationData.applicationId} />,
    },
  ];

  const visibleTabs = tabs.filter((tab) => {
    if (tab.name === "Approve(Premises/Varieties)") {
      return checkApprovalsVisibility();
    }
    return true;
  });

  return (
    <div className="min-h-screen py-24">
      <div className="flex items-center space-x-2 mb-6">
        <ArrowLeft
          className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#005f56]"
          onClick={() => router.push("/staff/license/seeds")}
        />
        {applicationData.application?.referenceNo && (
          <Text className="text-[#0B5F72] font-bold text-lg">
            {applicationData.application.referenceNo}
          </Text>
        )}
      </div>

      <Card className="w-full rounded-lg shadow-md p-4 bg-white">
        <TabComponent tabs={visibleTabs} defaultTab="Application" tabBo isDepartmentSeeds={true} />
      </Card>
    </div>
  );
}
