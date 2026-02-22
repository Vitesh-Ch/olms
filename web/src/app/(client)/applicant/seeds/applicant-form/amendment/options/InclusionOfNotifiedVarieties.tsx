"use client";

import { UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { NotifiedKinds } from "../../../applicant-form/state/notified/NotifiedKinds";
import { RequiredDocsForNotifiedVarieties, StateAmendmentType } from "@/sharedinterfaces/seeds/amendment/amendment.interface";
import { InclusionOfNotifiedVarietiesDoc } from "@/sharedutilities/enum/amendments";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useSearchParams } from "next/navigation";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useCallback, useEffect, useState } from "react";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { OlmsFileUpload } from "@/components/olmsFileUpload";
import { SeedsStateApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Kind } from "@/sharedinterfaces/additionalInterfaces/notifiedKind.interface";

type RequiredDocsFieldPaths = keyof RequiredDocsForNotifiedVarieties;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    "requestLetter",
    "originalSeedLicense",
    "nonConvitionCertificate",
    "latestFormD",
    "purchaseBills",
    "seedProductionPlan",
    "districtMarketPlan",
    "otherDocs",
];

const fieldToLabelMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: InclusionOfNotifiedVarietiesDoc.REQUEST_LETTER,
    originalSeedLicense: InclusionOfNotifiedVarietiesDoc.ORIGINAL_SEED_LICENSE,
    nonConvitionCertificate: InclusionOfNotifiedVarietiesDoc.NON_CONVICTION_CERTIFICATE,
    latestFormD: InclusionOfNotifiedVarietiesDoc.LATEST_FORM_D,
    districtMarketPlan: InclusionOfNotifiedVarietiesDoc.DISTRICT_MARKET_PLAN,
    seedProductionPlan: InclusionOfNotifiedVarietiesDoc.SEED_PRODUCTION_PLAN,
    purchaseBills: InclusionOfNotifiedVarietiesDoc.PURCHASE_BILLS,
    otherDocs: InclusionOfNotifiedVarietiesDoc.OTHER_DOCUMENTS,
};

export default function InclusionOfNotifiedVarieties({
    form,
    amendmentApplication,
}: {
    amendmentApplication: SeedsStateApplicationType;
    form: UseFormReturn<any>;
}) {
    const { control, watch, getValues, trigger, formState: { errors } } = form;
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? "";
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const getInitialDocs = useCallback(
        (data?: StateAmendmentType): RequiredDocsForNotifiedVarieties => ({
            requestLetter: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.requestLetter || [],
            originalSeedLicense: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.originalSeedLicense || [],
            nonConvitionCertificate: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.nonConvitionCertificate || [],
            latestFormD: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.latestFormD || [],
            districtMarketPlan: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.districtMarketPlan || [],
            seedProductionPlan: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.seedProductionPlan || [],
            purchaseBills: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.purchaseBills || [],
            otherDocs: data?.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.otherDocs || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForNotifiedVarieties>(
        () => getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.inclusionOfNotifiedVarietiesForSale?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                inclusionOfNotifiedVarietiesForSale: {
                    ...form.getValues("inclusionOfNotifiedVarietiesForSale"),
                    requiredDocs: requiredDocs || {},
                    notifiedVarieties: amendmentApplication?.amendmentData?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds || [],
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: "inclusionOfNotifiedVarietiesForSale.requiredDocs",
    });
    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of Seeds to be handled <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6 mt-2">
                    <Text className="text-md text-left font-semibold text-black">Notified Kinds</Text>
                    <NotifiedKinds namePrefix={`inclusionOfNotifiedVarietiesForSale.notifiedKinds`} form={form}/>
                </div>

                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">
                    Inclusion Of Notified Varieties For Sale
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`inclusionOfNotifiedVarietiesForSale.requiredDocs.${field}`}
                            label={field}
                            text={fieldToLabelMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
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