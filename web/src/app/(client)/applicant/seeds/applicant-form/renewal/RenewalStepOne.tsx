import { z } from 'zod';
import {
    SeedsApplicationType,
    SeedsFormDataType,
    SeedsStateApplicationType,
    SeedsStateFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { Level } from '@/sharedutilities/enum/level';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { FirmTypes, Roles } from '@/components/utils/dropdown-options';
import { useForm, FormProvider } from 'react-hook-form';
import { FirmCapacity } from '@/sharedutilities/enum/firmCapacity';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AddressComponents } from '@/components/addressFields';
import {
    ProcessingAddressDetails,
    ProcessingType,
    RandDFarmDetails as RDFarmDetail,
} from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { DatePickerViews } from '@/components/DatePicker';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { zodResolver } from '@hookform/resolvers/zod';
import { emailValidation, nameValidation, dateValidation, firmNameValidation } from '@/sharedvalidation/validation-schema';
import { RDDetails } from '../state/non-notified/RDDetails';
import { SeedMultiplicationFarmSchema, RandDPersonalDetailsSchemaWEB } from '@/sharedvalidation/schemas';
import { SeedsRenewalApplication, SeedsRenewalFormData } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { PersonDetails } from '@/sharedinterfaces/additionalInterfaces/rdPersonalDetails.interface';
import { RandDFarmDetails } from '../state/both/RandDFarmDetails';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { processingAddressesSchema } from '@/sharedvalidation/processingAddressValidationSchema';
import { Address, PremiseHistoryItem } from '@/sharedinterfaces/address/address.interface';
import { useSearchParams } from 'next/navigation';
import Checklist from '../step-forms/checkList';
import { SubCategory } from '@/sharedutilities/enum/type';
import {
    StateRenewalNon_Notified_and__both_Checklist,
    StateRenewalNotifiedChecklist,
} from '@/sharedinterfaces/checkList/seeds/state/stateRenewalLicense';
import { DistrictRenewalLicense } from '@/sharedinterfaces/checkList/seeds/district/districtRenewalLicense';
import { License } from '@/sharedinterfaces/checkList/checkListType';

const firmDetailsSchema = z
    .object({
        firmName: firmNameValidation(),
        firmType: nameValidation('Firm Type'),
        firmCapacity: nameValidation('Firm Capacity'),
        emailID: emailValidation(),
        otherCapacity: z
            .string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .optional(),
    })
    .refine(
        (data) => {
            if (data.firmCapacity === FirmCapacity.ANY_OTHER) {
                return data.otherCapacity !== undefined && data.otherCapacity.trim().length > 0;
            }
            return true;
        },
        {
            message: 'Other capacity is required',
            path: ['otherCapacity'],
        }
    );

const rAndDFarmSchema = z.object({
    type: nameValidation('Type', /^[^/=+.\@*]*$/),
    farmDetails: SeedMultiplicationFarmSchema,
});

const AddressSchema = z
    .object({
        doorNo: z.string().min(1, 'Door number is required'),
        location: z.string().min(1, 'Location is required'),
        vtc: z
            .string()
            .min(1, 'VTC is required')
            .refine((val) => /^\d+$/.test(val), 'Village is required'),
        mmc: z
            .string()
            .min(1, 'MMC is required')
            .refine((val) => /^\d+$/.test(val), 'Mandal is required'),
        district: z
            .string()
            .min(1, 'District is required')
            .refine((val) => /^\d+$/.test(val), 'District is required'),
        pinCode: z.string().min(6, 'Pin code must be at least 6 characters').max(6, 'Pin code must be 6 characters'),
        subDivision: z
            .string()
            .min(1, 'Subdivision is required')
            .refine((val) => /^\d+$/.test(val), 'Subdivision is required'),
        state: z.string().min(1, 'State is required'),
        coordinates: z.string().min(1, 'Coordinates are required'),
        status: z.string().optional(),
        history: z.any().optional(),
        isOutsideAp: z.boolean().default(false),
        processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).optional(),
        dateOfProcessing: z.any().optional(),
    })
    .refine((data) => data.processingType !== ProcessingType.RENTED || data.dateOfProcessing !== undefined, {
        path: ['dateOfProcessing'],
        message: 'Date of validity is required',
    });

const PostalAddressSchema = z
    .object({
        doorNo: z.string().min(1, 'Door number is required'),
        location: z.string().min(1, 'Location is required'),
        vtc: z.string().min(1, 'VTC is required'),
        mmc: z.string().min(1, 'MMC is required'),
        district: z.string().min(1, 'District is required'),
        pinCode: z.string().min(6, 'Pin code must be at least 6 characters').max(6, 'Pin code must be 6 characters'),
        subDivision: z.string().min(1, 'Subdivision is required'),
        state: z.string().min(1, 'State is required'),
        isOutsideAp: z.boolean().default(false),
        processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).default(ProcessingType.OWN),
        dateOfProcessing: dateValidation('Date of validity').optional(),
        coordinates: z.string().optional(),
    })
    .refine((data) => data.processingType !== ProcessingType.RENTED || data.dateOfProcessing !== undefined, {
        path: ['dateOfProcessing'],
        message: 'Date of validity is required',
    });

export const RenewalStepOne = ({
    onNext,
    onPrevious,
    level,
    renewalApplicationData,
}: {
    onNext: (data: Partial<SeedsRenewalApplication>) => void;
    onPrevious: () => void;
    level: Level;
    renewalApplicationData?: SeedsApplicationType;
}) => {
    const searchParams = useSearchParams();
    const isLegacy = searchParams.get('isLegacy') === 'true';
    const selectedType = renewalApplicationData?.applicationForm?.level;
    const subCategory = renewalApplicationData?.applicationForm?.subCategory;
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);

    const SeedsApplicationBothSchema = z.object({
        renewalData: z.object({
            formData: z.object({
                applicantDetails: z.object({
                    fullName: z.string().min(1, 'Applicant name is required'),
                }),
                firmDetails: firmDetailsSchema,
                saleAddress: AddressSchema,
                postalAddress: PostalAddressSchema,
                processingAddresses: z.array(processingAddressesSchema).min(1, 'At least one processing address is required'),
                storageAddresses: z.array(AddressSchema).min(1, 'At least one storage address is required'),
                rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
                rAndDFarm: z.array(rAndDFarmSchema).min(1, 'At least one R&D farm is required'),
            }),
        }),
    });

    const SeedsApplicationDistrictSchema = z.object({
        renewalData: z.object({
            formData: z.object({
                applicantDetails: z.object({
                    fullName: z.string().min(1, 'Applicant name is required'),
                }),
                firmDetails: firmDetailsSchema,
                saleAddress: AddressSchema,
                postalAddress: PostalAddressSchema,
                storageAddresses: z.array(AddressSchema).min(1, 'At least one storage address is required'),
            }),
        }),
    });

    const SeedsApplicationNotifiedSchema = z.object({
        renewalData: z.object({
            formData: z.object({
                applicantDetails: z.object({
                    fullName: z.string().min(1, 'Applicant name is required'),
                }),
                firmDetails: firmDetailsSchema,
                saleAddress: AddressSchema,
                postalAddress: PostalAddressSchema,
                storageAddresses: z.array(AddressSchema).min(1, 'At least one storage address is required'),
                processingAddresses: z.array(processingAddressesSchema).min(1, 'At least one processing address is required'),
            }),
        }),
    });

    const selectedSchema =
        subCategory === 'NOTIFIED'
            ? SeedsApplicationNotifiedSchema
            : subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH'
              ? SeedsApplicationBothSchema
              : SeedsApplicationDistrictSchema;

    const form = useForm({
        resolver: zodResolver(selectedSchema),
        defaultValues: {
            renewalData: {
                formData: {
                    applicantDetails: {
                        fullName:
                            renewalApplicationData?.renewalData?.formData?.applicantDetails?.fullName ||
                            renewalApplicationData?.formData?.applicantDetails?.fullName ||
                            '',
                    },
                    firmDetails: {
                        firmName:
                            renewalApplicationData?.renewalData?.formData?.firmDetails?.firmName ||
                            renewalApplicationData?.formData?.firmDetails?.firmName ||
                            '',
                        firmType:
                            renewalApplicationData?.renewalData?.formData?.firmDetails?.firmType ||
                            renewalApplicationData?.formData?.firmDetails?.firmType ||
                            undefined,
                        firmCapacity:
                            renewalApplicationData?.renewalData?.formData?.firmDetails?.firmCapacity ||
                            renewalApplicationData?.formData?.firmDetails?.firmCapacity ||
                            undefined,
                        otherCapacity:
                            renewalApplicationData?.renewalData?.formData?.firmDetails?.otherCapacity ||
                            renewalApplicationData?.formData?.firmDetails?.otherCapacity ||
                            undefined,
                        emailID:
                            renewalApplicationData?.renewalData?.formData?.firmDetails?.emailID ||
                            renewalApplicationData?.formData?.firmDetails?.emailID ||
                            '',
                    },
                    saleAddress: {
                        doorNo:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.doorNo ||
                            renewalApplicationData?.formData?.saleAddress?.doorNo ||
                            '',
                        location:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.location ||
                            renewalApplicationData?.formData?.saleAddress?.location ||
                            '',
                        vtc:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.vtc ||
                            renewalApplicationData?.formData?.saleAddress?.vtc ||
                            '',
                        mmc:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.mmc ||
                            renewalApplicationData?.formData?.saleAddress?.mmc ||
                            '',
                        status: renewalApplicationData?.renewalData?.formData?.saleAddress?.status || 
                            renewalApplicationData?.formData?.saleAddress?.status || '',
                        history: renewalApplicationData?.renewalData?.formData?.saleAddress?.history || 
                            renewalApplicationData?.formData?.saleAddress?.history || [] as PremiseHistoryItem[],
                        district:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.district ||
                            renewalApplicationData?.formData?.saleAddress?.district ||
                            '',
                        pinCode:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.pinCode ||
                            renewalApplicationData?.formData?.saleAddress?.pinCode ||
                            '',
                        coordinates:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.coordinates ||
                            renewalApplicationData?.formData?.saleAddress?.coordinates ||
                            '',
                        subDivision:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.subDivision ||
                            renewalApplicationData?.formData?.saleAddress?.subDivision ||
                            '',
                        state:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.state ||
                            renewalApplicationData?.formData?.saleAddress?.state ||
                            'Andhra Pradesh',
                        isOutsideAp:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.isOutsideAp ??
                            renewalApplicationData?.formData?.saleAddress?.isOutsideAp ??
                            false,
                        processingType:
                            renewalApplicationData?.renewalData?.formData?.saleAddress?.processingType ||
                            renewalApplicationData?.formData?.saleAddress?.processingType ||
                            ProcessingType.OWN,
                        dateOfProcessing: renewalApplicationData?.renewalData?.formData?.saleAddress?.dateOfProcessing
                            ? new Date(renewalApplicationData.renewalData.formData.saleAddress.dateOfProcessing)
                            : renewalApplicationData?.formData?.saleAddress?.dateOfProcessing
                              ? new Date(renewalApplicationData.formData.saleAddress.dateOfProcessing)
                              : undefined,
                    },
                    postalAddress: {
                        doorNo:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.doorNo ||
                            renewalApplicationData?.formData?.postalAddress?.doorNo ||
                            '',
                        coordinates:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.coordinates ||
                            renewalApplicationData?.formData?.postalAddress?.coordinates ||
                            '',
                        location:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.location ||
                            renewalApplicationData?.formData?.postalAddress?.location ||
                            '',
                        district: (() => {
                            const val =
                                renewalApplicationData?.renewalData?.formData?.postalAddress?.district ||
                                renewalApplicationData?.formData?.postalAddress?.district ||
                                '';
                            return /\d/.test(val) ? val : '';
                        })(),
                        subDivision:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.subDivision ||
                            renewalApplicationData?.formData?.postalAddress?.subDivision ||
                            '',
                        mmc: (() => {
                            const val =
                                renewalApplicationData?.renewalData?.formData?.postalAddress?.mmc ||
                                renewalApplicationData?.formData?.postalAddress?.mmc ||
                                '';
                            return /\d/.test(val) ? val : '';
                        })(),
                        vtc: (() => {
                            const val =
                                renewalApplicationData?.renewalData?.formData?.postalAddress?.vtc ||
                                renewalApplicationData?.formData?.postalAddress?.vtc ||
                                '';
                            return /\d/.test(val) ? val : '';
                        })(),
                        pinCode:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.pinCode ||
                            renewalApplicationData?.formData?.postalAddress?.pinCode ||
                            '',
                        state: renewalApplicationData?.renewalData?.formData?.postalAddress?.isOutsideAp
                            ? renewalApplicationData?.renewalData?.formData?.postalAddress?.state || ''
                            : renewalApplicationData?.formData?.postalAddress?.isOutsideAp
                              ? renewalApplicationData?.formData?.postalAddress?.state || ''
                              : 'Andhra Pradesh',
                        isOutsideAp:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.isOutsideAp ||
                            renewalApplicationData?.formData?.postalAddress?.isOutsideAp ||
                            false,
                        processingType:
                            renewalApplicationData?.renewalData?.formData?.postalAddress?.processingType ||
                            renewalApplicationData?.formData?.postalAddress?.processingType ||
                            ProcessingType.OWN,
                        dateOfProcessing: renewalApplicationData?.renewalData?.formData?.postalAddress?.dateOfProcessing
                            ? new Date(renewalApplicationData.renewalData.formData.postalAddress.dateOfProcessing)
                            : renewalApplicationData?.formData?.postalAddress?.dateOfProcessing
                              ? new Date(renewalApplicationData.formData.postalAddress.dateOfProcessing)
                              : undefined,
                    },
                    storageAddresses: renewalApplicationData?.renewalData?.formData?.storageAddresses?.length
                        ? renewalApplicationData.renewalData.formData.storageAddresses.map((addr) => ({
                              doorNo: addr.doorNo || '',
                              location: addr.location || '',
                              vtc: addr.vtc || '',
                              mmc: addr.mmc || '',
                              subDivision: addr.subDivision || '',
                              district: addr.district || '',
                              pinCode: addr.pinCode || '',
                              status: addr.status || '',
                              history: addr.history || [] as PremiseHistoryItem[],
                              coordinates: addr.coordinates || '',
                              state: addr.state || 'Andhra Pradesh',
                              isOutsideAp: addr.isOutsideAp ?? false,
                              processingType: addr.processingType || ProcessingType.OWN,
                              dateOfProcessing: addr.dateOfProcessing ? new Date(addr.dateOfProcessing) : undefined,
                          }))
                        : renewalApplicationData?.formData?.storageAddresses?.length
                          ? renewalApplicationData.formData.storageAddresses.map((addr) => ({
                                doorNo: addr.doorNo || '',
                                location: addr.location || '',
                                vtc: addr.vtc || '',
                                mmc: addr.mmc || '',
                                subDivision: addr.subDivision || '',
                                status: addr.status || '',
                                history: addr.history || [] as PremiseHistoryItem[],
                                district: addr.district || '',
                                pinCode: addr.pinCode || '',
                                coordinates: addr.coordinates || '',
                                state: addr.state || 'Andhra Pradesh',
                                isOutsideAp: addr.isOutsideAp ?? false,
                                processingType: addr.processingType || ProcessingType.OWN,
                                dateOfProcessing: addr.dateOfProcessing ? new Date(addr.dateOfProcessing) : undefined,
                            }))
                          : [
                                {
                                    doorNo: '',
                                    location: '',
                                    vtc: '',
                                    mmc: '',
                                    district: '',
                                    status: '',
                                    history: [] as PremiseHistoryItem[],
                                    pinCode: '',
                                    coordinates: '',
                                    subDivision: '',
                                    state: 'Andhra Pradesh',
                                    isOutsideAp: false,
                                    processingType: ProcessingType.OWN,
                                    dateOfProcessing: undefined,
                                },
                            ],
                    ...(selectedType !== 'DISTRICT' && {
                        processingAddresses: renewalApplicationData?.renewalData?.formData?.processingAddresses?.length
                            ? renewalApplicationData.renewalData?.formData?.processingAddresses?.map((procAddr: any) => {
                                  const addr = procAddr.address ?? procAddr;
                                  return {
                                      address: {
                                          doorNo: addr?.doorNo || '',
                                          location: addr?.location || '',
                                          vtc: addr?.vtc || '',
                                          mmc: addr?.mmc || '',
                                          district: addr?.district || '',
                                          pinCode: addr?.pinCode || '',
                                          status: addr?.status || '',
                                          history: addr?.history || [] as PremiseHistoryItem[],   
                                          coordinates: addr?.coordinates || '',
                                          subDivision: addr?.subDivision || '',
                                          state: addr?.state || 'Andhra Pradesh',
                                          isOutsideAp: addr?.isOutsideAp ?? false,
                                          processingType: addr?.processingType || ProcessingType.OWN,
                                          dateOfProcessing: addr?.dateOfProcessing ? new Date(addr.dateOfProcessing) : undefined,
                                      },
                                      processingTypeDetails: {
                                          type: procAddr.processingTypeDetails?.type || '',
                                          apsscaNumber: procAddr.processingTypeDetails?.apsscaNumber || '',
                                          validityDate: procAddr.processingTypeDetails?.validityDate
                                              ? new Date(procAddr.processingTypeDetails.validityDate)
                                              : undefined,
                                      },
                                  };
                              })
                            : (renewalApplicationData?.formData as SeedsStateFormDataType)?.processingAddresses?.length
                              ? (renewalApplicationData?.formData as SeedsStateFormDataType).processingAddresses.map(
                                    (procAddr: any) => {
                                        const addr = procAddr.address ?? procAddr;
                                        return {
                                            address: {
                                                doorNo: addr?.doorNo || '',
                                                location: addr?.location || '',
                                                vtc: addr?.vtc || '',
                                                mmc: addr?.mmc || '',
                                                district: addr?.district || '',
                                                pinCode: addr?.pinCode || '',
                                                status: addr?.status || '',
                                                history: addr?.history || [] as PremiseHistoryItem[],
                                                coordinates: addr?.coordinates || '',
                                                subDivision: addr?.subDivision || '',
                                                state: addr?.state || 'Andhra Pradesh',
                                                isOutsideAp: addr?.isOutsideAp ?? false,
                                                processingType: addr?.processingType || ProcessingType.OWN,
                                                dateOfProcessing: addr?.dateOfProcessing
                                                    ? new Date(addr.dateOfProcessing)
                                                    : undefined,
                                            },
                                            processingTypeDetails: {
                                                type: procAddr.processingTypeDetails?.type || '',
                                                apsscaNumber: procAddr.processingTypeDetails?.apsscaNumber || '',
                                                validityDate: procAddr.processingTypeDetails?.validityDate
                                                    ? new Date(procAddr.processingTypeDetails.validityDate)
                                                    : undefined,
                                            },
                                        };
                                    }
                                )
                              : [
                                    {
                                        address: {
                                            doorNo: '',
                                            location: '',
                                            vtc: '',
                                            mmc: '',
                                            status: '',
                                            history: [] as PremiseHistoryItem[],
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
                                            type: '',
                                            apsscaNumber: '',
                                            validityDate: undefined,
                                        },
                                    },
                                ],
                    }),
                    ...((subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') &&
                        renewalApplicationData?.renewalData?.formData &&
                        'rdPersonalDetails' in renewalApplicationData.renewalData.formData && {
                            rdPersonalDetails: {
                                dateOfEstablishment: renewalApplicationData.renewalData.formData.rdPersonalDetails
                                    ?.dateOfEstablishment
                                    ? new Date(renewalApplicationData.renewalData.formData.rdPersonalDetails.dateOfEstablishment)
                                    : 'rdPersonalDetails' in renewalApplicationData.formData &&
                                        renewalApplicationData?.formData?.rdPersonalDetails?.dateOfEstablishment
                                      ? new Date(renewalApplicationData.formData.rdPersonalDetails.dateOfEstablishment)
                                      : undefined,
                                dsirRegisterNo:
                                    renewalApplicationData.renewalData.formData.rdPersonalDetails?.dsirRegisterNo ||
                                    ('rdPersonalDetails' in renewalApplicationData.formData &&
                                        renewalApplicationData?.formData?.rdPersonalDetails?.dsirRegisterNo) ||
                                    '',
                                dsirRegisterDateOfValidity:
                                    renewalApplicationData.renewalData.formData.rdPersonalDetails?.dsirRegisterDateOfValidity ||
                                    ('rdPersonalDetails' in renewalApplicationData.formData &&
                                        renewalApplicationData?.formData?.rdPersonalDetails?.dsirRegisterDateOfValidity) ||
                                    undefined,
                                isDsirRegister:
                                    renewalApplicationData.renewalData.formData.rdPersonalDetails?.isDsirRegister ??
                                    ('rdPersonalDetails' in renewalApplicationData.formData &&
                                        (renewalApplicationData?.formData?.rdPersonalDetails?.isDsirRegister ?? false)) ??
                                    false,
                                otherUniversity: {
                                    registerOtherUniversity:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.otherUniversity
                                            ?.registerOtherUniversity ??
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            (renewalApplicationData?.formData?.rdPersonalDetails?.otherUniversity
                                                ?.registerOtherUniversity ??
                                                false)) ??
                                        false,
                                    dsirRegisterUniversityNo:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.otherUniversity
                                            ?.dsirRegisterUniversityNo ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.otherUniversity
                                                ?.dsirRegisterUniversityNo) ||
                                        '',
                                    recognizedBy:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.otherUniversity
                                            ?.recognizedBy ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.otherUniversity?.recognizedBy) ||
                                        '',
                                    dsirRegisterUniversityDate:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.otherUniversity
                                            ?.dsirRegisterUniversityDate ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.otherUniversity
                                                ?.dsirRegisterUniversityDate) ||
                                        undefined,
                                    registerUniversityDoc:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.otherUniversity
                                            ?.registerUniversityDoc ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.otherUniversity
                                                ?.registerUniversityDoc) ||
                                        {},
                                },
                                dsirCertificateDoc:
                                    renewalApplicationData.renewalData.formData.rdPersonalDetails?.dsirCertificateDoc ||
                                    ('rdPersonalDetails' in renewalApplicationData.formData &&
                                        renewalApplicationData?.formData?.rdPersonalDetails?.dsirCertificateDoc) ||
                                    {},
                                unitAddress: {
                                    doorNo:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.doorNo ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.doorNo) ||
                                        '',
                                    location:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.location ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.location) ||
                                        '',
                                    vtc:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.vtc ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.vtc) ||
                                        '',
                                    mmc:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.mmc ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.mmc) ||
                                        '',
                                    district:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.district ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.district) ||
                                        '',
                                    pinCode:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.pinCode ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.pinCode) ||
                                        '',
                                    coordinates:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.coordinates ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.coordinates) ||
                                        '',
                                    subDivision:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.subDivision ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.subDivision) ||
                                        '',
                                    state:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.state ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.state) ||
                                        'Andhra Pradesh',
                                    isOutsideAp:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress?.isOutsideAp ??
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            (renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.isOutsideAp ??
                                                false)) ??
                                        false,
                                    processingType:
                                        renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress
                                            ?.processingType ||
                                        ('rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.processingType) ||
                                        ProcessingType.OWN,
                                    dateOfProcessing: renewalApplicationData.renewalData.formData.rdPersonalDetails?.unitAddress
                                        ?.dateOfProcessing
                                        ? new Date(
                                              renewalApplicationData.renewalData.formData.rdPersonalDetails.unitAddress.dateOfProcessing
                                          )
                                        : 'rdPersonalDetails' in renewalApplicationData.formData &&
                                            renewalApplicationData?.formData?.rdPersonalDetails?.unitAddress?.dateOfProcessing
                                          ? new Date(
                                                renewalApplicationData.formData.rdPersonalDetails.unitAddress.dateOfProcessing
                                            )
                                          : undefined,
                                },
                                persons: renewalApplicationData.renewalData.formData.rdPersonalDetails?.persons?.length
                                    ? renewalApplicationData.renewalData.formData.rdPersonalDetails.persons.map(
                                          (person: PersonDetails) => ({
                                              personType: person.personType || '',
                                              otherPersonType: person.otherPersonType || '',
                                              personName: person.personName || '',
                                              fatherName: person.fatherName || '',
                                              personAge: person.personAge || 0,
                                              personDOJ: person.personDOJ ? new Date(person.personDOJ) : undefined,
                                          })
                                      )
                                    : 'rdPersonalDetails' in renewalApplicationData.formData &&
                                        renewalApplicationData?.formData?.rdPersonalDetails?.persons?.length
                                      ? renewalApplicationData.formData.rdPersonalDetails.persons.map(
                                            (person: PersonDetails) => ({
                                                personType: person.personType || '',
                                                otherPersonType: person.otherPersonType || '',
                                                personName: person.personName || '',
                                                fatherName: person.fatherName || '',
                                                personAge: person.personAge || 0,
                                                personDOJ: person.personDOJ ? new Date(person.personDOJ) : undefined,
                                            })
                                        )
                                      : [
                                            {
                                                personType: '',
                                                otherPersonType: '',
                                                personName: '',
                                                fatherName: '',
                                                personAge: 0,
                                                personDOJ: undefined,
                                            },
                                        ],
                            },
                            rAndDFarm: renewalApplicationData.renewalData.formData.rAndDFarm?.length
                                ? renewalApplicationData.renewalData.formData.rAndDFarm.map((farm: RDFarmDetail) => ({
                                      type: farm.type ?? undefined,
                                      farmDetails: {
                                          address: {
                                              doorNo: farm.farmDetails?.address?.doorNo || '',
                                              location: farm.farmDetails?.address?.location || '',
                                              vtc: farm.farmDetails?.address?.vtc || '',
                                              mmc: farm.farmDetails?.address?.mmc || '',
                                              district: farm.farmDetails?.address?.district || '',
                                              pinCode: farm.farmDetails?.address?.pinCode || '',
                                              coordinates: farm.farmDetails?.address?.coordinates || '',
                                              subDivision: farm.farmDetails?.address?.subDivision || '',
                                              state: farm.farmDetails?.address?.state || 'Andhra Pradesh',
                                              isOutsideAp: farm.farmDetails?.address?.isOutsideAp ?? false,
                                              processingType: farm.farmDetails?.address?.processingType || ProcessingType.OWN,
                                              dateOfProcessing: farm.farmDetails?.address?.dateOfProcessing
                                                  ? new Date(farm.farmDetails.address.dateOfProcessing)
                                                  : undefined,
                                          },
                                          areaInAcres: farm.farmDetails?.areaInAcres || 0,
                                          irrigationFacility: farm.farmDetails?.irrigationFacility || '',
                                          mechanizationDetails: farm.farmDetails?.mechanizationDetails || '',
                                          surveyNumber: farm.farmDetails?.surveyNumber || '',
                                          dateOfValidity: farm.farmDetails?.dateOfValidity
                                              ? new Date(farm.farmDetails.dateOfValidity)
                                              : undefined,
                                          taxDocument: farm.farmDetails?.taxDocument || {},
                                          lessorDocument: farm.farmDetails?.lessorDocument || {},
                                          leaseDocument: farm.farmDetails?.leaseDocument || {},
                                          typeOfOwnership: farm.farmDetails?.typeOfOwnership || ProcessingType.OWN,
                                      },
                                  }))
                                : 'rAndDFarm' in renewalApplicationData.formData &&
                                    renewalApplicationData?.formData?.rAndDFarm?.length
                                  ? renewalApplicationData.formData.rAndDFarm.map(
                                        (farm: RDFarmDetail): RDFarmDetail => ({
                                            type: farm.type || undefined,
                                            farmDetails: {
                                                address: {
                                                    doorNo: farm.farmDetails?.address?.doorNo || '',
                                                    location: farm.farmDetails?.address?.location || '',
                                                    vtc: farm.farmDetails?.address?.vtc || '',
                                                    mmc: farm.farmDetails?.address?.mmc || '',
                                                    district: farm.farmDetails?.address?.district || '',
                                                    pinCode: farm.farmDetails?.address?.pinCode || '',
                                                    coordinates: farm.farmDetails?.address?.coordinates || '',
                                                    subDivision: farm.farmDetails?.address?.subDivision || '',
                                                    state: farm.farmDetails?.address?.state || 'Andhra Pradesh',
                                                    isOutsideAp: farm.farmDetails?.address?.isOutsideAp ?? false,
                                                    processingType:
                                                        farm.farmDetails?.address?.processingType || ProcessingType.OWN,
                                                    dateOfProcessing: farm.farmDetails?.address?.dateOfProcessing
                                                        ? new Date(farm.farmDetails.address.dateOfProcessing)
                                                        : undefined,
                                                },
                                                areaInAcres: farm.farmDetails?.areaInAcres || 0,
                                                irrigationFacility: farm.farmDetails?.irrigationFacility || '',
                                                mechanizationDetails: farm.farmDetails?.mechanizationDetails || '',
                                                surveyNumber: farm.farmDetails?.surveyNumber || '',
                                                dateOfValidity: farm.farmDetails?.dateOfValidity
                                                    ? new Date(farm.farmDetails.dateOfValidity)
                                                    : undefined,
                                                taxDocument: farm.farmDetails?.taxDocument || ({} as Document),
                                                lessorDocument: farm.farmDetails?.lessorDocument || ({} as Document),
                                                leaseDocument: farm.farmDetails?.leaseDocument || ({} as Document),
                                                typeOfOwnership: farm.farmDetails?.typeOfOwnership || ProcessingType.OWN,
                                            },
                                        })
                                    )
                                  : [
                                        {
                                            type: '',
                                            farmDetails: {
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
                                                areaInAcres: 0,
                                                irrigationFacility: '',
                                                mechanizationDetails: '',
                                                surveyNumber: '',
                                                dateOfValidity: new Date(),
                                                taxDocument: {},
                                                lessorDocument: {},
                                                leaseDocument: {},
                                                typeOfOwnership: ProcessingType.OWN,
                                            },
                                        },
                                    ],
                        }),
                },
            },
        },
    });

    const { control, watch, handleSubmit, reset, formState, setValue } = form;

    const isDsirRegister = watch('renewalData.formData.rdPersonalDetails.isDsirRegister');
    const registerOtherUniversity = watch('renewalData.formData.rdPersonalDetails.otherUniversity.registerOtherUniversity');
    console.log('renewalApplicationData', renewalApplicationData);
    useEffect(() => {
        if (!isDsirRegister) {
            setValue('renewalData.formData.rdPersonalDetails.dsirRegisterDateOfValidity', undefined, {
                shouldValidate: true,
                shouldDirty: true,
            });
            setValue('renewalData.formData.rdPersonalDetails.dsirRegisterNo', '', {
                shouldValidate: true,
                shouldDirty: true,
            });
            setValue(
                `renewalData.formData.rdPersonalDetails.dsirCertificateDoc`,
                {},
                {
                    shouldValidate: true,
                    shouldDirty: true,
                }
            );
        }
    }, [isDsirRegister, setValue]);

    useEffect(() => {
        if (!registerOtherUniversity) {
            setValue('renewalData.formData.rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate', undefined, {
                shouldValidate: true,
                shouldDirty: true,
            });
            setValue('renewalData.formData.rdPersonalDetails.otherUniversity.dsirRegisterUniversityNo', '', {
                shouldValidate: true,
                shouldDirty: true,
            });
            setValue('renewalData.formData.rdPersonalDetails.otherUniversity.recognizedBy', '', {
                shouldValidate: true,
                shouldDirty: true,
            });
            setValue(
                'renewalData.formData.rdPersonalDetails.otherUniversity.registerUniversityDoc',
                {},
                {
                    shouldValidate: true,
                    shouldDirty: true,
                }
            );
        }
    }, [registerOtherUniversity, setValue]);

    useEffect(() => {
        if (!renewalApplicationData?.renewalData?.formData && !renewalApplicationData?.formData) return;

        const formData = (renewalApplicationData?.renewalData?.formData ??
            renewalApplicationData?.formData) as SeedsStateFormDataType;

        if (!formData?.postalAddress) return;

        reset({
            renewalData: {
                formData: {
                    applicantDetails: {
                        fullName: formData?.applicantDetails?.fullName || '',
                    },
                    firmDetails: {
                        firmName: formData?.firmDetails?.firmName || '',
                        firmType: formData?.firmDetails?.firmType || undefined,
                        firmCapacity: formData?.firmDetails?.firmCapacity || undefined,
                        otherCapacity: formData?.firmDetails?.otherCapacity || undefined,
                        emailID: formData?.firmDetails?.emailID || '',
                    },
                    saleAddress: {
                        doorNo: formData?.saleAddress?.doorNo || '',
                        location: formData?.saleAddress?.location || '',
                        vtc: formData?.saleAddress?.vtc || '',
                        mmc: formData?.saleAddress?.mmc || '',
                        district: formData?.saleAddress?.district || '',
                        pinCode: formData?.saleAddress?.pinCode || '',
                        status: formData?.saleAddress?.status || '',
                        history: formData?.saleAddress?.history || [] as PremiseHistoryItem[],
                        coordinates: formData?.saleAddress?.coordinates || '',
                        subDivision: formData?.saleAddress?.subDivision || '',
                        state: formData?.saleAddress?.state || 'Andhra Pradesh',
                        isOutsideAp: formData?.saleAddress?.isOutsideAp ?? false,
                        processingType: formData?.saleAddress?.processingType || ProcessingType.OWN,
                        dateOfProcessing: formData?.saleAddress?.dateOfProcessing
                            ? new Date(formData.saleAddress.dateOfProcessing)
                            : undefined,
                    },
                    postalAddress: {
                        doorNo: formData?.postalAddress?.doorNo || '',
                        location: formData?.postalAddress?.location || '',
                        district: formData?.postalAddress?.district || '',
                        subDivision: formData?.postalAddress?.subDivision || '',
                        mmc: formData?.postalAddress?.mmc || '',
                        vtc: formData?.postalAddress?.vtc || '',
                        coordinates: formData?.postalAddress?.coordinates || '',
                        pinCode: formData?.postalAddress?.pinCode || '',
                        // state: formData?.postalAddress?.isOutsideAp ? formData?.postalAddress?.state || '' : 'Andhra Pradesh',
                        // isOutsideAp: formData?.postalAddress?.isOutsideAp || false,
                        isOutsideAp: formData?.postalAddress?.isOutsideAp ?? false,
                        state: formData?.postalAddress?.isOutsideAp ? (formData?.postalAddress?.state ?? '') : 'Andhra Pradesh',
                        processingType: formData?.postalAddress?.processingType || ProcessingType.OWN,
                        dateOfProcessing: formData?.postalAddress?.dateOfProcessing
                            ? new Date(formData.postalAddress.dateOfProcessing)
                            : undefined,
                    },
                    storageAddresses: formData?.storageAddresses?.length
                        ? formData.storageAddresses.map((addr) => ({
                              doorNo: addr.doorNo || '',
                              location: addr.location || '',
                              vtc: addr.vtc || '',
                              mmc: addr.mmc || '',
                              subDivision: addr.subDivision || '',
                              district: addr.district || '',
                              pinCode: addr.pinCode || '',
                              status: addr?.status || '',
                              history: addr?.history || [] as PremiseHistoryItem[],
                              coordinates: addr.coordinates || '',
                              state: addr.state || 'Andhra Pradesh',
                              isOutsideAp: addr.isOutsideAp ?? false,
                              processingType: addr.processingType || ProcessingType.OWN,
                              dateOfProcessing: addr.dateOfProcessing ? new Date(addr.dateOfProcessing) : undefined,
                          }))
                        : [
                              {
                                  doorNo: '',
                                  location: '',
                                  vtc: '',
                                  mmc: '',
                                  district: '',
                                  pinCode: '',
                                  coordinates: '',
                                  status: '',
                                  history: [] as PremiseHistoryItem[],
                                  subDivision: '',
                                  state: 'Andhra Pradesh',
                                  isOutsideAp: false,
                                  processingType: ProcessingType.OWN,
                                  dateOfProcessing: undefined,
                              },
                          ],
                    ...(selectedType !== 'DISTRICT' && {
                        processingAddresses: formData?.processingAddresses?.length
                            ? formData.processingAddresses?.map((procAddr: ProcessingAddressDetails) => {
                                  const addr = procAddr.address ?? procAddr;
                                  return {
                                      address: {
                                          doorNo: addr?.doorNo || '',
                                          location: addr?.location || '',
                                          vtc: addr?.vtc || '',
                                          mmc: addr?.mmc || '',
                                          district: addr?.district || '',
                                          pinCode: addr?.pinCode || '',
                                          coordinates: addr?.coordinates || '',
                                          status: addr?.status || '',
                                          history: addr?.history || [] as PremiseHistoryItem[],
                                          subDivision: addr?.subDivision || '',
                                          state: addr?.state || 'Andhra Pradesh',
                                          isOutsideAp: addr?.isOutsideAp ?? false,
                                          processingType: addr?.processingType || ProcessingType.OWN,
                                          dateOfProcessing: addr?.dateOfProcessing ? new Date(addr.dateOfProcessing) : undefined,
                                      },
                                      processingTypeDetails: {
                                          type: procAddr.processingTypeDetails?.type || '',
                                          apsscaNumber: procAddr.processingTypeDetails?.apsscaNumber || '',
                                          validityDate: procAddr.processingTypeDetails?.validityDate
                                              ? new Date(procAddr.processingTypeDetails.validityDate)
                                              : undefined,
                                      },
                                  };
                              })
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
                                          status: '',
                                          history: [] as PremiseHistoryItem[],
                                          processingType: ProcessingType.OWN,
                                          dateOfProcessing: undefined,
                                      },
                                      processingTypeDetails: {
                                          type: '',
                                          apsscaNumber: '',
                                          validityDate: undefined,
                                      },
                                  },
                              ],
                    }),
                    ...((subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') &&
                        'rdPersonalDetails' in formData && {
                            rdPersonalDetails: {
                                dateOfEstablishment: formData.rdPersonalDetails?.dateOfEstablishment
                                    ? new Date(formData.rdPersonalDetails.dateOfEstablishment)
                                    : undefined,
                                dsirRegisterNo: formData.rdPersonalDetails?.dsirRegisterNo || '',
                                dsirRegisterDateOfValidity:
                                    formData.rdPersonalDetails?.isDsirRegister &&
                                    formData.rdPersonalDetails?.dsirRegisterDateOfValidity
                                        ? new Date(formData.rdPersonalDetails.dsirRegisterDateOfValidity)
                                        : undefined,
                                isDsirRegister: formData.rdPersonalDetails?.isDsirRegister ?? false,
                                otherUniversity: {
                                    dsirRegisterUniversityNo:
                                        formData.rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || '',
                                    recognizedBy: formData.rdPersonalDetails?.otherUniversity?.recognizedBy || '',
                                    dsirRegisterUniversityDate:
                                        formData.rdPersonalDetails?.otherUniversity?.registerOtherUniversity &&
                                        formData.rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate
                                            ? new Date(formData.rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate)
                                            : undefined,
                                    registerOtherUniversity:
                                        formData.rdPersonalDetails?.otherUniversity?.registerOtherUniversity ?? false,
                                    registerUniversityDoc:
                                        formData.rdPersonalDetails?.otherUniversity?.registerUniversityDoc || {},
                                },
                                dsirCertificateDoc: formData.rdPersonalDetails?.dsirCertificateDoc || {},
                                unitAddress: {
                                    doorNo: formData.rdPersonalDetails?.unitAddress?.doorNo || '',
                                    location: formData.rdPersonalDetails?.unitAddress?.location || '',
                                    vtc: formData.rdPersonalDetails?.unitAddress?.vtc || '',
                                    mmc: formData.rdPersonalDetails?.unitAddress?.mmc || '',
                                    district: formData.rdPersonalDetails?.unitAddress?.district || '',
                                    pinCode: formData.rdPersonalDetails?.unitAddress?.pinCode || '',
                                    coordinates: formData.rdPersonalDetails?.unitAddress?.coordinates || '',
                                    subDivision: formData.rdPersonalDetails?.unitAddress?.subDivision || '',
                                    state: formData.rdPersonalDetails?.unitAddress?.state || 'Andhra Pradesh',
                                    isOutsideAp: formData.rdPersonalDetails?.unitAddress?.isOutsideAp ?? false,
                                    processingType: formData.rdPersonalDetails?.unitAddress?.processingType || ProcessingType.OWN,
                                    dateOfProcessing: formData.rdPersonalDetails?.unitAddress?.dateOfProcessing
                                        ? new Date(formData.rdPersonalDetails.unitAddress.dateOfProcessing)
                                        : undefined,
                                },
                                persons: formData.rdPersonalDetails?.persons?.length
                                    ? formData.rdPersonalDetails.persons.map((person: PersonDetails) => ({
                                          personType: person.personType || '',
                                          otherPersonType: person.otherPersonType || '',
                                          personName: person.personName || '',
                                          fatherName: person.fatherName || '',
                                          personAge: person.personAge || 0,
                                          personDOJ: person.personDOJ ? new Date(person.personDOJ) : undefined,
                                      }))
                                    : [
                                          {
                                              personType: '',
                                              otherPersonType: '',
                                              personName: '',
                                              fatherName: '',
                                              personAge: 0,
                                              personDOJ: undefined,
                                          },
                                      ],
                            },
                            rAndDFarm: formData.rAndDFarm?.length
                                ? formData.rAndDFarm.map((farm: RDFarmDetail) => ({
                                      type: farm.type || '',
                                      farmDetails: {
                                          address: {
                                              doorNo: farm.farmDetails?.address?.doorNo || '',
                                              location: farm.farmDetails?.address?.location || '',
                                              vtc: farm.farmDetails?.address?.vtc || '',
                                              mmc: farm.farmDetails?.address?.mmc || '',
                                              district: farm.farmDetails?.address?.district || '',
                                              pinCode: farm.farmDetails?.address?.pinCode || '',
                                              coordinates: farm.farmDetails?.address?.coordinates || '',
                                              subDivision: farm.farmDetails?.address?.subDivision || '',
                                              state: farm.farmDetails?.address?.state || 'Andhra Pradesh',
                                              isOutsideAp: farm.farmDetails?.address?.isOutsideAp ?? false,
                                              processingType: farm.farmDetails?.address?.processingType || ProcessingType.OWN,
                                              dateOfProcessing: farm.farmDetails?.address?.dateOfProcessing
                                                  ? new Date(farm.farmDetails.address.dateOfProcessing)
                                                  : undefined,
                                          },
                                          areaInAcres: farm.farmDetails?.areaInAcres || 0,
                                          irrigationFacility: farm.farmDetails?.irrigationFacility || '',
                                          mechanizationDetails: farm.farmDetails?.mechanizationDetails || '',
                                          surveyNumber: farm.farmDetails?.surveyNumber || '',
                                          dateOfValidity: farm.farmDetails?.dateOfValidity
                                              ? new Date(farm.farmDetails.dateOfValidity)
                                              : undefined,
                                          taxDocument: farm.farmDetails?.taxDocument || {},
                                          lessorDocument: farm.farmDetails?.lessorDocument || {},
                                          leaseDocument: farm.farmDetails?.leaseDocument || {},
                                          typeOfOwnership: farm.farmDetails?.typeOfOwnership || ProcessingType.OWN,
                                      },
                                  }))
                                : [
                                      {
                                          type: '',
                                          farmDetails: {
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
                                              areaInAcres: 0,
                                              irrigationFacility: '',
                                              mechanizationDetails: '',
                                              surveyNumber: '',
                                              dateOfValidity: new Date(),
                                              taxDocument: {},
                                              lessorDocument: {},
                                              leaseDocument: {},
                                              typeOfOwnership: ProcessingType.OWN,
                                          },
                                      },
                                  ],
                        }),
                } as SeedsFormDataType,
            },
        });
    }, [renewalApplicationData, reset, selectedType]);

    const capacityValue = watch('renewalData.formData.firmDetails.firmCapacity');
    const processingTypeValue = watch('renewalData.formData.saleAddress.processingType');

    const onSubmit = (data: { renewalData: { formData: any } }) => {
        if (selectedType !== 'DISTRICT' && data.renewalData.formData?.processingAddresses) {
            data.renewalData.formData?.processingAddresses?.map((addr: ProcessingAddressDetails) => {
                if (addr.address.isOutsideAp === true) {
                    addr.address.state = '';
                    addr.address.district = '';
                    addr.address.subDivision = '';
                    addr.address.mmc = undefined;
                    addr.address.vtc = undefined;
                    addr.address.pinCode = undefined;
                    addr.address.coordinates = undefined;
                    addr.address.status = undefined;
                    addr.address.history = [] as PremiseHistoryItem[];
                    addr.address.doorNo = undefined;
                    addr.address.location = undefined;
                    addr.address.processingType = undefined;
                    addr.address.dateOfProcessing = undefined;
                    addr.processingTypeDetails.apsscaNumber = '';
                    addr.processingTypeDetails.validityDate = undefined;
                    addr.processingTypeDetails.type = undefined;
                }
                if (addr.address.processingType === ProcessingType.OWN) {
                    addr.address.dateOfProcessing = undefined;
                }
            });
        }
        data.renewalData.formData?.storageAddresses?.map((addr: Address) => {
            if (addr.processingType === ProcessingType.OWN) {
                addr.dateOfProcessing = undefined;
            }
        });
        if (data.renewalData.formData?.saleAddress?.processingType === ProcessingType.OWN) {
            data.renewalData.formData.saleAddress.dateOfProcessing = undefined;
        }
        const renewalData: Partial<SeedsRenewalApplication> = {
            formData: {
                applicantDetails: {
                    ...(data.renewalData?.formData?.applicantDetails || {}),
                    mobileNumber: renewalApplicationData?.formData?.applicantDetails?.mobileNumber,
                    aadharNumber: renewalApplicationData?.formData?.applicantDetails?.aadharNumber,
                },
                firmDetails: data.renewalData?.formData?.firmDetails || {},
                saleAddress: data.renewalData?.formData?.saleAddress || {},
                postalAddress: data.renewalData?.formData?.postalAddress || {},
                storageAddresses:
                    data.renewalData?.formData?.storageAddresses ||
                    renewalApplicationData?.renewalData?.formData?.storageAddresses ||
                    [],
                responsiblePersons: renewalApplicationData?.formData?.responsiblePersons,
                notifiedKinds: renewalApplicationData?.formData?.notifiedKinds,
                ...(selectedType !== 'DISTRICT' && {
                    processingAddresses:
                        data.renewalData?.formData?.processingAddresses ||
                        renewalApplicationData?.renewalData?.formData?.processingAddresses ||
                        (renewalApplicationData?.formData as SeedsStateFormDataType)
                            ?.processingAddresses ||
                        [],
                }),
                nonNotifiedVarieties: renewalApplicationData?.formData?.nonNotifiedVarieties,
                ...((subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') && {
                    rdPersonalDetails: data.renewalData?.formData?.rdPersonalDetails as SeedsRenewalFormData['rdPersonalDetails'],
                    rAndDFarm: data.renewalData?.formData?.rAndDFarm || [],
                }),
            } as SeedsRenewalFormData,
        };
        onNext(renewalData);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form Errors:', errors);
    };

    const ownANDrented = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Rented', value: ProcessingType.RENTED },
    ];

    const options = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Custom', value: ProcessingType.CUSTOM },
    ];

    const isStateApplication = (data: SeedsApplicationType): data is SeedsStateApplicationType => {
        return (
            data.applicationForm?.subCategory === 'NOTIFIED' ||
            data.applicationForm?.subCategory === 'NON_NOTIFIED' ||
            data.applicationForm?.subCategory === 'BOTH'
        );
    };

    const processingAddresses = selectedType !== 'DISTRICT' ? watch('renewalData.formData.processingAddresses') : [];
    useEffect(() => {}, [processingAddresses]);
    const getDocumentsData = (level: string): License[] => {
        if (level === Level.DISTRICT) return DistrictRenewalLicense[0].districtRenewalItems;

        if (level === Level.STATE) {
            if (subCategory) {
                switch (subCategory) {
                    case SubCategory.NOTIFIED:
                        return StateRenewalNotifiedChecklist;
                    case SubCategory.NON_NOTIFIED:
                    case SubCategory.BOTH:
                        return StateRenewalNon_Notified_and__both_Checklist;
                }
            }
        }
        return [];
    };
    const isOutsideAP = watch('renewalData.formData.postalAddress.isOutsideAp', false);
    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, handleErrors)} className="space-y-6">
                <div className="flex justify-between">
                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold">Firm Details</Text>
                    <Button
                        type="button"
                        className="h-10 w-48 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                        style={{
                            background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                        }}
                        onClick={() => setIsCheckListOpen(true)}
                    >
                        Required Documents
                    </Button>
                    <Checklist
                        docList={getDocumentsData(level)}
                        open={isCheckListOpen}
                        onClose={() => setIsCheckListOpen(false)}
                    />
                </div>

                <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
                    <div>
                        <OlmsFormInput
                            control={control}
                            name="renewalData.formData.firmDetails.firmName"
                            label="Firm Name"
                            placeholder="Name of the Firm"
                            disable={!isLegacy}
                        />
                    </div>
                    <div>
                        <OlmsDropdownField
                            control={control}
                            name="renewalData.formData.firmDetails.firmType"
                            label="Firm Type"
                            items={FirmTypes}
                            placeholder="Select Firm Type"
                            disable={!isLegacy}
                        />
                    </div>
                    <div>
                        <OlmsDropdownField
                            control={control}
                            name="renewalData.formData.firmDetails.firmCapacity"
                            label="Capacity in which the application is made"
                            items={Roles}
                            placeholder="Select Capacity"
                            disable={!isLegacy}
                            aria-required="true"
                        />
                    </div>
                    {capacityValue === FirmCapacity.ANY_OTHER && (
                        <div>
                            <OlmsFormInput
                                control={control}
                                name="renewalData.formData.firmDetails.otherCapacity"
                                label="Other Capacity"
                                placeholder="Specify Other Capacity"
                                disable={!isLegacy}
                                aria-required="true"
                            />
                        </div>
                    )}
                    <div>
                        <OlmsFormInput
                            control={control}
                            name="renewalData.formData.firmDetails.emailID"
                            label="Firm Email ID"
                            placeholder="Enter Firm Email"
                            disable={!isLegacy}
                            aria-required="true"
                        />
                    </div>
                </div>

                <Text className="text-olms-primary-dark-blue text-2xl font-semibold">Applicant Details</Text>
                <div>
                    <OlmsFormInput
                        control={control}
                        name="renewalData.formData.applicantDetails.fullName"
                        label="Applicant Name"
                        placeholder="Enter Applicant Name"
                        disable={!isLegacy}
                        aria-required="true"
                    />
                </div>

                <Text className="text-olms-primary-dark-blue text-2xl font-semibold">Postal Address of the Applicant</Text>
                <OlmsRadioField
                    control={control}
                    name="renewalData.formData.postalAddress.isOutsideAp"
                    options={[
                        { label: 'Inside AP', value: false },
                        { label: 'Outside AP', value: true },
                    ]}
                    isDeselect={!isLegacy}
                    disabled={!isLegacy}
                />
                <div className="mb-16 mt-8 w-full">
                    {/* <AddressComponents
                        control={control}
                        namePrefix="renewalData.formData.postalAddress"
                        isState={true}
                        isStateDisabled={!isOutsideAP}
                        disable={!isLegacy}
                    /> */}
                    <AddressComponents
                        key={`postal-${isOutsideAP ? 'outside' : 'inside'}`}
                        control={control}
                        namePrefix="renewalData.formData.postalAddress"
                        isState={true}
                        isStateDisabled={!isOutsideAP}
                        disable={!isLegacy}
                    />
                </div>

                <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">Place of Business</Text>
                <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6">
                    <Text className="font-semibold text-md text-black text-left mb-4">Place of Sale</Text>
                    <AddressComponents
                        namePrefix="renewalData.formData.saleAddress"
                        control={control}
                        isGeolocation={true}
                        disable={!isLegacy}
                    />

                    <div className="mt-6 mb-4">
                        <OlmsRadioField
                            control={control}
                            name="renewalData.formData.saleAddress.processingType"
                            options={ownANDrented}
                            isDeselect={!isLegacy}
                        />
                    </div>

                    {processingTypeValue === ProcessingType.RENTED && (
                        <div className="mt-4 mb-4">
                            <DatePickerViews
                                control={control}
                                name="renewalData.formData.saleAddress.dateOfProcessing"
                                label="Date of Validity"
                                placeHolder="Date of Validity"
                                hidePastDates
                                aria-required="true"
                            />
                        </div>
                    )}
                </div>

                <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                    <Text className="font-semibold text-md text-black text-left">Place of Storage</Text>
                    <DynamicArrayInput
                        form={form}
                        name="renewalData.formData.storageAddresses"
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
                        disable={!isLegacy}
                        title="Storage address"
                        isIcon="storage"
                    >
                        {(index: number) => {
                            const isOutsideAp = watch(`renewalData.formData.storageAddresses.${index}.isOutsideAp`);
                            const processingType = watch(`renewalData.formData.storageAddresses.${index}.processingType`);
                            return (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                    <Text className="font-semibold text-md text-black text-left mb-4">
                                        Storage address {index + 1}
                                    </Text>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`renewalData.formData.storageAddresses.${index}`}
                                        isGeolocation={true}
                                        isState={true}
                                        isStateDisabled={!isOutsideAp}
                                        disable={!isLegacy}
                                    />
                                    <div className="mt-6 mb-4">
                                        <OlmsRadioField
                                            control={control}
                                            name={`renewalData.formData.storageAddresses.${index}.processingType`}
                                            options={ownANDrented}
                                            isDeselect={!isLegacy}
                                        />
                                    </div>

                                    {processingType === ProcessingType.RENTED && (
                                        <div className="mt-4 mb-4">
                                            <DatePickerViews
                                                control={control}
                                                name={`renewalData.formData.storageAddresses.${index}.dateOfProcessing`}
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

                {selectedType !== 'DISTRICT' && (
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <Text className="font-semibold text-md text-black text-left">Place of Processing & Packing</Text>
                        <DynamicArrayInput
                            form={form}
                            name="renewalData.formData.processingAddresses"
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
                                    type: '',
                                    apsscaNumber: '',
                                    validityDate: undefined,
                                },
                            }}
                            disable={!isLegacy}
                            title="Processing address"
                        >
                            {(index: number) => {
                                const type = watch(
                                    `renewalData.formData.processingAddresses.${index}.processingTypeDetails.type`
                                );
                                const isOutsideAp = watch(
                                    `renewalData.formData.processingAddresses.${index}.address.isOutsideAp`
                                );
                                const processingType = watch(
                                    `renewalData.formData.processingAddresses.${index}.address.processingType`
                                );
                                return (
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                        <Text className="font-semibold text-md text-black text-left mb-4">
                                            Processing address {index + 1}
                                        </Text>
                                        <div className="mt-4 mb-4">
                                            <OlmsRadioField
                                                control={control}
                                                name={`renewalData.formData.processingAddresses.${index}.address.isOutsideAp`}
                                                options={[
                                                    { label: 'Inside AP', value: false },
                                                    { label: 'Outside AP', value: true },
                                                ]}
                                                isDeselect={true}
                                                disabled={!isLegacy}
                                            />
                                        </div>
                                        {isOutsideAp === false && (
                                            <>
                                                <AddressComponents
                                                    control={control}
                                                    isGeolocation={true}
                                                    namePrefix={`renewalData.formData.processingAddresses.${index}.address`}
                                                    isState={true}
                                                    isStateDisabled={!isOutsideAp}
                                                    disable={!isLegacy}
                                                />
                                                <OlmsStringRadioField
                                                    control={control}
                                                    name={`renewalData.formData.processingAddresses.${index}.processingTypeDetails.type`}
                                                    options={options}
                                                />
                                                {processingType === ProcessingType.RENTED && (
                                                    <DatePickerViews
                                                        control={control}
                                                        name={`renewalData.formData.processingAddresses.${index}.address.dateOfProcessing`}
                                                        label="Date of Validity"
                                                        placeHolder="Date of Validity"
                                                        hidePastDates
                                                    />
                                                )}
                                                {type && (
                                                    <div className="grid grid-cols-2 gap-x-12 gap-y-7 mt-6">
                                                        <div>
                                                            <OlmsFormInput
                                                                control={control}
                                                                name={`renewalData.formData.processingAddresses.${index}.processingTypeDetails.apsscaNumber`}
                                                                label="APSSCA Number"
                                                                placeholder="APSSCA Number"
                                                            />
                                                        </div>
                                                        <div>
                                                            <DatePickerViews
                                                                control={control}
                                                                name={`renewalData.formData.processingAddresses.${index}.processingTypeDetails.validityDate`}
                                                                label="Date of Validity"
                                                                placeHolder="Date of Validity"
                                                                hidePastDates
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

                {(subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') && (
                    <>
                        <Text className="text-xl font-semibold text-olms-primary-dark-blue">
                            Research and Development (R & D) Details
                        </Text>
                        {renewalApplicationData && isStateApplication(renewalApplicationData) && (
                            <RDDetails
                                applicationData={renewalApplicationData}
                                namePrefix="renewalData.formData.rdPersonalDetails"
                                form={form}
                                disable={!isLegacy}
                            />
                        )}
                        {renewalApplicationData && isStateApplication(renewalApplicationData) && (
                            <RandDFarmDetails
                                form={form}
                                namePrefix="renewalData.formData.rAndDFarm"
                                applicationData={renewalApplicationData}
                            />
                        )}
                    </>
                )}
                <div className="flex items-center justify-end mt-7">
                    <Button
                        onClick={onPrevious}
                        type="button"
                        className="mr-5 h-14 w-48 flex items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        aria-label="Go to previous step"
                    >
                        <ChevronLeft size={30} />
                        <span className="flex-grow text-center">Prev</span>
                    </Button>
                    <Button
                        type="submit"
                        className="h-14 w-48 rounded-md bg-green-500 px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                        aria-label="Go to next step"
                    >
                        <span className="flex-grow text-center">Next</span>
                        <ChevronRight size={30} />
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
};
