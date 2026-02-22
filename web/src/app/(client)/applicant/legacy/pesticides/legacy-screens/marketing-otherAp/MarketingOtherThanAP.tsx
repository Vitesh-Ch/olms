'use client';

import React, { useCallback, useMemo } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useEffect, useState } from 'react';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import AddressComponents from '@/components/addressFields';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import locations from '@/sharedlocations/districts.json';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { marketingOtherThanAPLegacySchema } from '@/sharedvalidation/legacy-schema';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { updateLegacyPesticides } from '@/actions/legacy/pesticides/pesticidesLegacyApplication';
import { MarketingManufacturingUnitDetails } from '@/app/(client)/applicant/pesticides/applicant-form/marketing/pesticides-marketing-step-forms/MarketingManufacturingUnitDetails';
import { LegacyResponsiblePerson } from '../../../shared/ResponsiblePerson';
import { LegacyChemistDetails } from '../../../shared/legacyChemistDetails';
import { PesticidesDetailsLegacy } from '../../../shared/PesticidesDetailsLegacy';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { Button } from '@/components/ui/button';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { PesticidesFormDataWithFirmDetails } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DatePickerViews } from '@/components/DatePicker';
import { DropdownItem, PesticidesFirmTypes } from '@/components/utils/dropdown-options';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { MarketingDistributorsDetails } from '../../../shared/marketingDistributors';
import { debounce } from 'lodash';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { LegacyArrayResponsiblePerson } from '../../../shared/LegacyArrayResponsiblePerson';
import { useShowSuccessToast } from "@/components/shared/toasts";
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { MarketerTradeNameLegacy } from '../../../shared/MarketerTradeName';
import { MarketerDetailsLegacy } from '../../../shared/marketerDetails';
import OlmsBeforePreview from "@/components/utils/olmsBeforePreview";
import { Address } from '@/sharedinterfaces/address/address.interface';

export function MarketingOtherThanAPLegacy({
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
    const [isOpen, setIsOpen] = useState(false);
    const [fileUrl, setFileUrl] = useState('');
    const { showLoading, hideLoading } = useLoading();
    const { handleLegacyFileUpload } = useFileHandlers();
    const [fileName, setFileName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const { showSuccessToast } = useShowSuccessToast();
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);

    const router = useRouter();
    const privileges = session?.user?.privileges;

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(marketingOtherThanAPLegacySchema),
    });
    const { watch } = form;

    const premisesAddress = watch('licenseData.saleAddress')|| [];
    
    const isAddressFilled = premisesAddress?.every((address: Address) =>
        address?.location?.trim() &&
        address?.district?.trim() &&
        address?.subDivision?.trim() &&
        address?.mmc?.trim() &&
        address?.vtc?.trim() &&
        address?.pinCode?.toString().trim()
    ); 

    useEffect(() => {
        const mainManufactureUnitDetailsData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.mainManufactureUnitDetails || {};
        const manufactureUnitDetailsData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.manufactureUnitDetails || [];

        const saleAddressData = (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.saleAddress || [];
        const chemistData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.chemistQualification || [];
        const qualityPersonData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.responsibleQualityPerson || {};
        const dayToDayPersonData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.responsibleDayToDayPerson || {};
        const authorizedPersonData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.responsibleAuthorizedPerson || {};
        const marketerDetailsData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.marketerDetails || {};
        const distributorsData =
            (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.distributors || [];
        const firmDetails = (legacyApplication.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails;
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
                    fullName: legacyApplication.licenseData?.applicantDetails?.fullName || '',
                    aadharNumber: legacyApplication.licenseData?.applicantDetails?.aadharNumber || '',
                    mobileNumber: legacyApplication.licenseData?.applicantDetails?.mobileNumber || '',
                    panNumber: legacyApplication.licenseData?.applicantDetails?.panNumber || '',
                    gstNumber: legacyApplication.licenseData?.applicantDetails?.gstNumber || '',
                },
                firmDetails: {
                    ...form.getValues('licenseData')?.firmDetails,
                    firmName: firmDetails?.firmName || '',
                },
                mainManufactureUnitDetails: {
                    ...form.getValues('licenseData')?.mainManufactureUnitDetails,
                    firmName: mainManufactureUnitDetailsData?.firmName || '',
                    firmStatus: mainManufactureUnitDetailsData?.firmStatus || '',
                    name: mainManufactureUnitDetailsData?.name || '',
                    manufactureAddress: {
                        ...form.getValues('licenseData')?.manufactureUnitDetail?.manufactureAddress,
                        doorNo: mainManufactureUnitDetailsData?.manufactureAddress?.doorNo || '',
                        location: mainManufactureUnitDetailsData?.manufactureAddress?.location || '',
                        district: mainManufactureUnitDetailsData?.manufactureAddress?.district || '',
                        subDivision: mainManufactureUnitDetailsData?.manufactureAddress?.subDivision || '',
                        mmc: mainManufactureUnitDetailsData?.manufactureAddress?.mmc || '',
                        vtc: mainManufactureUnitDetailsData?.manufactureAddress?.vtc || '',
                        pinCode: mainManufactureUnitDetailsData?.manufactureAddress?.pinCode || '',
                        state: mainManufactureUnitDetailsData?.manufactureAddress?.state || '',
                    },
                },
                // manufactureUnitDetails:
                //     manufactureUnitDetailsData.length > 0
                //         ? manufactureUnitDetailsData
                //         : [
                //             {
                //                 firmName: '',
                //                 firmStatus: '',
                //                 name: '',
                //                 address: '',
                //                 licenseNo: '',
                //                 dateofIssue: undefined,
                //                 validity: '',
                //                 validUpto: undefined,
                //                 licenseAuthority: '',
                //                 licenseAuthorityAddress: '',
                //                 pesticides: [
                //                     {
                //                         pesticidesOption: '',
                //                         pesticidesCategory: '',
                //                         name: '',
                //                         tradeName: '',
                //                         cibrcRegistrationNo: '',
                //                         validityType: '',
                //                         licenseValidity: undefined,
                //                     },
                //                 ],
                //             },
                //         ],
                manufactureUnitDetails:
                    manufactureUnitDetailsData?.length > 0
                        ? manufactureUnitDetailsData
                        : [
                            {
                                firmName: '',
                                firmStatus: '',
                                name: '',
                                address: '',
                                licenseNo: '',
                                dateofIssue: undefined,
                                validity: '',
                                validUpto: undefined,
                                licenseAuthority: '',
                                licenseAuthorityAddress: '',
                                pesticides: [
                                    {
                                        pesticidesOption: '',
                                        pesticidesCategory: '',
                                        name: '',
                                        tradeName: '',
                                        cibrcRegistrationNo: '',
                                    },
                                ],
                                marketerPesticidesDetails: [
                                    {
                                        marketerName: '',
                                        marketerFirmAddress: '',
                                        marketerValidity: undefined,
                                        marketerValidUpto: undefined,
                                        marketerPesticides: '',
                                        selectedMarketerPesticides: [
                                            {
                                                marketerPesticides: '',
                                                tradeName: '',
                                            },
                                        ],
                                        tradeNameofIndex: [
                                            {
                                                index: '',
                                                tradeName: '',
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                saleAddress:
                    saleAddressData && saleAddressData?.length > 0
                        ? saleAddressData
                        : [
                            {
                                doorNo: '',
                                location: '',
                                district: '',
                                mmc: '',
                                vtc: '',
                                pinCode: '',
                            },
                        ],
                chemistQualification:
                    chemistData && chemistData?.length > 0
                        ? chemistData
                        : [
                            {
                                name: '',
                                fatherName: '',
                                qualification: '',
                                designation: '',
                                postalAddress: '',
                                mobileNumber: '',
                                aadhaar: '',
                                manufactureUnit: '',
                            },
                        ],
                responsibleDayToDayPerson:
                    (dayToDayPersonData ?? []).length > 0
                        ? (dayToDayPersonData ?? []).map((person) => ({
                            ...person,
                        }))
                        : [
                            {
                                name: '',
                                age: '',
                                fatherName: '',
                                designation: '',
                                qualification: '',
                                residentialAddress: '',
                                postalAddress: '',
                                mobileNumber: '',
                            },
                        ],
                responsibleAuthorizedPerson:
                    (authorizedPersonData ?? []).length > 0
                        ? (authorizedPersonData ?? []).map((person) => ({
                            ...person,
                        }))
                        : [
                            {
                                name: '',
                                age: '',
                                fatherName: '',
                                designation: '',
                                qualification: '',
                                residentialAddress: '',
                                postalAddress: '',
                                mobileNumber: '',
                            },
                        ],
                isCoMarketing: (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)?.isCoMarketing,
                marketerDetails:
                    Array.isArray(marketerDetailsData) && marketerDetailsData.length > 0
                        ? marketerDetailsData.map((marketer) => ({
                            nameOfMarketer: marketer?.nameOfMarketer || '',
                            pesticides: Array.isArray(marketer?.pesticides) ? marketer.pesticides : [],
                            validityOfMarketing: marketer?.validityOfMarketing || undefined,
                            validUpto: marketer?.validUpto || undefined,
                            tradeName: marketer?.tradeName || '',
                        }))
                        : [],
                isDristubutorExists: (legacyApplication.licenseData as NonApPesticidesMarketingOwnProductsFormData)
                    ?.isDristubutorExists,
                distributors: distributorsData && distributorsData?.length > 0 ? distributorsData : [],
            },
        });
    }, [legacyApplication.licenseData, form]);

    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const [getCropValue, setDistrictValue] = useState<DropdownItem[]>([]);

    const handleCropChange = (selectedValue: string[]) => {
        const filteredDistricts = districtData.filter((item) => selectedValue.includes(item.value));
        setDistrictValue(filteredDistricts);
    };
    const chemistQualificationWatch = watch('licenseData.chemistQualification') || [];
    const chemistQualificationIndex = chemistQualificationWatch.length - 1;
    const chemistQualificationEntry = chemistQualificationWatch[chemistQualificationIndex] || {};
    const ischemistQualificationEntryValid =
        chemistQualificationEntry.name?.trim() &&
        chemistQualificationEntry.fatherName?.trim() &&
        chemistQualificationEntry.qualification?.trim() &&
        chemistQualificationEntry.designation?.trim() &&
        chemistQualificationEntry.postalAddress?.trim() &&
        chemistQualificationEntry.mobileNumber?.trim();
    chemistQualificationEntry.manufactureUnit?.trim();

    const saleAddressWatch = watch('licenseData.saleAddress') || [];
    const saleAddressIndex = saleAddressWatch.length - 1;
    const saleAddressEntry = saleAddressWatch[saleAddressIndex] || {};
    const isSaleAddressEntryValid =
        saleAddressEntry.doorNo?.trim() &&
        saleAddressEntry.location?.trim() &&
        saleAddressEntry.district?.trim() &&
        saleAddressEntry.mmc?.trim() &&
        saleAddressEntry.vtc?.trim() &&
        saleAddressEntry.pinCode?.trim();

    const otherManufactureUnit = watch('licenseData.manufactureUnitDetails') || [];

    const lastotherManufactureIndex = otherManufactureUnit.length - 1;
    const lastOtherManufactureEntry = otherManufactureUnit[lastotherManufactureIndex] || {};
    const isLastOtherManufactureEntryValid =
        lastOtherManufactureEntry.firmName?.trim() &&
        lastOtherManufactureEntry.firmStatus?.trim() &&
        lastOtherManufactureEntry.name?.trim() &&
        lastOtherManufactureEntry.address?.trim() &&
        lastOtherManufactureEntry.licenseNo?.trim() &&
        lastOtherManufactureEntry.dateofIssue &&
        lastOtherManufactureEntry.validity &&
        lastOtherManufactureEntry.licenseAuthority?.trim() &&
        lastOtherManufactureEntry.licenseAuthorityAddress?.trim();

    const marketersWatch = watch('licenseData.marketerDetails') || [];
    const marketersIndex = marketersWatch.length - 1;
    const marketersEntry = marketersWatch[marketersIndex] || {};
    const ismarketersEntryValid =
        marketersEntry.nameOfMarketer?.trim() &&
        marketersEntry.pesticides &&
        marketersEntry.validityOfMarketing &&
        marketersEntry.tradeName;

    const distributorsWatch = watch('licenseData.distributors') || [];
    const distributorsIndex = distributorsWatch.length - 1;
    const distributorsEntry = distributorsWatch[distributorsIndex] || {};
    const isdistributorsEntryValid =
        distributorsEntry.distributorName?.trim() &&
        distributorsEntry.sourceAddress?.trim() &&
        distributorsEntry.licenseNo?.trim() &&
        distributorsEntry.validity &&
        distributorsEntry.addressPremises?.trim() &&
        distributorsEntry.districtsForSupply;

    const isCoMarketing = watch('licenseData.isCoMarketing');
    const isDristubutorExists = watch('licenseData.isDristubutorExists');

    const ownUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.manufactureUnitDetails',
        }) || [];

    const items = [
        ...new Set([
            ...ownUnits.flatMap((unit: { pesticides: { name: string }[] }) =>
                Array.isArray(unit.pesticides)
                    ? unit.pesticides
                        .map((pesticide) => pesticide.name)
                        .filter((name): name is string => typeof name === 'string')
                    : []
            ),
        ]),
    ].map((pesticide) => ({
        label: pesticide,
        value: pesticide,
    }));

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
        const fieldsToEncrypt = ['responsibleDayToDayPerson', 'responsibleAuthorizedPerson'] as const;

        fieldsToEncrypt.forEach((field) => {
            const persons = data[field];
            if (Array.isArray(persons)) {
                persons.forEach((person) => {
                    if (person.aadharNumber) {
                        person.aadharNumber = encryptAadhaar(person.aadharNumber);
                    }
                });
            }
        });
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
        const newData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...updatedData,
        };
        try {
            setIsSaving(true);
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
        }, 5000),
        [legacyApplication, id, accessToken]
    );

    // Watch all fields in chemistQualification
    useEffect(() => {
        const subscription = watch((value, { name }) => {
            ownUnits.map((unit: any, index: number) => {
                if (name?.startsWith(`licenseData.manufactureUnitDetails.${index}.pesticides`)) {
                    debouncedSubmitLegacy(value);
                }
            });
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

    useEffect(() => {
        if (isCoMarketing === false) {
            form.setValue('licenseData.marketerDetails', []);
            form.clearErrors('licenseData.marketerDetails');
        }
    }, [isCoMarketing, form]);

    useEffect(() => {
        if (isDristubutorExists === false) {
            form.setValue('licenseData.distributors', []);
            form.clearErrors('licenseData.distributors');
        }
    }, [isDristubutorExists, form]);

    const chemistQualifications = watch('licenseData.chemistQualification') || [];

    const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
        // Use an array to store all firmName and licenseNo pairs, allowing duplicates
        const firmData: { firmName: string; licenseNo: string }[] = [];

        // Add non-empty firmNames and licenseNos from ownUnits
        ownUnits.forEach((unit: { firmName: string; licenseNo: string }) => {
            if (unit.firmName?.trim() && unit.licenseNo?.trim()) {
                firmData.push({
                    firmName: unit.firmName,
                    licenseNo: unit.licenseNo,
                });
            }
        });

        // Add non-empty selected units from chemistQualifications
        chemistQualifications.forEach((chemist: any) => {
            const unit = chemist.manufactureUnit;
            const licenseNo = chemist.manufactureUnitAddress; // Adjust based on your data structure
            if (unit?.trim() && licenseNo?.trim()) {
                firmData.push({
                    firmName: unit,
                    licenseNo: licenseNo,
                });
            }
        });

        // Convert to DropdownItem array
        return firmData.map(({ firmName, licenseNo }) => ({
            value: `${firmName} (${licenseNo})`, // Use firmName as the value (or a unique identifier if needed)
            label: `${firmName} - ${licenseNo}`, // Display both in the dropdown
        }));
    }, [ownUnits, chemistQualifications]);

    const validtypes: DropdownItem[] = [
        { value: 'date', label: 'Date' },
        { value: 'permanent', label: 'Permanent' },
    ];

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
            hideLoading();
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
                        <span className="text-[#0B5F72]">Pesticide Marketing Legacy data of Own Products Other Than AP </span>
                        <span className="text-[#45B75F]">{legacyApplication.licenseNumber || ''}</span>
                    </>
                </Text>
            </div>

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
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.firmDetails.firmName"
                                        label="Firm Name"
                                        placeholder="Firm Name"
                                        maxLength={50}
                                        disable
                                    />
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
                                    <OlmsAadhaarField form={form} name="licenseData.applicantDetails.aadharNumber" />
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
                                        Main Manufacturing Unit ( As per Endorsement)
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>
                                <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.mainManufactureUnitDetails.firmName"
                                        label="Firm Name"
                                        placeholder="Firm Name"
                                    />
                                    <OlmsDropdownField
                                        control={form.control}
                                        name="licenseData.mainManufactureUnitDetails.firmStatus"
                                        label="Firm Status"
                                        items={PesticidesFirmTypes}
                                        placeholder="Firm Status"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.mainManufactureUnitDetails.name"
                                        label="Name Of Manufacturer"
                                        placeholder="Name Of Manufacturer"
                                        maxLength={35}
                                    />
                                </div>
                                <div className="mb-6">
                                    <AddressComponents
                                        namePrefix="licenseData.mainManufactureUnitDetails.manufactureAddress"
                                        control={form.control}
                                        isTextFields={true}
                                        isState={true}
                                    />
                                </div>

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                                    Own Manufacturing Unit(s) details other than A.P
                                </Text>

                                <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4 mb-6">
                                    <DynamicArrayInput
                                        form={form}
                                        name="licenseData.manufactureUnitDetails"
                                        defaultValue={{
                                            firmName: '',
                                            firmStatus: '',
                                            name: '',
                                            address: '',
                                            licenseNo: '',
                                            dateofIssue: '',
                                            validity: '',
                                            validUpto: '',
                                            licenseAuthority: '',
                                            licenseAuthorityAddress: '',
                                        }}
                                        addButton={<span className="text-white">+ Add new unit</span>}
                                        disable={!isLastOtherManufactureEntryValid || disabled}
                                        title="otherManufactured unit"
                                    >
                                        {(index: number) => (
                                            <div className="p-3 w-full mt-4">
                                                <Text className="text-md mb-4 text-left font-semibold text-black">
                                                    Own Manufacturing unit {index + 1}
                                                </Text>
                                                <MarketingManufacturingUnitDetails
                                                    disabled={disabled}
                                                    namePrefix={`licenseData.manufactureUnitDetails.${index}`}
                                                />
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                                    Pesticide(s) details
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <div className="relative">
                                    {isSaving && (
                                        <div className="flex items-center justify-end mb-2">
                                            <div className="w-5 h-5 border-4 border-t-transparent border-olms-primary-dark-blue rounded-full animate-spin mr-2"></div>
                                            <Text className="text-sm text-olms-primary-dark-blue">Saving...</Text>
                                        </div>
                                    )}
                                    {ownUnits.map((unit: { firmName: string; licenseNo: string }, index: number) => {
                                        const label =
                                            unit?.firmName && unit?.licenseNo
                                                ? `${unit.firmName} - ${unit.licenseNo}`
                                                : `Own Manufacturing Unit ${index + 1}`;
                                        return (
                                            <div className="w-full" key={`own-pesticide-${index}`}>
                                                <PesticidesDetailsLegacy
                                                    namePrefix={`licenseData.manufactureUnitDetails.${index}.pesticides`}
                                                    form={form}
                                                    headingText={`Pesticides for ${label} (AP)`}
                                                    keyProp={`own-pesticides-${index}`}
                                                    isAgreementField={true}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                                    Chemist/Quality Control details
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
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
                                            manufactureUnit: '',
                                        }}
                                        addButton={<span className="text-white">+ Add chemist</span>}
                                        disable={!ischemistQualificationEntryValid || disabled}
                                        title="Chemist"
                                    >
                                        {(index: number) => (
                                            <div className="p-3 w-full mt-4">
                                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                    Chemist/Quality Control {index + 1}
                                                </Text>
                                                <LegacyChemistDetails
                                                    form={form}
                                                    namePrefix={`licenseData.chemistQualification.${index}`}
                                                    manufactureUnits={manufacturingUnitsData}
                                                />
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                                    Details of the Sale/ Stock Point address in AP
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>

                                <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                                    <DynamicArrayInput
                                        form={form}
                                        name="licenseData.saleAddress"
                                        defaultValue={{
                                            doorNo: '',
                                            location: '',
                                            district: '',
                                            mmc: '',
                                            vtc: '',
                                            pinCode: '',
                                        }}
                                        addButton={<span className="text-white">+ Add Address</span>}
                                        disable={!isSaleAddressEntryValid || disabled}
                                        title="Sale Address"
                                    >
                                        {(index: number) => (
                                            <div className="p-3 w-full mt-4">
                                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                    Address {index + 1}
                                                </Text>
                                                <AddressComponents
                                                    namePrefix={`licenseData.saleAddress.${index}`}
                                                    control={form.control}
                                                />
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>

                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Responsible Person(s) details <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>
                                <LegacyArrayResponsiblePerson
                                    form={form}
                                    name="licenseData.responsibleDayToDayPerson"
                                    title="Responsible person details for Day to Day Administration"
                                />
                                <LegacyArrayResponsiblePerson
                                    form={form}
                                    name="licenseData.responsibleAuthorizedPerson"
                                    title="Responsible person for Authorized personnel to sign PC"
                                />

                                <div className="mb-6 mt-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Whether the Other-Marketer's is existing?
                                    </Text>
                                </div>
                                <OlmsRadioField
                                    control={form.control}
                                    name="licenseData.isCoMarketing"
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                    disabled={disabled}
                                />
                                {isCoMarketing && (
                                    <>
                                        {Array.isArray(ownUnits) &&
                                            ownUnits.map((unit, index) => {
                                                // Filter pesticides for the current manufacturing unit
                                                const unitPesticides = Array.isArray(unit.pesticides)
                                                    ? unit.pesticides.map((pesticide: any, pesticideIndex: any) => ({
                                                        label: pesticide.name,
                                                        value: `${pesticide.name}`, // Unique identifier
                                                        // value: `${pesticide.name}-(${index}-${pesticideIndex})`, // Unique identifier
                                                        // data: pesticide.name, // Include full pesticide object

                                                    }))
                                                    : [];

                                                return (
                                                    <div
                                                        className="w-full bg-[#F4F4F4] p-3 mt-4 border-2 border-[#C1C1C1] rounded borderRounded-m"
                                                        key={`own-pesticide-${index}`}
                                                    >
                                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                            {unit.firmName} - {unit.licenseNo} (Within AP)
                                                        </Text>
                                                        <MarketerDetailsLegacy
                                                            namePrefix={`licenseData.manufactureUnitDetails.${index}.marketerPesticidesDetails`}
                                                            form={form}
                                                            headingText={'Add Marketers'}
                                                            keyProp={`Marketing-pesticides-${index}`}
                                                            isAgreementField={true}
                                                        />
                                                        {Array.isArray(unit?.marketerPesticidesDetails) &&
                                                            unit.marketerPesticidesDetails.map((detail: any, detailIndex: any) => (
                                                                <div key={`Marketing-pesticides-${index}-${detailIndex}`}>
                                                                    <MarketerTradeNameLegacy
                                                                        namePrefix={`licenseData.manufactureUnitDetails.${index}.marketerPesticidesDetails.${detailIndex}.selectedMarketerPesticides`}
                                                                        form={form}
                                                                        headingText={`Add Pesticides for ${detail?.marketerName || `Marketer ${detailIndex + 1}`}`}
                                                                        keyProp={`Marketing-pesticides-${index}-${detailIndex}`}
                                                                        pesticides={unitPesticides}
                                                                    />
                                                                </div>
                                                            ))}
                                                    </div>
                                                );
                                            })}
                                    </>
                                )}

                                <div className="mb-6">
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Whether the Distributor is existing?
                                    </Text>
                                </div>
                                <OlmsRadioField
                                    control={form.control}
                                    name="licenseData.isDristubutorExists"
                                    options={[
                                        { label: 'Yes', value: true },
                                        { label: 'No', value: false },
                                    ]}
                                    disabled={disabled}
                                />

                                {isDristubutorExists && (
                                    <>
                                        <div className="mb-6">
                                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                                Details of the Distributor <span className="text-olms-secondary-red">*</span>
                                            </Text>
                                        </div>
                                        <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                                            <DynamicArrayInput
                                                form={form}
                                                name="licenseData.distributors"
                                                defaultValue={{
                                                    distributorName: '',
                                                    sourceAddress: '',
                                                    licenseNo: '',
                                                    validity: '',
                                                    validUpto: '',
                                                    addressPremises: '',
                                                    districtsForSupply: [],
                                                }}
                                                addButton={<span className="text-white">+ Add Distributor</span>}
                                                disable={!isdistributorsEntryValid || disabled}
                                                title="Distributor"
                                            >
                                                {(index: number) => (
                                                    <div className="p-3 w-full mt-4">
                                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                            Distributor {index + 1}
                                                        </Text>
                                                        <MarketingDistributorsDetails
                                                            namePrefix={`licenseData.distributors.${index}`}
                                                        />
                                                    </div>
                                                )}
                                            </DynamicArrayInput>
                                        </div>
                                    </>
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
