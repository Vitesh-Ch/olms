"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import {
  createLegacyPesticides,
  getLegacyPesticidesById,
  updateLegacyPesticides,
} from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { Text } from "@/components/ui/typography";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LegacyPesticidesForm } from "../../legacy-pesticides/legacy-forms/LegacyPesticidesForm";
import { LegacyPesticidesType } from "../../legacy-interfaces";
import LegacySuccessModal from "../../LegacySuccessModal";
import { PesticidesFormDataWithFirmDetails } from "@/sharedinterfaces/seeds/seedsTypes";
import { LegacyStatus } from "@/sharedinterfaces/staff/staff.interface";

export default function ManufacturingLegacyPage() {
  const { id } = useParams();
  const [legacy, setLegacy] = useState<LegacyPesticidesDetails>();
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const isSubmit = searchParams.get("isSubmit");
  const level = searchParams.get("level") ?? "";
  const isType = searchParams.get("option") ?? "";
  const accessToken = session?.accessToken ?? "";
  const [disable, setDisable] = useState(false);
  const router = useRouter();
  const privileges = session?.user.privileges ?? [];
  const role = session?.user.role;
  const licenceNumber = searchParams.get("licenceNumber");
console.log(isType,"isType")
  useEffect(() => {
    let isMounted = true;
    const fetchApplicationData = async () => {
      try {
        showLoading();
        if (id) {
          const response = await getLegacyPesticidesById(
            id as string,
            accessToken
          );
          if (isMounted) {
            setLegacy(response);
            setDisable(true);
          }
        }
      } catch (error) {
        handleApiError(error);
      } finally {
        if (isMounted) {
          hideLoading();
        }
      }
    };

    fetchApplicationData();
    return () => {
      isMounted = false;
    };
  }, [id, accessToken]);

  const handleSubmit = async (
    formData: LegacyPesticidesType | LegacyPesticidesDetails
  ) => {
    try {
      showLoading();
      console.log(id, "formData", formData);

      // Transform formData to match LegacyPesticidesDetails structure
      const transformedData: LegacyPesticidesDetails = {
        ...legacy,
        id: id as string,
        licenseData: {
          ...legacy?.licenseData,
          applicantDetails: {
            ...legacy?.licenseData?.applicantDetails,
            aadharNumber: (formData as LegacyPesticidesType).aadharNumber,
            fullName: (formData as LegacyPesticidesType).applicantFullName,
            mobileNumber: (formData as LegacyPesticidesType).phoneNumber,
          },
          firmDetails: {
            ...(legacy?.licenseData as PesticidesFormDataWithFirmDetails)
              ?.firmDetails,
            firmName: (formData as LegacyPesticidesType).firmName,
          },
        },
        licenseNumber: (formData as LegacyPesticidesType).licenseNumber,
        status: LegacyStatus.PENDING,
      };

      console.log("updateLegacyPesticides response", transformedData);
      const response = await updateLegacyPesticides(
        id as string,
        transformedData,
        accessToken
      );
      setIsModalOpen(true);
      return response;
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleContinue = () => {
    router.push(`/legacy-data`);
  };

  return legacy ? (
    <div>
      <div className="flex items-center space-x-2 p-4 z-10">
        <ArrowLeft
          className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
          onClick={() => router.back()}
        />
        <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72]">
          Back
        </Text>
      </div>

      <LegacyPesticidesForm
        applicationData={legacy}
        id={id as string}
        isSubmit={isSubmit ?? ""}
        disabled={disable}
        isType={isType}
        onNext={handleSubmit}
      />
      <LegacySuccessModal
        isOpen={isModalOpen}
        onContinue={handleContinue}
        onClose={handleContinue}
        licenseNumber={licenceNumber ?? ""}
        text="License Number"
        dialogMessage={
          role === "admin" || "staff"
            ? "License basic details submitted successfully"
            : "License updated successfully"
        }
      />
    </div>
  ) : (
    <div className="flex justify-center items-center h-screen">
      <Text>Loading...</Text>
    </div>
  );
}
