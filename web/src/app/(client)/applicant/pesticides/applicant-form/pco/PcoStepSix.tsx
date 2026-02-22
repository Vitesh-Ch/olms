import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useEffect, useMemo, useState } from "react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { PesticidesFumigationFormData } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { RequiredDocsForPesticidesFumigation } from "@/sharedinterfaces/pesticides/Fumigation/RequiredDocsForPesticidesFumigation";
import { pcoDocumentsValidation } from "@/sharedvalidation/pesticides-schemas";
import { PesticideCategory } from "@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails";

export function PcoStepSix({
  onPrevious,
  onNext,
  applicationData,
}: {
  onNext: (data: Partial<PesticidesFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData: PesticidesFumigationApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const fumigationData = applicationData?.formData?.insecticideDetails;

  const schema = pcoDocumentsValidation({
    requireAlp: fumigationData?.pesticideCategory === "ALUMINIUM_PHOSPHINE" 
      || fumigationData?.pesticideCategory === "BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE",
    requireMbr: fumigationData?.pesticideCategory === "METHYL_BROMIDE" 
      || fumigationData?.pesticideCategory === "BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE",
  });

  const form = useForm({
    resolver: zodResolver(schema),  // <-- Fixed: Use the pre-computed schema directly
    mode: "all",
  });

  const onSubmit = (data: Partial<PesticidesFumigationFormData>) => {
    onNext(data);
  };

  type RequiredDocsFieldPaths = keyof RequiredDocsForPesticidesFumigation;

  const fieldToEnumMap: Record<keyof RequiredDocsForPesticidesFumigation, string> = {
    alpRegistrationCertificate: 'Certificate of Registration of Fumigation agency for Alp.',
    alpAccreditationCertificate: 'Certificate of Accreditation of Fumigation agency for Alp.',
    mbrRegistrationCertificate: 'Certificate of Registration of Fumigation agency for Mbr.',
    mbrAccreditationCertificate: 'Certificate of Accreditation of Fumigation agency for Mbr.',
    qualification: 'Educational Qualification of the Operator',
    traningCertificate: 'Training Certificate issued',
    rentalAgreement: 'Rental Agreement Copy/ Own Registered Document',
    sourceSupply: 'Source of Supply of details.',
    safetyEquipment: 'List of essential fumigation / safety equipment accessories',
    routeMap: 'Route map of unit premises'
  };

  const documentFields: RequiredDocsFieldPaths[] = useMemo(() => {
    switch (fumigationData?.pesticideCategory) {
      case PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE:
        return [
          'alpRegistrationCertificate',
          'alpAccreditationCertificate',
          'mbrRegistrationCertificate',
          'mbrAccreditationCertificate',
          'qualification',
          'traningCertificate',
          'rentalAgreement',
          'sourceSupply',
          'safetyEquipment',
          'routeMap',
        ];

      case PesticideCategory.METHYL_BROMIDE:
        return [
          'mbrRegistrationCertificate',
          'mbrAccreditationCertificate',
          'qualification',
          'traningCertificate',
          'rentalAgreement',
          'sourceSupply',
          'safetyEquipment',
          'routeMap',
        ];

      case PesticideCategory.ALUMINIUM_PHOSPHINE:
        return [
          'alpRegistrationCertificate',
          'alpAccreditationCertificate',
          'qualification',
          'traningCertificate',
          'rentalAgreement',
          'sourceSupply',
          'safetyEquipment',
          'routeMap',
        ];

      default:
        return [];
    }
  }, [fumigationData?.pesticideCategory]);

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        requiredDocsForPesticidesFumigation: {
          ...applicationData.formData?.requiredDocsForPesticidesFumigation,
        },
      });
    }
  }, [applicationData]);
  console.log('appllicationData', applicationData);

  const getInitialDocs = (
    data?: PesticidesFumigationFormData
  ): RequiredDocsForPesticidesFumigation => ({
    alpRegistrationCertificate:
      data?.requiredDocsForPesticidesFumigation?.alpRegistrationCertificate || [],
    alpAccreditationCertificate: data?.requiredDocsForPesticidesFumigation?.alpAccreditationCertificate || [],
    mbrRegistrationCertificate:
      data?.requiredDocsForPesticidesFumigation?.mbrRegistrationCertificate || [],
    mbrAccreditationCertificate: data?.requiredDocsForPesticidesFumigation?.mbrAccreditationCertificate || [],
    qualification:
      data?.requiredDocsForPesticidesFumigation?.qualification || [],
    traningCertificate: data?.requiredDocsForPesticidesFumigation?.traningCertificate || [],
    rentalAgreement:
      data?.requiredDocsForPesticidesFumigation?.rentalAgreement || [],
    sourceSupply: data?.requiredDocsForPesticidesFumigation?.sourceSupply || [],
    safetyEquipment:
      data?.requiredDocsForPesticidesFumigation?.safetyEquipment || [],
    routeMap: data?.requiredDocsForPesticidesFumigation?.routeMap || [],
  });

  const [uploadDocuments, setUploadDocuments] =
    useState<RequiredDocsForPesticidesFumigation>(() =>
      getInitialDocs(applicationData.formData)
    );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "requiredDocsForPesticidesFumigation",
  });

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-x-20 gap-y-6">
              {documentFields.map((field) => (
                <OlmsFileUpload
                  key={field}
                  control={form.control}
                  name={
                    `requiredDocsForPesticidesFumigation.${field}` as keyof RequiredDocsForPesticidesFumigation
                  }
                  label={field}
                  text={fieldToEnumMap[field]}
                  onFileUpload={(files) =>
                    handleFilesUpload(
                      files,
                      field as keyof RequiredDocsForPesticidesFumigation
                    )
                  }
                  selectedFiles={
                    uploadDocuments[
                      field as keyof RequiredDocsForPesticidesFumigation
                    ]?.map((doc) => doc.name) || []
                  }
                  onRemove={(doc) =>
                    handleFilesRemove(
                      doc,
                      field as keyof RequiredDocsForPesticidesFumigation,
                      id,
                      applicationData
                    )
                  }
                />
              ))}
            </div>

            <div className="flex justify-between mb-52 items-center">
              <Button
                onClick={onPrevious}
                type="button"
                className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
              >
                <ChevronLeft style={{ width: "30px", height: "30px" }} />
                <span className="flex-grow text-center">Prev</span>
              </Button>

              <Button
                type="submit"
                className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                style={{
                  background:
                    "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                }}
              >
                <span className="flex-grow text-center">Next</span>
                <ChevronRight style={{ width: "30px", height: "30px" }} />
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}