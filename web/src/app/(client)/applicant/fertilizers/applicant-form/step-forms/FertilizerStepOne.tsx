import AddressComponents from '@/components/addressFields';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { License } from '@/sharedinterfaces/checkList/checkListType';
import {
    ManufacturingFLicence,
    ManufacturingLegacyMapping,
} from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { stepOneValidationSchema } from '@/sharedvalidation/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import Checklist from '../../../seeds/applicant-form/step-forms/checkList';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { LegacyDocUpload } from '@/app/(client)/(govt-users)/legacy-data/legacy-fertilizers/legacyDocUpload';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export default function FertilizerStepOne({
    onNext,
    applicationData,
    selectedType,
}: {
    onNext: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    applicationData: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
    selectedType: string;
}) {
    const applicantDetails = (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails || {};
    const applicantAddress = (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantAddress || {};
    const storageAddress = (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.storageAddress ?? [];

    let premisesAddress = {};

    const formData = applicationData?.formData as FertilizersManufacturingFLicenseFormData;

    if (selectedType === 'LegacyMapping' && !formData?.premisesAddress) {
        premisesAddress = formData?.fertilizersQualificationPremisesInfo?.applicantPremises || {};
    } else {
        premisesAddress = formData?.premisesAddress || {};
    }
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();
    let _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {};

    if (selectedType === 'LegacyMapping') {
        _defaultValues = {
            applicantDetails: {
                fullName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.fullName || '',
                fatherName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.fatherName || '',
                age: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.age || undefined,
                mobileNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.mobileNumber || '',
                alternateMobileNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails
                        ?.alternateMobileNumber || '',
                aadharNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.aadharNumber || '',
                companyName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.companyName || '',
                gstNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.gstNumber || '',
                landLineNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.landLineNumber ||
                    '',
                panNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.panNumber || '',
                emailID: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.emailID || '',
                designation:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.designation || '',
                photo:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.photo || undefined,
                signature:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.signature ||
                    undefined,
                addressProof:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.addressProof ||
                    undefined,
            },

            firmDetails: {
                firmName: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.firmDetails?.firmName || '',
            },

            applicantAddress: applicantAddress ?? ({} as Address),
            premisesAddress: premisesAddress ?? ({} as Address),
            storageAddress:
                storageAddress.length > 0
                    ? storageAddress
                    : [
                          {
                              doorNo: '',
                              location: '',
                              district: '',
                              subDivision: '',
                              mmc: '',
                              vtc: '',
                              pinCode: '',
                              state: 'Andhra Pradesh',
                              coordinates: '',
                          },
                      ],
            isNewComer: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.isNewComer ?? undefined,
            order1985: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.order1985 ?? undefined,
        };
    } else {
        _defaultValues = {
            applicantDetails: {
                fullName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.fullName || '',
                fatherName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.fatherName || '',
                age: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.age || undefined,
                mobileNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.mobileNumber || '',
                alternateMobileNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails
                        ?.alternateMobileNumber || '',
                aadharNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.aadharNumber || '',
                companyName:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.companyName || '',
                gstNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.gstNumber || '',
                landLineNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.landLineNumber ||
                    '',
                panNumber:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.panNumber || '',
                emailID: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.emailID || '',
                designation:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.designation || '',
                photo:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.photo || undefined,
                signature:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.signature ||
                    undefined,
                addressProof:
                    (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.applicantDetails?.addressProof ||
                    undefined,
            },

            firmName: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.firmName || '',

            applicantAddress: applicantAddress ?? ({} as Address),
            premisesAddress: premisesAddress ?? ({} as Address),
            storageAddress:
                storageAddress.length > 0
                    ? storageAddress
                    : [
                          {
                              doorNo: '',
                              location: '',
                              district: '',
                              subDivision: '',
                              mmc: '',
                              vtc: '',
                              pinCode: '',
                              state: 'Andhra Pradesh',
                              coordinates: '',
                          },
                      ],
            isNewComer: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.isNewComer ?? undefined,
            order1985: (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.order1985 ?? undefined,
        };
    }

    const getDocumentsData = (selectedType: string): License[] => {
        if (selectedType === 'FLicence') return [...ManufacturingFLicence[0].newManufacturingFLicence];

        if (selectedType === 'LegacyMapping') return [...ManufacturingLegacyMapping[0].newManufacturingFLicence];
        return [];
    };

    const form = useForm({
        resolver: zodResolver(stepOneValidationSchema(selectedType)),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { control, handleSubmit, formState, reset, watch, trigger, setValue } = form;

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [applicantDetails, applicantAddress, premisesAddress, storageAddress, reset]);

    const onSubmit = async (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        if (data.applicantDetails?.aadharNumber) {
            data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) || '';
        }

        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log(errors);
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof Applicant) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`applicantDetails.${fieldName}`);
            form.setValue(`applicantDetails.${fieldName}`, uploadedDoc, { shouldValidate: true });
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof Applicant) => {
        await handleFileRemove(form, `applicantDetails.${fieldName}`, docUrl, id, applicationData);
        form.setValue(`applicantDetails.${fieldName}`, {} as Document, { shouldValidate: true });
    };
    const premises = watch('premisesAddress') || ({} as Address);

    const handleCopyPremisesAddress = () => {
        if (premises) {
            setValue('storageAddress.0.state', premises?.state);
            setValue('storageAddress.0.district', premises.district);
            setValue('storageAddress.0.subDivision', premises.subDivision);
            setValue('storageAddress.0.mmc', premises.mmc);
            setValue('storageAddress.0.vtc', premises.vtc);
            setValue('storageAddress.0.location', premises.location);
            setValue('storageAddress.0.doorNo', premises.doorNo);
            setValue('storageAddress.0.pinCode', premises.pinCode);
            setValue('storageAddress.0.coordinates', premises.coordinates);
        }
        trigger('storageAddress.0');
    };

    const watchedStorage = watch('storageAddress') || [];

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

    const isPremisesEntryValid =
        premises.doorNo?.trim() &&
        premises.location?.trim() &&
        premises.vtc?.trim() &&
        premises.mmc?.trim() &&
        premises.district?.trim() &&
        premises.coordinates?.trim() &&
        premises.pinCode?.length === 6;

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
                    <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fullName"
                            label="Full name"
                            placeholder="Full name of the applicant"
                            maxLength={35}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fatherName"
                            label="Father's name"
                            placeholder="Father's name of the applicant"
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.age"
                            label="Age"
                            placeholder="Age of the applicant"
                            type="number"
                            maxLength={2}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.mobileNumber"
                            label="Mobile no"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                        />
                        {selectedType !== 'manufacturing' && (
                            <OlmsFormInput
                                control={control}
                                name="applicantDetails.alternateMobileNumber"
                                label="Alternate Mobile"
                                placeholder="Enter Alternate Mobile Number"
                                maxLength={10}
                            />
                        )}

                        <OlmsAadhaarField form={form} name="applicantDetails.aadharNumber" label="Aadhaar Number"  />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.gstNumber"
                            label="GST no (Optional)"
                            placeholder="Enter GST Number (Optional)"
                            maxLength={15}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.panNumber"
                            label="PAN no (Optional)"
                            placeholder="Enter PAN Number (Optional)"
                            maxLength={10}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.emailID"
                            label="Email id"
                            placeholder="Enter Email Id"
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.designation"
                            label="Designation"
                            placeholder="Designation of the applicant"
                        />
                    </div>
                    <div className="grid grid-cols-3 mb-10">
                        <div></div>
                        <LegacyDocUpload
                            isFertilizers={true}
                            isPDFAllowed={false}
                            control={control}
                            name="applicantDetails.photo"
                            label="photo"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'photo');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'photo')}
                            subLabel="Upload applicant photo"
                            noteTitle="passport size photo is preferable"
                        />
                        <div></div>
                    </div>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of applicant
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents control={control} namePrefix="applicantAddress" isGeolocation={true} />
                    </div>
                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            Does the applicant possess the qualification prescribed by the state government under sub-clause (1)
                            of clause 14 of the Fertiliser (control) order 1985?
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mt-4">
                        <OlmsRadioField
                            control={control}
                            name="order1985"
                            options={[
                                { label: 'Yes', value: true },
                                { label: 'No', value: false },
                            ]}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-10"></div>
                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            Is the applicant a new comer?
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mt-4 mb-4">
                        <OlmsRadioField
                            control={control}
                            name="isNewComer"
                            options={[
                                { label: 'Yes', value: true },
                                { label: 'No', value: false },
                            ]}
                        />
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
                            name={selectedType === 'LegacyMapping' ? 'firmDetails.firmName' : 'firmName'}
                            label="Firm Name"
                            placeholder="Firm Name"
                            disable={selectedType === 'LegacyMapping'}
                        />
                    </div>
                    <div>
                        <Text className="text-2xl font-normal text-olms-black">
                            The situation of the applicant’s premises where physical/granulated/special mixture of
                            Fertilizers/organic fertilisers/bio fertilisers will be prepared
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="premisesAddress"
                            isGeolocation={true}
                            disable={selectedType === 'LegacyMapping'}
                            selectedType={selectedType}
                        />
                    </div>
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
                            name="storageAddress"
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
                                    <div className="flex justify-between items-center mb-4">
                                        <Text className="font-semibold text-md text-black text-left">
                                            Godown Address {index + 1}
                                        </Text>
                                        {index === 0 && (
                                            <Button
                                                type="button"
                                                className="  rounded-[5px] px-4 py-2 text-sm text-white hover:opacity-90 focus:outline-none mt-4"
                                                style={{
                                                    background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                                                }}
                                                onClick={handleCopyPremisesAddress}
                                                disabled={!isPremisesEntryValid}
                                            >
                                                Same as Manufacturing Unit Address
                                            </Button>
                                        )}
                                    </div>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`storageAddress.${index}`}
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
