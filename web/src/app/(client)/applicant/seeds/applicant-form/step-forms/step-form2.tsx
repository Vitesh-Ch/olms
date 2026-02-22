import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import DynamicArrayInput from '../../../../../../components/shared/dynamic-array-input';
import { Text } from '@/components/ui/typography';
import { AddressComponents } from '@/components/addressFields';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { convictedDetailsSchema } from '@/sharedvalidation/schemas';
import { FirmTypes, Roles } from '@/components/utils/dropdown-options';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { ConvictedDetails } from '@/sharedinterfaces/additionalInterfaces/convicted.interface';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { booleanValidation, firmDetailsSchema } from '@/sharedvalidation/validation-schema';
import { z } from 'zod';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { FirmCapacity } from '@/sharedutilities/enum/firmCapacity';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { ProcessingAddressDetails, ProcessingType } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { DatePickerViews } from '@/components/DatePicker';
import { Checkbox } from '@/components/ui/checkbox';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';

const dateValidation = (name: string) =>
    z.preprocess(
        (val) => (typeof val === 'string' && val.trim() !== '' ? new Date(val) : val),
        z
            .union([z.date({ invalid_type_error: `${name} is required` }), z.literal(undefined), z.literal(null)])
            .refine((val) => val !== undefined, { message: `${name} is required` })
    );

const addressSchema = (isOutsideAp: boolean, isProcessingTypeRequired: boolean = true) =>
    z
        .object({
            doorNo: z.string().optional(),
            location: z.string().optional(),
            vtc: z.string().optional(),
            mmc: z.string().optional(),
            district: z.string().optional(),
            pinCode: z.string().optional(),
            coordinates: z.string().optional(),
            subDivision: z.string().optional(),
            state: z.string().optional(),
            isOutsideAp: isOutsideAp ? booleanValidation('Is Outside AP') : z.any().optional(),
            processingType: isProcessingTypeRequired ? z.nativeEnum(ProcessingType).optional() : z.any().optional(),
            dateOfProcessing: dateValidation('Date of Processing').optional(),
        })
        .superRefine((data, ctx) => {
            if (data.isOutsideAp !== true) {
                if (!data.doorNo?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Door number is required',
                        path: ['doorNo'],
                    });
                }
                if (!data.location?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Location is required',
                        path: ['location'],
                    });
                }
                if (!data.vtc?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'VTC is required',
                        path: ['vtc'],
                    });
                }
                if (!data.mmc?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'MMC is required',
                        path: ['mmc'],
                    });
                }
                if (!data.district?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'District is required',
                        path: ['district'],
                    });
                }
                if (!data.subDivision?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Subdivision is required',
                        path: ['subDivision'],
                    });
                }
                if (!data.coordinates?.trim()) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Coordinates are required',
                        path: ['coordinates'],
                    });
                }
                if (!data.pinCode || data.pinCode.length !== 6) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Pincode must be exactly 6 digits',
                        path: ['pinCode'],
                    });
                }
                if (!data.processingType && isProcessingTypeRequired) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Processing type is required',
                        path: ['processingType'],
                    });
                }
                if (data.processingType === ProcessingType.RENTED && !data.dateOfProcessing) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Date of Processing is required',
                        path: ['dateOfProcessing'],
                    });
                }
            }
        });

const processingAddressesSchema = z
    .object({
        address: addressSchema(true, false),
        processingTypeDetails: z.object({
            type: z.string().optional(),
            apsscaNumber: z.string().optional(),
            validityDate: dateValidation('Validity').optional(),
        }),
    })
    .superRefine((data, ctx) => {
        if (data.address.isOutsideAp === false) {
            if (!data.processingTypeDetails.type?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Type is required',
                    path: ['processingTypeDetails', 'type'],
                });
            }
            if (!data.processingTypeDetails.apsscaNumber?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'APSSCA Number is required',
                    path: ['processingTypeDetails', 'apsscaNumber'],
                });
            }
            if (!data.processingTypeDetails.validityDate) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Validity date is required',
                    path: ['processingTypeDetails', 'validityDate'],
                });
            }
        }
    });

const stepTwoValidationsSchema = z.object({
    firmDetails: firmDetailsSchema,
    saleAddress: addressSchema(false),
    storageAddresses: z.array(addressSchema(false)),
    convictedDetails: convictedDetailsSchema,
});

const stepTwoStateValidationsSchema = z.object({
    firmDetails: firmDetailsSchema,
    saleAddress: addressSchema(false),
    storageAddresses: z.array(addressSchema(false)),
    convictedDetails: convictedDetailsSchema,
    processingAddresses: z.array(processingAddressesSchema),
});

export function StepForm2({
    onNext,
    onPrevious,
    selectedType,
    applicationData,
}: {
    onNext: (
        data:
            | Partial<SeedsDistrictFormData>
            | Partial<SeedsStateNotifiedFormData>
            | Partial<SeedsStateNonNotifiedFormData>
            | Partial<SeedsStateBothFormData>
    ) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData:
        | SeedsDistrictApplication
        | SeedsStateNotifiedApplication
        | SeedsStateNonNotifiedApplication
        | SeedsStateBothApplication;
}) {
    const selectedSchema = selectedType !== 'district' ? stepTwoStateValidationsSchema : stepTwoValidationsSchema;
    const form = useForm({
        resolver: zodResolver(selectedSchema),
        mode: 'all',
        defaultValues: {
            firmDetails: {
                firmName: '',
                firmType: '',
                firmCapacity: '',
                emailID: '',
                otherCapacity: '',
            },
            saleAddress: {
                doorNo: '',
                location: '',
                vtc: '',
                mmc: '',
                district: '',
                pinCode: '',
                coordinates: '',
                subDivision: '',
                state: 'Andhra Pradesh',
                isOutsideAp: false,
                processingType: ProcessingType.OWN,
                dateOfProcessing: undefined,
            },
            storageAddresses: [
                {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                    coordinates: '',
                    subDivision: '',
                    state: 'Andhra Pradesh',
                    isOutsideAp: false,
                    processingType: ProcessingType.OWN,
                    dateOfProcessing: undefined,
                },
            ],
            convictedDetails: {
                isConvicted: false,
                convictedDescription: '',
                convictedDocs: {} as Document,
            },
            ...(selectedType !== 'district' && {
                processingAddresses: [
                    {
                        address: {
                            doorNo: '',
                            location: '',
                            vtc: '',
                            mmc: '',
                            district: '',
                            pinCode: '',
                            coordinates: '',
                            subDivision: '',
                            state: 'Andhra Pradesh',
                            isOutsideAp: false,
                        },
                        processingTypeDetails: {
                            type: undefined,
                            apsscaNumber: '',
                            validityDate: undefined,
                        },
                    },
                ],
            }),
        },
    });

    const {
        handleSubmit,
        control,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = form;
    const convictionStatus = watch('convictedDetails.isConvicted');
    const { data } = useSession();
    const { id } = useParams<{ id: string }>();

    const [copyFromSaleToStorage, setCopyFromSaleToStorage] = useState<boolean[]>([]);
    const [copyFromSaleToProcessing, setCopyFromSaleToProcessing] = useState<boolean[]>([]);
    const [copyFromStorageToProcessing, setCopyFromStorageToProcessing] = useState(false);

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            const updatedStorageAddresses = applicationData.formData.storageAddresses?.length
                ? applicationData.formData.storageAddresses.map((addr) => ({
                      doorNo: addr.doorNo || addr?.doorNo || '',
                      location: addr.location || addr?.location || '',
                      vtc: addr.vtc || addr?.vtc || '',
                      mmc: addr.mmc || addr?.mmc || '',
                      subDivision: addr.subDivision || addr?.subDivision || '',
                      district: addr.district || addr?.district || '',
                      pinCode: addr.pinCode || addr?.pinCode || '',
                      coordinates: addr.coordinates || addr?.coordinates || '',
                      state: addr.state || addr?.state || 'Andhra Pradesh',
                      isOutsideAp: addr.isOutsideAp ?? addr?.isOutsideAp ?? false,
                      processingType: addr.processingType || ProcessingType.OWN,
                      dateOfProcessing: addr.dateOfProcessing || undefined,
                  }))
                : [
                      {
                          doorNo: '',
                          location: '',
                          vtc: '',
                          mmc: '',
                          subDivision: '',
                          district: '',
                          pinCode: '',
                          coordinates: '',
                          state: 'Andhra Pradesh',
                          isOutsideAp: false,
                          processingType: ProcessingType.OWN,
                          dateOfProcessing: undefined,
                      },
                  ];

            reset({
                firmDetails: {
                    firmName:
                        applicationData.formData.applicantDetails?.companyName ||
                        applicationData.formData.firmDetails?.firmName ||
                        '',
                    firmType: applicationData.formData.firmDetails?.firmType || '',
                    firmCapacity: applicationData.formData.firmDetails?.firmCapacity || '',
                    emailID: applicationData.formData.firmDetails?.emailID || '',
                    otherCapacity: applicationData.formData.firmDetails?.otherCapacity || '',
                },
                saleAddress: {
                    ...applicationData.formData.saleAddress,
                    doorNo: applicationData.formData.saleAddress?.doorNo || '',
                    location: applicationData.formData.saleAddress?.location || '',
                    vtc: applicationData.formData.saleAddress?.vtc || '',
                    mmc: applicationData.formData.saleAddress?.mmc || '',
                    district: applicationData.formData.saleAddress?.district || '',
                    pinCode: applicationData.formData.saleAddress?.pinCode || '',
                    coordinates: applicationData.formData.saleAddress?.coordinates || '',
                    subDivision: applicationData.formData.saleAddress?.subDivision || '',
                    state: applicationData.formData.saleAddress?.state || 'Andhra Pradesh',
                    isOutsideAp: applicationData.formData.saleAddress?.isOutsideAp ?? false,
                    processingType: applicationData.formData.saleAddress?.processingType || ProcessingType.OWN,
                    dateOfProcessing: applicationData.formData.saleAddress?.dateOfProcessing ?? undefined,
                },
                storageAddresses: updatedStorageAddresses,
                convictedDetails: {
                    isConvicted: applicationData.formData.convictedDetails?.isConvicted ?? false,
                    convictedDescription: applicationData.formData.convictedDetails?.convictedDescription || '',
                    convictedDocs: applicationData.formData.convictedDetails?.convictedDocs,
                },
                ...(selectedType !== 'district' && {
                    processingAddresses:
                        (
                            applicationData.formData as
                                | SeedsStateNotifiedFormData
                                | SeedsStateNonNotifiedFormData
                                | SeedsStateBothFormData
                        ).processingAddresses?.length > 0
                            ? (
                                  applicationData.formData as
                                      | SeedsStateNotifiedFormData
                                      | SeedsStateNonNotifiedFormData
                                      | SeedsStateBothFormData
                              ).processingAddresses.map((procAddr) => ({
                                  address: {
                                      doorNo: procAddr.address?.doorNo || '',
                                      location: procAddr.address?.location || '',
                                      vtc: procAddr.address?.vtc || '',
                                      mmc: procAddr.address?.mmc || '',
                                      district: procAddr.address?.district || '',
                                      pinCode: procAddr.address?.pinCode || '',
                                      coordinates: procAddr.address?.coordinates || '',
                                      subDivision: procAddr.address?.subDivision || '',
                                      state: procAddr.address?.state || 'Andhra Pradesh',
                                      isOutsideAp: procAddr.address?.isOutsideAp ?? false,
                                  },
                                  processingTypeDetails: {
                                      type: procAddr.processingTypeDetails?.type || undefined,
                                      apsscaNumber: procAddr.processingTypeDetails?.apsscaNumber || '',
                                      validityDate: procAddr.processingTypeDetails?.validityDate || undefined,
                                  },
                              }))
                            : [
                                  {
                                      address: {
                                          doorNo: '',
                                          location: '',
                                          vtc: '',
                                          mmc: '',
                                          district: '',
                                          pinCode: '',
                                          coordinates: '',
                                          subDivision: '',
                                          state: 'Andhra Pradesh',
                                          isOutsideAp: false,
                                          processingType: ProcessingType.OWN,
                                          dateOfProcessing: undefined,
                                      },
                                      processingTypeDetails: {
                                          type: undefined,
                                          apsscaNumber: '',
                                          validityDate: undefined,
                                      },
                                  },
                              ],
                }),
            });

            const saleAddress = applicationData.formData?.saleAddress;
            const storageAddresses = applicationData.formData?.storageAddresses || [];
            const processingAddresses = (
                applicationData.formData as SeedsStateNotifiedFormData | SeedsStateNonNotifiedFormData | SeedsStateBothFormData
            )?.processingAddresses?.[0]?.address;

            const removeIgnoredFields = (address: any) => {
                const { state, isOutsideAp, processingType, dateOfProcessing, ...rest } = address || {};
                return rest;
            };

            const isSaleFieldsValid =
                saleAddress?.doorNo &&
                saleAddress?.location &&
                saleAddress?.vtc &&
                saleAddress?.mmc &&
                saleAddress?.district &&
                saleAddress?.pinCode &&
                saleAddress?.subDivision;
            const isStorageFieldsValid =
                storageAddresses &&
                storageAddresses[0]?.doorNo &&
                storageAddresses[0]?.location &&
                storageAddresses[0]?.vtc &&
                storageAddresses[0]?.mmc &&
                storageAddresses[0]?.district &&
                storageAddresses[0]?.pinCode &&
                storageAddresses[0]?.subDivision;
            const isProcessFieldsValid =
                processingAddresses &&
                processingAddresses?.doorNo &&
                processingAddresses?.location &&
                processingAddresses?.vtc &&
                processingAddresses?.mmc &&
                processingAddresses?.district &&
                processingAddresses?.pinCode &&
                processingAddresses?.subDivision;

            if (saleAddress && storageAddresses.length > 0 && isSaleFieldsValid && isStorageFieldsValid) {
                const saleAddressWithoutIgnored = removeIgnoredFields(saleAddress);
                const storageAddressWithoutIgnored = removeIgnoredFields(storageAddresses[0]);
                const isSaleToStorageSame =
                    JSON.stringify(saleAddressWithoutIgnored) === JSON.stringify(storageAddressWithoutIgnored);
                setCopyFromSaleToStorage([isSaleToStorageSame]);
            }

            if (
                (applicationData.formData as SeedsStateNotifiedFormData | SeedsStateNonNotifiedFormData | SeedsStateBothFormData)
                    ?.processingAddresses &&
                isSaleFieldsValid &&
                isProcessFieldsValid
            ) {
                const saleAddressWithoutIgnored = removeIgnoredFields(saleAddress);
                const processingAddressWithoutIgnored = removeIgnoredFields(processingAddresses);
                const isSaleToProcessSame =
                    JSON.stringify(saleAddressWithoutIgnored) === JSON.stringify(processingAddressWithoutIgnored);
                setCopyFromSaleToProcessing([isSaleToProcessSame]);
            }

            if (
                (applicationData.formData as SeedsStateNotifiedFormData | SeedsStateNonNotifiedFormData | SeedsStateBothFormData)
                    ?.processingAddresses &&
                isStorageFieldsValid &&
                isProcessFieldsValid
            ) {
                const processingAddressWithoutIgnored = removeIgnoredFields(processingAddresses);
                const storageAddressWithoutIgnored = removeIgnoredFields(storageAddresses[0]);
                const isStorageToProcessSame =
                    JSON.stringify(storageAddressWithoutIgnored) === JSON.stringify(processingAddressWithoutIgnored);
                setCopyFromStorageToProcessing(isStorageToProcessSame);
            }
        }
    }, [applicationData, selectedType, reset]);

    const processingAddresses = selectedType !== 'district' ? watch('processingAddresses') || [] : [];
    const saleAddress = watch('saleAddress') || {};
    const storageAddresses = watch('storageAddresses') || [];
    const lastStorageIndex = storageAddresses.length - 1;
    const lastStorageEntry = storageAddresses[lastStorageIndex] || {};

    const isLastStorageEntryValid =
        lastStorageEntry.isOutsideAp ||
        (lastStorageEntry.doorNo?.trim() &&
            lastStorageEntry.location?.trim() &&
            lastStorageEntry.vtc?.trim() &&
            lastStorageEntry.mmc?.trim() &&
            lastStorageEntry.district?.trim() &&
            lastStorageEntry.subDivision?.trim() &&
            lastStorageEntry.coordinates?.trim() &&
            lastStorageEntry.pinCode?.length === 6 &&
            lastStorageEntry.processingType &&
            (lastStorageEntry.processingType !== ProcessingType.RENTED || lastStorageEntry.dateOfProcessing));

    const lastProcessingIndex = processingAddresses.length - 1;
    const lastProcessingEntry = processingAddresses[lastProcessingIndex] || {};
    const isLastProcessingEntryValid =
        lastProcessingEntry.address?.isOutsideAp ||
        (lastProcessingEntry.address?.doorNo?.trim() &&
            lastProcessingEntry.address?.location?.trim() &&
            lastProcessingEntry.address?.vtc?.trim() &&
            lastProcessingEntry.address?.mmc?.trim() &&
            lastProcessingEntry.address?.district?.trim() &&
            lastProcessingEntry.address?.subDivision?.trim() &&
            lastProcessingEntry.address?.coordinates?.trim() &&
            lastProcessingEntry.address?.pinCode?.length === 6 &&
            lastProcessingEntry.processingTypeDetails?.type &&
            lastProcessingEntry.processingTypeDetails?.apsscaNumber?.trim() &&
            lastProcessingEntry.processingTypeDetails?.validityDate &&
            (lastProcessingEntry.address?.processingType !== ProcessingType.RENTED ||
                lastProcessingEntry.address?.dateOfProcessing));

    const capacityValue = watch('firmDetails.firmCapacity');

    useEffect(() => {
       if(!applicationData) { 
            setValue('firmDetails.otherCapacity', '', { shouldValidate: true });
        }
    }, [capacityValue, setValue]);

    const options = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Custom', value: ProcessingType.CUSTOM },
    ];

    const ownANDrented = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Rented', value: ProcessingType.RENTED },
    ];

    const onSubmit = (
        data:
            | Partial<SeedsDistrictFormData>
            | Partial<SeedsStateNotifiedFormData>
            | Partial<SeedsStateNonNotifiedFormData>
            | Partial<SeedsStateBothFormData>
    ) => {
        if (!data.convictedDetails?.isConvicted) {
            data.convictedDetails = {
                isConvicted: false,
                convictedDescription: undefined,
                convictedDocs: undefined,
            };
        }
        if (data.saleAddress?.processingType === ProcessingType.OWN) {
            if (data.saleAddress) {
                data.saleAddress.dateOfProcessing = undefined;
            }
        }

        if (data.storageAddresses && data.storageAddresses?.length > 0) {
            data.storageAddresses = data.storageAddresses.map((address) => {
                if (address.processingType === ProcessingType.OWN) {
                    address.dateOfProcessing = undefined;
                }
                return address;
            });
        }
        console.log('data in step 2', data);
        onNext(data);
    };

    const onErrors = (errors: unknown) => {
        console.log('errors in second step', errors);
    };

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof ConvictedDetails) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`convictedDetails.convictedDocs`);
            form.setValue(`convictedDetails.convictedDocs`, uploadedDoc as Document);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof ConvictedDetails) => {
        await handleFileRemove(form, `convictedDetails.convictedDocs`, docUrl, id, applicationData);
        form.setValue(`convictedDetails.convictedDocs`, {} as Document);
    };

    const handleCopyFromSaleAddress = (index: number, target: 'storage' | 'processing', checked: boolean) => {
        if (checked && saleAddress) {
            const newAddress = {
                ...saleAddress,
                state: 'Andhra Pradesh',
                isOutsideAp: false,
                processingType: ProcessingType.OWN,
                dateOfProcessing: undefined,
            };
            if (target === 'storage') {
                setValue(`storageAddresses.${index}`, newAddress, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setCopyFromSaleToStorage((prev) => {
                    const newState = [...prev];
                    newState[index] = true;
                    return newState;
                });
            } else if (target === 'processing') {
                setValue(`processingAddresses.${index}.address`, newAddress, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(
                    `processingAddresses.${index}.processingTypeDetails`,
                    {
                        type: undefined,
                        apsscaNumber: '',
                        validityDate: null,
                    },
                    {
                        shouldValidate: true,
                        shouldDirty: true,
                    }
                );
                setCopyFromSaleToProcessing((prev) => {
                    const newState = [...prev];
                    newState[index] = true;
                    return newState;
                });
            }
        } else {
            const emptyAddress = {
                doorNo: '',
                location: '',
                vtc: '',
                mmc: '',
                district: '',
                pinCode: '',
                coordinates: '',
                subDivision: '',
                state: 'Andhra Pradesh',
                isOutsideAp: false,
                processingType: ProcessingType.OWN,
                dateOfProcessing: undefined,
            };
            if (target === 'storage') {
                setValue(`storageAddresses.${index}`, emptyAddress, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setCopyFromSaleToStorage((prev) => {
                    const newState = [...prev];
                    newState[index] = false;
                    return newState;
                });
            } else if (target === 'processing') {
                setValue(`processingAddresses.${index}.address`, emptyAddress, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(
                    `processingAddresses.${index}.processingTypeDetails`,
                    {
                        type: undefined,
                        apsscaNumber: '',
                        validityDate: null,
                    },
                    {
                        shouldValidate: true,
                        shouldDirty: true,
                    }
                );
                setCopyFromSaleToProcessing((prev) => {
                    const newState = [...prev];
                    newState[index] = false;
                    return newState;
                });
            }
        }
    };

    const handleCopyFromStorageAddress = (checked: boolean) => {
        if (checked && storageAddresses.length > 0) {
            const storageAddress = storageAddresses[0];
            setValue(
                'processingAddresses.0.address',
                {
                    ...storageAddress,
                    dateOfProcessing: undefined,
                },
                {
                    shouldValidate: true,
                    shouldDirty: true,
                }
            );
            setCopyFromStorageToProcessing(true);
        } else {
            setValue(
                'processingAddresses.0.address',
                {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                    coordinates: '',
                    subDivision: '',
                    state: 'Andhra Pradesh',
                    isOutsideAp: false,
                    processingType: ProcessingType.OWN,
                    dateOfProcessing: undefined,
                },
                { shouldValidate: true, shouldDirty: true }
            );
            setValue(
                'processingAddresses.0.processingTypeDetails',
                {
                    type: undefined,
                    apsscaNumber: '',
                    validityDate: undefined,
                },
                { shouldValidate: true, shouldDirty: true }
            );
            setCopyFromStorageToProcessing(false);
            form.trigger('processingAddresses');
        }
    };

    useEffect(() => {
        processingAddresses?.forEach((_: ProcessingAddressDetails, index: number) => {
            const isOutsideAp = watch(`processingAddresses.${index}.address.isOutsideAp`);
            if (isOutsideAp === true) {
                setValue(`processingAddresses.${index}.address.doorNo`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.location`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.vtc`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.mmc`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.district`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.subDivision`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.pinCode`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.coordinates`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.address.state`, '', { shouldValidate: true, shouldDirty: true });
                setValue(`processingAddresses.${index}.processingTypeDetails.type`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`processingAddresses.${index}.processingTypeDetails.apsscaNumber`, '', {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`processingAddresses.${index}.processingTypeDetails.validityDate`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`processingAddresses.${index}.address.dateOfProcessing`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            } else if (isOutsideAp === false) {
                setValue(`processingAddresses.${index}.address.state`, 'Andhra Pradesh', {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            }
        });
    }, [
        processingAddresses
            ?.map((_: ProcessingAddressDetails, index: number) => watch(`processingAddresses.${index}.address.isOutsideAp`))
            .join(','),
        setValue,
        watch,
    ]);

    return (
        <FormProvider {...form}>
            <div>
                <form onSubmit={handleSubmit(onSubmit, onErrors)} className="mt-6 mb-12">
                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
                        Firm Details <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
                        <div>
                            <OlmsFormInput
                                control={control}
                                name="firmDetails.firmName"
                                label="Firm Name"
                                placeholder="Name of the Firm"
                            />
                        </div>
                        <div>
                            <OlmsDropdownField
                                control={control}
                                name="firmDetails.firmType"
                                label="Firm Type"
                                items={FirmTypes}
                                placeholder="Firm Type"
                            />
                        </div>
                        <div>
                            <OlmsDropdownField
                                control={control}
                                name="firmDetails.firmCapacity"
                                label="Capacity in which the application is made"
                                items={Roles}
                                placeholder="Capacity in which the application is made"
                            />
                        </div>
                        {capacityValue === FirmCapacity.ANY_OTHER && (
                            <div>
                                <OlmsFormInput
                                    control={control}
                                    name="firmDetails.otherCapacity"
                                    label="Other"
                                    placeholder="Other"
                                />
                            </div>
                        )}
                        <div>
                            <OlmsFormInput
                                control={form.control}
                                name="firmDetails.emailID"
                                label="Firm email Id"
                                placeholder="Firm email Id"
                            />
                        </div>
                    </div>

                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                        Place of Business <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6">
                        <Text className="font-semibold text-md text-black text-left mb-4">Place of sale</Text>
                        <AddressComponents namePrefix="saleAddress" control={control} isGeolocation={true} />
                        <OlmsStringRadioField
                            control={control}
                            name="saleAddress.processingType"
                            options={ownANDrented}
                            disabled={false}
                        />
                        {watch('saleAddress.processingType') === ProcessingType.RENTED && (
                            <div className="mt-4 mb-4">
                                <DatePickerViews
                                    control={control}
                                    name="saleAddress.dateOfProcessing"
                                    label="Date of Validity"
                                    placeHolder="Date of Validity"
                                    hidePastDates
                                />
                            </div>
                        )}
                    </div>

                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <Text className="font-semibold text-md text-black text-left">Place of storage</Text>
                        <DynamicArrayInput
                            form={form}
                            name="storageAddresses"
                            defaultValue={{
                                doorNo: '',
                                location: '',
                                vtc: '',
                                mmc: '',
                                district: '',
                                pinCode: '',
                                coordinates: '',
                                subDivision: '',
                                state: 'Andhra Pradesh',
                                isOutsideAp: false,
                                processingType: ProcessingType.OWN,
                                dateOfProcessing: undefined,
                            }}
                            addButton={<span className="text-white">+ Add storage address</span>}
                            disable={!isLastStorageEntryValid}
                            title="Storage address"
                        >
                            {(index: number) => {
                                const processingType = watch(`storageAddresses.${index}.processingType`);
                                return (
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                        <Text className="font-semibold text-md text-black text-left mb-4">
                                            Storage address {index + 1}
                                        </Text>
                                        {index === 0 && (
                                            <div className="mt-4 mb-4 flex flex-col space-y-2">
                                                <div className="flex items-center">
                                                    <Checkbox
                                                        id={`copyFromSaleToStorage-${index}`}
                                                        className="mr-2"
                                                        checked={copyFromSaleToStorage[index] || false}
                                                        onCheckedChange={(checked) =>
                                                            handleCopyFromSaleAddress(index, 'storage', !!checked)
                                                        }
                                                    />
                                                    <label
                                                        htmlFor={`copyFromSaleToStorage-${index}`}
                                                        className="text-sm text-black"
                                                    >
                                                        Same as sale address
                                                    </label>
                                                </div>
                                            </div>
                                        )}
                                        <AddressComponents
                                            control={control}
                                            namePrefix={`storageAddresses.${index}`}
                                            isGeolocation={true}
                                            isState={true}
                                            isStateDisabled={true}
                                        />
                                        <OlmsStringRadioField
                                            control={control}
                                            name={`storageAddresses.${index}.processingType`}
                                            options={ownANDrented}
                                            disabled={false}
                                        />
                                        {processingType === ProcessingType.RENTED && (
                                            <div className="mt-4 mb-4">
                                                <DatePickerViews
                                                    control={control}
                                                    name={`storageAddresses.${index}.dateOfProcessing`}
                                                    label="Date of Validity"
                                                    placeHolder="Date of Validity"
                                                    hidePastDates
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            }}
                        </DynamicArrayInput>
                    </div>

                    {selectedType !== 'district' && (
                        <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                            <Text className="font-semibold text-md text-black text-left">Place of processing & packing</Text>
                            <DynamicArrayInput
                                form={form}
                                name="processingAddresses"
                                defaultValue={{
                                    address: {
                                        doorNo: '',
                                        location: '',
                                        vtc: '',
                                        mmc: '',
                                        district: '',
                                        pinCode: '',
                                        coordinates: '',
                                        subDivision: '',
                                        state: 'Andhra Pradesh',
                                        isOutsideAp: false,
                                        processingType: ProcessingType.OWN,
                                        dateOfProcessing: undefined,
                                    },
                                    processingTypeDetails: {
                                        type: undefined,
                                        apsscaNumber: '',
                                        validityDate: undefined,
                                    },
                                }}
                                addButton={<span className="text-white">+ Add processing address</span>}
                                disable={!isLastProcessingEntryValid}
                                title="Processing address"
                            >
                                {(index: number) => {
                                    const type = watch(`processingAddresses.${index}.processingTypeDetails.type`);
                                    const isOutsideAp = watch(`processingAddresses.${index}.address.isOutsideAp`);
                                    const processingType = watch(`processingAddresses.${index}.processingTypeDetails.type`);
                                    const isBothSame = copyFromSaleToProcessing[index] === copyFromStorageToProcessing;
                                    return (
                                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                            <Text className="font-semibold text-md text-black text-left mb-4">
                                                Processing address {index + 1}
                                            </Text>
                                            {index === 0 && (
                                                <div className="mt-4 mb-4 flex flex-col space-y-2">
                                                    <div className="flex items-center">
                                                        <Checkbox
                                                            id={`copyFromSaleToProcessing-${index}`}
                                                            className="mr-2"
                                                            checked={copyFromSaleToProcessing[index] || false}
                                                            disabled={isBothSame ? false : copyFromStorageToProcessing}
                                                            onCheckedChange={(checked) =>
                                                                handleCopyFromSaleAddress(index, 'processing', !!checked)
                                                            }
                                                        />
                                                        <label
                                                            htmlFor={`copyFromSaleToProcessing-${index}`}
                                                            className="text-sm text-black"
                                                        >
                                                            Same as sale address
                                                        </label>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <Checkbox
                                                            id="copyFromStorageToProcessing"
                                                            className="mr-2"
                                                            checked={copyFromStorageToProcessing}
                                                            onCheckedChange={(checked) => handleCopyFromStorageAddress(!!checked)}
                                                            disabled={isBothSame ? false : copyFromSaleToProcessing[index]}
                                                        />
                                                        <label
                                                            htmlFor="copyFromStorageToProcessing"
                                                            className="text-sm text-black"
                                                        >
                                                            Same as storage address
                                                        </label>
                                                    </div>
                                                </div>
                                            )}
                                            <div className="mt-4 mb-4">
                                                <OlmsRadioField
                                                    control={form.control}
                                                    name={`processingAddresses.${index}.address.isOutsideAp`}
                                                    options={[
                                                        { label: 'Inside AP', value: false },
                                                        { label: 'Outside AP', value: true },
                                                    ]}
                                                    isDeselect={true}
                                                />
                                            </div>
                                            {isOutsideAp === false && (
                                                <>
                                                    <AddressComponents
                                                        control={control}
                                                        isGeolocation={true}
                                                        namePrefix={`processingAddresses.${index}.address`}
                                                        isState={true}
                                                        isStateDisabled={!isOutsideAp}
                                                    />
                                                    <OlmsStringRadioField
                                                        control={control}
                                                        name={`processingAddresses.${index}.processingTypeDetails.type`}
                                                        options={options}
                                                        disabled={false}
                                                    />
                                                    {processingType === ProcessingType.RENTED && (
                                                        <DatePickerViews
                                                            control={control}
                                                            name={`processingAddresses.${index}.processingTypeDetails.validityDate`}
                                                            label="Date of Validity"
                                                            placeHolder="Date of Validity"
                                                        />
                                                    )}
                                                    {type !== undefined && (
                                                        <div className="grid grid-cols-2 gap-x-12 gap-y-7 mt-6">
                                                            <div>
                                                                <OlmsFormInput
                                                                    control={control}
                                                                    name={`processingAddresses.${index}.processingTypeDetails.apsscaNumber`}
                                                                    label="APSSCA Number"
                                                                    placeholder="APSSCA Number"
                                                                />
                                                            </div>
                                                            <div>
                                                                <DatePickerViews
                                                                    control={control}
                                                                    name={`processingAddresses.${index}.processingTypeDetails.validityDate`}
                                                                    label="Date of Validity"
                                                                    placeHolder="Date of Validity"
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    );
                                }}
                            </DynamicArrayInput>
                        </div>
                    )}

                    <Text>
                        Was the applicant ever convicted under the Essential Commodities Act, 1955 (10 of 1955) or any order
                        issued there under during the last three years preceding the date of application?
                        <span className="text-olms-secondary-red">*</span>
                    </Text>

                    <div className="mt-4 mb-4">
                        <OlmsRadioField
                            control={control}
                            name="convictedDetails.isConvicted"
                            options={[
                                { label: 'Yes', value: true },
                                { label: 'No', value: false },
                            ]}
                        />
                    </div>

                    {convictionStatus === true && (
                        <div className="grid grid-cols-2 gap-x-12 mb-12">
                            <div>
                                <OlmsFormTextarea
                                    control={control}
                                    name="convictedDetails.convictedDescription"
                                    label="Description"
                                />
                            </div>
                            <div>
                                <OlmsDocsUpload
                                    control={form.control}
                                    isPDFAllowed={true}
                                    name="convictedDetails.convictedDocs"
                                    label="convictedDocs"
                                    onFileUpload={(files: Upload) => handleFileUploadWrapper(files, 'convictedDocs')}
                                    onRemove={(doc: string) => handleRemoveWrapper(doc, 'convictedDocs')}
                                    subLabel="Upload related documents"
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end mb-52 items-center">
                        <Button
                            type="button"
                            onClick={onPrevious}
                            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{ background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)' }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </div>
        </FormProvider>
    );
}
