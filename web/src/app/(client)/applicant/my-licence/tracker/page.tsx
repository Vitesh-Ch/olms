'use client';
import React, { useEffect, useState } from 'react';
import { useLoading } from '@/hooks/use-loading';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Text } from '@/components/ui/typography';
import { ArrowLeft } from 'lucide-react';
import { trackStaffApprovalHistoryForApplicant } from '@/actions/applicationStatus/applicationStatus';
import { getDistrictName, getMandalByCode } from '@/components/utils/helpers';

export default function ApplicantTracker() {
  const [history, setHistory] = useState<ApplicationStatus[]>([] as ApplicationStatus[]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const ID = searchParams.get('applicationId');
  const licenseNumber = searchParams.get('licenseNo') ?? '';
  const isHistoryId = searchParams.get('isHistoryId') ?? '';
  const isHistoryLicenseNumber = searchParams.get('isHistoryLicenseNumber') ?? '';
  const { showLoading, hideLoading } = useLoading();

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';

  useEffect(() => {
    const fetchHistory = async () => {
      if (ID && accessToken) {
        try {
          showLoading();
          const result = await trackStaffApprovalHistoryForApplicant(ID, accessToken);
          const sortedHistory = result.sort((a, b) => {
            if (a.sequenceNumber !== b.sequenceNumber) {
              return a.sequenceNumber - b.sequenceNumber;
            }
            if (a.designation === 'MAO' && b.designation !== 'MAO') {
              return -1;
            }
            if (a.designation !== 'MAO' && b.designation === 'MAO') {
              return 1;
            }
            return 0;
          });
          setHistory(sortedHistory);
        } catch (error) {
          console.error(error);
        } finally {
          hideLoading();
        }
      }
    };
    fetchHistory();
  }, [ID, accessToken]);

  const handleBack = () => {
    if (isHistoryId && isHistoryLicenseNumber) {
      router.push(`/applicant/licenseHistory?id=${isHistoryId}&licenseNo=${isHistoryLicenseNumber}`)
    } else {
      router.push('/applicant/my-licence');
    }
  };

  return (
    <div className="container my-10">
      <div className="flex items-center space-x-2">
        <ArrowLeft className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]" onClick={handleBack} />
        <Text className="text-xl font-bold text-[#008F83]">Back</Text>
      </div>
      <Text className="text-l font-bold text-[#0B5F72] ml-3">
        Application ID: <span className="font-bold text-[#4BBA5C]">{licenseNumber}</span>
      </Text>
      <div className="flex flex-col w-full mt-12 items-center">
        <div className="w-[60%]">
          {history.map((item, index) => {
            const isMaoReturn =
              (item.actionTaken.status === StepStatus.RETURN_TO_MAO ||
                item.actionTaken.status === StepStatus.RETURNED) &&
              item.designation === 'MAO';
            const isApproved =
              item.actionTaken.status === StepStatus.APPROVED || item.actionTaken.status === StepStatus.FORWARDED;
            const isRejected =
              item.actionTaken.status === StepStatus.RETURNED ||
              item.actionTaken.status === StepStatus.REJECTED ||
              item.actionTaken.status === StepStatus.RETURN_TO_MAO ||
              item.actionTaken.status === StepStatus.RETURN_TO_APPLICANT;

            const isLast = index === history.length - 1;

            const circleClass =
              isRejected && !isMaoReturn
                ? 'rejected-tracker-circle'
                : isApproved
                  ? 'verified-tracker-circle'
                  : 'tracker-circle';

            const getPlaceName = (item: ApplicationStatus) => {
              if (item.username?.split('_')[0] === 'MAO') {
                return getMandalByCode(item.username.split('_')[1]) || '';
              } else if (item.username?.split('_')[0] === 'ADA') {
                return item.username.split('_')[1] || '';
              } else if (item.username?.split('_')[0] === 'DAO') {
                return getDistrictName(item.username.split('_')[1]) || '';
              }
              return '';
            };

            return (
              <div key={index} className="flex mb-4 w-[100%]">
                <div className="flex flex-col items-end w-[30%]">
                  <div className="text-sm font-semibold text-gray-800">
                    {item.processedBy}, {getPlaceName(item)} ({item.designation})
                  </div>
                </div>

                <div className={`${circleClass} ${isLast ? 'last-tracker-circle' : ''} w-[22%] ml-10 mr-4`}></div>
                
                <div className="flex flex-col items-end">
                  <div className="text-xs text-gray-500 mb-1">
                    {item.updatedTimeStamp?.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <div
                    className={`
                      text-xs font-bold uppercase
                      ${(item.actionTaken.status === StepStatus.RETURNED ||
                        item.actionTaken.status === StepStatus.REJECTED ||
                        item.actionTaken.status === StepStatus.RETURN_TO_MAO ||
                        item.actionTaken.status === StepStatus.RETURN_TO_APPLICANT) &&
                        !isMaoReturn
                        ? 'text-red-500'
                        : item.actionTaken.status === StepStatus.FORWARDED || item.actionTaken.status === StepStatus.APPROVED
                          ? 'text-green-600'
                          : 'text-gray-400'
                      }
                    `}
                  >
                    {isMaoReturn
                      ? StepStatus.PENDING
                      : item.actionTaken.status?.replaceAll('_', ' ').toUpperCase()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
