"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import { SubCategory } from "@/sharedutilities/enum/type";
import { Category } from "@/sharedutilities/enum/category";
import {
  getLegacyPesticidesById,
  updateLegacyPesticides,
} from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
import { useRouter } from "next/navigation";
import { PcoLegacy } from "../legacy-screens/pco/PcoLegacy";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { BioPesticidesLegacy } from "../legacy-screens/bio-pesticide/BioPesticidesLegacy";
import { ManufacturingLegacy } from "../legacy-screens/manufacturing/ManufacturingLegacy";
import { CoMarketingLegacy } from "../legacy-screens/marketing-coMarketing/CoMarketingLegacy";
import { MarketingByOthersLegacy } from "../legacy-screens/marketing-marketedOthers/MarketingByOthers";
import { MarketingOtherThanAPLegacy } from "../legacy-screens/marketing-otherAp/MarketingOtherThanAP";
import { MarketingWithInAPLegacy } from "../legacy-screens/marketing-withinAp/MarketingWithInAP";
import LegacySuccessModal from "@/app/(client)/(govt-users)/legacy-data/LegacySuccessModal";

export default function ApplicationPesticideForm() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const handleApiError = useApiErrorHandler();
  const { id } = useParams();
  const ID = id as string;

  const searchParams = useSearchParams();
  const isEdit = searchParams.get("completed");

  const router = useRouter();

  const [applicationData, setApplicationData] =
    useState<LegacyPesticidesDetails>();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const { showLoading, hideLoading } = useLoading();
  // const { handleFileUpload, handleFileRemove } = useFileHandlers();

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
    if (ID) {
      console.log("ID of legacy pesticide", ID);
      fetchApplicationData(ID, accessToken);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
  }, [ID]);

  const handleContinue = () => {
    router.push("/applicant/my-licence");
  };

  // function getSchema(data: LegacyPesticidesDetails) {
  //   const { category, subCategory } = data;

  //   if (category === Category.MANUFACTURING) return manufacturingLegacySchema;
  //   if (category === Category.PCO) return pcoLegacySchema;
  //   if (category === Category.MARKETING) {
  //     switch (subCategory) {
  //       case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
  //         return marketingWithInAPLegacySchema;
  //       case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
  //         return marketingOtherThanAPLegacySchema;
  //       case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
  //         return marketingByOthersLegacySchema;
  //       case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
  //         return CoMarketingLegacySchema;
  //       default:
  //         return manufacturingLegacySchema;
  //     }
  //   }
  //   if (category === Category.BIO_PESTICIDES) return bioPesticidesSchema;
  //   if (category === Category.PESTICIDE_RETAIL) return retailLegacySchema;
  //   if (category === Category.PESTICIDE_HOUSEHOLD) return householdLegacySchema;

  //   return manufacturingLegacySchema;
  // }

  // const validationsSchema = getSchema(applicationData);

  // const form = useForm<LegacyPesticidesDetails>({
  //   mode: "all",
  //   resolver: zodResolver(validationsSchema),
  // });
  // const { handleSubmit, reset } = form;

  // const handleFileUploadWrapper = async (
  //   files: Upload,
  //   fieldName: "documentUpload"
  // ) => {
  //   if (ID) {
  //     const uploadedDoc = await handleFileUpload(files, fieldName, ID);
  //     if (uploadedDoc) {
  //       form.clearErrors(fieldName);
  //       form.setValue(fieldName, uploadedDoc);
  //     }
  //   }
  // };

  // const handleRemoveWrapper = async (
  //   docUrl: string,
  //   fieldName: "documentUpload"
  // ) => {
  //   if (ID) {
  //     // await handleFileRemove(form, fieldName, docUrl, ID, applicationData.licenseData);
  //     form.setValue(fieldName, {} as Document);
  //   }
  // };

  const submitLegacy = async (data: LegacyPesticidesDetails) => {
    console.log(data, accessToken);
    try {
      showLoading();
      if (ID) {
        const res = await updateLegacyPesticides(ID, data, accessToken);
        if (res.id) {
          setIsModalOpen(true);
        }
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  const handleErrors = (errors: unknown) => {
    console.log("errors in legacy applicant", errors);
  };

  return (
    <div className="container">
      {/* <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(submitLegacy, handleErrors)}>
          <div className="mt-2 over-flow-auto">
            <Card className="p-4 bg-white mb-6"> */}
      {applicationData && (
        <>
          {applicationData.category === Category.MANUFACTURING && (
            <ManufacturingLegacy
              legacyApplication={applicationData}
              id={ID}
              openModal={() => setIsModalOpen(true)}
              disabled={isEdit === "true"}
            />
          )}
          {applicationData.category === Category.MARKETING && (
            <>
              {applicationData.subCategory ===
              SubCategory.OWN_PRODUCTS_WITH_IN_AP ? (
                <MarketingWithInAPLegacy
                  legacyApplication={applicationData}
                  id={ID}
                  openModal={() => setIsModalOpen(true)}
                />
              ) : applicationData.subCategory ===
                SubCategory.OWN_PRODUCTS_OTHER_THAN_AP ? (
                <MarketingOtherThanAPLegacy
                  legacyApplication={applicationData}
                  id={ID}
                  openModal={() => setIsModalOpen(true)}
                />
              ) : applicationData.subCategory ===
                SubCategory.OWN_PRODUCTS_AND_CO_MARKETING ? (
                <CoMarketingLegacy
                  legacyApplication={applicationData}
                  id={ID}
                  openModal={() => setIsModalOpen(true)}
                />
              ) : applicationData.subCategory ===
                SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS ? (
                <MarketingByOthersLegacy
                  legacyApplication={applicationData}
                  id={ID}
                  openModal={() => setIsModalOpen(true)}
                />
              ) : null}
            </>
          )}
          {applicationData.category === Category.PCO && (
            <PcoLegacy
              legacyApplication={applicationData}
              id={ID}
              openModal={() => setIsModalOpen(true)}
            />
          )}
          {applicationData.category === Category.BIO_PESTICIDES && (
            <BioPesticidesLegacy
              legacyApplication={applicationData}
              id={ID}
              openModal={() => setIsModalOpen(true)}
            />
          )}
        </>
      )}

      {/* <div className="p-4 grid grid-cols-2">
                <OlmsDocsUpload
                  isPDFAllowed={true}
                  control={form.control}
                  name="documentUpload"
                  label="documentUpload"
                  onFileUpload={(files: Upload) => {
                    handleFileUploadWrapper(files, "documentUpload");
                  }}
                  onRemove={(doc: string) =>
                    handleRemoveWrapper(doc, "documentUpload")
                  }
                  subLabel="Upload license copy"
                />
              </div>
              <div className="flex justify-end mb-2 items-center w-full">
                <Button
                  type="submit"
                  className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                  style={{
                    background:
                      "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                  }}
                >
                  <span className="flex-grow text-center">Submit</span>
                </Button>
              </div> */}

      {/* </Card>
          </div>
        </form> */}
      {/* </FormProvider> */}

      <LegacySuccessModal
        isOpen={isModalOpen}
        onContinue={handleContinue}
        onClose={handleContinue}
        licenseNumber={applicationData?.licenseNumber}
        text="License Number"
        dialogMessage="Licence Updated successfully"
      />
    </div>
  );
}
