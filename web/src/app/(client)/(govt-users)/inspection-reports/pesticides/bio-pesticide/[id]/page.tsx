'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import BioPesticidesInspectionFormStep1 from '../forms/BioPesticidesInspectionFormStep1';
import BioPesticidesInspectionFormStep2 from '../forms/BioPesticidesInspectionFormStep2';
import BioPesticidesInspectionFormStep3 from '../forms/BioPesticidesInspectionFormStep3';
import BioPesticidesInspectionFormStep4 from '../forms/BioPesticidesInspectionFormStep4';
import BioPesticidesInspectionFormStep5 from '../forms/BioPesticidesInspectionFormStep5';
import BioPesticidesInspectionFormStep6 from '../forms/BioPesticidesInspectionFormStep6';
import BioPesticidesInspectionFormStep7 from '../forms/BioPesticidesInspectionFormStep7';
import BioPesticidesInspectionFormStep8 from '../forms/BioPesticidesInspectionFormStep8';
import { PesticidesBioPesticidesInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';

export default function InspectionForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const { id } = useParams();
  const ID = id as string;
  const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const accessToken = session?.accessToken ?? '';
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const dispatch = useDispatch();

  const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);

  useEffect(() => {
    if (id) {
      fetchApplicationData(ID, accessToken);
    }
  }, [id, accessToken]);

  async function fetchApplicationData(id: string, accessToken: string) {
    try {
      showLoading();
      const response = await findApplicationStatusById(id, accessToken);
      setApplicationData(response);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }

  const handleBack = () => {
    if (currentStep !== 1) {
      handlePreviousStep();
    } else {
      router.push('/inspection-reports');
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
    }
  };

  const handleNextStep = async (data: Partial<PesticidesBioPesticidesInspectionReport>, isConfirmOtp = false) => {
    try {
      showLoading();
      const updatedData: ApplicationStatus = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            ...data.saleInspectionDetails,
          },
        } as PesticidesBioPesticidesInspectionReport,
      };
      const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
      setApplicationData(updatedData);
      if (isConfirmOtp) {
        setIsModalOpen(true);
      } else {
        dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    router.push('/inspection-reports');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentStep]);

  return (
    <div className="max-w-full">
      <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2 mb-4">
          <ArrowLeft
            className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
            onClick={handleBack}
          />
          <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">Back</Text>
        </div>

        <div className="text-[#008F83] text-lg mb-4">Bio pesticides inspection form</div>

        <div>
          {currentStep === 1 && (
            <BioPesticidesInspectionFormStep1 onNext={handleNextStep} applicationData={applicationData} />
          )}
          {currentStep === 2 && (
            <BioPesticidesInspectionFormStep2
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 3 && (
            <BioPesticidesInspectionFormStep3
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 4 && (
            <BioPesticidesInspectionFormStep4
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 5 && (
            <BioPesticidesInspectionFormStep5
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 6 && (
            <BioPesticidesInspectionFormStep6
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 7 && (
            <BioPesticidesInspectionFormStep7
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}
          {currentStep === 8 && (
            <BioPesticidesInspectionFormStep8
              applicationData={applicationData}
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
            />
          )}

          <StaffConfirmOptModal
            isOpen={isModalOpen}
            onClose={handleClose}
            mobileNumber={session?.user.phoneNumber}
            applicationId={ID}
            accessToken={accessToken}
            filePath="inspection-reports"
          />
        </div>
      </div>
    </div>
  );
}