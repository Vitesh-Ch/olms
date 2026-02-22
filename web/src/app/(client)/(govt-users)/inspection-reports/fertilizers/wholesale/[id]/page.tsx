
'use client';

import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { FertilizerWholesaleInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import { GodownInspection } from '../godownInspection';
import WholeSaleInspectionStepTwo from '../wholeSaleInspectionStepTwo';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import WholeSaleInspectionStepone from '../wholeSaleInspectionStepone';
import { FertilizersInspectionReport } from '@/sharedinterfaces/seeds/seedsTypes';
import { Type } from '@/sharedutilities/enum/type';
import { godownReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/godownReorts';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FertilizersWholesaleInspectionReport } from '@/actions/pdf-forms/fertilisers/reports/fertilizersWholesaleInspectionReport';
import StaffSubmissionModal from '@/components/shared/models/StaffSubmissionModal';

export default function WholesaleInspectionReport() {
  const { data: session } = useSession();
  const router = useRouter();
  const accessToken = session?.accessToken ?? '';
  const handleApiError = useApiErrorHandler();
  const { id } = useParams();
  const ID = id as string;
  const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
  const dispatch = useDispatch();
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const addressDetails = (applicationData.verificationData as FertilizersInspectionReport)?.address;
  const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);

  useEffect(() => {
    if (ID) {
      fetchApplicationData();
    }
  }, [ID, accessToken]);

  const fetchApplicationData = async () => {
    try {
      showLoading();
      const response = await findApplicationStatusById(ID, accessToken);
      setApplicationData((prevData) => {
        const verificationData = response.verificationData as FertilizerWholesaleInspectionReport | undefined;
        if (
          verificationData?.godownInspectionDetails &&
          verificationData?.godownInspectionDetails.length > 0 &&
          !verificationData?.address
        ) {
          dispatch(setCurrentStep({ ID, step: 3 }));
        } else if (
          prevData &&
          prevData.verificationData &&
          !(prevData.verificationData as FertilizerWholesaleInspectionReport).godownInspectionDetails &&
          currentStep === 3
        ) {
          // Reset step if condition no longer holds
          dispatch(setCurrentStep({ ID, step: 1 }));
        }
        return response;
      });
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleBack = () => {
    if (currentStep === 3 && !addressDetails) {
      router.push('/inspection-reports');
    } else if (currentStep !== 1) {
      handlePreviousStep();
    } else {
      router.push('/inspection-reports');
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    router.push('/inspection-reports');
  };

  const areAddressesEqual = (addr1: Address | undefined, addr2: Address | undefined): boolean => {
    if (!addr1 && !addr2) return true;
    if (!addr1 || !addr2) return false;
    return (['doorNo', 'location', 'vtc', 'mmc', 'subDivision', 'district', 'pinCode', 'coordinates'] as (keyof Address)[])
      .every(key => addr1[key] === addr2[key]);
  };

  // Helper function to determine the next valid step
  const getNextValidStep = (currentStep: number): number => {
    const reportData = applicationData.verificationData as Partial<FertilizerWholesaleInspectionReport>;

    // Special case: Skip step 3 if address exists but godown inspection is missing
    if (currentStep === 2 && reportData?.address && !reportData?.godownInspectionDetails) {
      return 3;
    }
    return Math.min(currentStep + 1, 3);
  };


  const handleNextStep = async (data: Partial<FertilizerWholesaleInspectionReport>, type: 'wholesale' | 'godown') => {
    try {
      showLoading();
      const updatedData: ApplicationStatus = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          ...data,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            ...data.saleInspectionDetails,
          },
          godownInspectionDetails: data.godownInspectionDetails ??
            (applicationData.verificationData as FertilizerWholesaleInspectionReport)?.godownInspectionDetails,
        } as FertilizerWholesaleInspectionReport,
      };

      if (type === 'wholesale') {
        const reportData = applicationData.verificationData as FertilizerWholesaleInspectionReport;
        const appType = applicationData.application?.applicationForm?.type;
        const isNew = appType === Type.NEW;
        const isAddressSameOrEmpty =
          (reportData?.godownInspectionDetails?.length === 1 && areAddressesEqual(reportData?.address, reportData?.godownInspectionDetails?.[0]?.address)) ||
          (reportData &&
            (!('godownInspectionDetails' in reportData) ||
              !reportData.godownInspectionDetails ||
              reportData?.godownInspectionDetails?.length === 0));

        if (isAddressSameOrEmpty && (isNew || (!isNew && currentStep === 2))) {
          const result = await FertilizersWholesaleInspectionReport(updatedData, accessToken, StepStatus.INSPECTION_COMPLETED);
          if (result.response) {
            setApplicationData(result.response as ApplicationStatus);
          }
          handleOnSign();
          return;
        }
        const result = await FertilizersWholesaleInspectionReport(updatedData, accessToken);
        if (result.response) {
          setApplicationData(result.response as ApplicationStatus);
        }

        const nextStep = getNextValidStep(currentStep);
        dispatch(
          setCurrentStep({
            ID,
            step: isNew ? nextStep + 1 : nextStep,
          })
        );
      } else if (type === 'godown' && updatedData.id) {
        const godownDetails = (updatedData.verificationData as FertilizerWholesaleInspectionReport).godownInspectionDetails;
        if (!updatedData.id || !godownDetails) return;
        const result = await godownReports(updatedData.id, accessToken, godownDetails);
        if (result?.isSigned) {
          handleOnSign();
        }
      }
      else {
        const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
        setApplicationData(response as ApplicationStatus);
      }
    }
    catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentStep]);

  const handlePreviousStep = () => {
    fetchApplicationData();
    const reportData = applicationData.verificationData as Partial<FertilizerWholesaleInspectionReport>;
    const prevStep = currentStep === 3 && !reportData?.godownInspectionDetails ? 2 : currentStep - 1;
    if (prevStep >= 1) {
      dispatch(setCurrentStep({ ID, step: prevStep }));
    }
  };

  const handleOnSign = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="max-w-full">
      <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
        {currentStep === 1 && (
          <div
            className="flex items-center space-x-2 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
            onClick={handleBack}
          >
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            <Text className="text-sm sm:text-base font-semibold">Back</Text>
          </div>
        )}

        <div className="mb-6">
          <Text className="text-lg sm:text-xl font-semibold text-[#0B5F72]">Inspections Report Form</Text>
        </div>
        <div className="over-flow-auto">
          {currentStep === 1 && (
            <WholeSaleInspectionStepone onNext={(data) => handleNextStep(data, 'wholesale')} applicationData={applicationData} />
          )}
          {currentStep === 2 && (
            <WholeSaleInspectionStepTwo
              onNext={(data) => handleNextStep(data, 'wholesale')}
              onPrevious={handlePreviousStep}
              applicationData={applicationData}
            />
          )}
          {currentStep === 3 &&
            (applicationData.verificationData as Partial<FertilizerWholesaleInspectionReport>)?.godownInspectionDetails && (
              <GodownInspection
                applicationData={applicationData}
                onNext={(data) => handleNextStep(data as Partial<FertilizerWholesaleInspectionReport>, 'godown')}
                onPrevious={handlePreviousStep}
                inspectionData={applicationData.verificationData as FertilizerWholesaleInspectionReport}
              />
            )}
        </div>
        <StaffSubmissionModal
          isOpen={isModalOpen}
          onClose={handleClose}
          applicationId={ID}
          stopRoute={true}
        />
      </div>
    </div>
  );
}
