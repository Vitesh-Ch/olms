import { UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { useEffect, useState } from "react";
import { CancelLicenseReqDocs, DistrictAmendmentType, StateAmendmentType } from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { SeedsApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";

enum CancelLicenseDocs {
  REQUEST_LETTER = "Request Letter",
  ORIGINAL_SEED_LICENSE = "Original Seed License",
  NON_CONVICTION_CERTIFICATE = "Non Conviction Certificate",
}

type RequiredDocsFieldPaths = keyof CancelLicenseReqDocs;
const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "originalSeedLicense",
  "nonConvictionCertificate"
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  requestLetter: CancelLicenseDocs.REQUEST_LETTER,
  originalSeedLicense: CancelLicenseDocs.ORIGINAL_SEED_LICENSE,
  nonConvictionCertificate: CancelLicenseDocs.NON_CONVICTION_CERTIFICATE,
};

export function RequestCancellationOfLicense({
  form,
  amendmentApplication,
}: {
  form: UseFormReturn<any>;
  amendmentApplication: SeedsApplicationType;
}) {
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? "";
  const searchParams = useSearchParams();
  const id = searchParams.get("applicationId") ?? "";
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const { control } = form;

  const [uploadDocuments, setUploadDocuments] = useState<CancelLicenseReqDocs>(() => ({
    requestLetter: amendmentApplication?.amendmentData?.requestCancellationOfLicense?.requestLetter || [],
    originalSeedLicense: amendmentApplication?.amendmentData?.requestCancellationOfLicense?.originalSeedLicense || [],
    nonConvictionCertificate: amendmentApplication?.amendmentData?.requestCancellationOfLicense?.nonConvictionCertificate || [],
  }));

  useEffect(() => {
    if (amendmentApplication?.amendmentData?.requestCancellationOfLicense) {
      setUploadDocuments({
        requestLetter: amendmentApplication?.amendmentData.requestCancellationOfLicense.requestLetter || [],
        originalSeedLicense: amendmentApplication?.amendmentData.requestCancellationOfLicense.originalSeedLicense || [],
        nonConvictionCertificate: amendmentApplication?.amendmentData.requestCancellationOfLicense.nonConvictionCertificate || [],
      });
    }
  }, [amendmentApplication?.amendmentData]);

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: "requestCancellationOfLicense",
  });

  return (
    <div>
      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <Text className="text-xs text-black font-semibold mt-1 mb-4">
          Request cancellation of License
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-5">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`requestCancellationOfLicense.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={
                uploadDocuments[field]?.map((doc) => doc.name) || []
              }
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) => handleFilesRemove(doc, field,
                id,
                amendmentApplication
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}