"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { LegacyPesticidesForm } from "./legacy-forms/LegacyPesticidesForm";
import { Level } from "@/sharedutilities/enum/level";
import { Category } from "@/sharedutilities/enum/category";
import { Department } from "@/sharedutilities/enum/department";
import { SubCategory } from "@/sharedutilities/enum/type";
import {
  PesticidesFormDataType,
  PesticidesFormDataWithFirmDetails,
} from "@/sharedinterfaces/seeds/seedsTypes";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import { PesticidesManufactureFirmDetails } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesManfactureFirmDetails.interface";
import {
  createLegacyPesticides,
  getLegacyPesticidesById,
  updateLegacyPesticides,
} from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
import { LegacyStatus } from "@/sharedinterfaces/staff/staff.interface";
import { LegacyPesticidesType } from "../legacy-interfaces";
import LegacySuccessModal from "../LegacySuccessModal";
import RetailLegacy1 from "./retail-legacy/page";
import HouseHoldLegacy from "./houseHold-legacy/page";
import { useShowErrorToast } from "@/components/shared/toasts";
import OlmsBeforePreview from "@/components/utils/olmsBeforePreview";

export default function LegacyPesticidesDistrictApplication() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const privileges = session?.user.privileges ?? [];
  const handleApiError = useApiErrorHandler();
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const selectedType = searchParams.get("selectedType") ?? "";
  const marketingOption = searchParams.get("marketingOption") ?? "";
  const manufacturingOption = searchParams.get("manufacturingOption") ?? "";
  const option = searchParams.get("option") ?? "";
  const role = session?.user.role;
  const router = useRouter();
  const [category, setCategory] = useState<Category>();
  const [level, setLevel] = useState<Level>();
  const [subCategory, setSubCategory] = useState<SubCategory>();
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // let category: Category;
  // let level: Level;
  // let subCategory: SubCategory | undefined;
  const [applicationData, setApplicationData] =
    useState<LegacyPesticidesDetails>({} as LegacyPesticidesDetails);
  const { showLoading, hideLoading } = useLoading();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDisabled, setIsViewMode] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { showErrorToast } = useShowErrorToast();



  useEffect(() => {
    if (id) {
      fetchApplicationData(id, accessToken);
      if (option == "EDIT") {
        setIsViewMode(false);
      } else {
        setIsViewMode(true);
      }
    }
  }, [id]);

  async function fetchApplicationData(id: string, accessToken: string) {
    try {
      showLoading();
      const response = await getLegacyPesticidesById(id, accessToken);
      setApplicationData(response);
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  }

  useEffect(() => {
    switch (selectedType) {
      case "manufacturing":
        setLevel(Level.STATE);
        setCategory(Category.MANUFACTURING);
        switch (manufacturingOption) {
          case "formulations":
            setSubCategory(SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS);
            break;
          case "technicals":
            setSubCategory(SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS);
            break;
          case "formulations-and-technicals":
            setSubCategory(SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS);
            break;
          case "leave-license":
            setSubCategory(SubCategory.LEAVE_LICENSE);
            break;
          case "noc":
            setSubCategory(SubCategory.NOC_FORM_B);
            break;
          default:
            handleApiError("Invalid manufacturing option selected.");
            return;
        }
        break;
      case "marketing":
        setLevel(Level.STATE);
        setCategory(Category.MARKETING);
        switch (marketingOption) {
          case "own-products-ap":
            setSubCategory(SubCategory.OWN_PRODUCTS_WITH_IN_AP);
            break;
          case "own-products-other":
            setSubCategory(SubCategory.OWN_PRODUCTS_OTHER_THAN_AP);
            break;
          case "own-and-comarketing":
            setSubCategory(SubCategory.OWN_PRODUCTS_AND_CO_MARKETING);
            break;
          case "own-products-marketing-by-others":
            setSubCategory(SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS);
            break;
          default:
            handleApiError("Invalid marketing option selected.");
            return;
        }
        break;
      case "bioPesticides":
        setLevel(Level.STATE);
        setCategory(Category.BIO_PESTICIDES);
        setSubCategory(undefined);
        break;
      case "pco":
        setLevel(Level.STATE);
        setCategory(Category.PCO);
        setSubCategory(undefined);
        break;
      case "pesticide-retail":
        setLevel(Level.DISTRICT);
        setCategory(Category.INSECTICIDE_LICENSE);
        setSubCategory(undefined);
        break;
      case "pesticide-household":
        setLevel(Level.DISTRICT);
        setCategory(Category.COMMERCIAL_PCO_NON_FUMIGATION);
        setSubCategory(undefined);
        break;
      default:
        handleApiError("Invalid license type selected.");
        return;
    }
  }, [selectedType]);

  const handleSubmit = async (
    newData: LegacyPesticidesType | LegacyPesticidesDetails,
    isSavedOverride?: boolean, // Added to accept isSaved from child
  ) => {
    const baseData: Partial<LegacyPesticidesDetails> = {
      level,
      category,
      department: Department.PESTICIDES,
      subCategory,
    };

    const updatedFormData: Partial<LegacyPesticidesDetails> =
      level === Level.STATE
        ? {
          ...baseData,
          licenseNumber: (newData).licenseNumber ?? applicationData.licenseNumber ?? undefined,
          dateOfLicenseIssue: (newData).dateOfLicenseIssue ?? applicationData.dateOfLicenseIssue ?? undefined,
          documentUpload: (newData).documentUpload ?? applicationData.documentUpload ?? undefined,
          status: LegacyStatus.PENDING,
          licenseData: {
            firmDetails: {
              firmName:
                (newData as LegacyPesticidesType).firmName ??
                (applicationData.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName ??
                '',
            } as PesticidesManufactureFirmDetails,
            applicantDetails: {
              mobileNumber:
                (newData as LegacyPesticidesType).phoneNumber ??
                applicationData.licenseData?.applicantDetails?.mobileNumber ??
                '',
              aadharNumber:
                (newData as LegacyPesticidesType).aadharNumber ??
                applicationData.licenseData?.applicantDetails?.aadharNumber ??
                '',
              fullName:
                (newData as LegacyPesticidesType).applicantFullName ??
                applicationData.licenseData?.applicantDetails?.fullName ??
                '',
            },
          } as PesticidesFormDataType,
        }
        : {
          ...baseData,
          licenseNumber: (newData).licenseNumber ?? applicationData.licenseNumber ?? undefined,
          dateOfLicenseIssue: (newData as LegacyPesticidesType).dateOfLicenseIssue ?? applicationData.dateOfLicenseIssue ?? undefined,
          dateOfValidity: (newData as LegacyPesticidesType).dateOfValidity ?? applicationData.dateOfValidity ?? undefined,
          documentUpload: (newData).documentUpload ?? applicationData.documentUpload ?? undefined,
          status: isSavedOverride ? LegacyStatus.PENDING : LegacyStatus.COMPLETED, // Use isSavedOverride
          licenseData: (newData as { licenseData: PesticidesFormDataType }).licenseData ?? (applicationData.licenseData as PesticidesFormDataType),
        };

    try {
      showLoading();
      let response;
      if (updatedFormData.level === Level.DISTRICT && id) {
        response = await updateLegacyPesticides(id, updatedFormData as LegacyPesticidesDetails, accessToken, true);
      } else {
        response = await createLegacyPesticides(updatedFormData as LegacyPesticidesDetails, accessToken, isSavedOverride ?? isSaved);
      }
      if (response) {
        if (response?.error?.message) {
          showErrorToast(response?.error?.message);
        } else {
          if (typeof response === 'string') {
            setFileUrl(response);
          } else {
            setApplicationData(response);
          }
        }
        if (!isSavedOverride) {
          if (!(response?.error?.message)) {
            setIsModalOpen(true);
          }
        }
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleContinue = () => {
    router.push(`/legacy-data`);
  };

  return (
    <div className="mt-24">
      <div className="mt-20 over-flow-auto">
        {level === Level.STATE && (
          <LegacyPesticidesForm
            onNext={handleSubmit}
            category={category}
            level={level}
            selectedType={selectedType}
            marketingOption={marketingOption}
            manufacturingOption={manufacturingOption}
            applicationData={applicationData}
          />
        )}
        {level === Level.DISTRICT && (
          <>
            {selectedType === "pesticide-retail" && (
              <RetailLegacy1
                legacyApplication={applicationData}
                onNext={handleSubmit}
                isDisabled={isDisabled}
                onSave={setIsSaved}
              />
            )}
            {selectedType === "pesticide-household" && (
              <HouseHoldLegacy
                legacyApplication={applicationData}
                onNext={handleSubmit}
                isDisabled={isDisabled}
                onSave={setIsSaved}
              />
            )}
          </>
        )}
      </div>
      <LegacySuccessModal
        isOpen={isModalOpen}
        onContinue={handleContinue}
        onClose={handleContinue}
        licenseNumber={applicationData?.licenseNumber}
        text="License Number"
        dialogMessage={
          role === "admin" || "staff"
            ? "License basic details submitted successfully"
            : "License updated successfully"
        }
      />
      {fileUrl && (
        <OlmsBeforePreview
          token={accessToken}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          fileUrl={fileUrl}
        />
      )}
    </div>
  );
}
