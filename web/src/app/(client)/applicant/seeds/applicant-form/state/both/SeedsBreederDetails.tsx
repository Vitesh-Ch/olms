"use client";
import { SeedsStateApplicationType } from "@/sharedinterfaces/seeds/seedsTypes";
import { useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import DynamicArrayInput from "@/components/shared/dynamic-array-input";
import { OlmsDatePicker } from "@/components/olmsDatePicker";
import { OlmsDocsUpload } from "@/components/olmsDocUpload";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import AddressComponents from "@/components/addressFields";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { FarmMultiplicationTypes, Ownership } from "@/components/utils/dropdown-options";
import { useFileHandlers } from "@/components/utils/file-handlers";
import { useParams } from "next/navigation";
import { SeedMulitplicationFarm } from "@/sharedinterfaces/additionalInterfaces/seedMultiplicationFarm.interface";
import { Document } from "@/sharedinterfaces/document/document.interface";

export const SeedsBreederDetails = ({
    namePrefix,
    form,
    applicationData,
}: {
    namePrefix: string;
    form: UseFormReturn<any>;
    applicationData?: SeedsStateApplicationType;
}) => {
    const { watch } = useFormContext();
    const seedMultiplicationDetails = watch(namePrefix) || [];
    const lastIndex = seedMultiplicationDetails.length - 1;
    const lastEntry = seedMultiplicationDetails[lastIndex] || {};

    const isLastEntryValid =
        lastEntry?.name?.trim() &&
        lastEntry?.educationalQualification?.trim() &&
        lastEntry?.breederCertificate?.name?.trim();

    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const handleFileUploadWrapper = async (
        files: Upload,
        fieldName: 'educationalQualificationCertificate' | 'breederCertificate',
        index: number
    ) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);

        if (uploadedDoc) {
            const fieldPath = `${namePrefix}.${index}.${fieldName}`;

            form.clearErrors(fieldPath);
            form.setValue(fieldPath, uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (
        docUrl: string,
        fieldName: 'educationalQualificationCertificate' | 'breederCertificate',
        index: number
    ) => {
        await handleFileRemove(
            form,
            `${namePrefix}.${index}.${fieldName}`,
            docUrl,
            id,
            applicationData
        );
        const fieldPath = `${namePrefix}.${index}.${fieldName}`;
        form.setValue(fieldPath, {} as Document);
        form.trigger(fieldPath);
    };

    return (
        <div>
            <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                Breeder details{" "}
                <span className="text-olms-secondary-red">*</span>
            </Text>

            <div className="space-y-4">
                <DynamicArrayInput
                    form={form}
                    name={namePrefix}
                    defaultValue={{
                        name: '',
                        educationalQualification: '',
                        educationalQualificationCertificate: {} as Document,
                        breederCertificate: {} as Document,
                    }}
                    addButton={<span className="text-white">+ Add More</span>}
                    disable={!isLastEntryValid}
                    title={'Breeder'}
                >
                    {(index: number) => {
                        return (
                            <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                                <Text className="text-md mb-4 text-left font-semibold text-black">
                                    Breeder {index + 1}
                                </Text>
                                <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-7">
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`${namePrefix}.${index}.name`}
                                        label="Name of Breeder developed"
                                        placeholder="Name of Breeder developed"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`${namePrefix}.${index}.educationalQualification`}
                                        label="Breeder educational qualification"
                                        placeholder="Breeder educational qualification"
                                    />
                                    <OlmsDocsUpload
                                        isPDFAllowed={true}
                                        control={form.control}
                                        name={`${namePrefix}.${index}.educationalQualificationCertificate`}
                                        label="educationalQualificationCertificate"
                                        subLabel="Upload Breeder educational qualification certificate"
                                        onFileUpload={(files: Upload) => {
                                            handleFileUploadWrapper(files, "educationalQualificationCertificate", index);
                                        }}
                                        onRemove={(doc: string) =>
                                            handleRemoveWrapper(doc, "educationalQualificationCertificate", index)
                                        }
                                    />
                                    <OlmsDocsUpload
                                        isPDFAllowed={true}
                                        control={form.control}
                                        name={`${namePrefix}.${index}.breederCertificate`}
                                        label="breederCertificate"
                                        subLabel="Upload Breeder Certificate"
                                        onFileUpload={(files: Upload) => {
                                            handleFileUploadWrapper(files, "breederCertificate", index);
                                        }}
                                        onRemove={(doc: string) =>
                                            handleRemoveWrapper(doc, "breederCertificate", index)
                                        }
                                    />
                                </div>
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
        </div>
    )
}