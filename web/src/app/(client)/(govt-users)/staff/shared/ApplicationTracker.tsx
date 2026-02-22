import { findApplicationStatusById, trackStaffApprovalHistory } from "@/actions/applicationStatus/applicationStatus";
import { getDistrictName, getMandalByCode } from "@/components/utils/helpers";
import { useLoading } from "@/hooks/use-loading";
import { Application } from "@/sharedinterfaces/application/Application.interface";
import { ApplicationStatus, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Department } from "@/sharedutilities/enum/department";
import { decodeRemarks } from "@/utils/remarksEncoder";
import { useSession } from "next-auth/react";
import { SecureRemarksDisplay } from "@/components/ui/SecureRemarksDisplay";
import { useParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

export function ApplicationTracker({ id }: { id: string }) {
  const [history, setHistory] = useState<ApplicationStatus[]>(
    [] as ApplicationStatus[]
  );
  const { showLoading, hideLoading } = useLoading();

  const { data: session } = useSession();
  const params = useParams();
  const applicationStatusId = params.id as string;
  const accessToken = session?.accessToken ?? "";

  const [openPopoverIndex, setOpenPopoverIndex] = useState<number | null>(null);
  const [application, setApplication] = useState<Application>({} as Application);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (id && accessToken) {
        try {
          showLoading();
          const result = await trackStaffApprovalHistory(id, accessToken);
          // Custom sort: Primary by sequenceNumber (ascending),
          // Secondary (if sequenceNumber equal): "MAO" designation first, then others
          const sortedHistory = result.sort((a, b) => {
            if (a.sequenceNumber !== b.sequenceNumber) {
              return a.sequenceNumber - b.sequenceNumber;
            }
            // When sequenceNumber is equal, prioritize "MAO" first
            if (a.designation === "MAO" && b.designation !== "MAO") {
              return -1; // a (MAO) before b
            }
            if (a.designation !== "MAO" && b.designation === "MAO") {
              return 1; // b (MAO) before a
            }
            return 0; // If both MAO or both non-MAO, keep original order
          }); console.log("Sorted History:", sortedHistory);
          setHistory(sortedHistory);
          const applicationStatus: ApplicationStatus = await findApplicationStatusById(applicationStatusId, accessToken);
          setApplication(applicationStatus?.application as Application);
        } catch (error) {
          console.error(error);
        } finally {
          hideLoading();
        }
      }
    };
    fetchHistory();
  }, [id, accessToken]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setOpenPopoverIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const togglePopover = (index: number) => {
    setOpenPopoverIndex(openPopoverIndex === index ? null : index);
  };

  const truncateText = (maxLength: number, text?: string) => {
    if (!text) return
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const isSeedsDepartment = application?.applicationForm?.department === Department.SEEDS;
  const firm = isSeedsDepartment ? (application?.formData as SeedsFormDataType)?.firmDetails : null;
  const firmAddress = (application.formData as SeedsFormDataType)?.saleAddress;

  return (
    <div className="mt-8">
      {isSeedsDepartment && firm && (
        <div className="flex w-[60%] mb-6">
          <div>
            <div><span className="font-semibold">Firm Name:</span> {firm.firmName}</div>
            {firm.emailID && <div><span className="font-semibold">Owner Name:</span> {(application.formData as SeedsFormDataType).applicantDetails.fullName}</div>}
            {firm.emailID && <div><span className="font-semibold">Address:</span> {getMandalByCode(firmAddress.mmc)} (Mandal), {getDistrictName(firmAddress.district)} (District)</div>}
          </div>
        </div>
      )}

      {history.map((item, index) => {
        const isTruncated = item.actionTaken.remarks && item.actionTaken.remarks.length > 100;
        const truncatedRemarks = truncateText(100, decodeRemarks(item.actionTaken.remarks));
        const isMaoReturn = (item.actionTaken.status === StepStatus.RETURN_TO_MAO || item.actionTaken.status === StepStatus.RETURNED )&& item.designation === 'MAO'
        console.log('isMaoReturnisMaoReturn', isMaoReturn);
        const isApproved = item.actionTaken.status === StepStatus.APPROVED || item.actionTaken.status === StepStatus.FORWARDED;
        const isRejected =
          item.actionTaken.status === StepStatus.RETURNED ||
          item.actionTaken.status === StepStatus.REJECTED ||
          item.actionTaken.status === StepStatus.RETURN_TO_MAO ||
          item.actionTaken.status === StepStatus.RETURN_TO_APPLICANT;

        const isLast = index === history.length - 1;

        const circleClass = isRejected && !isMaoReturn
          ? 'rejected-tracker-circle'
          : isApproved
            ? 'verified-tracker-circle'
            : 'tracker-circle';

        const getPlaceName = (item: ApplicationStatus) => {
            if(item.username?.split('_')[0] === 'MAO') {
              return getMandalByCode(item.username.split('_')[1]) || ""
            } else if(item.username?.split('_')[0] === 'ADA') {
              return item.username.split('_')[1] || ""
            } else if(item.username?.split('_')[0] === 'DAO') {
              return getDistrictName(item.username.split('_')[1]) || ""
            }
           return ""
        }

        return (
          <div key={index} className="flex mb-4 w-[100%]">
            <div className="flex flex-col items-end w-[20%]">
              <div className="text-sm font-semibold text-gray-800">
                {item.processedBy}, {getPlaceName(item)} ({item.designation})
              </div>
              <div className="text-xs text-gray-500 mb-1">
                {item.updatedTimeStamp?.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </div>
              <div
                className={`
                  text-xs font-bold uppercase
                  ${(item.actionTaken.status === StepStatus.RETURNED || item.actionTaken.status === StepStatus.REJECTED || item.actionTaken.status === StepStatus.RETURN_TO_MAO || item.actionTaken.status === StepStatus.RETURN_TO_APPLICANT) && !isMaoReturn
                    ? "text-red-500"
                    : item.actionTaken.status === StepStatus.FORWARDED || item.actionTaken.status === StepStatus.APPROVED
                      ? "text-green-600"
                      : "text-gray-400"
                  }
                `}
              >
                {isMaoReturn ? StepStatus.PENDING : item.actionTaken.status?.replaceAll("_", " ").toUpperCase()}
              </div>
            </div>

            {/* <div
              className={`
                  ${
                    item.actionTaken.status === StepStatus.RETURNED || item.actionTaken.status === StepStatus.REJECTED || item.actionTaken.status === StepStatus.RETURN_TO_MAO ||item.actionTaken.status === StepStatus.RETURN_TO_APPLICANT
                      ? "rejected-tracker-circle"
                      : item.actionTaken.status === StepStatus.FORWARDED || item.actionTaken.status === StepStatus.APPROVED
                        ? "verified-tracker-circle"
                        : "tracker-circle"
                  } w-[20%]
                `}
            ></div> */}
            <div className={`${circleClass} ${isLast ? 'last-tracker-circle' : ''} w-[22%] ml-10 mr-4`}></div>

            <div className="w-[58%] ml-8">
              <span className="font-semibold text-sm text-gray-700">
                Remarks:{" "}
              </span>
              {openPopoverIndex !== index && (
                // <SecureRemarksDisplay 
                //   className="text-sm text-gray-600"
                //   decodedText={isTruncated && truncatedRemarks ? truncatedRemarks : decodeRemarks(item.actionTaken.remarks)}
                // />
                <span className="text-sm text-gray-600">
                  {isTruncated && truncatedRemarks ? truncatedRemarks : decodeRemarks(item.actionTaken.remarks)}
                </span>
              )}
              {isTruncated && (
                <button
                  onClick={() => togglePopover(index)}
                  className="text-sm text-blue-600 hover:text-blue-800 ml-1"
                >
                  {openPopoverIndex === index ? "Read less" : "Read more"}
                </button>
              )}
              {openPopoverIndex === index && (
                <div
                  ref={popoverRef}
                  className="absolute z-10 mt-2 w-[60%] max-h-[200px] overflow-y-auto bg-white border border-gray-200 rounded-md shadow-lg p-4"
                >
                  {/* <SecureRemarksDisplay 
                    className="text-sm text-gray-600"
                    decodedText={decodeRemarks(item.actionTaken.remarks)}
                  /> */}
                  {item.actionTaken.remarks}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
