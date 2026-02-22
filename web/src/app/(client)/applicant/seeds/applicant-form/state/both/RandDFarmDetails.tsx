'use client';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import AddressComponents from '@/components/addressFields';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { FarmMultiplicationTypes, Ownership } from '@/components/utils/dropdown-options';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams, useSearchParams } from 'next/navigation';
import { SeedMulitplicationFarm } from '@/sharedinterfaces/additionalInterfaces/seedMultiplicationFarm.interface';
import { useEffect } from 'react';

export const RandDFarmDetails = ({
    namePrefix,
    form,
    applicationData,
}: {
    namePrefix: string;
    form: UseFormReturn<any>;
    applicationData?: SeedsStateApplicationType;
}) => {
    const { watch, setValue } = useFormContext();
    const seedMultiplicationDetails = watch(namePrefix) || [];
    const lastIndex = seedMultiplicationDetails.length - 1;
    const lastEntry = seedMultiplicationDetails[lastIndex] || {};

    const isLastEntryValid =
        lastEntry?.farmDetails?.surveyNumber?.trim() &&
        lastEntry?.farmDetails?.address?.vtc?.trim() &&
        lastEntry?.farmDetails?.address?.mmc?.trim() &&
        lastEntry?.farmDetails?.address?.district?.trim() &&
        lastEntry?.farmDetails?.address?.subDivision?.trim() &&
        lastEntry?.farmDetails?.address?.pinCode?.trim() &&
        lastEntry?.farmDetails?.address?.state?.trim() &&
        lastEntry?.farmDetails?.areaInAcres &&
        lastEntry?.farmDetails?.irrigationFacility?.trim() &&
        lastEntry?.farmDetails?.mechanizationDetails?.trim() &&
        lastEntry?.farmDetails?.typeOfOwnership;

    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();
    const search = useSearchParams();
    const applicationId = search.get('applicationId') ?? '';
    const paramsId = search.get('id') ?? '';
    const ID = id || applicationId || paramsId;

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof SeedMulitplicationFarm, index: number) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, ID);

        if (uploadedDoc) {
            const fieldPath = `${namePrefix}.${index}.farmDetails.${fieldName}`;

            form.clearErrors(fieldPath);
            form.setValue(fieldPath, uploadedDoc);
            console.log(form.getValues(fieldPath), 'form');
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof SeedMulitplicationFarm, index: number) => {
        await handleFileRemove(form, `${namePrefix}.${index}.farmDetails.${fieldName}`, docUrl, ID, applicationData);
        const fieldPath = `${namePrefix}.${index}.farmDetails.${fieldName}`;
        form.setValue(fieldPath, {} as Document);
        form.trigger(fieldPath);
    };

    useEffect(() => {
        const subscriptions = seedMultiplicationDetails.map((_: any, index: number) => {
            return watch((value, { name }) => {
                if (name === `${namePrefix}.${index}.type`) {
                    const currentType = value[name];
                    // Only reset farmDetails if the type has actually changed to avoid infinite loops
                    if (currentType) {
                        form.setValue(`${namePrefix}.${index}.farmDetails`, {
                            surveyNumber: '',
                            address: {
                                vtc: '',
                                location: '',
                                mmc: '',
                                district: '',
                                subDivision: '',
                                pinCode: '',
                                state: undefined,
                            },
                            areaInAcres: undefined,
                            irrigationFacility: '',
                            mechanizationDetails: '',
                            typeOfOwnership: '',
                            taxDocument: undefined,
                            dateOfValidity: undefined,
                            lessorDocument: undefined,
                            leaseDocument: undefined,
                        });
                        form.clearErrors(`${namePrefix}.${index}.farmDetails`);
                    }
                }
            });
        });

        // Cleanup all subscriptions when the component unmounts or dependencies change
        return () => {
            subscriptions.forEach((subscription: { unsubscribe: () => any }) => subscription.unsubscribe());
        };
    }, [watch, form, namePrefix, seedMultiplicationDetails.length]);

    const ownerShip = watch(`${namePrefix}`);

    useEffect(() => {
        ownerShip?.forEach((farm, index) => {
            const type = farm?.farmDetails?.typeOfOwnership;
            if (type === 'Own') {
                setValue(`${namePrefix}.${index}.farmDetails.dateOfValidity`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`${namePrefix}.${index}.farmDetails.lessorDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`${namePrefix}.${index}.farmDetails.leaseDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            } else if (type === 'Rented') {
                setValue(`${namePrefix}.${index}.farmDetails.taxDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            }
        });
    }, [ownerShip, setValue]);

    return (
        <div>
            <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                R & D farm details <span className="text-olms-secondary-red">*</span>
            </Text>

            <div className="space-y-4">
                <DynamicArrayInput
                    form={form}
                    name={namePrefix}
                    defaultValue={{
                        type: undefined,
                        farmDetails: {
                            surveyNumber: '',
                            address: {
                                vtc: '',
                                location: '',
                                mmc: '',
                                district: '',
                                subDivision: '',
                                pinCode: '',
                                state: undefined,
                            },
                            areaInAcres: undefined,
                            irrigationFacility: '',
                            mechanizationDetails: '',
                            typeOfOwnership: '',
                            taxDocument: undefined,
                            dateOfValidity: undefined,
                            lessorDocument: undefined,
                            leaseDocument: undefined,
                        },
                    }}
                    addButton={<span className="text-white">+ Add More</span>}
                    disable={!isLastEntryValid}
                    title={'Farm'}
                >
                    {(index: number) => {
                        const entry = seedMultiplicationDetails[index].farmDetails || {};
                        const typeOfOwnership = entry.typeOfOwnership;

                        const farmType = watch(`${namePrefix}.${index}.type`);

                        return (
                            <div className="mt-4 w-full rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                                <Text className="text-md mb-4 text-left font-semibold text-black">Farm {index + 1}</Text>
                                <OlmsDropdownField
                                    control={form.control}
                                    name={`${namePrefix}.${index}.type`}
                                    label="Type of Farm"
                                    placeholder="Type of Farm"
                                    items={FarmMultiplicationTypes}
                                />
                                {farmType && (
                                    <>
                                        <div className="mt-4 gap-x-12 gap-y-7">
                                            <AddressComponents
                                                control={form.control}
                                                namePrefix={`${namePrefix}.${index}.farmDetails.address`}
                                                isState={true}
                                                isGeolocation={false}
                                                isDoorNumber={false}
                                                isTextFields={true}
                                                isLocation={false}
                                            />
                                        </div>
                                        <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`${namePrefix}.${index}.farmDetails.surveyNumber`}
                                                label="Survey Number"
                                                placeholder="Survey Number"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`${namePrefix}.${index}.farmDetails.areaInAcres`}
                                                label="Area in Acres"
                                                placeholder="Area in Acres"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`${namePrefix}.${index}.farmDetails.irrigationFacility`}
                                                label="Irrigation Facility"
                                                placeholder="Irrigation Facility"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`${namePrefix}.${index}.farmDetails.mechanizationDetails`}
                                                label="Mechanization Details"
                                                placeholder="Mechanization Details"
                                            />
                                            <OlmsDropdownField
                                                control={form.control}
                                                name={`${namePrefix}.${index}.farmDetails.typeOfOwnership`}
                                                label="Type of Ownership"
                                                placeholder="Type of Ownership"
                                                items={Ownership}
                                            />

                                            {typeOfOwnership === 'Own' && (
                                                <OlmsDocsUpload
                                                    isPDFAllowed={true}
                                                    control={form.control}
                                                    name={`${namePrefix}.${index}.farmDetails.taxDocument`}
                                                    label="taxDocument"
                                                    subLabel="Upload owner proof"
                                                    onFileUpload={(files: Upload) => {
                                                        handleFileUploadWrapper(files, 'taxDocument', index);
                                                    }}
                                                    onRemove={(doc: string) => handleRemoveWrapper(doc, 'taxDocument', index)}
                                                />
                                            )}
                                            {typeOfOwnership === 'Rented' && (
                                                <>
                                                    <OlmsDatePicker
                                                        control={form.control}
                                                        name={`${namePrefix}.${index}.farmDetails.dateOfValidity`}
                                                        label="Date of Validity"
                                                        hidePastDates
                                                    />
                                                    <OlmsDocsUpload
                                                        isPDFAllowed={true}
                                                        control={form.control}
                                                        name={`${namePrefix}.${index}.farmDetails.lessorDocument`}
                                                        label="lessorDocument"
                                                        subLabel="Upload Lessor Proof"
                                                        onFileUpload={(files: Upload) => {
                                                            handleFileUploadWrapper(files, 'lessorDocument', index);
                                                        }}
                                                        onRemove={(doc: string) =>
                                                            handleRemoveWrapper(doc, 'lessorDocument', index)
                                                        }
                                                    />
                                                    <OlmsDocsUpload
                                                        isPDFAllowed={true}
                                                        control={form.control}
                                                        name={`${namePrefix}.${index}.farmDetails.leaseDocument`}
                                                        label="leaseDocument"
                                                        subLabel="Upload Lease Agreement"
                                                        onFileUpload={(files: Upload) => {
                                                            handleFileUploadWrapper(files, 'leaseDocument', index);
                                                        }}
                                                        onRemove={(doc: string) =>
                                                            handleRemoveWrapper(doc, 'leaseDocument', index)
                                                        }
                                                    />
                                                </>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
        </div>
    );
};
