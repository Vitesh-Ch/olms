import React, { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Level } from "@/sharedutilities/enum/level";
import { useSession } from "next-auth/react";
import { SubCategory } from "@/sharedutilities/enum/type";
import { findSeedsLicenseById } from "@/actions/seeds/application/state/non-notified/stateNonNotifiedSeedsApplication";
import { Crop } from "@/sharedutilities/enum/crop";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { ClassOfSeed } from "@/components/utils/dropdown-options";

export function CropVariety({
  form,
  level,
  licenseId,
  subCategory,
  namePrefix,
  isVarietyText = false,
}: {
  form: UseFormReturn<any>;
  level: Level;
  licenseId: string;
  subCategory: SubCategory;
  namePrefix: string;
  isVarietyText?: boolean;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const [cropDetails, setCropDetails] = useState<
    {
      value: Crop;
      label: Crop;
    }[]
  >([]);
  const [varietyData, setVarietyData] = useState<
    { value: string; label: string }[]
  >([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!licenseId) return;

      try {
        showLoading();
        let crops: { value: Crop; label: Crop }[] = [];
        let varieties: { value: string; label: string }[] = [];

        if (level === Level.DISTRICT) {
          const response = await findSeedsLicenseById(licenseId, accessToken);
          if (response) {
            crops = (
              response.licenseData as unknown as SeedsDistrictFormData
            )?.sourceCertificateDetails.flatMap(
              (item) =>
                item.cropKind?.map((crop) => ({ value: crop, label: crop })) ||
                []
            );
          }
        } else {
          if (subCategory === SubCategory.NOTIFIED) {
            const response = await findSeedsLicenseById(licenseId, accessToken);
            if (response) {
              const data =
                response.licenseData as unknown as SeedsStateNotifiedFormData;
              crops = data.notifiedKinds
                .filter((item) => item.crop)
                .map((item) => ({
                  value: item.crop as Crop,
                  label: item.crop as Crop,
                }));

              varieties = data.notifiedKinds
                .filter((item) => item.variety)
                .map((item) => ({
                  value: item.variety as string,
                  label: item.variety as string,
                }));
            }
          } else if (subCategory === SubCategory.NON_NOTIFIED) {
            const response = await findSeedsLicenseById(licenseId, accessToken);
            if (response) {
              const data =
                response.licenseData as unknown as SeedsStateNonNotifiedFormData;
              crops = data.nonNotifiedVarieties
                .filter((item) => item.NameOfCrop)
                .map((item) => ({
                  value: item.NameOfCrop as Crop,
                  label: item.NameOfCrop as Crop,
                }));

              varieties = data.nonNotifiedVarieties
                .filter((item) => item.nameOfVariety)
                .map((item) => ({
                  value: item.nameOfVariety as string,
                  label: item.nameOfVariety as string,
                }));
            }
          } else {
            const response = await findSeedsLicenseById(licenseId, accessToken);
            if (response) {
              const data =
                response.licenseData as unknown as SeedsStateBothFormData;
              const nonNotifiedCrops = data.nonNotifiedVarieties
                .filter((item) => item.NameOfCrop)
                .map((item) => ({
                  value: item.NameOfCrop as Crop,
                  label: item.NameOfCrop as Crop,
                }));

              const notifiedCrops = data.notifiedKinds
                .filter((item) => item.crop)
                .map((item) => ({
                  value: item.crop as Crop,
                  label: item.crop as Crop,
                }));

              const nonNotifiedVarieties = data.nonNotifiedVarieties
                .filter((item) => item.nameOfVariety)
                .map((item) => ({
                  value: item.nameOfVariety as string,
                  label: item.nameOfVariety as string,
                }));

              const notifiedVarieties = data.notifiedKinds
                .filter((item) => item.variety)
                .map((item) => ({
                  value: item.variety as string,
                  label: item.variety as string,
                }));

              crops = [...nonNotifiedCrops, ...notifiedCrops];
              varieties = [...nonNotifiedVarieties, ...notifiedVarieties];
            }
          }
        }
        setCropDetails(crops);
        setVarietyData(varieties);
      } catch (error) {
        handleApiError(error);
      } finally {
        hideLoading();
      }
    };

    fetchData();
  }, [level, licenseId, accessToken, subCategory]);

  return (
    <div className="grid grid-cols-3 gap-x-12 gap-y-7 mb-7">
      {level === Level.DISTRICT ? (
        <OLMSMultiSelectDropdown
          control={form.control}
          name={`${namePrefix}.${isVarietyText ? "nameOfCrop" : "cropName"}`}
          label="Name of the Crop"
          items={cropDetails}
          placeholder="Name of the Crop"
        />
      ) : (
        <OlmsDropdownField
          control={form.control}
          name={`${namePrefix}.${isVarietyText ? "nameOfCrop" : "cropName"}`}
          label="Name of the Crop"
          items={cropDetails}
          placeholder="Name of the Crop"
        />
      )}
      {level === Level.DISTRICT ? (
        <OlmsFormInput
          control={form.control}
          name={`${namePrefix}.${isVarietyText ? "nameOfVariety" : "variety"}`}
          label="Name of the variety"
          placeholder="Name of the variety"
        />
      ) : (
        <OlmsDropdownField
          control={form.control}
          name={`${namePrefix}.${isVarietyText ? "nameOfVariety" : "variety"}`}
          label="Name of the variety"
          items={varietyData}
          placeholder="Name of the variety"
        />
      )}
      <OlmsDropdownField
        control={form.control}
        name={`${namePrefix}.classOfSeed`}
        items={ClassOfSeed}
        label="Class of Seed"
        placeholder="Class of Seed"
      />
    </div>
  );
}
