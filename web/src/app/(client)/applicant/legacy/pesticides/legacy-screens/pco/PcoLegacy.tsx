'use client';

import React, { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OLMSOperatorMultiSelectDropdown } from '@/components/utils/olmsOperatorMultiSelectDropdown';
import { OperatorTrainingDetails } from '@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { pcoLegacySchema } from '@/sharedvalidation/legacy-schema';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { updateLegacyPesticides } from '@/actions/legacy/pesticides/pesticidesLegacyApplication';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { Button } from '@/components/ui/button';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { DatePickerViews } from '@/components/DatePicker';
import {
    InsecticideDetails,
    InsecticideLicenseFumigation,
    PesticideCategory,
} from '@/sharedinterfaces/pesticides/Fumigation/InsecticideDetails';
import { LegacyAddressComponent } from '@/app/(client)/(govt-users)/legacy-data/LegacyAddressComponent';
import { MethylBromideAndAluminumPhosphine } from '@/sharedinterfaces/pesticides/Fumigation/TechnicalExpertise';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { useShowSuccessToast } from "@/components/shared/toasts";
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import OlmsBeforePreview from "@/components/utils/olmsBeforePreview";

export function PcoLegacy({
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
    const [isOpen, setIsOpen] = useState(false);
    const [fileUrl, setFileUrl] = useState('');
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);
    const router = useRouter();
    const privileges = session?.user?.privileges;
    
    const form = useForm({
        mode: 'all',
        resolver: zodResolver(pcoLegacySchema),
    });
    const { watch, resetField, setValue,  } = form;
    
    
    const [operators, setOperators] = useState<OperatorTrainingDetails[]>([]);
    
    const premisesAddress = watch('licenseData.premisesAddress');
    
    const isAddressFilled = Boolean(
        premisesAddress?.location?.trim() &&
        premisesAddress?.district?.trim() &&
        premisesAddress?.subDivision?.trim() &&
        premisesAddress?.mmc?.trim() &&
        premisesAddress?.vtc?.trim() &&
        premisesAddress?.pinCode?.toString().trim()
    );

    useEffect(() => {
        const licenseData = legacyApplication.licenseData as PesticidesFumigationFormData;

        form.reset({
            ...form.getValues(),
            licenseNumber: legacyApplication.licenseNumber || '',
            dateOfValidity: legacyApplication.dateOfValidity || undefined,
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
                premisesAddress: {
                    ...form.getValues('licenseData')?.premisesAddress,
                    ...licenseData?.premisesAddress,
                },
                fumigationFirmDetails: {
                    ...form.getValues('licenseData')?.fumigationFirmDetails,
                    firmName: licenseData?.fumigationFirmDetails?.firmName || (legacyApplication.licenseData as any)?.firmDetails?.firmName || '',
                },
                operatorTrainingDetails: licenseData?.operatorTrainingDetails || [],
                approvalOfTechnicalExpertise: {
                    ...form.getValues('licenseData')?.approvalOfTechnicalExpertise,
                    pesticidesType: licenseData?.approvalOfTechnicalExpertise?.pesticidesType || '',
                    methylBromide: licenseData?.approvalOfTechnicalExpertise?.methylBromide || undefined,
                    aluminumPhosphine: licenseData?.approvalOfTechnicalExpertise?.aluminumPhosphine || undefined,
                },
            },
        });
    }, [legacyApplication.licenseData, form]);

    const pesticidesType = watch('licenseData.approvalOfTechnicalExpertise.pesticidesType');
    const approvalOfTechnicalExpertise = watch('licenseData.approvalOfTechnicalExpertise');

    console.log('pesticidesType', pesticidesType, approvalOfTechnicalExpertise);
    useEffect(() => {
        const operatorList = watch('licenseData.operatorTrainingDetails') || [];
        console.log('operatorList', operatorList);
        setOperators(operatorList);
    }, [watch('licenseData.operatorTrainingDetails')]);

    useEffect(() => {
        // When pesticidesType changes, reset the form fields for the unselected types
        if (pesticidesType === 'methylBromide') {
            // Clear aluminum phosphine data
            resetField('licenseData.approvalOfTechnicalExpertise.aluminumPhosphine');

            // Initialize methyl bromide if not present
            if (!approvalOfTechnicalExpertise.methylBromide) {
                setValue('licenseData.approvalOfTechnicalExpertise.methylBromide', {} as InsecticideLicenseFumigation);
            }
        } else if (pesticidesType === 'aluminumPhosphine') {
            // Clear methyl bromide data

            resetField('licenseData.approvalOfTechnicalExpertise.aluminumPhosphine');
            // Initialize aluminum phosphine if not present
            if (!approvalOfTechnicalExpertise.aluminumPhosphine) {
                setValue('licenseData.approvalOfTechnicalExpertise.aluminumPhosphine', {} as InsecticideLicenseFumigation);
            }
        } else if (pesticidesType === 'both') {
            // Initialize both fields if not present
            resetField('licenseData.approvalOfTechnicalExpertise.methylBromide');
            resetField('licenseData.approvalOfTechnicalExpertise.aluminumPhosphine');
        }
    }, [pesticidesType, resetField, setValue, approvalOfTechnicalExpertise]);

    const operatorWatch = watch('licenseData.operatorTrainingDetails') || [];
    const operatorIndex = operatorWatch.length - 1;
    const operatorEntry = operatorWatch[operatorIndex] || {};
    const isOperatorEntryValid = operatorEntry.nameOfOperator?.trim() && operatorEntry.designation?.trim();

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
        try {
            if (data?.licenseData?.applicantDetails?.aadharNumber) {
                data.licenseData.applicantDetails.aadharNumber =
                    encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
            }
            const licenseData = data?.licenseData as PesticidesFumigationFormData | undefined;

            // Transform approvalOfTechnicalExpertise based on pesticidesType
            const approvalOfTechnicalExpertise = licenseData?.approvalOfTechnicalExpertise
                ? {
                    ...licenseData.approvalOfTechnicalExpertise,
                    methylBromide:
                        licenseData.approvalOfTechnicalExpertise.pesticidesType === 'methylBromide' ||
                            licenseData.approvalOfTechnicalExpertise.pesticidesType === 'both'
                            ? (licenseData.approvalOfTechnicalExpertise.methylBromide as MethylBromideAndAluminumPhosphine)
                            : undefined,
                    aluminumPhosphine:
                        licenseData.approvalOfTechnicalExpertise.pesticidesType === 'aluminumPhosphine' ||
                            licenseData.approvalOfTechnicalExpertise.pesticidesType === 'both'
                            ? (licenseData.approvalOfTechnicalExpertise.aluminumPhosphine as MethylBromideAndAluminumPhosphine)
                            : undefined,
                }
                : undefined;
            data.status = LegacyStatus.COMPLETED;
            const newData: Partial<LegacyPesticidesDetails> = {
                ...data,
                licenseData: licenseData
                    ? {
                        ...licenseData,
                        approvalOfTechnicalExpertise: approvalOfTechnicalExpertise ?? {
                            pesticidesType: 'none', // Default value to satisfy TechnicalExpertise
                            methylBromide: undefined,
                            aluminumPhosphine: undefined,
                        },
                    }
                    : undefined,
            };

            const updatedData: LegacyPesticidesDetails = {
                ...legacyApplication,
                ...newData,
            };

            showLoading();

            if (id) {
                const res = await updateLegacyPesticides(id, updatedData, accessToken);
                console.log('res after submit', res);

                if (res?.id) {
                    openModal();
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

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
            if (id) {
                await updateLegacyPesticides(id, updatedData, accessToken);
                showSuccessToast('Saved');
                // router.push('/applicant/my-licence');
            }
        } catch (error) {
            handleApiError(error);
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
        if (
            data?.licenseData?.approvalOfTechnicalExpertise?.pesticidesType ===
            "aluminumPhosphine"
          ) {
            data.licenseData.approvalOfTechnicalExpertise.methylBromide = undefined;
          } else if (
            data?.licenseData?.approvalOfTechnicalExpertise?.pesticidesType  ===
            'methylBromide'
          ) {
            data.licenseData.approvalOfTechnicalExpertise.aluminumPhosphine = undefined;
          }
        const updatedData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...data,
        };
        try {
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
                        <span className="text-[#0B5F72]">Commercial Pest Control Operations (Fumigation) Legacy data of </span>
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
                                        maxLength={35}
                                    />
                                    <OlmsAadhaarField form={form} name="licenseData.applicantDetails.aadharNumber" />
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
                                        placeholder="Mobile Number"
                                        maxLength={10}
                                        disable
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.fumigationFirmDetails.firmName"
                                        label="Firm Name"
                                        placeholder="Firm Name"
                                        maxLength={50}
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
                                    <DatePickerViews
                                        control={form.control}
                                        name="dateOfValidity"
                                        label="Date of validity"
                                        placeHolder="Date of validity"
                                        views={['year', 'month', 'day']}
                                        disabled={disabled}
                                    />
                                </div>
                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Firm Address <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>

                                <LegacyAddressComponent namePrefix="licenseData.premisesAddress" control={form.control} />

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                                    Operator details
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>

                                <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                                    <DynamicArrayInput
                                        form={form}
                                        name="licenseData.operatorTrainingDetails"
                                        defaultValue={{
                                            nameOfOperator: '',
                                            designation: '',
                                        }}
                                        addButton={<span className="text-white">+ Add operator</span>}
                                        disable={!isOperatorEntryValid || disabled}
                                        title="operatorTrainingDetails"
                                    >
                                        {(index: number) => (
                                            <div className="p-3 w-full mt-4">
                                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                    Operator {index + 1}
                                                </Text>
                                                <div className="mb-3 mt-4 grid grid-cols-2 gap-x-12 gap-y-7">
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.operatorTrainingDetails.${index}.nameOfOperator`}
                                                        label="Name of the Person"
                                                        placeholder="Name of the Person"
                                                    />
                                                    <OlmsFormInput
                                                        control={form.control}
                                                        name={`licenseData.operatorTrainingDetails.${index}.designation`}
                                                        label="Designation"
                                                        placeholder="Designation"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6 mb-4">
                                    Select Insecticide Type
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <RadioGroup
                                    value={pesticidesType}
                                    onValueChange={(value) => {
                                        form.setValue('licenseData.approvalOfTechnicalExpertise.pesticidesType', value);
                                        form.clearErrors('licenseData.approvalOfTechnicalExpertise.pesticidesType');
                                    }}
                                    className="grid grid-cols-3 gap-4 mb-4"
                                >
                                    <label htmlFor="methylBromide" className="block">
                                        <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100">
                                            <RadioGroupItem
                                                value="methylBromide"
                                                disabled={disabled}
                                                id="methylBromide"
                                                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                                            />
                                            <Text className="text-left text-[10px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                                                Methyl Bromide
                                            </Text>
                                        </div>
                                    </label>
                                    <label htmlFor="aluminumPhosphine" className="block">
                                        <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100">
                                            <RadioGroupItem
                                                disabled={disabled}
                                                value="aluminumPhosphine"
                                                id="aluminumPhosphine"
                                                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                                            />
                                            <Text className="text-left text-[9px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                                                Aluminium Phosphide
                                            </Text>
                                        </div>
                                    </label>
                                    <label htmlFor="both" className="block">
                                        <div className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100">
                                            <RadioGroupItem
                                                value="both"
                                                disabled={disabled}
                                                id="both"
                                                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                                            />
                                            <Text className="text-left text-[10px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                                                Both
                                            </Text>
                                        </div>
                                    </label>
                                </RadioGroup>
                                {(form.formState.errors.licenseData as any)?.approvalOfTechnicalExpertise?.pesticidesType && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {
                                            (form.formState.errors.licenseData as any).approvalOfTechnicalExpertise.pesticidesType
                                                .message
                                        }
                                    </p>
                                )}

                                {(pesticidesType === 'both' || pesticidesType === 'methylBromide') && (
                                    <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                                        <div className="mt-2 w-full">
                                            <Text className="text-md mb-4 text-left font-semibold text-black">
                                                Methyl Bromide
                                            </Text>
                                            <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name="licenseData.approvalOfTechnicalExpertise.methylBromide.stateReferenceNumber"
                                                    label="Registration Number"
                                                    placeholder="Registration Number"
                                                />
                                                <DatePickerViews
                                                    control={form.control}
                                                    disabled={disabled}
                                                    name="licenseData.approvalOfTechnicalExpertise.methylBromide.dateOfValidity"
                                                    label="Date of validity"
                                                    placeHolder="Date of validity"
                                                    views={['year', 'month', 'day']}
                                                />
                                                <OLMSOperatorMultiSelectDropdown
                                                    control={form.control}
                                                    name="licenseData.approvalOfTechnicalExpertise.methylBromide.operatorDetails"
                                                    items={operators}
                                                    label="Operator"
                                                    placeholder="Choose Operator"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {(pesticidesType === 'both' || pesticidesType === 'aluminumPhosphine') && (
                                    <div className="mt-6 space-y-4 rounded-lg border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                                        <div className="mt-2 w-full">
                                            <Text className="text-md mb-4 text-left font-semibold text-black">
                                                Aluminium Phosphide
                                            </Text>
                                            <div className="mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name="licenseData.approvalOfTechnicalExpertise.aluminumPhosphine.stateReferenceNumber"
                                                    label="Registration Number"
                                                    placeholder="Registration Number"
                                                />
                                                <DatePickerViews
                                                    control={form.control}
                                                    name="licenseData.approvalOfTechnicalExpertise.aluminumPhosphine.dateOfValidity"
                                                    label="Date of validity"
                                                    disabled={disabled}
                                                    placeHolder="Date of validity"
                                                    views={['year', 'month', 'day']}
                                                />
                                                <OLMSOperatorMultiSelectDropdown
                                                    control={form.control}
                                                    name="licenseData.approvalOfTechnicalExpertise.aluminumPhosphine.operatorDetails"
                                                    items={operators}
                                                    label="Operator"
                                                    placeholder="Choose Operator"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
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
                            {/* {isSubmit && ( */}
                            <div className="flex justify-end mb-2 gap-10 items-center w-full">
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
