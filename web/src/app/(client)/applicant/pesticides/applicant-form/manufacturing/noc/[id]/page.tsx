'use client';

import React, { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep } from '@/redux/slices/stepSlice';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { PesticidesStepOne } from '../../../pesticides-step-forms/PesticidesStepOne';
import { PesticidesNocFormBApplication } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesNocFormBFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { NocStepTwo } from '../NocStepTwo';
import { NocStepThree } from '../NocStepThree';
import { PesticidesStepEight } from '../../../pesticides-step-forms/PesticidesStepEight';
import { NocStepFive } from '../NocStepFive';
import { findPesticideNocFormBApplicationById, updatePesticideNocFormBApplication } from '@/actions/pesticides/state/manufacturing/nocFormBApplication';
import { FinalNocFormBPreview } from '../NocFinalPreview';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Button } from "@/components/ui/button";


const steps = [PesticidesStepOne, NocStepTwo, NocStepThree];

export default function ApplicationPesticideForm() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const handleApiError = useApiErrorHandler();
  const { id } = useParams();
  const ID = id as string;

  const currentStep = useSelector((state: RootState) =>
    state.step.steps[ID] || 1
  );
  const dispatch = useDispatch();
  const [applicationData, setApplicationData] = useState<PesticidesNocFormBApplication>({} as PesticidesNocFormBApplication);
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
  const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
  const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string; } | null>(null);
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);


  useEffect(() => {
    if (id) {
      fetchApplicationData(ID, accessToken);
    }
  }, [id]);

  const handleRemarks = (applicationData: PesticidesNocFormBApplication) => {
    if (!(applicationData.status === "REJECTED" || applicationData.status === "RETURNED")) {
      return;
    }
    const formData = JSON.parse(JSON.stringify(applicationData?.formData));
    const status = JSON.parse(JSON.stringify(applicationData?.status));
    const remarks = formData.remarks;
    setSelectedRemark({ remarks: remarks, status: status });
    setIsRemarksOpen(true);
  }

  async function fetchApplicationData(id: string, accessToken: string) {
    try {
      showLoading();
      const response = await findPesticideNocFormBApplicationById(id, accessToken);
      setApplicationData(response);
      setIsPaymentSuccessful(response?.formData?.challanDetails?.paymentStatus === 'Success');
      return response;
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }

  const handleNextStep = async (newData: Partial<PesticidesNocFormBFormData>) => {
    if (!applicationData.id) return;
    const updatedFormData: PesticidesNocFormBApplication = {
      ...applicationData,
      formData: {
        ...applicationData.formData,
        applicantDetails: {
          ...applicationData.formData?.applicantDetails,
          ...newData.applicantDetails,
        },
        applicantAddress: newData.applicantAddress ?? applicationData.formData?.applicantAddress,
        nocDetails: newData.nocDetails ?? applicationData.formData?.nocDetails,
        manufacturingAddress: newData.manufacturingAddress ?? applicationData.formData?.manufacturingAddress ?? [],
        companyDetails: newData.companyDetails ?? applicationData.formData?.companyDetails ?? [],
        challanDetails: {
          ...applicationData.formData?.challanDetails,
          ...newData.challanDetails,
        },
        nocRequiredDocs: newData.nocRequiredDocs ?? applicationData.formData?.nocRequiredDocs ?? [],
      },
    };

    try {
      showLoading();
      const response = await updatePesticideNocFormBApplication(ID, updatedFormData, accessToken);
      setApplicationData(response);
      dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };


  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkPaymentStatus = async () => {
      try {
        const updatedApp = await fetchApplicationData(ID, accessToken);
        const status = updatedApp?.formData?.challanDetails?.paymentStatus;
        if (status === 'Success') {
          setIsPaymentSuccessful(true);
          setIsPaymentInitiated(true);
        } else if (status === 'Failed') {
          alert('Payment failed. Please try again.');
          setIsPaymentSuccessful(false);
          setIsPaymentInitiated(false);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        handleApiError(error);
      }
    };

    if (isPaymentInitiated) {
      checkPaymentStatus();
      interval = setInterval(checkPaymentStatus, 5000);
      setTimeout(() => {
        clearInterval(interval);
        setIsPaymentInitiated(false);
      }, 60000);
    }

    return () => clearInterval(interval);
  }, [isPaymentInitiated, ID, isPaymentSuccessful]);

  const handlePayment = async (newData: Partial<PesticidesNocFormBFormData>) => {
    try {
      showLoading();
      const updatedFormData: PesticidesNocFormBApplication = {
        ...applicationData,
        formData: {
          ...applicationData.formData,
          challanDetails: {
            ...applicationData.formData?.challanDetails,
            ...newData.challanDetails,
          },
        },
      };
      await updatePesticideNocFormBApplication(ID, updatedFormData, accessToken);
      const paymentStatus = applicationData?.formData?.challanDetails?.paymentStatus;
      console.log('Current Payment Status:', paymentStatus);

      if (paymentStatus !== 'Success') {
        console.log('Payment not successful, initiating payment process...');
        const returnUrl = `${window.location.origin}/api/payment-response`;
        const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...newData.challanDetails,
            applicationId: ID,
            returnUrl,
          }),
        });

        console.log('Payment Response Status:', paymentResponse.status);
        console.log('Payment Response Headers:', [...paymentResponse.headers.entries()]);
        const contentType = paymentResponse.headers.get('content-type');

        if (!paymentResponse.ok) {
          const errorText = await paymentResponse.text();
          console.error('Payment Response Error:', errorText);
          throw new Error(`Failed to initiate payment: ${paymentResponse.statusText} - ${errorText}`);
        }

        if (contentType?.includes('application/json')) {
          const { paymentUrl } = await paymentResponse.json();
          if (!paymentUrl) {
            throw new Error('No payment URL returned from gateway');
          }
          const paymentWindow = window.open(
            paymentUrl,
            'PaymentWindow',
            'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
          );
          if (paymentWindow) {
            setIsPaymentInitiated(true);
            const windowCheckInterval = setInterval(() => {
              try {
                if (paymentWindow.closed) {
                  clearInterval(windowCheckInterval);
                  fetchApplicationData(ID, accessToken);
                }
              } catch (error) {
                console.error('Error checking window status:', error);
                clearInterval(windowCheckInterval);
                fetchApplicationData(ID, accessToken);
              }
            }, 1000);
          } else {
            throw new Error('Failed to open payment window. Please allow pop-ups.');
          }
        } else {
          // Handle HTML response (e.g., payment gateway form)
          const html = await paymentResponse.text();
          const paymentWindow = window.open(
            '',
            'PaymentWindow',
            'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
          );
          if (paymentWindow) {
            paymentWindow.document.write(html);
            paymentWindow.document.close();
            setIsPaymentInitiated(true);
            const windowCheckInterval = setInterval(() => {
              try {
                if (paymentWindow.closed) {
                  clearInterval(windowCheckInterval);
                  fetchApplicationData(ID, accessToken);
                }
              } catch (error) {
                console.error('Error checking window status:', error);
                clearInterval(windowCheckInterval);
                fetchApplicationData(ID, accessToken);
              }
            }, 1000);
          } else {
            throw new Error('Failed to open payment window. Please allow pop-ups.');
          }
        }
      } else {
        setIsPaymentSuccessful(true);
        dispatch(setCurrentStep({ ID, step: currentStep + 1 }));
      }
    } catch (error: unknown) {
      console.error('Error initiating payment:', error);
      alert(
        `Failed to initiate payment: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again or allow pop-ups.`
      );
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentStep]);

  const handlePreviousStep = () => {
    if (id) {
      fetchApplicationData(ID, accessToken);
    }
    if (currentStep > 1) {
      dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
    }
  };
  const handleEdit = () => {
    if (id) {
      fetchApplicationData(ID, accessToken);
      dispatch(setCurrentStep({ ID, step: 1 }));
    }
  }

  const handleOnSign = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="container my-10">
      <div className="fixed z-40 bg-olms-primary-white py-4 top-[100px] border left-0 w-full drop-shadow-md">
        <div className="container flex flex-col">
          {/* Progress steps */}
          <div className="w-full flex flex-row items-center justify-center gap-x-10 md:gap-x-20 lg:gap-x-20 xl:gap-x-28">
            {[1, 2, 3, 4].map((step) => (
              <p key={step} className={`${currentStep >= step ? 'check-progress-circle' : 'progress-circle'}`}>
                {currentStep > step ? <Check size={20} /> : step}
              </p>
            ))}
          </div>

          {/* Progress bar */}
          <Progress value={Math.min((currentStep / 5) * 100, 100)} className="mt-5" />

          {/* Title and Remarks button in same row */}
          <div className="mt-4 flex items-center justify-between">
            <Text className="text-sm font-poppins font-medium tracking-tight text-[#008F83] opacity-100">
              NOC - Form B Licence Application Form
            </Text>

            {(applicationData.status === FormStatus.RETURNED || applicationData.status === FormStatus.REJECTED) && (
              <Button
                type="button"
                onClick={() => handleRemarks(applicationData)}
                className="px-1 bg-green-600 text-white rounded hover:bg-blue-700 text-md font-semibold h-6"
                style={{
                  background: "linear-gradient(207deg, red 0%, red 100%)",
                }}
              >
                <span className="flex-grow text-center text-sm">Remarks</span>
              </Button>
            )}
          </div>
        </div>

        {/* Remarks Modal */}
        {isRemarksOpen && (
          <OlmsRemarksModal
            isOpen={isRemarksOpen}
            onClose={() => setIsRemarksOpen(false)}
            remarks={selectedRemark}
          />
        )}
      </div>


      <div className='mt-40 over-flow-auto'>
        {currentStep === 1 && <PesticidesStepOne onNext={handleNextStep} selectedType="manufacturing" applicationData={applicationData} subCategory="noc" />}
        {currentStep === 2 && <NocStepTwo onNext={handleNextStep} onPrevious={handlePreviousStep} applicationData={applicationData} />}
        {currentStep === 3 && <NocStepThree onNext={handleNextStep} onPrevious={handlePreviousStep} applicationData={applicationData} />}
        {/* {currentStep === 4 && <PesticidesStepEight onNext={handlePayment} onPrevious={handlePreviousStep} selectedType="manufacturing" applicationData={applicationData} isPaymentSuccessful={isPaymentSuccessful} />} */}
        {currentStep === 4 && <NocStepFive onNext={handleNextStep} onPrevious={handlePreviousStep} applicationData={applicationData} />}
        {currentStep === 5 && <FinalNocFormBPreview onPrevious={handleEdit} onSign={handleOnSign} />}
      </div>
      <ConfirmLicenseSubmission
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mobileNumber={session?.user.phoneNumber}
        applicationId={applicationData.id}
        accessToken={accessToken}
        isPesticides={true}
      />
    </div>
  );
}