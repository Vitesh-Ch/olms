import { Button } from '@/components/ui/button';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { ManufacturingFLicenceRenewal } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { License } from '@/sharedinterfaces/checkList/checkListType';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams } from 'next/navigation';
import AddressComponents from '@/components/addressFields';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { ChevronRight } from 'lucide-react';
import { FertilizerManufacturingFLicenseRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { renewalSchema } from '@/sharedvalidation/schemas';
import Checklist from '@/app/(client)/applicant/seeds/applicant-form/step-forms/checkList';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { Address } from '@/sharedinterfaces/address/address.interface';

export default function StepOneFFR({
    onNext,
    applicationData,
    selectedType,
}: {
    onNext: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
    applicationData: FertilizersManufacturingFLicenseApplication;
    selectedType: string;
}) {
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();
    const isQualified = applicationData?.formData?.order1985 ?? undefined;
    const isApplicantNewComer = applicationData?.formData?.isNewComer ?? undefined;

    const getDocumentsData = (selectedType: string): License[] => {
        const docs = [...ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal];
        return docs.filter((x) => x.id !== '17');
    };

    let applicantDeatailsData: Applicant;

    if (applicationData.renewalData !== null) {
        applicantDeatailsData = applicationData?.renewalData?.renewalFormData?.applicantDetails ?? ({} as Applicant);
    } else {
        applicantDeatailsData = applicationData?.formData?.applicantDetails as Applicant ?? ({} as Applicant);
    }

    const form = useForm<FertilizerManufacturingFLicenseRenewalFormData>({
        resolver: zodResolver(renewalSchema),
        mode: 'all',
        defaultValues: {
            firmName: applicationData?.formData?.firmName ?? applicationData?.formData?.firmDetails?.firmName ?? '',
            isManufacturer: applicationData?.formData?.isManufacturer ?? false,
            applicantDetails: applicantDeatailsData,
            isQualified: applicationData?.formData?.order1985,
            isApplicantNewComer: applicationData?.formData?.isNewComer,
            isApplicantAddressChange: applicationData?.renewalData?.renewalFormData.isApplicantAddressChange ?? false,
            isPremisesAddressChange: applicationData?.renewalData?.renewalFormData.isPremisesAddressChange ?? false,
            exsistingData: {
                applicantAddress: applicationData?.formData?.applicantAddress,
                premisesAddress: applicationData?.formData?.premisesAddress,
                storageAddress: applicationData?.formData?.storageAddress ?? [],
            },
            praposedData: {
                manufacturingUnitName: applicationData?.renewalData?.renewalFormData?.praposedData?.manufacturingUnitName,
                applicantAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress,
                premisesAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.premisesAddress,
                storageAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.storageAddress ?? [],
            },
        },
    });

    const { control, handleSubmit, formState, reset, watch, setValue, clearErrors, trigger, getValues } = form;

    const isApplicantAddressChange = watch('isApplicantAddressChange') ?? false;
    const isPremisesAddressChange = watch('isPremisesAddressChange') ?? false;
    const isManufacturer = watch('isManufacturer');
    const isInitialRender = useRef(true);
    const prevIsManufacturer = useRef<boolean | undefined>(undefined);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            prevIsManufacturer.current = isManufacturer;
            return;
        }
        prevIsManufacturer.current = isManufacturer;
    }, [isManufacturer, setValue, clearErrors]);

    useEffect(() => {
        if (applicationData?.formData?.applicantDetails) {
            const defaults: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
                firmName: applicationData?.formData?.firmName ?? applicationData?.formData?.firmDetails?.firmName ?? '',
                isManufacturer: applicationData?.renewalData?.renewalFormData?.isManufacturer ?? false,
                applicantDetails: applicantDeatailsData,
                isQualified: applicationData?.formData?.order1985,
                isApplicantNewComer: applicationData?.formData?.isNewComer,
                isApplicantAddressChange: applicationData?.renewalData?.renewalFormData.isApplicantAddressChange ?? false,
                isPremisesAddressChange: applicationData?.renewalData?.renewalFormData.isPremisesAddressChange ?? false,
                exsistingData: {
                    applicantAddress: applicationData?.formData?.applicantAddress,
                    premisesAddress: applicationData?.formData?.premisesAddress,
                    storageAddress: applicationData?.formData?.storageAddress ?? [],
                },
                praposedData: {
                    manufacturingUnitName: applicationData?.renewalData?.renewalFormData?.praposedData?.manufacturingUnitName,
                    applicantAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress,
                    premisesAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.premisesAddress,
                    storageAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.storageAddress ?? [],
                },
            };

            reset(defaults);
        }
    }, [applicationData, reset]);

    const onSubmit = async (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {
        if (data.applicantDetails?.aadharNumber) {
            data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.isApplicantAddressChange === false && data.praposedData?.applicantAddress) {
            data.praposedData.applicantAddress = {} as Address;
        }
        if (data.isPremisesAddressChange === false && data.praposedData?.premisesAddress) {
            data.praposedData.premisesAddress = {} as Address;
        }
        if (data.isManufacturer === false && data.praposedData?.manufacturingUnitName) {
            data.praposedData.manufacturingUnitName = undefined;
        }

        if (applicationData?.formData?.applicantDetails.panNumber !== '') {
            setValue('applicantDetails.panNumber', applicationData?.formData?.applicantDetails.panNumber, {
                shouldValidate: true,
            });
        }

        if (applicationData?.formData?.applicantDetails.gstNumber !== '') {
            setValue('applicantDetails.gstNumber', applicationData?.formData?.applicantDetails.gstNumber, {
                shouldValidate: true,
            });
        }

        console.log('step one in renewal', data)

        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log('ERRORVALIDATION', errors);
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof Applicant) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`applicantDetails.${fieldName}`);
            form.setValue(`applicantDetails.${fieldName}`, uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof Applicant) => {
        await handleFileRemove(form, `applicantDetails.${fieldName}`, docUrl, id, applicationData);
        form.setValue(`applicantDetails.${fieldName}`, {} as Document);
    };

    const watchedStorage = watch('praposedData.storageAddress') || [];

    const lastStorageIndex = watchedStorage.length - 1;
    const lastStorageEntry = watchedStorage[lastStorageIndex] || {};

    const isLastStorageEntryValid =
        lastStorageEntry.doorNo?.trim() &&
        lastStorageEntry.location?.trim() &&
        lastStorageEntry.vtc?.trim() &&
        lastStorageEntry.mmc?.trim() &&
        lastStorageEntry.district?.trim() &&
        lastStorageEntry.coordinates?.trim() &&
        lastStorageEntry.pinCode?.length === 6;

    return (
        <div>
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Applicant Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <Button
                    className="h-10 w-40 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                    }}
                    onClick={() => setIsCheckListOpen(true)}
                >
                    Required Documents
                </Button>
                <Checklist
                    docList={getDocumentsData(selectedType)}
                    open={isCheckListOpen}
                    onClose={() => setIsCheckListOpen(false)}
                />
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="mb-16 mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fullName"
                            label="Full name"
                            placeholder="Full name of the applicant"
                            maxLength={35}
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fatherName"
                            label="Father's name"
                            placeholder="Father's name of the applicant"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.age"
                            label="Age"
                            placeholder="Age of the applicant"
                            type="number"
                            maxLength={2}
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.mobileNumber"
                            label="Mobile no"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                            disable={true}
                        />
                        {selectedType !== 'manufacturing' && (
                            <OlmsFormInput
                                control={control}
                                name="applicantDetails.alternateMobileNumber"
                                label="Alternate Mobile"
                                placeholder="Enter Alternate Mobile Number"
                                maxLength={10}
                                disable={true}
                            />
                        )}

                        <OlmsAadhaarField
                            disable={applicationData.formData?.legacyId ? false : true}
                            form={form}
                            name="applicantDetails.aadharNumber"
                            label="Aadhaar Number (optional)"
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.gstNumber"
                            label="GST no"
                            placeholder="Enter GST Number (optional)"
                            maxLength={15}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.panNumber"
                            label="PAN no"
                            placeholder="Enter PAN Number (optional)"
                            maxLength={10}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.emailID"
                            label="Email id"
                            placeholder="Enter Email Id"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.designation"
                            label="Designation"
                            placeholder="Designation of the applicant"
                            disable={true}
                        />
                    </div>
                    <fieldset disabled={true}>
                        <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-10">
                            <OlmsDocsUpload
                                isPDFAllowed={false}
                                control={control}
                                name="applicantDetails.photo"
                                label="photo"
                                onFileUpload={(files: Upload) => {
                                    handleFileUploadWrapper(files, 'photo');
                                }}
                                onRemove={(doc: string) => handleRemoveWrapper(doc, 'photo')}
                                subLabel="Upload applicant photo"
                                customText="passport size photo is preferable"
                            />
                        </div>
                    </fieldset>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of applicant
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="exsistingData.applicantAddress"
                            isGeolocation={true}
                            disable={true}
                        />
                        <div className="mb-4 mt-5">
                            <Controller
                                control={control}
                                name={`isApplicantAddressChange`}
                                render={({ field }) => (
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={field.value || false}
                                            onChange={(e) => {
                                                const checked = e.target.checked;
                                                field.onChange(checked);
                                                console.log('checkecd', checked);
                                                setValue('isApplicantAddressChange', checked, { shouldValidate: true });
                                                setValue('praposedData.applicantAddress', {} as Address);
                                            }}
                                            className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                        />
                                        Would you like to change the address of applicant?
                                    </label>
                                )}
                            />
                        </div>
                    </div>

                    {isApplicantAddressChange && (
                        <div className="mb-16 mt-8 w-full">
                            <AddressComponents
                                control={control}
                                namePrefix="praposedData.applicantAddress"
                                isGeolocation={true}
                            />
                        </div>
                    )}

                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            Does the applicant possess the qualification prescribed by the state government under sub-clause (1)
                            of clause 14 of the Fertiliser (control) order 1985?
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mt-4">
                        <span className="text-[#008F83] font-semibold">{isQualified ? 'Yes' : 'No'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-10"></div>
                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            Is the applicant a new comer?
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="mt-4">
                        <span className="text-[#008F83] font-semibold">{isApplicantNewComer ? 'Yes' : 'No'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-10"></div>
                    <div className="mb-2 ">
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Name of the Manufacturing Unit
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className=" mb-5">
                        {' '}
                        <OlmsFormInput
                            control={control}
                            name="firmName"
                            label="Firm Name"
                            placeholder="Firm Name"
                            disable={true}
                        />
                    </div>
                    {isManufacturer && (
                        <div className=" mb-5">
                            {' '}
                            <OlmsFormInput
                                control={control}
                                name="praposedData.manufacturingUnitName"
                                label="Firm Name"
                                placeholder="Firm Name"
                            />
                        </div>
                    )}
                    <div className="mb-4 mt-5">
                        <Controller
                            control={control}
                            name={`isManufacturer`}
                            render={({ field }) => (
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={field.value || false}
                                        onChange={(e) => {
                                            field.onChange(e.target.checked);
                                            setValue('isManufacturer', e.target.checked, { shouldValidate: true });
                                            setValue('praposedData.manufacturingUnitName', '');
                                        }}
                                        className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                    />
                                    Would you like to change Manufacturing Unit Name?
                                </label>
                            )}
                        />
                    </div>
                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            The situation of the applicant’s premises where physical/granulated/special mixture of
                            Fertilizers/organic fertilisers/bio fertilisers will be prepared
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="exsistingData.premisesAddress"
                            isGeolocation={true}
                            disable={true}
                        />
                    </div>
                    <div className="mb-4 mt-4">
                        <Controller
                            control={control}
                            name="isPremisesAddressChange"
                            render={({ field }) => (
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={field.value || false}
                                        onChange={(e) => {
                                            const checked = e.target.checked;
                                            field.onChange(checked);
                                            setValue('isPremisesAddressChange', checked, { shouldValidate: true });
                                            if (!checked) {
                                                setValue('praposedData.premisesAddress', undefined, {
                                                    shouldValidate: true,
                                                });
                                                clearErrors('praposedData.premisesAddress');
                                            }
                                        }}
                                        className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                    />
                                    Would you like to change the premises address?
                                </label>
                            )}
                        />
                    </div>

                    {isPremisesAddressChange && (
                        <div className="mb-16 mt-8 w-full">
                            <AddressComponents control={control} namePrefix="praposedData.premisesAddress" isGeolocation={true} />
                        </div>
                    )}

                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Godown Address
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <Text className="font-semibold text-md text-black text-left">Godown Address</Text>
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.storageAddress"
                            defaultValue={{
                                doorNo: '',
                                location: '',
                                vtc: '',
                                mmc: '',
                                district: '',
                                pinCode: '',
                                coordinates: '',
                            }}
                            addButton={<span className="text-white">+ Add Godown address</span>}
                            disable={!isLastStorageEntryValid}
                            title="Godown address"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                    <Text className="font-semibold text-md text-black text-left mb-4">
                                        Godown Address {index + 1}
                                    </Text>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`praposedData.storageAddress.${index}`}
                                        isGeolocation={true}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>

                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                backgroundColor: formState.isValid ? '#4BBA5C' : '#D9534F',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
