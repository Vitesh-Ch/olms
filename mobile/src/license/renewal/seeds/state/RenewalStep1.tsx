import React, { useEffect } from "react";
import { StyleSheet, Text, View, TouchableOpacity, Platform } from "react-native";
import { SeedsRenewalApplication } from "../../../../../shared/interfaces/seeds/renewal/renewalAmendment";
import { SeedsApplicationType, SeedsStateFormDataType, SeedsStateApplicationType } from "../../../../../shared/interfaces/seeds/seedsTypes";
import { Level } from "../../../../../shared/utilities/enum/level";
import { theme } from "../../../../theme/core";
import { dateValidation, firmDetailsSchema, nameValidation, addressValidation } from "../../../../../shared/validation/validation-schema";
import { processingAddressesSchema } from "../../../../../shared/validation/processingAddressValidationSchema";
import { RandDPersonalDetailsSchemaWEB, SeedMultiplicationFarmSchema } from "../../../../../shared/validation/schemas";
import z from "zod";
import { zodResolver } from '@hookform/resolvers/zod'
import { ProcessingType } from "../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface";
import { PersonDetails } from "../../../../../shared/interfaces/additionalInterfaces/rdPersonalDetails.interface";
import { RandDFarmDetails as RandDFarmDetailsType } from "../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface";
import { Document } from "../../../../../shared/interfaces/document/document.interface";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";
import OLMSInputField from "../../../../shared/components/OLMSInputField";
import OLMSSelectField from "../../../../shared/components/OLMSSelectField";
import OLMSAddressFieldComponent from "../../../../shared/components/OLMSAddressFieldComponent";
import OLMSRadioGroup from "../../../../shared/components/OLMSRadioGroup";
import OLMSButton from "../../../../shared/components/OLMSButton";
import { FirmCapacity } from "../../../../../shared/utilities/enum/firmCapacity";
import { Messages } from "../../../../../shared/utilities/messages";
import OLMSAddressField from "../../../../shared/components/OLMSAddressField";
import OLMSDatePicker from "../../../../shared/components/OLMSDatePicker";
import { RDDetails } from "./components/RDDetails";
import { RandDFarmDetails } from "./components/RandDFarmDetails";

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

    // If it's the first renewal, allow editing. If not first renewal, make fields read-only
    const isFirstRenewal = renewalApplicationData?.formData?.isFirstRenewal;
    const allowEditing = isFirstRenewal === true;
    
    // Debug log to check allowEditing value
    console.log('allowEditing:', allowEditing, 'isFirstRenewal:', isFirstRenewal);
    
    const selectedType = renewalApplicationData?.applicationForm?.level;
    const subCategory = renewalApplicationData?.applicationForm?.subCategory;

    // Use the standard address validation from validation-schema.ts
    const PostalAddressSchema = addressValidation(false, true, true, true, false, true, true)
        .extend({
            processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).default(ProcessingType.OWN),
            dateOfProcessing: dateValidation('Date of validity').optional(),
        })
        .refine((data) => data.processingType !== ProcessingType.RENTED || data.dateOfProcessing !== undefined, {
            path: ['dateOfProcessing'],
            message: 'Date of validity is required',
        });

    const AddressSchema = addressValidation(false, true, true, true, false, true, true)
        .extend({
            processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).default(ProcessingType.OWN),
            dateOfProcessing: dateValidation('Date of validity').optional(),
        })
        .refine((data) => data.processingType !== ProcessingType.RENTED || data.dateOfProcessing !== undefined, {
            path: ['dateOfProcessing'],
            message: 'Date of validity is required',
        });

    const rAndDFarmSchema = z.object({
        type: nameValidation('Type', /^[^/=+.\@*]*$/),
        farmDetails: SeedMultiplicationFarmSchema,
    });

    // Custom firm details schema that handles enum values properly
    const CustomFirmDetailsSchema = z.object({
        firmName: nameValidation('Firm Name'),
        firmCapacity: z.nativeEnum(FirmCapacity, {
            required_error: 'Firm capacity is required',
            invalid_type_error: 'Invalid firm capacity value',
        }),
        firmType: nameValidation('Firm Type'),
        emailID: z.string().email('Invalid email format').min(1, 'Email is required'),
        otherCapacity: z
            .string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .optional(),
    }).refine(
        (data) => {
            if (data.firmCapacity === FirmCapacity.ANY_OTHER) {
                return data.otherCapacity !== undefined && data.otherCapacity.trim().length > 0;
            }
            return true;
        },
        {
            message: 'Other capacity is required',
            path: ['otherCapacity'],
        },
    );

    // Custom processing address schema that matches the form structure
    const CustomProcessingAddressSchema = z.object({
        address: z.object({
            doorNo: z.string().optional(),
            location: z.string().optional(),
            vtc: z.string().optional(),
            mmc: z.string().optional(),
            district: z.string().optional(),
            pinCode: z.string().optional(),
            coordinates: z.string().optional(),
            subDivision: z.string().optional(),
            state: z.string().optional(),
            isOutsideAp: z.boolean().default(false),
            processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).default(ProcessingType.OWN),
            dateOfProcessing: dateValidation('Date of validity').optional(),
        }).optional(),
        processingTypeDetails: z.object({
            type: z.string().optional(),
            apsscaNumber: z.string().optional(),
            validityDate: dateValidation('Validity').optional(),
        }),
    }).superRefine((data, ctx) => {
        // Only validate address fields when isOutsideAp is false
        if (data.address?.isOutsideAp === false) {
            if (!data.address.district?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'District is required',
                    path: ['address', 'district'],
                });
            }
            if (!data.address.pinCode?.trim() || data.address.pinCode.length !== 6 || !/^\d{6}$/.test(data.address.pinCode)) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Pincode must be exactly 6 digits',
                    path: ['address', 'pinCode'],
                });
            }
            if (!data.address.vtc?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Village/Town/City is required',
                    path: ['address', 'vtc'],
                });
            }
            if (!data.address.state?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'State is required',
                    path: ['address', 'state'],
                });
            }
            if (!data.address.subDivision?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Subdivision is required',
                    path: ['address', 'subDivision'],
                });
            }
            if (!data.address.location?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Location is required',
                    path: ['address', 'location'],
                });
            }
            if (!data.address.coordinates?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Coordinates is required',
                    path: ['address', 'coordinates'],
                });
            }
            if (!data.address.doorNo?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Door No is required',
                    path: ['address', 'doorNo'],
                });
            }
            if (!data.address.mmc?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: 'Mandal/Municipality/Corporation is required',
                    path: ['address', 'mmc'],
                });
            }
        }

        // Validate processing type details when address is inside AP
        if (data.address?.isOutsideAp === false) {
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

    const SeedsApplicationBothSchema = z.object({
        renewalData: z.object({
            formData: z.object({
                applicantDetails: z.object({
                    fullName: z.string().min(1, 'Applicant name is required'),
                }),
                firmDetails: CustomFirmDetailsSchema,
                saleAddress: AddressSchema,
                postalAddress: AddressSchema,
                processingAddresses: z.array(CustomProcessingAddressSchema).min(1, 'At least one processing address is required').optional(),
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
                firmDetails: CustomFirmDetailsSchema,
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
                firmDetails: CustomFirmDetailsSchema,
                saleAddress: AddressSchema,
                postalAddress: PostalAddressSchema,
                storageAddresses: z.array(AddressSchema).min(1, 'At least one storage address is required'),
                processingAddresses: z.array(CustomProcessingAddressSchema).min(1, 'At least one processing address is required').optional(),
            }),
        }),
    });

    // Schema selection logic matching web implementation
    const selectedSchema =
        subCategory === 'NOTIFIED'
            ? SeedsApplicationNotifiedSchema
            : subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH'
              ? SeedsApplicationBothSchema
              : SeedsApplicationDistrictSchema;

    const defaultValues={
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
                                pinCode: '',
                                coordinates: '',
                                subDivision: '',
                                state: 'Andhra Pradesh',
                                isOutsideAp: false,
                                processingType: ProcessingType.OWN,
                                dateOfProcessing: undefined,
                            },
                        ],
                ...(subCategory !== 'DISTRICT' && {
                    processingAddresses: renewalApplicationData?.renewalData?.formData?.processingAddresses?.length
                        ? renewalApplicationData.renewalData.formData.processingAddresses.map((procAddr: any) => {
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
                            ? renewalApplicationData.renewalData.formData.rAndDFarm.map((farm: RandDFarmDetailsType) => ({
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
                              ?                                 renewalApplicationData.formData.rAndDFarm.map(
                                    (farm: RandDFarmDetailsType): RandDFarmDetailsType => ({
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
                                        type: undefined,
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
    }
    const form = useForm({
        resolver: zodResolver(selectedSchema),
        mode: 'all',
        defaultValues,
    });
    
    const { control, watch, handleSubmit, reset, formState, setValue, trigger } = form;

    // Watch values for conditional rendering and effects
    const isDsirRegister = watch('renewalData.formData.rdPersonalDetails.isDsirRegister');
    const registerOtherUniversity = watch('renewalData.formData.rdPersonalDetails.otherUniversity.registerOtherUniversity');
    const capacityValue = watch('renewalData.formData.firmDetails.firmCapacity');
    const processingTypeValue = watch('renewalData.formData.saleAddress.processingType');

    // useEffect hooks for form state management (matching web implementation)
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

        const formData =
            (renewalApplicationData?.renewalData?.formData as SeedsStateFormDataType) ||
            (renewalApplicationData?.formData as SeedsStateFormDataType);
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
                        state: formData?.postalAddress?.isOutsideAp ? formData?.postalAddress?.state || '' : 'Andhra Pradesh',
                        isOutsideAp: formData?.postalAddress?.isOutsideAp || false,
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
                                  subDivision: '',
                                  state: 'Andhra Pradesh',
                                  isOutsideAp: false,
                                  processingType: ProcessingType.OWN,
                                  dateOfProcessing: undefined,
                              },
                          ],
                    ...(subCategory !== 'DISTRICT' && {
                        processingAddresses: formData?.processingAddresses?.length
                            ? formData.processingAddresses.map((procAddr: any) => {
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
                                ? formData.rAndDFarm.map((farm: RandDFarmDetailsType) => ({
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
                                          type: undefined,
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
        });
    }, [renewalApplicationData, reset, selectedType]);

    // Form submission handler
    const onSubmit = (data: { renewalData: { formData: any } }) => {
        console.log('On Next Clicked - Full Data:', JSON.stringify(data, null, 2));
        console.log('Firm Details:', data.renewalData?.formData?.firmDetails);
        console.log('Postal Address:', data.renewalData?.formData?.postalAddress);
        console.log('Sale Address:', data.renewalData?.formData?.saleAddress);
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
                storageAddresses: data.renewalData?.formData?.storageAddresses || [],
                responsiblePersons: renewalApplicationData?.formData?.responsiblePersons || [],
                notifiedKinds: renewalApplicationData?.formData?.notifiedKinds,
                ...(subCategory !== 'DISTRICT' ? {
                    processingAddresses: data.renewalData?.formData?.processingAddresses || [],
                } : {
                    processingAddresses: [],
                }),
                nonNotifiedVarieties: renewalApplicationData?.formData?.nonNotifiedVarieties,
                ...((subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') ? {
                    rdPersonalDetails: data.renewalData?.formData?.rdPersonalDetails || {},
                    rAndDFarm: data.renewalData?.formData?.rAndDFarm || [],
                } : {
                    rdPersonalDetails: {},
                    rAndDFarm: [],
                }),
            },
        };
        onNext(renewalData);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form Errors:', JSON.stringify(errors, null, 2));
        
        // Log specific field errors for debugging
        if (errors && typeof errors === 'object') {
            const errorObj = errors as any;
            if (errorObj.renewalData?.formData) {
                console.log('Firm Details Errors:', errorObj.renewalData.formData.firmDetails);
                console.log('Postal Address Errors:', errorObj.renewalData.formData.postalAddress);
                console.log('Sale Address Errors:', errorObj.renewalData.formData.saleAddress);
                console.log('Storage Addresses Errors:', errorObj.renewalData.formData.storageAddresses);
                console.log('Processing Addresses Errors:', errorObj.renewalData.formData.processingAddresses);
            }
        }
    };
    // Helper function to check if it's a state application
    const isStateApplication = (data: SeedsApplicationType): data is SeedsApplicationType => {
        return (
            data.applicationForm?.subCategory === 'NOTIFIED' ||
            data.applicationForm?.subCategory === 'NON_NOTIFIED' ||
            data.applicationForm?.subCategory === 'BOTH'
        );
    };

    // Dropdown options
    const firmTypeOptions = [
        { label: 'Individual', value: 'Individual' },
        { label: 'Partnership', value: 'Partnership' },
        { label: 'Company', value: 'Company' },
        { label: 'Society', value: 'Society' },
        { label: 'Trust', value: 'Trust' },
    ];

    const firmCapacityOptions = [
        { label: 'Proprietor', value: FirmCapacity.PROPRIETOR },
        { label: 'Partner', value: FirmCapacity.PARTNER },
        { label: 'Manager', value: FirmCapacity.MANAGER },
        { label: 'Managing Director', value: FirmCapacity.MANAGING_DIRECTOR },
        { label: 'Karta', value: FirmCapacity.KARTA },
        { label: 'Any Other', value: FirmCapacity.ANY_OTHER },
    ];

    const ownAndRentedOptions = [
        { label: 'Own', value: ProcessingType.OWN },
        { label: 'Rented', value: ProcessingType.RENTED },
    ];

    const { fields: storageFields, append: appendStorage, remove: removeStorage } = useFieldArray({
        control,
        name: 'renewalData.formData.storageAddresses'
    }
    )
    const { fields: processingFields, append: appendProcessing, remove: removeProcessing } = useFieldArray({
        control,
        name: 'renewalData.formData.processingAddresses'
    }
    )

    return (
        <View style={styles.container}>
            <View style={styles.formContainer}>
                <Text style={styles.sectionTitle}>Firm Details</Text>
                
                <OLMSInputField
                    control={control}
                    name="renewalData.formData.firmDetails.firmName"
                    label="Firm Name"
                    //      disabled={!allowEditing}
                    errorMessage={formState.errors.renewalData?.formData?.firmDetails?.firmName?.message}
                />
                
                <OLMSSelectField
                    control={control}
                    name="renewalData.formData.firmDetails.firmType"
                    label="Firm Type"
                    data={firmTypeOptions}
                    //isDisabled={!allowEditing}
                    errorMessage={formState.errors.renewalData?.formData?.firmDetails?.firmType?.message}
                />
                
                <OLMSSelectField
                    control={control}
                    name="renewalData.formData.firmDetails.firmCapacity"
                    label="Capacity in which the application is made"
                    data={firmCapacityOptions}
                    //isDisabled={!allowEditing}
                    errorMessage={formState.errors.renewalData?.formData?.firmDetails?.firmCapacity?.message}
                />
                
                {capacityValue === FirmCapacity.ANY_OTHER && (
                    <OLMSInputField
                        control={control}
                        name="renewalData.formData.firmDetails.otherCapacity"
                        label="Other Capacity"
                        //disabled={!allowEditing}
                        errorMessage={formState.errors.renewalData?.formData?.firmDetails?.otherCapacity?.message}
                    />
                )}
                
                <OLMSInputField
                    control={control}
                    name="renewalData.formData.firmDetails.emailID"
                    label="Firm Email ID"
                    //disabled={!allowEditing}
                    errorMessage={formState.errors.renewalData?.formData?.firmDetails?.emailID?.message}
                />

                <Text style={styles.sectionTitle}>Applicant Details</Text>
                
                <OLMSInputField
                    control={control}
                    name="renewalData.formData.applicantDetails.fullName"
                    label="Applicant Name"
                   // disabled={!allowEditing}
                    errorMessage={formState.errors.renewalData?.formData?.applicantDetails?.fullName?.message}
                />

                <Text style={styles.sectionTitle}>Postal Address of the Applicant</Text>
                
                <OLMSRadioGroup
                    control={control}
                    name="renewalData.formData.postalAddress.isOutsideAp"
                    errorMessage={formState.errors.renewalData?.formData?.postalAddress?.isOutsideAp?.message}
                    falseLabelText="Inside AP"
                    trueLabelText="Outside AP"
                />
                
                <OLMSAddressField
                    control={control}
                    namePrefix="renewalData.formData.postalAddress"
                    isState={true}
                    //isDisable={!allowEditing}
                    setValue={setValue}
                    errors={formState.errors.renewalData?.formData?.postalAddress} 
                />

                <Text style={styles.sectionTitle}>Place of Business</Text>
                
                <View style={styles.businessCard}>
                    <Text style={styles.cardTitle}>Place of Sale</Text>
                    
                    <OLMSAddressField
                        control={control}
                        namePrefix="renewalData.formData.saleAddress"
                       // isDisable={!allowEditing}
                        setValue={setValue}
                        errors={formState.errors.renewalData?.formData?.saleAddress}
                    />
                    
                    <View style={styles.radioContainer}>
                        <Text style={styles.radioLabel}>Processing Type</Text>
                        <View style={styles.radioButtonContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.radioButton,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.OWN ? styles.selectedRadio : styles.unselectedRadio
                                ]}
                                onPress={() => setValue(`renewalData.formData.saleAddress.processingType`, ProcessingType.OWN)}
                                disabled={false}
                            >
                                <View style={[
                                    styles.radioCircle,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.OWN ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                ]}>
                                    {watch('renewalData.formData.saleAddress.processingType') === ProcessingType.OWN && <View style={styles.innerCircle} />}
                                </View>
                                <Text style={[
                                    styles.radioText,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.OWN ? styles.selectedRadioText : styles.unSelectedRadioText
                                ]}>
                                    Own
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.radioButton,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.RENTED ? styles.selectedRadio : styles.unselectedRadio
                                ]}
                                onPress={() => setValue(`renewalData.formData.saleAddress.processingType`, ProcessingType.RENTED)}
                                disabled={false}
                            >
                                <View style={[
                                    styles.radioCircle,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.RENTED ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                ]}>
                                    {watch('renewalData.formData.saleAddress.processingType') === ProcessingType.RENTED && <View style={styles.innerCircle} />}
                                </View>
                                <Text style={[
                                    styles.radioText,
                                    watch('renewalData.formData.saleAddress.processingType') === ProcessingType.RENTED ? styles.selectedRadioText : styles.unSelectedRadioText
                                ]}>
                                    Rented
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {watch('renewalData.formData.saleAddress.processingType') === ProcessingType.RENTED && (
                        <>
                            <OLMSDatePicker
                                control={control}
                                name={`renewalData.formData.saleAddress.dateOfProcessing`}
                                label="Date of Validity"
                                errorMessage={formState.errors.renewalData?.formData?.saleAddress?.dateOfProcessing?.message}
                                allowPastDates={false}
                            />
                        </>
                    )}
                </View>

                <View style={styles.businessCard}>
                    <Text style={styles.cardTitle}>Place of Storage</Text>
                    {storageFields.map((field, index) => {
                        const type = watch(`renewalData.formData.storageAddresses.${index}.processingType`);
                        return (
                            <View key={field.id} style={styles.businessCard}>
                                <Text style={styles.cardTitle}>Storage address {index + 1}</Text>
                                <OLMSAddressField
                                    control={control}
                                    namePrefix={`renewalData.formData.storageAddresses.${index}`}
                                    errors={formState.errors.renewalData?.formData?.storageAddresses?.[index]}
                                    onAddressSelect={(data) => {
                                        setValue(
                                          `renewalData.formData.storageAddresses.${index}.coordinates`,
                                          data.coordinates || '',
                                        );
                                        trigger(`renewalData.formData.storageAddresses.${index}.coordinates`);
                                      }}
                                    isGeo={true}
                                    isState={true}
                                />
                                <View style={styles.radioContainer}>
                                    <Text style={styles.radioLabel}>Processing Type</Text>
                                    <View style={styles.radioButtonContainer}>
                                        <TouchableOpacity
                                            style={[
                                                styles.radioButton,
                                                type === ProcessingType.OWN ? styles.selectedRadio : styles.unselectedRadio
                                            ]}
                                            onPress={() => setValue(`renewalData.formData.storageAddresses.${index}.processingType`, ProcessingType.OWN)}
                                            disabled={false}
                                        >
                                            <View style={[
                                                styles.radioCircle,
                                                type === ProcessingType.OWN ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                            ]}>
                                                {type === ProcessingType.OWN && <View style={styles.innerCircle} />}
                                            </View>
                                            <Text style={[
                                                styles.radioText,
                                                type === ProcessingType.OWN ? styles.selectedRadioText : styles.unSelectedRadioText
                                            ]}>
                                                Own
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[
                                                styles.radioButton,
                                                type === ProcessingType.RENTED ? styles.selectedRadio : styles.unselectedRadio
                                            ]}
                                            onPress={() => setValue(`renewalData.formData.storageAddresses.${index}.processingType`, ProcessingType.RENTED)}
                                            disabled={false}
                                        >
                                            <View style={[
                                                styles.radioCircle,
                                                type === ProcessingType.RENTED ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                            ]}>
                                                {type === ProcessingType.RENTED && <View style={styles.innerCircle} />}
                                            </View>
                                            <Text style={[
                                                styles.radioText,
                                                type === ProcessingType.RENTED ? styles.selectedRadioText : styles.unSelectedRadioText
                                            ]}>
                                                Rented
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {type === ProcessingType.RENTED && (
                                    <>
                                        <OLMSDatePicker
                                            control={control}
                                            name={`renewalData.formData.storageAddresses.${index}.dateOfProcessing`}
                                            label="Date of Validity"
                                            errorMessage={formState.errors.renewalData?.formData?.storageAddresses?.[index]?.dateOfProcessing?.message}
                                            allowPastDates={false}
                                        />
                                    </>
                                )}
                            </View>
                        )
                    })}
                </View>

                {selectedType !== 'DISTRICT' && (
                    <View style={styles.businessCard}>
                        <Text style={styles.cardTitle}>Place of Processing & Packing</Text>
                        {processingFields.map((field, index) => {
                            // Watch values for conditional rendering
                            const isOutsideAp = watch(`renewalData.formData.processingAddresses.${index}.address.isOutsideAp`);
                            const processingType = watch(`renewalData.formData.processingAddresses.${index}.address.processingType`);
                            const type = watch(`renewalData.formData.processingAddresses.${index}.processingTypeDetails.type`);
                            
                            // Debug log for processing type values
                            console.log(`Processing address ${index + 1} - processingType:`, processingType, 'type:', type);
                            
                            return (
                                <View key={field.id} style={styles.businessCard}>
                                    <Text style={styles.cardTitle}>Processing address {index + 1}</Text>
                                    
                                    {/* Inside/Outside AP Radio Button */}
                                    <View style={styles.radioContainer}>
                                        <OLMSRadioGroup
                                            control={control}
                                            name={`renewalData.formData.processingAddresses.${index}.address.isOutsideAp`}
                                            trueLabelText="Outside AP"
                                            falseLabelText="Inside AP"
                                            errorMessage={formState.errors.renewalData?.formData?.processingAddresses?.[index]?.address?.isOutsideAp?.message as string | undefined}
                                        />
                                    </View>
                                    
                                    {/* Address fields - only show when Inside AP */}
                                    {isOutsideAp === false && (
                                        <>
                                            <OLMSAddressField
                                                control={control}
                                                namePrefix={`renewalData.formData.processingAddresses.${index}.address`}
                                                errors={formState.errors.renewalData?.formData?.processingAddresses?.[index]?.address}
                                                onAddressSelect={(data) => {
                                                    setValue(
                                                      `renewalData.formData.processingAddresses.${index}.address.coordinates`,
                                                      data?.coordinates,
                                                    );
                                                    trigger(`renewalData.formData.processingAddresses.${index}.address.coordinates`);
                                                  }}
                                                isGeo={true}
                                                isState={true}
                                                //isDisable={!allowEditing}
                                                setValue={setValue}
                                            />
                                            
                                            {/* Processing Type Radio Button (Own/Rented) */}
                                            <View style={styles.radioContainer}>
                                                <Text style={styles.radioLabel}>Processing Type</Text>
                                                <View style={styles.radioButtonContainer}>
                                                    <TouchableOpacity
                                                        style={[
                                                            styles.radioButton,
                                                            processingType === ProcessingType.OWN ? styles.selectedRadio : styles.unselectedRadio
                                                        ]}
                                                        onPress={() => {
                                                            console.log('Setting OWN for index:', index);
                                                            setValue(`renewalData.formData.processingAddresses.${index}.address.processingType`, ProcessingType.OWN);
                                                            setValue(`renewalData.formData.processingAddresses.${index}.processingTypeDetails.type`, ProcessingType.OWN);
                                                        }}
                                                        disabled={false}
                                                    >
                                                        <View style={[
                                                            styles.radioCircle,
                                                            processingType === ProcessingType.OWN ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                                        ]}>
                                                            {processingType === ProcessingType.OWN && <View style={styles.innerCircle} />}
                                                        </View>
                                                        <Text style={[
                                                            styles.radioText,
                                                            processingType === ProcessingType.OWN ? styles.selectedRadioText : styles.unSelectedRadioText
                                                        ]}>
                                                            Own
                                                        </Text>
                                                    </TouchableOpacity>
                                                    
                                                    <TouchableOpacity
                                                        style={[
                                                            styles.radioButton,
                                                            processingType === ProcessingType.RENTED ? styles.selectedRadio : styles.unselectedRadio
                                                        ]}
                                                        onPress={() => {
                                                            console.log('Setting RENTED for index:', index);
                                                            setValue(`renewalData.formData.processingAddresses.${index}.address.processingType`, ProcessingType.RENTED);
                                                            setValue(`renewalData.formData.processingAddresses.${index}.processingTypeDetails.type`, ProcessingType.RENTED);
                                                        }}
                                                        disabled={false}
                                                    >
                                                        <View style={[
                                                            styles.radioCircle,
                                                            processingType === ProcessingType.RENTED ? styles.selectedRadioCircle : styles.unSelectedRadioCircle
                                                        ]}>
                                                            {processingType === ProcessingType.RENTED && <View style={styles.innerCircle} />}
                                                        </View>
                                                        <Text style={[
                                                            styles.radioText,
                                                            processingType === ProcessingType.RENTED ? styles.selectedRadioText : styles.unSelectedRadioText
                                                        ]}>
                                                            Rented
                                                        </Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                            
                                            {/* Date of Processing - only show when processing type is RENTED */}
                                            {processingType === ProcessingType.RENTED && (
                                                <OLMSDatePicker
                                                    control={control}
                                                    name={`renewalData.formData.processingAddresses.${index}.address.dateOfProcessing`}
                                                    label="Date of Validity"
                                                    errorMessage={formState.errors.renewalData?.formData?.processingAddresses?.[index]?.address?.dateOfProcessing?.message}
                                                    allowPastDates={false}
                                                    //disabled={false}
                                                />
                                            )}
                                            
                                            {/* APSSCA Number and Validity Date - only show when type is selected */}
                                            {type && (
                                                <View style={styles.twoColumnContainer}>
                                                    <View style={styles.column}>
                                                        <OLMSInputField
                                                            control={control}
                                                            name={`renewalData.formData.processingAddresses.${index}.processingTypeDetails.apsscaNumber`}
                                                            label="APSSCA Number"
                                                            disabled={false}
                                                            errorMessage={formState.errors.renewalData?.formData?.processingAddresses?.[index]?.processingTypeDetails?.apsscaNumber?.message as string | undefined}
                                                        />
                                                    </View>
                                                    
                                                    <View style={styles.column}>
                                                        <OLMSDatePicker
                                                            control={control}
                                                            name={`renewalData.formData.processingAddresses.${index}.processingTypeDetails.validityDate`}
                                                            label="Date of Validity"
                                                            errorMessage={formState.errors.renewalData?.formData?.processingAddresses?.[index]?.processingTypeDetails?.validityDate?.message}
                                                            allowPastDates={false}
                                                            //disabled={false}
                                                        />
                                                    </View>
                                                </View>
                                            )}
                                        </>
                                    )}
                                </View>
                            );
                        })}
                    </View>
                )}

                {(subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') && (
                    <>
                        <Text style={styles.sectionTitle}>Research and Development (R & D) Details</Text>
                        {renewalApplicationData && isStateApplication(renewalApplicationData) && (
                            <RDDetails
                                applicationData={renewalApplicationData as SeedsStateApplicationType}
                                namePrefix="renewalData.formData.rdPersonalDetails"
                                form={form}
                                disable={!allowEditing}
                            />
                        )}
                        {renewalApplicationData && isStateApplication(renewalApplicationData) && (
                            <RandDFarmDetails
                                form={form}
                                namePrefix="renewalData.formData.rAndDFarm"
                                applicationData={renewalApplicationData as SeedsStateApplicationType}
                            />
                        )}
                    </>
                )}

                <View style={styles.buttonContainer}>
                    <OLMSButton
                        title={Messages.DisplayMessages.prev}
                        onPress={onPrevious}
                        leftIcon="chevron-back"
                        buttonSizeStyle={styles.prevButton}
                        buttonStyle={styles.buttonText}
                        linearColors={['#FFFFFF', '#FFFFFF']}
                        isPrev
                    />
                    
                <OLMSButton
                    title="Next"
                    onPress={handleSubmit(onSubmit, handleErrors)}
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.nextButtonText}
                />
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.olms_primary_white,
    },
    formContainer: {
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 20,
        marginBottom: 15,
    },
    businessCard: {
        backgroundColor: theme.colors.olms_primary_white,
        borderWidth: 2,
        borderColor: '#C1C1C1',
        borderRadius: 8,
        padding: 15,
        marginVertical: 15,
    },
    cardTitle: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginBottom: 10,
    },
    placeholderText: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_light_gray,
        fontStyle: 'italic',
        textAlign: 'center',
        padding: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    buttonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    prevButton: {
        width: Platform.OS === 'android' ? 'auto' : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100, 
    },
    nextButton: {
        width: Platform.OS === 'android' ? 'auto' : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
       
    },
    radioContainer: {
        marginVertical: 10,
    },
    radioLabel: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginBottom: 8,
    },
    radioButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    selectedRadio: {
        borderColor: theme.colors.olms_primary_dark_cyan,
        backgroundColor: theme.colors.olms_off_white,
      },
      unselectedRadio: {
        borderColor: theme.colors.olms_primary_black,
        backgroundColor: theme.colors.olms_primary_white,
      },
      radioCircle: {
        width: 15,
        height: 15,
        borderRadius: 10,
        borderWidth: 2,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
      },
      innerCircle: {
        width: 8,
        height: 8,
        borderRadius: 6,
        backgroundColor: theme.colors.olms_primary_dark_cyan,
      },
    radioText: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        fontWeight: '500',
    },
    twoColumnContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 15,
    },
    column: {
        flex: 1,
        marginHorizontal: 5,
    },
    nextButtonSize: {
        width: 100,
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    radioButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        marginVertical: 20,
        gap: 30,
      },
      radioButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 5,
        padding: 10,
        width: '40%',
      },
      selectedRadioText: {
        color: theme.colors.olms_primary_dark_cyan,
      },
      unSelectedRadioText: {
        color: theme.colors.olms_primary_black,
      },
      selectedRadioCircle: {
        borderColor: theme.colors.olms_primary_dark_cyan,
      },
      unSelectedRadioCircle: {
        borderColor: theme.colors.olms_primary_black,
      }
})