"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { ChallanDetailsForm } from "./manufacturing/manufacturingOptions/challanDetailsForm";
import { useSession } from "next-auth/react";
import { Form } from "@/sharedinterfaces/license/myLicense.interface";
import { Department } from "@/sharedutilities/enum/department";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import {
  PesticidesApplication,
  PesticidesManufacturingAmendmentApplicationtype,
} from "@/sharedinterfaces/seeds/seedsTypes";
import { ManufacturingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType";
import {
  findPesticideFormulationsApplicationById,
} from "@/actions/pesticides/state/manufacturing/formulationsApplication";
import { findPesticideTechnicalApplicationById } from "@/actions/pesticides/state/manufacturing/technicalApplication";
import { findPesticideBothApplicationById } from "@/actions/pesticides/state/manufacturing/manufactureBothApplication";
import { findPesticideLeaveLicenseApplicationById } from "@/actions/pesticides/state/manufacturing/leaveLicenseApplication";
import { findPesticideNocFormBApplicationById } from "@/actions/pesticides/state/manufacturing/nocFormBApplication";
import { updateManufacturingFormulation } from "@/actions/pesticides/amendment/manufacturing/formulation/manufacturingFormulationAmendment";
import { updateManufacturingTechnicals } from "@/actions/pesticides/amendment/manufacturing/technicals/manufacturingTechnicalsAmendment";
import { updateManufacturingBoth } from "@/actions/pesticides/amendment/manufacturing/both/manufacturingBothAmendment";
import { updateManufacturingLeaveLicense } from "@/actions/pesticides/amendment/manufacturing/leaveLicense/manufacturingLeaveLicenseAmendment";
import { updateManufacturingNOCFormB } from "@/actions/pesticides/amendment/manufacturing/nocFormB/manufacturingNOCFormBAmendment";
import { Category } from "@/sharedutilities/enum/category";
import PcoAmendmentForm from "./pco/pcoAmendment";
import { MarketingAmendmentType } from "@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType";
import {
  updateBioPesticidesApplication,
  findBioPesticidesApplicationById,
} from "@/actions/pesticides/state/bioPesticides/bioPesticidesApplication";
import { BioPesticideTypes } from "@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import BioPesticidesAmendmentForm from "./bio-pesticides/bioPesticidesAmendment";
import { PesticidesManufacturingFormulationAmendments } from "./manufacturing/formulationAmendments";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesManufacturingTechnicalsAmendments } from "./manufacturing/technicalsAmendments";
import { PesticidesTechnicalApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { PesticidesManufacturingBothFormulationsAndTechnicalsAmendments } from "./manufacturing/bothAmendments";
import InsecticideAmendmentForm from "./insecticide/InsecticideAmendment";
import {
  findInsecticideApplicationById,
  updateInsecticideApplication,
} from "@/actions/pesticides/district/insecticide/insecticideApplication";
import LeaveLicenseAmendmentForm from "./leaveLicense/LeaveLicenseAmendment";
import {
  updateFumigationApplication,
  getFumigationApplication,
} from "@/actions/pesticides/state/CommercialPestControl-Fumigation/pesticideCommercialPestControlFumigationApplication";
import { findNonFumigationApplicationById, updateNonFumigationApplication } from "@/actions/pesticides/district/nonFumigation/nonFumigationApplication";
import { RetailAmendmentType } from "@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType";
import { NonFumigationAmendmentType } from "@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation";
import HouseHoldAmendments from "./houseHold/HouseHoldAmendments";
import { useShowErrorToast } from "@/components/shared/toasts";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import {ChallanDetails} from "@/sharedinterfaces/additionalInterfaces/challanDetails.interface";

export default function ManufacturingAmendmentForm() {
  const searchParams = useSearchParams();
  const formParam = searchParams.get("form");
  const applicationId = searchParams.get("applicationId");
  const isCancellationOnly = searchParams.get("isCancellationOnly");

  const form: Form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
  const [amendmentApplication, setAmendmentApplication] = useState<PesticidesApplication>(
    {} as PesticidesApplication
  );
  const [showChallan, setShowChallan] = useState<boolean>(false);
  const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleApiError = useApiErrorHandler();
  const { showLoading, hideLoading } = useLoading();
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showErrorToast } = useShowErrorToast();

  useEffect(() => {
    if (form.id && applicationId) {
      fetchApplicationData(form, accessToken);
    }
  }, [form.id, applicationId]);

  async function fetchApplicationData(form: Form, accessToken: string) {
    try {
      showLoading();
      let response: PesticidesApplication;
      if (form.department === Department.PESTICIDES && applicationId) {
        if (form.level === Level.STATE) {
          if (form.category === Category.MANUFACTURING) {
            switch (form.subCategory) {
              case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                response = await findPesticideFormulationsApplicationById(
                  applicationId,
                  accessToken
                );
                break;
              case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                response = await findPesticideTechnicalApplicationById(
                  applicationId,
                  accessToken
                );
                break;
              case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                response = await findPesticideBothApplicationById(
                  applicationId,
                  accessToken
                );
                break;
              case SubCategory.LEAVE_LICENSE:
                response = await findPesticideLeaveLicenseApplicationById(
                  applicationId,
                  accessToken
                );
                break;
              case SubCategory.NOC_FORM_B:
                response = await findPesticideNocFormBApplicationById(
                  applicationId,
                  accessToken
                );
                break;
              default:
                throw new Error("Unsupported sub-category");
            }
          } else if (form.category === Category.PCO) {
            response = await getFumigationApplication(applicationId, accessToken);
          } else if (form.category === Category.BIO_PESTICIDES) {
            response = await findBioPesticidesApplicationById(applicationId, accessToken);
          } else {
            throw new Error("Unsupported category");
          }
        } else if (form.level === Level.DISTRICT) {
          if (form.category === Category.INSECTICIDE_LICENSE) {
            response = await findInsecticideApplicationById(applicationId, accessToken);
          } else if (form.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            response = await findNonFumigationApplicationById(applicationId, accessToken);
          } else {
            throw new Error("Unsupported category");
          }
        } else {
          throw new Error("Unsupported level");
        }
        console.log("Fetched response:", response);
        setAmendmentApplication(response);
        setIsDataLoaded(true);
        return response;
      }
    } catch (error) {
      console.error("Fetch error:", error);
      handleApiError(error);
      setIsDataLoaded(true);
    } finally {
      hideLoading();
    }
  }

  const updateAmendementApplication = async (
    formType: Form,
    id: string,
    accessToken: string,
    updatedFormData: PesticidesApplication
  ) => {
    try {
      if (!formType || !id || !accessToken || !updatedFormData) {
        throw new Error("Invalid input parameters");
      }

      let response: any;
      const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedFormData));

      if (formType.department === Department.PESTICIDES) {
        switch (formType.category) {
          case Category.MANUFACTURING:
            switch (formType.subCategory) {
              case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                response = await updateManufacturingFormulation(
                  id,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                response = await updateManufacturingTechnicals(
                  id,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                response = await updateManufacturingBoth(
                  id,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.LEAVE_LICENSE:
                response = await updateManufacturingLeaveLicense(
                  id,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.NOC_FORM_B:
                response = await updateManufacturingNOCFormB(
                  id,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              default:
                throw new Error("Unsupported sub-category");
            }
            break;
          case Category.PCO:
            response = await updateFumigationApplication(
              id,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.BIO_PESTICIDES:
            response = await updateBioPesticidesApplication(
              id,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.INSECTICIDE_LICENSE:
            response = await updateInsecticideApplication(
              id,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.COMMERCIAL_PCO_NON_FUMIGATION:
            response = await updateNonFumigationApplication(
              id,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          default:
            throw new Error("Unsupported category");
        }
      } else {
        throw new Error("Unsupported department");
      }
      return response;
    } catch (error: Error | any) {
      showErrorToast(error.message);
      throw error;
    }
  };

  const handleNext = async (
    newData:
      | Partial<ManufacturingAmendmentType>
      | Partial<MarketingAmendmentType>
      | Partial<BioPesticideTypes>
      | Partial<RetailAmendmentType>
      | Partial<NonFumigationAmendmentType>,
    isReset?: boolean
  ) => {
    let response: any;
    try {
      console.log("Form submitted with data:", newData);
      let updatedApplication: PesticidesApplication = amendmentApplication;

      setAmendmentApplication((prev) => {
        if (!prev) return prev;

        updatedApplication = {
          ...prev,
          amendmentData: {
            ...(prev.amendmentData ?? {}),
            ...newData,
          },
        } as PesticidesApplication;

        return updatedApplication;
      });

      if (!updatedApplication || !applicationId) {
        console.error("No updatedApplication or applicationId available");
        return;
      }

      showLoading();
      console.log("updatedApplication", updatedApplication);
      const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedApplication));
      console.log("NonFumigationData2", cleanAmendmentApplication);

      if (form.department === Department.PESTICIDES) {
        switch (form.category) {
          case Category.MANUFACTURING:
            switch (form.subCategory) {
              case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
                response = await updateManufacturingFormulation(
                  applicationId,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
                response = await updateManufacturingTechnicals(
                  applicationId,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
                response = await updateManufacturingBoth(
                  applicationId,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.LEAVE_LICENSE:
                response = await updateManufacturingLeaveLicense(
                  applicationId,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
              case SubCategory.NOC_FORM_B:
                response = await updateManufacturingNOCFormB(
                  applicationId,
                  cleanAmendmentApplication,
                  accessToken
                );
                break;
            }
            break;
          case Category.PCO:
            response = await updateFumigationApplication(
              applicationId,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.BIO_PESTICIDES:
            response = await updateBioPesticidesApplication(
              applicationId,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.INSECTICIDE_LICENSE:
            response = await updateInsecticideApplication(
              applicationId,
              cleanAmendmentApplication,
              accessToken
            );
            break;
          case Category.COMMERCIAL_PCO_NON_FUMIGATION:
            response = await updateNonFumigationApplication(
              applicationId,
              cleanAmendmentApplication,
              accessToken
            );
            break;
        }
      }
      if (response?.error?.message) {
        showErrorToast(response?.error?.message);
      }

      if (response && response.id) {
        const firmType = (updatedApplication?.amendmentData as any)?.firmType;
        const requiresChallan = !!(
          (form.level === Level.DISTRICT) ||
          firmType === "Inclusion of Insecticide/Pesticide Formulation" ||
          firmType === "Inclusion of Insecticide/Pesticide Technicals" ||
          firmType === "Inclusion of Pesticde" ||
          firmType === "Inclusion of Insecticides" ||
          isReset
        );

        setShowChallan(requiresChallan);

        if (!requiresChallan) {
          // For firm types that do not require challan, directly show confirm modal after successful update
          setShowConfirmModal(true);
        }
        // For firm types that require challan, the modal will be shown after payment success in handlePayment
      } else {
        showErrorToast(
          JSON.stringify(
            response?.error?.message || response?.error || "Something went wrong."
          )
        );
      }
    } catch (error: Error | any) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    if (amendmentApplication?.amendmentData) {
      setAmendmentApplication(amendmentApplication);
    }
  }, [amendmentApplication?.amendmentData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkPaymentStatus = async () => {
      try {
        const updatedApp = await fetchApplicationData(form, accessToken);
        const status = updatedApp?.amendmentData?.challanDetails?.paymentStatus;
        console.log('payment status:', status);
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
  }, [isPaymentInitiated, applicationId, isPaymentSuccessful]);

  const handlePayment = async (
    newData: Partial<ManufacturingAmendmentType> | Partial<MarketingAmendmentType> | Partial<BioPesticideTypes> | Partial<RetailAmendmentType> | Partial<NonFumigationAmendmentType>
  ) => {
    try {
      showLoading();
      console.log("newData", newData);
      const newApplicationData = await fetchApplicationData(form, accessToken);
      const updatedFormData: any = {
        ...amendmentApplication,
        amendmentData: {
          ...amendmentApplication.amendmentData,
          challanDetails: {
            ...amendmentApplication.amendmentData?.challanDetails,
            ...newData.challanDetails,
            ...newApplicationData?.amendmentData?.challanDetails
          },
        },
      };

      console.log("updatedFormData", updatedFormData);

      const updatedApplication = await updateAmendementApplication(
        form,
        applicationId || "",
        accessToken,
        updatedFormData
      );
      console.log("updatedApplication", updatedApplication);
      setAmendmentApplication(updatedApplication);


      console.log("after set the amendment application", amendmentApplication);
      const paymentStatus = updatedApplication?.amendmentData?.challanDetails?.paymentStatus;
      // console.log(updatedApplication?.amendmentData?.challanDetails);
      // const paymentStatus = "Success";
      if (paymentStatus === 'Success') {
        setIsPaymentSuccessful(true);
        setShowConfirmModal(true); // Open modal immediately on success
        return;
      }
      if (paymentStatus !== 'Success') {
        console.log('Payment not successful, initiating payment process...');
        const returnUrl = `${window.location.origin}/api/payment-response`;
        console.log('Return URL:', returnUrl);
        const paymentResponse = await fetch('/api/cfmsPaymentGateway/initiatePayment', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...newData.challanDetails,
            applicationId: amendmentApplication?.id || "",
            returnUrl,
          }),
        });

        if (!paymentResponse.ok) {
          const errorText = await paymentResponse.text();
          console.error('Payment Response Error:', errorText);
          throw new Error(`Failed to initiate payment: ${paymentResponse.statusText} - ${errorText}`);
        }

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
                if (paymentWindow.closed && applicationId) {
                  clearInterval(windowCheckInterval);
                  fetchApplicationData(form, accessToken);
                }
              } catch (error) {
                console.error('Error checking window status:', error);
                clearInterval(windowCheckInterval);
                fetchApplicationData(form, accessToken);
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
            const windowCheckInterval = setInterval(async () => {
              try {
                if (paymentWindow.closed && applicationId) {
                  clearInterval(windowCheckInterval);
                  setIsPaymentInitiated(false);
                  // Fetch updated application data immediately after window closes
                  const updatedApp = await fetchApplicationData(form, accessToken);
                  const status = updatedApp?.amendmentData?.challanDetails?.paymentStatus;
                  if (status === 'Success') {
                    setIsPaymentSuccessful(true);
                    setShowConfirmModal(true); // Open modal on successful payment
                  } else if (status === 'Failed') {
                    showErrorToast('Payment failed. Please try again.');
                    setIsPaymentSuccessful(false);
                  }
                }
              } catch (error) {
                console.error('Error checking window status:', error);
                clearInterval(windowCheckInterval);
                fetchApplicationData(form, accessToken);
              }
            }, 1000);
          } else {
            throw new Error('Failed to open payment window. Please allow pop-ups.');
          }
        }
      } else {
        console.log('Payment already successful, proceeding to next step...');
        setIsPaymentSuccessful(true);
        setShowConfirmModal(true);
      }
    } catch (error) {
      console.error('Error initiating payment:', error);
      alert('Failed to initiate payment. Please try again or allow pop-ups.');
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleBack = () => {
    setShowChallan(false);
    if (form.id) {
      fetchApplicationData(form, accessToken);
    }
  };

  const renderAmendmentComponent = () => {
    if (form.level === Level.STATE) {
      switch (form.category) {
        case Category.MANUFACTURING:
          switch (form.subCategory) {
            case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
              return (
                <PesticidesManufacturingFormulationAmendments
                  onNext={handleNext}
                  amendmentApplication={
                    amendmentApplication as PesticidesFormulationsApplication
                  }
                />
              );
            case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
              return (
                <PesticidesManufacturingTechnicalsAmendments
                  onNext={handleNext}
                  amendmentApplication={
                    amendmentApplication as PesticidesTechnicalApplication
                  }
                />
              );
            case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
              return (
                <PesticidesManufacturingBothFormulationsAndTechnicalsAmendments
                  onNext={handleNext}
                  amendmentApplication={
                    amendmentApplication as PesticidesTechnicalApplication
                  }
                />
              );
            case SubCategory.LEAVE_LICENSE:
              return (
                <LeaveLicenseAmendmentForm
                  onNext={handleNext}
                  amendmentApplication={
                    amendmentApplication as PesticidesTechnicalApplication
                  }
                />
              );
            case SubCategory.NOC_FORM_B:
              return <div>NOC Form B Amendment Form (To be implemented)</div>;
            default:
              return <div>Unsupported sub-category</div>;
          }
        case Category.PCO:
          return (
            <PcoAmendmentForm
              onNext={handleNext}
              amendmentApplication={
                amendmentApplication as PesticidesManufacturingAmendmentApplicationtype
              }
            />
          );
        case Category.BIO_PESTICIDES:
          return (
            <BioPesticidesAmendmentForm
              onNext={handleNext}
              amendmentApplication={
                amendmentApplication as PesticidesManufacturingAmendmentApplicationtype
              }
            />
          );
        default:
          return <div>Unsupported department</div>;
      }
    } else if (form.level === Level.DISTRICT) {
      switch (form.category) {
        case Category.INSECTICIDE_LICENSE:
          return (
            <InsecticideAmendmentForm
              onNext={handleNext}
              amendmentApplication={
                amendmentApplication as PesticidesManufacturingAmendmentApplicationtype
              }
            />
          );
        case Category.COMMERCIAL_PCO_NON_FUMIGATION:
          return (
            <HouseHoldAmendments
              onNext={handleNext}
              amendmentApplication={
                amendmentApplication as PesticidesManufacturingAmendmentApplicationtype
              }
              isCancellationOnly={isCancellationOnly === 'true'}
            />
          );
      }
    }

    return <div>Only STATE level is currently supported</div>;
  };

  return (
    <div>
      <div>
        {!isDataLoaded ? (
          <div>Loading application data...</div>
        ) : !showChallan ? (
          renderAmendmentComponent()
        ) : (
          <ChallanDetailsForm
            onPrevious={handleBack}
            onNext={handlePayment}
            amendmentApplication={
              amendmentApplication as PesticidesManufacturingAmendmentApplicationtype
            }
            isPaymentSuccessful={isPaymentSuccessful}
            level={form.level}
            category={form.category}
          />
        )}
      </div>
      <ConfirmLicenseSubmission
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        mobileNumber={session?.user.phoneNumber}
        applicationId={amendmentApplication?.id}
        accessToken={accessToken}
        isAmendment={true}
        isPesticideAmendment={true}
      />
    </div>
  );
}