'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { useEffect } from 'react';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { PesticidesFormDataWithFirmDetails } from '@/sharedinterfaces/seeds/seedsTypes';
import { OlmsFormInput } from '@/components/olmsInputField';
import AddressComponents from '@/components/addressFields';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card } from '@/components/ui/card';
import { marketingByOthersLegacySchema } from '@/sharedvalidation/legacy-schema';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { updateLegacyPesticides } from '@/actions/legacy/pesticides/pesticidesLegacyApplication';
import { DistributorsDetails } from '@/app/(client)/applicant/pesticides/applicant-form/marketing/pesticides-marketing-step-forms/DistributorsDetails';
import { LegacyResponsiblePerson } from '../../../shared/ResponsiblePerson';
import { LegacyChemistDetails } from '../../../shared/legacyChemistDetails';
import { PesticidesDetailsLegacy } from '../../../shared/PesticidesDetailsLegacy';
import { MarketingManufacturingUnitDetailsLegacy } from '../../../shared/marketingManufactureUnitDetailsLegacy';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import locations from '@/sharedlocations/districts.json';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { Button } from '@/components/ui/button';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DropdownItem, PesticidesFirmTypes } from '@/components/utils/dropdown-options';
import { MarketerDetailsLegacy } from '../../../shared/marketerDetails';
import { DatePickerViews } from '@/components/DatePicker';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { MarketingDistributorsDetails } from '../../../shared/marketingDistributors';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { debounce } from 'lodash';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { MarketerTradeNameLegacy } from '../../../shared/MarketerTradeName';
import { LegacyArrayResponsiblePerson } from '../../../shared/LegacyArrayResponsiblePerson';
import { useShowSuccessToast } from "@/components/shared/toasts";
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import OlmsBeforePreview from "@/components/utils/olmsBeforePreview";
import { Address } from '@/sharedinterfaces/address/address.interface';

export function MarketingByOthersLegacy({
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
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);

    const { showLoading, hideLoading } = useLoading();
    const { handleLegacyFileUpload } = useFileHandlers();
    const [fileName, setFileName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const { showSuccessToast } = useShowSuccessToast();
    const [isOpen, setIsOpen] = useState(false);
    const [fileUrl, setFileUrl] = useState('');

    const router = useRouter();
    const privileges = session?.user?.privileges;
    const form = useForm({
        mode: 'all',
        resolver: zodResolver(marketingByOthersLegacySchema),
    });
    const { watch, formState: { isValid } } = form;

    const premisesAddressArray = watch('licenseData.saleAddress') || [];
    const isAddressFilled = premisesAddressArray?.every((address: Address) =>
        address?.location?.trim() &&
        address?.district?.trim() &&
        address?.subDivision?.trim() &&
        address?.mmc?.trim() &&
        address?.vtc?.trim() &&
        address?.pinCode?.toString().trim()
    ); 

    useEffect(() => {
        const isDristubutorExists = (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.isDristubutorExists;
        const manufactureUnitDetailsData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.mainManufacturingUnitWithinAp || {};
        const ownManufactureUnitDetailsData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp ||
            ([] as ManufacturingUnitDetails[]);
        const otherManufactureUnitDetailsData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [];
        const coMarketingManufactureUnitDetailsData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.coMarketingbyOthersManufacturingUnit || [];
        const saleAddressData = (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.saleAddress;
        const chemistData = (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.chemistQualification || [];
        const dayToDayPersonData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.responsibleDayToDayPerson || {};
        const authorizedPersonData =
            (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.responsibleAuthorizedPerson || {};
        const marketerDetailsData = (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.marketerDetails;
        const distributorsData = (legacyApplication.licenseData as PesticideMarketingByOthersFormData)?.distributors || [];
        const firmDetails = (legacyApplication.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails;

        const updatedOwnManufactureUnitDetailsData =
            ownManufactureUnitDetailsData.length > 0
                ? ownManufactureUnitDetailsData.map((unit) => ({
                    ...unit,
                    marketerPesticidesDetails:
                        Array.isArray(unit.marketerPesticidesDetails) && unit.marketerPesticidesDetails.length > 0
                            ? unit.marketerPesticidesDetails
                            : [
                                {
                                    marketerName: '',
                                    marketerFirmAddress: '',
                                    marketerValidity: undefined,
                                    marketerValidUpto: undefined,
                                    marketerPesticides: [
                                        {
                                            pesticidesOption: '',
                                            pesticidesCategory: '',
                                            name: '',
                                            tradeName: '',
                                            cibrcRegistrationNo: '',
                                        },
                                    ],
                                },
                            ],
                }))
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
                                marketerPesticides: [
                                    {
                                        pesticidesOption: '',
                                        pesticidesCategory: '',
                                        name: '',
                                        tradeName: '',
                                        cibrcRegistrationNo: '',
                                    },
                                ],
                            },
                        ],
                    },
                ];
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
                mainManufacturingUnitWithinAp: {
                    ...form.getValues('licenseData')?.manufactureUnitDetail,
                    firmName: manufactureUnitDetailsData?.firmName || '',
                    firmStatus: manufactureUnitDetailsData?.firmStatus || '',
                    name: manufactureUnitDetailsData?.name || '',
                    manufactureAddress: {
                        ...form.getValues('licenseData')?.manufactureUnitDetail?.manufactureAddress,
                        doorNo: manufactureUnitDetailsData?.manufactureAddress?.doorNo || '',
                        location: manufactureUnitDetailsData?.manufactureAddress?.location || '',
                        district: manufactureUnitDetailsData?.manufactureAddress?.district || '',
                        subDivision: manufactureUnitDetailsData?.manufactureAddress?.subDivision || '',
                        mmc: manufactureUnitDetailsData?.manufactureAddress?.mmc || '',
                        vtc: manufactureUnitDetailsData?.manufactureAddress?.vtc || '',
                        pinCode: manufactureUnitDetailsData?.manufactureAddress?.pinCode || '',
                        state: manufactureUnitDetailsData?.manufactureAddress?.state || '',
                    },
                    pesticides:
                        manufactureUnitDetailsData?.pesticides && manufactureUnitDetailsData.pesticides?.length > 0
                            ? manufactureUnitDetailsData.pesticides
                            : [
                                {
                                    name: '',
                                    tradeName: '',
                                    cibrcRegistrationNo: '',
                                    pesticidesOption: '',
                                    pesticidesCategory: '',
                                },
                            ],
                },
                manufacturingUnitWithinAp:
                    ownManufactureUnitDetailsData?.length > 0
                        ? ownManufactureUnitDetailsData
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
                manufacturingUnitsOtherThanAp:
                    otherManufactureUnitDetailsData?.length > 0
                        ? otherManufactureUnitDetailsData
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
                coMarketingbyOthersManufacturingUnit:
                    coMarketingManufactureUnitDetailsData?.length > 0
                        ? coMarketingManufactureUnitDetailsData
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
                            },
                        ],
                chemistQualification:
                    chemistData && chemistData.length > 0
                        ? chemistData
                        : [
                            {
                                name: '',
                                fatherName: '',
                                qualification: '',
                                designation: '',
                                postalAddress: '',
                                mobileNumber: '',
                                manufactureUnit: '',
                                aadhaar: '',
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
                                subDivision: '',
                                mmc: '',
                                vtc: '',
                                pinCode: '',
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
                isDristubutorExists: isDristubutorExists,
                distributors: isDristubutorExists === true && distributorsData.length > 0  ? distributorsData : [],
            },
        });
    }, [legacyApplication.licenseData, form]);

    // Inside MarketingByOthersLegacy component

    // (legacyApplication.licenseData as ApPesticideMarketingOwnProductsFormData).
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

    const distributorsWatch = watch('licenseData.distributors') || [];
    const distributorsIndex = distributorsWatch.length - 1;
    const distributorsEntry = distributorsWatch[distributorsIndex] || {};
    const isdistributorsEntryValid =
        !!distributorsEntry.distributorName?.trim() &&
        !!distributorsEntry.sourceAddress?.trim() &&
        !!distributorsEntry.licenseNo?.trim() &&
        !!distributorsEntry.validity?.trim() &&
        !!distributorsEntry.addressPremises?.trim() &&
        !!distributorsEntry.districtsForSupply;
    const isCoMarketing = watch('licenseData.marketerDetails.isCoMarketing');
    const isDristubutorExists = watch('licenseData.isDristubutorExists');
    
    useEffect(() => {
        if (isDristubutorExists === false) {
            // Clear the distributors array from the form
            form.setValue('licenseData.distributors', undefined);
            form.unregister('licenseData.distributors'); // Remove from form state
        }
    }, [isDristubutorExists, form]);

    const ownUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.manufacturingUnitWithinAp',
        }) || [];

    // const trade = () =>{
    //     const marketer = Array.isArray(ownUnits?.marketerPesticidesDetails)
    // }

    const otherUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.manufacturingUnitsOtherThanAp',
        }) || [];

    const coMarketingUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.coMarketingbyOthersManufacturingUnit',
        }) || [];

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
        }, 5000),
        [legacyApplication, id, accessToken]
    );

    useEffect(() => {
        const subscription = watch((value, { name }) => {
            ownUnits.map((unit: any, index: number) => {
                if (name?.startsWith(`licenseData.manufacturingUnitWithinAp.${index}.pesticides`)) {
                    debouncedSubmitLegacy(value);
                }
            });
            otherUnits.map((unit: any, index: number) => {
                if (name?.startsWith(`licenseData.manufacturingUnitsOtherThanAp.${index}.pesticides`)) {
                    debouncedSubmitLegacy(value);
                }
            });
            coMarketingUnits.map((unit: any, index: number) => {
                if (name?.startsWith(`licenseData.coMarketingbyOthersManufacturingUnit.${index}.pesticides`)) {
                    debouncedSubmitLegacy(value);
                }
            });
        });
        return () => subscription.unsubscribe();
    }, [watch, debouncedSubmitLegacy]);

    const handleErrors = (errors: unknown) => {
        console.log('errors in legacy applicant', errors);
    };

    const manufacturingUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.manufacturingUnitWithinAp',
        }) || [];

    const otherManufacturingUnits =
        useWatch({
            control: form.control,
            name: 'licenseData.manufacturingUnitsOtherThanAp',
        }) || [];

    const [getPesticide, setPesticideValue] = useState<DropdownItem[]>([]);

    const docURL = form.watch('documentUpload');
    useEffect(() => {
        setFileName(docURL?.url);
    }, [docURL]);

    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const [getCropValue, setDistrictValue] = useState<DropdownItem[]>([]);

    const handleCropChange = (selectedValue: string[]) => {
        const filteredDistricts = districtData.filter((item) => selectedValue.includes(item.value));
        setDistrictValue(filteredDistricts);
    };
    const handleBack = () => {
        router.push(`/legacy-data`);
    };

    const saleAddressWatch = watch('licenseData.saleAddress') || [];
    const saleAddressIndex = saleAddressWatch.length - 1;
    const saleAddressEntry = saleAddressWatch[saleAddressIndex] || {};
    const isSaleAddressEntryValid =
        saleAddressEntry.doorNo?.trim() &&
        saleAddressEntry.location?.trim() &&
        saleAddressEntry.district?.trim() &&
        saleAddressEntry.mmc?.trim() &&
        saleAddressEntry.vtc?.trim() &&
        saleAddressEntry.pinCode?.length === 6;

    const chemistQualifications = watch('licenseData.chemistQualification') || [];

    const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
        // Use a Map or Set of objects to store unique firmName and address pairs
        const firmData = new Map<string, { firmName: string; licenseNo: string }>();
        // Add non-empty firmNames and addresses from ownUnits
        ownUnits.forEach((unit: { firmName: string; licenseNo: string }) => {
            if (unit.firmName && unit.firmName.trim() !== '' && unit.licenseNo && unit.licenseNo.trim() !== '') {
                firmData.set(unit.firmName, {
                    firmName: unit.firmName,
                    licenseNo: unit.licenseNo,
                });
            }
        });
        otherUnits.forEach((unit: { firmName: string; licenseNo: string }) => {
            if (unit.firmName && unit.firmName.trim() !== '' && unit.licenseNo && unit.licenseNo.trim() !== '') {
                firmData.set(unit.firmName, {
                    firmName: unit.firmName,
                    licenseNo: unit.licenseNo,
                });
            }
        });
        coMarketingUnits.forEach((unit: { firmName: string; licenseNo: string }) => {
            if (unit.firmName && unit.firmName.trim() !== '' && unit.licenseNo && unit.licenseNo.trim() !== '') {
                firmData.set(unit.firmName, {
                    firmName: unit.firmName,
                    licenseNo: unit.licenseNo,
                });
            }
        });
        // Add non-empty selected units from chemistQualifications
        chemistQualifications.forEach((chemist: any) => {
            const unit = chemist.manufactureUnit;
            const licenseNo = chemist.manufactureUnitAddress; // Adjust based on your data structure
            if (unit && unit.trim() !== '' && licenseNo && licenseNo.trim() !== '') {
                firmData.set(unit, {
                    firmName: unit,
                    licenseNo: licenseNo,
                });
            }
        });

        // Convert to DropdownItem array
        return Array.from(firmData.values()).map(({ firmName, licenseNo }) => ({
            value: `${firmName} (${licenseNo})`, // Use firmName as the value (or a unique identifier if needed)
            label: `${firmName} - ${licenseNo}`, // Display both in the dropdown
        }));
    }, [ownUnits, otherUnits, coMarketingUnits, chemistQualifications]);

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
                await updateLegacyPesticides(id, updatedData, accessToken,false);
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
        console.log('updatedData', updatedData);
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
                    <span className="text-[#0B5F72]">Pesticide Marketing Legacy data of Own Products - Other Marketers </span>
                    <span className="text-[#45B75F]">{legacyApplication.licenseNumber || ''}</span>
                </Text>
            </div>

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
                                        name="licenseData.mainManufacturingUnitWithinAp.firmName"
                                        label="Firm Name"
                                        placeholder="Firm Name"
                                        maxLength={50}
                                        disable={disabled}
                                    />
                                    <OlmsDropdownField
                                        control={form.control}
                                        name="licenseData.mainManufacturingUnitWithinAp.firmStatus"
                                        label="Firm Status"
                                        items={PesticidesFirmTypes}
                                        placeholder="Firm Status"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name="licenseData.mainManufacturingUnitWithinAp.name"
                                        label="Name Of Manufacturer"
                                        placeholder="Name Of Manufacturer"
                                        maxLength={35}
                                    />
                                </div>
                                <AddressComponents
                                    namePrefix="licenseData.mainManufacturingUnitWithinAp.manufactureAddress"
                                    control={form.control}
                                    isTextFields={true}
                                    isState={true}
                                />

                                <div>
                                    <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                                        Manufacturing unit(s) details
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <div className="w-full">
                                        <MarketingManufacturingUnitDetailsLegacy
                                            form={form}
                                            namePrefix="licenseData.manufacturingUnitWithinAp"
                                            headingText="Self Manufacturing unit address in AP"
                                            text="Own Manufacturing Unit"
                                            keyProp="manufacturingUnitWithinAp"
                                        />
                                    </div>

                                    <div className="w-full">
                                        <MarketingManufacturingUnitDetailsLegacy
                                            form={form}
                                            namePrefix="licenseData.manufacturingUnitsOtherThanAp"
                                            headingText="Self Manufacturing unit address in other than AP"
                                            text="Other Manufacturing Unit"
                                            keyProp="manufacturingUnitsOtherThanAp"
                                        />
                                    </div>

                                    <div className="w-full">
                                        <MarketingManufacturingUnitDetailsLegacy
                                            form={form}
                                            namePrefix="licenseData.coMarketingbyOthersManufacturingUnit"
                                            headingText="Other Manufacturing unit address (Co-Marketing)(optional)"
                                            text=" Co-Marketing Manufacturing Unit"
                                            keyProp="coMarketingbyOthersManufacturingUnit"
                                        />
                                    </div>
                                </div>

                                <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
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
                                    {Array.isArray(ownUnits) &&
                                        ownUnits.map((unit, index) => {
                                            const namePrefix = `licenseData.manufacturingUnitWithinAp.${index}.pesticides`;

                                            return (
                                                <div className="w-full" key={`own-pesticide-${index}`}>
                                                    <PesticidesDetailsLegacy
                                                        namePrefix={namePrefix}
                                                        form={form}
                                                        headingText={`Pesticides for ${unit?.firmName && unit?.licenseNo
                                                            ? `${unit.firmName} - ${unit.licenseNo}`
                                                            : `Self Manufacturing Unit ${index + 1}`
                                                            } (AP)`}
                                                        keyProp={`own-pesticides-${index}`}
                                                        isAgreementField={true}
                                                    />
                                                </div>
                                            );
                                        })}

                                    {Array.isArray(otherUnits) &&
                                        otherUnits.map((unit, index) => (
                                            <div className="w-full" key={`other-pesticide-${index}`}>
                                                <PesticidesDetailsLegacy
                                                    namePrefix={`licenseData.manufacturingUnitsOtherThanAp.${index}.pesticides`}
                                                    form={form}
                                                    headingText={`Pesticides for ${unit?.firmName && unit?.licenseNo
                                                        ? `${unit.firmName} - ${unit.licenseNo}`
                                                        : `Other Manufacturing Unit ${index + 1}`
                                                        } other than AP`}
                                                    keyProp={`other-pesticides-${index}`}
                                                    isAgreementField={true}
                                                />
                                            </div>
                                        ))}

                                    {Array.isArray(coMarketingUnits) &&
                                        coMarketingUnits.map((unit, index) => (
                                            <div className="w-full" key={`co-pesticide-${index}`}>
                                                <PesticidesDetailsLegacy
                                                    namePrefix={`licenseData.coMarketingbyOthersManufacturingUnit.${index}.pesticides`}
                                                    form={form}
                                                    headingText={`Pesticides for ${unit?.firmName && unit?.licenseNo
                                                        ? `${unit.firmName} - ${unit.licenseNo}`
                                                        : `Co-Marketing Unit ${index + 1}`
                                                        } (Co-Marketing)`}
                                                    keyProp={`co-pesticides-${index}`}
                                                    isAgreementField={false}
                                                />
                                            </div>
                                        ))}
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
                                                    Chemist {index + 1}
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
                                {/* <LegacyResponsiblePerson
                  form={form}
                  name="licenseData.responsibleQualityPerson"
                  title="Responsible for Quality Control"
                /> */}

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
                                <div className="mb-6">
                                    <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                                        Marketer Details
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                </div>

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
                                                    namePrefix={`licenseData.manufacturingUnitWithinAp.${index}.marketerPesticidesDetails`}
                                                    form={form}
                                                    headingText={'Add Marketers'}
                                                    keyProp={`Marketing-pesticides-${index}`}
                                                    isAgreementField={true}
                                                />
                                                {Array.isArray(unit?.marketerPesticidesDetails) &&
                                                    unit.marketerPesticidesDetails.map((detail: any, detailIndex: any) => (
                                                        <div key={`Marketing-pesticides-${index}-${detailIndex}`}>
                                                            <MarketerTradeNameLegacy
                                                                namePrefix={`licenseData.manufacturingUnitWithinAp.${index}.marketerPesticidesDetails.${detailIndex}.selectedMarketerPesticides`}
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

                                {Array.isArray(otherUnits) &&
                                    otherUnits.map((unit, index) => {
                                        // Filter pesticides for the current manufacturing unit
                                        const unitPesticides: DropdownItem[] = Array.isArray(unit.pesticides)
                                            ? unit.pesticides.map((pesticide: { name: any }, pesticideIndex: number) => ({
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
                                                    {unit.firmName} - {unit.licenseNo} (Other than AP)
                                                </Text>
                                                <MarketerDetailsLegacy
                                                    namePrefix={`licenseData.manufacturingUnitsOtherThanAp.${index}.marketerPesticidesDetails`}
                                                    form={form}
                                                    headingText={'Add Marketers'}
                                                    keyProp={`Marketing-pesticides-${index}`}
                                                    isAgreementField={true}
                                                />
                                                {Array.isArray(unit?.marketerPesticidesDetails) &&
                                                    unit.marketerPesticidesDetails.map((detail: any, detailIndex: any) => (
                                                        <div key={`Marketing-pesticides-${index}-${detailIndex}`}>
                                                            <MarketerTradeNameLegacy
                                                                namePrefix={`licenseData.manufacturingUnitsOtherThanAp.${index}.marketerPesticidesDetails.${detailIndex}.selectedMarketerPesticides`}                                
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
                                                    AdressPremises: '',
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
                            {/* {isSubmit !== "submit" && ( */}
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
