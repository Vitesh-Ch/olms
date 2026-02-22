"use client";

import React, { useEffect, useState } from "react";
import { redirect, useSearchParams } from "next/navigation";
import { Text } from "@/components/ui/typography";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import { Level } from "@/sharedutilities/enum/level";
import { PesticidesApplication } from "@/sharedinterfaces/seeds/seedsTypes";
import { findPesticideRenewalApplicationById, updatePesticideRenewalApplication } from "@/actions/renewal/pesticides/pesticideRenewal";
import { PesticidesRenewalApplication } from "@/sharedinterfaces/pesticides/renewal/pesticidesRenewalApplication";
import { ChallanDetailsForm } from "./challanDetails";
import PesticidesRenewalRequiredDocs from "./pesticidesRenewalRequiredDocs";
import { PesticidesRenewalFormIIISignedPreview } from "./pesticidesRenewalFormIIISignedPreview";
import { PesticidesRenewalFormIIIPreview } from "./renewalFormIIIPreview";
import { useDispatch } from "react-redux";

export default function PesticidesRenewalForm() {
  const searchParams = useSearchParams();
  const formParam = searchParams.get("form");
  const form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
  const id = searchParams.get("id") ?? "";
  const level = searchParams.get("level");
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
  const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
  const dispatch = useDispatch();

  const handleApiError = useApiErrorHandler();
  const [currentStep, setCurrentStep] = useState(1);
  const [pesticidesRenewalApplicationData, setPesticidesRenewalApplicationData] = useState<PesticidesApplication>({} as PesticidesApplication);
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchApplicationData(id, accessToken);
    }
  }, [id]);

  async function fetchApplicationData(id: string, accessToken: string) {
    try {
      showLoading();
      const response = await findPesticideRenewalApplicationById(id, accessToken);
      setPesticidesRenewalApplicationData(response);
      return response;
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }

  const handleNext = async (newData: Partial<PesticidesRenewalApplication>) => {
    if (!pesticidesRenewalApplicationData) return;
    if (!id) return;

    try {
      showLoading();

      const updatedApplication: PesticidesApplication = {
        ...pesticidesRenewalApplicationData,
        renewalData: {
          ...pesticidesRenewalApplicationData.renewalData,
          id: pesticidesRenewalApplicationData.renewalData?.id || '',
          challanDetails: {
            ...(pesticidesRenewalApplicationData.renewalData?.challanDetails),
            ...(newData?.challanDetails),
          },
          formData: {
            ...pesticidesRenewalApplicationData.renewalData?.formData,
            requiredDocs: {
              ...(pesticidesRenewalApplicationData.renewalData?.formData?.requiredDocs || {}),
              ...(newData.formData?.requiredDocs || {}),
            },
          },
        },
      };

      const finalRenewalApplication = JSON.parse(JSON.stringify(updatedApplication));

      const response = await updatePesticideRenewalApplication(
        id,
        finalRenewalApplication,
        accessToken
      );

      setPesticidesRenewalApplicationData(response);
      setCurrentStep((prev) => prev + 1);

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
        const updatedApp = await fetchApplicationData(id, accessToken);
        const status = updatedApp?.renewalData?.challanDetails?.paymentStatus;
        if (status === 'Success') {
          setIsPaymentSuccessful(true);
          setIsPaymentInitiated(false);
          setCurrentStep((prev) => prev + 1);
          clearInterval(interval);
        } else if (status === 'Failed') {
          alert('Payment failed. Please try again.');
          setIsPaymentInitiated(false);
          clearInterval(interval);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        handleApiError(error);
      }
    };

    if (isPaymentInitiated && id && accessToken) {
      checkPaymentStatus();
      interval = setInterval(checkPaymentStatus, 5000);
      setTimeout(() => {
        clearInterval(interval);
        setIsPaymentInitiated(false);
      }, 60000);
    }

    return () => clearInterval(interval);
  }, [isPaymentInitiated, id]);

  const handlePayment = async (newData: Partial<PesticidesRenewalApplication>) => {
    try {
      if (!id || !accessToken) {
        alert('Invalid application ID or session. Please log in and try again.');
        return;
      }
      showLoading();
      const newApplicationData = await fetchApplicationData(id, accessToken);
      const paymentStatus = newApplicationData?.renewalData?.challanDetails?.paymentStatus;
      const updatedApplication: PesticidesApplication = {
        ...pesticidesRenewalApplicationData,
        renewalData: {
          ...pesticidesRenewalApplicationData.renewalData,
          id: pesticidesRenewalApplicationData.renewalData?.id || '',
          challanDetails: {
            ...(pesticidesRenewalApplicationData.renewalData?.challanDetails),
            ...(newData?.challanDetails),
            ...(newApplicationData && newApplicationData?.renewalData?.challanDetails),
          },
          formData: {
            ...pesticidesRenewalApplicationData.renewalData?.formData,
            requiredDocs: newData.formData?.requiredDocs,
          },
        },
      };

      const updatedApp = await updatePesticideRenewalApplication(id, updatedApplication, accessToken);
      setPesticidesRenewalApplicationData(updatedApp);

      if (updatedApp?.renewalData?.challanDetails?.paymentStatus === 'Success') {
        setIsPaymentSuccessful(true);
        setCurrentStep((prev) => prev + 1);
        return;
      }
      const returnUrl = `${window.location.origin}/api/payment-response`;
      const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newData.challanDetails,
          applicationId: id,
          returnUrl,
        }),
      });

      if (!paymentResponse.ok) {
        const errorText = await paymentResponse.text();
        console.error('Payment Response Error:', errorText);
        throw new Error(`Failed to initiate payment: ${paymentResponse.statusText} - ${errorText}`);
      }
      const contentType = paymentResponse.headers.get('content-type');

      if (contentType?.includes('application/json')) {
        const { paymentUrl } = await paymentResponse.json();
        
        if (!paymentUrl || !paymentUrl.startsWith('http')) {
          throw new Error('Invalid payment URL returned from gateway');
        }
        const paymentWindow = window.open(
          paymentUrl,
          'PaymentWindow',
          'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
        );

        if (!paymentWindow) {
          alert('The payment window was blocked by your browser. Please allow pop-ups for this site and try again.');
          throw new Error('Failed to open payment window. Please allow pop-ups.');
        }

        setIsPaymentInitiated(true);
        const windowCheckInterval = setInterval(() => {
          try {
            if (paymentWindow.closed) {
              clearInterval(windowCheckInterval);
              fetchApplicationData(id, accessToken);
            }
          } catch (error) {
            console.error('Error checking window status:', error);
            clearInterval(windowCheckInterval);
            fetchApplicationData(id, accessToken);
          }
        }, 1000);
      } else {
        const html = await paymentResponse.text();
        console.log('HTML Response Length:', html.length);

        const paymentWindow = window.open(
          '',
          'PaymentWindow',
          'width=900,height=600,menubar=no,toolbar=no,scrollbars=yes'
        );

        if (!paymentWindow) {
          alert('The payment window was blocked by your browser. Please allow pop-ups for this site and try again.');
          throw new Error('Failed to open payment window. Please allow pop-ups.');
        }

        paymentWindow.document.write(html);
        paymentWindow.document.close();

        setIsPaymentInitiated(true);
        const windowCheckInterval = setInterval(() => {
          try {
            if (paymentWindow.closed) {
              clearInterval(windowCheckInterval);
              fetchApplicationData(id, accessToken);
            }
          } catch (error) {
            console.error('Error checking window status:', error);
            clearInterval(windowCheckInterval);
            fetchApplicationData(id, accessToken);
          }
        }, 1000);
      }
    } catch (error: unknown) {
      console.error('Error initiating payment:', error);
      alert(`Failed to initiate payment: ${error instanceof Error ? error.message : 'Unknown error'}. Please allow pop-ups or try again.`);
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [currentStep]);

  const handlePrevious = async () => {
    if (currentStep === 1) {
      redirect(`/applicant/my-licence`);
    }
    if (id) {
      try {
        fetchApplicationData(id, accessToken);
      } catch (error) {
        handleApiError(error);
      } finally {
        hideLoading();
      }
    }
    setCurrentStep((prevStep) => Math.max(1, prevStep - 1));
  };

  const handleOpenOTP = () => {
    setIsModalOpen(true);
  };

  const handlePreview = () => {
    setCurrentStep(currentStep + 1);
  };

  return (
    <div className="container my-20 mt-10">
      <Text className="text-xl text-left font-poppins font-medium tracking-tight text-[#008F83] opacity-100 mb-4 mr-12 mt-8">
        Pesticides Licence Renewal Form
      </Text>

      <div className="overflow-auto">
        {currentStep === 1 && (
          <PesticidesRenewalFormIIIPreview
            onPreview={handlePreview}
            level={level as Level}
            onPrevious={handlePrevious}
            pesticidesRenewalData={pesticidesRenewalApplicationData as PesticidesApplication}
          />
        )}
        {currentStep === 2 && (
          <ChallanDetailsForm
            onNext={handlePayment}
            onPrevious={handlePrevious}
            isPaymentSuccessful={isPaymentSuccessful}
            pesticidesRenewalData={pesticidesRenewalApplicationData as PesticidesApplication}
          />
        )}
        {currentStep === 3 && (
          <PesticidesRenewalRequiredDocs
            onNext={handleNext}
            onPrevious={handlePrevious}
            pesticidesRenewalData={pesticidesRenewalApplicationData as PesticidesApplication}
          />
        )}
        {currentStep === 4 && (
          <PesticidesRenewalFormIIISignedPreview
            onNext={handleOpenOTP}
            onPrevious={handlePrevious}
            level={level as Level}
            pesticidesRenewalData={pesticidesRenewalApplicationData as PesticidesApplication}
          />
        )}
      </div>

      <ConfirmLicenseSubmission
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mobileNumber={session?.user.phoneNumber}
        applicationId={id}
        accessToken={accessToken}
        selectedType={"RENEWAL"}
        isPesticides={true}
      />
    </div>
  );
}