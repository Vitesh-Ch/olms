'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FormProvider, useForm } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import LegacyAddressComponent from '@/app/(client)/(govt-users)/legacy-data/LegacyAddressComponent';
import { PesticidesFormDataWithFirmDetails } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyChemistDetails } from '../../../shared/legacyChemistDetails';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { bioPesticidesLegacySchema } from '@/sharedvalidation/legacy-schema';
import { updateLegacyPesticides } from '@/actions/legacy/pesticides/pesticidesLegacyApplication';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { Button } from '@/components/ui/button';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Card } from '@/components/ui/card';
import { DatePickerViews } from '@/components/DatePicker';
import { PesticidesLegacy } from '../../../shared/PesticidesLegacy';
import { useShowSuccessToast } from "@/components/shared/toasts";
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { debounce } from 'lodash';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import OlmsBeforePreview from "@/components/utils/olmsBeforePreview";

export function BioPesticidesLegacy({
    legacyApplication,
    id,
    openModal,
    isSubmit,
    disabled,
    isView,
}: {
    legacyApplication: LegacyPesticidesDetails;
    id: string;
    openModal: () => void;
    isSubmit?: string;
    disabled?: boolean;
    isView?: boolean;
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const { showSuccessToast } = useShowSuccessToast();
    const { showLoading, hideLoading } = useLoading();
    const { handleLegacyFileUpload } = useFileHandlers();
    const [fileName, setFileName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [fileUrl, setFileUrl] = useState('');
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);
    const router = useRouter();
    const privileges = session?.user?.privileges;

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(bioPesticidesLegacySchema),
    });
    const { watch } = form;

    // const premisesAddress = watch('licenseData.manufacturingAddress');
    // console.log('premisesAddress', premisesAddress);

    const premisesAddress = watch('licenseData.manufacturingAddress') || {};

    // Check if all required address fields are filled
    const isAddressFilled = Boolean(
        premisesAddress?.location?.trim() &&
        premisesAddress?.district?.trim() &&
        premisesAddress?.subDivision?.trim() &&
        premisesAddress?.mmc?.trim() &&
        premisesAddress?.vtc?.trim() &&
        premisesAddress?.pinCode?.toString().trim()
    );    


    useEffect(() => {
        const licenseData = legacyApplication.licenseData as BioPesticidesFormData;

        const firmDetails = (licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails;

        const manufacturingAddressData = (licenseData as BioPesticidesFormData)?.manufacturingAddress;
        const chemistQualificationData = (legacyApplication.licenseData as BioPesticidesFormData)?.chemistQualification;
        const cibrcDetailsData = (legacyApplication.licenseData as BioPesticidesFormData)?.cibrcDetails;

        form.reset({
            ...form.getValues(),
            licenseNumber: legacyApplication.licenseNumber || '',
            dateOfLicenseIssue: legacyApplication.dateOfLicenseIssue || undefined,
            documentUpload: legacyApplication?.documentUpload ?? ({} as Document),
            status: legacyApplication?.status,
            licenseData: {
                ...form.getValues('licenseData'),
                applicantDetails: {
                    ...form.getValues('licenseData')?.applicantDetails,
                    fullName: licenseData?.applicantDetails?.fullName || '',
                    aadharNumber: licenseData?.applicantDetails?.aadharNumber || '',
                    mobileNumber: licenseData?.applicantDetails?.mobileNumber || '',
                    panNumber: licenseData?.applicantDetails?.panNumber || '',
                    gstNumber: licenseData?.applicantDetails?.gstNumber || '',
                },
                firmDetails: {
                    ...form.getValues('licenseData')?.firmDetails,
                    firmName: firmDetails?.firmName || '',
                },
                manufacturingAddress: {
                    ...form.getValues('licenseData')?.manufacturingAddress,
                    location: manufacturingAddressData?.location || '',
                    district: manufacturingAddressData?.district || '',
                    subDivision: manufacturingAddressData?.subDivision || '',
                    mmc: manufacturingAddressData?.mmc || '',
                    vtc: manufacturingAddressData?.vtc || '',
                    pinCode: manufacturingAddressData?.pinCode || '',
                },
                chemistQualification:
                    chemistQualificationData && chemistQualificationData.length > 0
                        ? chemistQualificationData
                        : [
                            {
                                name: '',
                                fatherName: '',
                                qualification: '',
                                designation: '',
                                postalAddress: '',
                                mobileNumber: '',
                                aadhaar: '',
                            },
                        ],
                cibrcDetails:
                    cibrcDetailsData && cibrcDetailsData.length > 0
                        ? cibrcDetailsData
                        : [
                            {
                                name: '',
                                registrationNo: '',
                                dateOfLicenseIssue: undefined,
                                pesticidesOption: '',
                                pesticidesCategory: '',
                                validityType: '',
                            },
                        ],
            },
        });
    }, [legacyApplication.licenseData, form]);

    const chemistQualificationWatch = watch('licenseData.chemistQualification') || [];
    const chemistQualificationIndex = chemistQualificationWatch.length - 1;
    const chemistQualificationEntry = chemistQualificationWatch[chemistQualificationIndex] || {};
    const isChemistQualificationEntryValid =
        chemistQualificationEntry.name?.trim() &&
        chemistQualificationEntry.fatherName?.trim() &&
        chemistQualificationEntry.qualification?.trim() &&
        chemistQualificationEntry.designation?.trim() &&
        chemistQualificationEntry.postalAddress?.trim() &&
        chemistQualificationEntry.mobileNumber?.length === 10 &&
        ['6', '7', '8', '9'].includes(chemistQualificationEntry.mobileNumber?.charAt(0));

    const handleFileUploadWrapper = async (files: Upload, fieldName: 'documentUpload') => {
        if (id) {
            const uploadedDoc = await handleLegacyFileUpload(files, fieldName, id);
            if (uploadedDoc) {
                form.clearErrors(fieldName);
                form.setValue(fieldName, uploadedDoc);
            }
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: 'documentUpload') => {
        if (id) {
            // await handleFileRemove(form, fieldName, docUrl, ID, applicationData.licenseData);
            form.setValue(fieldName, {} as Document);
        }
    };

    const submitLegacy = async (data: Partial<LegacyPesticidesDetails>) => {
        data.status = LegacyStatus.COMPLETED;
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData && 'chemistQualification' in data.licenseData && data.licenseData?.chemistQualification) {
            data.licenseData?.chemistQualification.map((x) => {
                if (x.aadhaar) {
                    x.aadhaar = encryptAadhaar(x.aadhaar) ?? '';
                }
            });
        }
        const updatedData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...data,
        };
        try {
            showLoading();
            if (id) {
                const res = await updateLegacyPesticides(id, updatedData, accessToken);
                if (res.id) {
                    openModal();
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const autoSave = async (updatedData: LegacyPesticidesDetails) => {
        try {
            setIsSaving(true);
            const newData: LegacyPesticidesDetails = {
                ...legacyApplication,
                ...updatedData,
            };
            if (id) {
                await updateLegacyPesticides(id, newData, accessToken);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSaving(false);
        }
    };

    // Debounced auto-save
    const debouncedSubmitLegacy = useCallback(
        debounce((data: Partial<LegacyPesticidesDetails>) => {
            const updatedData: LegacyPesticidesDetails = {
                ...legacyApplication,
                ...data,
            };
            autoSave(updatedData);
        }, 5000), // 1-second debounce
        [legacyApplication, id, accessToken]
    );

    useEffect(() => {
        const subscription = watch((value, { name }) => {
            if (name?.startsWith('licenseData.cibrcDetails')) {
                debouncedSubmitLegacy(value);
            }
        });
        return () => subscription.unsubscribe();
    }, [watch, debouncedSubmitLegacy]);

    const handleErrors = (errors: unknown) => {
        console.log('errors in legacy applicant', errors);
    };

    const docURL = form.watch('documentUpload');
    useEffect(() => {
        setFileName(docURL?.url);
    }, [docURL]);

    const handleBack = () => {
        router.push(`/legacy-data`);
    };
    const handleSave = async () => {
        const data = form.getValues();
        data.status = LegacyStatus.PENDING;
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData?.chemistQualification) {
            (data.licenseData?.chemistQualification as Qualification[]).map((x) => {
                if (x.aadhaar) {
                    x.aadhaar = encryptAadhaar(x.aadhaar) ?? '';
                }
            });
        }
        const updatedData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...data,
        };
        try {
            setIsSaving(true);
            if (id) {
                await updateLegacyPesticides(id, updatedData, accessToken);
                showSuccessToast('Saved');
                // router.push('/applicant/my-licence');
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSaving(false);
        }
    };
    const handlePreview = async () => {
        const data = form.getValues();
        data.status = LegacyStatus.PENDING;
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData?.chemistQualification) {
            (data.licenseData?.chemistQualification as Qualification[]).map((x) => {
                if (x.aadhaar) {
                    x.aadhaar = encryptAadhaar(x.aadhaar) ?? '';
                }
            });
        }
        const updatedData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...data,
        };
        try {
            showLoading();
            setIsSaving(true);
            if (id) {
                const url = await updateLegacyPesticides(id, updatedData, accessToken, true);
                console.log('url', url);
                if (url !== null && typeof url === 'string') {
                    setFileUrl(url);
                    setIsOpen(true)
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsSaving(false);
            hideLoading();
        }
    }

    const onClose = () => {
        setIsOpen(false);
    }

    return (
        <div>
            <div className="w-full flex items-center p-4 space-x-2">
                {disabled && (
                    <ArrowLeft
                        className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                        onClick={() => handleBack()}
                    />
                )}
                <Text className="text-xl mt-0 text-left font-poppins font-semibold tracking-tight opacity-100">
                    <>
                        <span className="text-[#0B5F72]">Bio Pesticide Legacy data of </span>
                        <span className="text-[#45B75F]">{legacyApplication.licenseNumber || ''}</span>
                    </>
                </Text>
            </div>

            {/* {isView && ( */}

            {/* )} */}
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(submitLegacy, handleErrors)}>
                    <div className="mt-2 over-flow-auto">
                        <Card className="p-4 bg-white mb-6">
                            <div className="p-4">
                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Applicant Details <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>

                                <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.applicantDetails.fullName"
                                        label="Applicant Full Name"
                                        placeholder="Applicant Full Name"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.firmDetails.firmName"
                                        label="Firm Name"
                                        placeholder="Enter Firm Name"
                                        maxLength={50}
                                        disable
                                    />
                                    <OlmsAadhaarField form={form} name={'licenseData.applicantDetails.aadharNumber'} />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.applicantDetails.gstNumber"
                                        label="GST Number"
                                        placeholder="Enter GST Number"
                                        maxLength={15}
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.applicantDetails.panNumber"
                                        label="PAN Number"
                                        placeholder="PAN Number"
                                        maxLength={10}
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.applicantDetails.mobileNumber"
                                        label="Mobile Number"
                                        placeholder="Enter Mobile Number"
                                        disable
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseNumber"
                                        label="License Number"
                                        placeholder="License Number"
                                        maxLength={10}
                                        disable
                                    />
                                    <DatePickerViews
                                        control={form.control}
                                        name="dateOfLicenseIssue"
                                        label="Date of license issue"
                                        placeHolder="Date of license issue"
                                        hideFutureDates={true}
                                        views={['year', 'month', 'day']}
                                        disabled={disabled}
                                    />
                                </div>
                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Firm address <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>

                                <LegacyAddressComponent namePrefix="licenseData.manufacturingAddress" control={form.control} />

                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Chemist Details <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>

                                <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                                    <DynamicArrayInput
                                        form={form}
                                        name="licenseData.chemistQualification"
                                        defaultValue={{
                                            name: '',
                                            fatherName: '',
                                            qualification: '',
                                            designation: '',
                                            postalAddress: '',
                                            mobileNumber: '',
                                            aadhaar: '',
                                        }}
                                        addButton={<span className="text-white">+ Add Chemist</span>}
                                        disable={!isChemistQualificationEntryValid || disabled}
                                        title="Chemist"
                                    >
                                        {(index: number) => (
                                            <div className="p-3 w-full mt-4">
                                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                    Chemist/Quality Control {index + 1}
                                                </Text>
                                                <div className="mb-3 mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.name`}
                                                        label="Name of the Person"
                                                        placeholder="Name of the Person"
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.fatherName`}
                                                        label={`Person father's name`}
                                                        placeholder={`Person father's name`}
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.qualification`}
                                                        label="Qualification"
                                                        placeholder="Qualification"
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.designation`}
                                                        label="Designation"
                                                        placeholder="Designation"
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.postalAddress`}
                                                        label="Postal Address"
                                                        placeholder="Postal Address"
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.chemistQualification.${index}.mobileNumber`}
                                                        label="Phone number"
                                                        placeholder="Phone number"
                                                        maxLength={10}
                                                    />
                                                    <OlmsAadhaarField
                                                        form={form}
                                                        name={`licenseData.chemistQualification.${index}.aadhaar`}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>

                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Pesticide Details <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>
                                <div className="relative">
                                    {isSaving && (
                                        <div className="flex items-center justify-end mb-2">
                                            <div className="w-5 h-5 border-4 border-t-transparent border-olms-primary-dark-blue rounded-full animate-spin mr-2"></div>
                                            <Text className="text-sm text-olms-primary-dark-blue">Saving...</Text>
                                        </div>
                                    )}
                                    <PesticidesLegacy form={form} namePrefix="licenseData.cibrcDetails" isBioPesticide={true} />
                                </div>
                            </div>
                            <div className="p-4 grid grid-cols-2">
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    control={form.control}
                                    name="documentUpload"
                                    label="documentUpload"
                                    onFileUpload={(files: Upload) => {
                                        handleFileUploadWrapper(files, 'documentUpload');
                                    }}
                                    onRemove={(doc: string) => handleRemoveWrapper(doc, 'documentUpload')}
                                    subLabel="Upload license copy"
                                    viewURL={fileName}
                                    isView={true}
                                />
                            </div>
                            {/* {isSubmit !== "submit" && ( */}
                            <div className="flex justify-end gap-10 mb-2 items-center w-full">
                                <Button
                                    type="button"
                                    className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none border border-green-500`}
                                    style={{
                                        background: 'linear-gradient(207deg, #ffffff 0%, #ffffff 100%)',
                                    }}
                                    onClick={() => handleSave()}
                                >
                                    <span className="flex-grow text-center text-green-500">Save</span>

                                </Button>
                                <Button
                                    type="button"
                                    className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none border border-green-500`}
                                    style={{
                                        background: 'linear-gradient(207deg, #ffffff 0%, #ffffff 100%)'
                                    }}
                                    onClick={() => handlePreview()}
                                    disabled={!isAddressFilled}
                                >
                                    <span
                                        className={`flex-grow text-center text-green-500`}
                                    >
                                        Preview
                                    </span>
                                </Button>
                                <Button
                                    type="submit"
                                    className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                    style={{
                                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                    }}
                                >
                                    <span className="flex-grow text-center">Submit</span>
                                </Button>
                            </div>
                            {/* )} */}
                        </Card>
                        {fileUrl && (
                            <OlmsBeforePreview
                                token={accessToken}
                                isOpen={isOpen}
                                onClose={onClose}
                                fileUrl={fileUrl}
                            />
                        )}
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
