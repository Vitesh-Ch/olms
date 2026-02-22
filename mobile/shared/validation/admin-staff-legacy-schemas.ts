import { z } from 'zod';
import {
  addressValidation,
  fullnameValidation,
  dateValidation,
  mobileNumberValidation,
  nameValidation,
  singleFileValidationSchema,
  firmNameValidation,
  licenseNumberValidation,
  EncryptedAadhaarValidation,
  nameValidationWithChars,
  varietyValidation,
} from './validation-schema';
import { Level } from '../utilities/enum/level';
import { Category } from '../utilities/enum/category';
import { SubCategory } from '../utilities/enum/type';
import { Messages } from '../utilities/messages';
import { patterns } from '../utilities/regEx';

export const AadharNumberValidationOptinal = () =>
  z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional()
    .refine(
      (val) => {
        if (!val || val.trim() === '') return true;

        const trimmed = val.trim();

        const hasExtraSpaces = /^\s|\s{2,}|\s$/.test(val);
        if (hasExtraSpaces) return false;

        return /^\d{12}$/.test(trimmed);
      },
      {
        message: Messages.ErrorMessages.aadharNumber.invalid,
      },
    );

const fullnameValidationOptional = () =>
  z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional()
    .refine(
      (name) => {
        if (!name) return true;

        const trimmed = name.trim();
        const hasTwoWords = trimmed.split(/\s+/).length >= 2;

        return (
          patterns.full_name.test(name) &&
          patterns.no_extra_spaces.test(name) &&
          trimmed.length >= 5 &&
          trimmed.length <= 35 &&
          hasTwoWords
        );
      },
      {
        message: Messages.ErrorMessages.fullName.twoWords,
      },
    );

const LegacyResponsiblePersonsSchema = z.object({
  name: fullnameValidation(),
  fatherName: nameValidationWithChars("Father's name"),
  postalAddress: addressValidation(false, false, false, true, false, true),
  mobileNumber: mobileNumberValidation(),
});

export const LegacyNotifiedKindsSchema = z.object({
  crop: nameValidation('Name of the Crop'),
  variety: varietyValidation('Name of Variety'),
});
export const LegacyNonNotifiedKindsSchema = z.object({
  NameOfCrop: nameValidation('Name of the Crop'),
  nameOfVariety: varietyValidation('Name of Variety'),
});

export const optionalAddressValidation = (isRequired = true) =>
  z.object({
    doorNo: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.doorNo.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .min(1, { message: Messages.ErrorMessages.address.doorNo.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.doorNo.required,
          }),

    state: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.state.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .min(1, { message: Messages.ErrorMessages.address.state.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.state.required,
          }),

    subDivision: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.subDivision.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .min(1, { message: Messages.ErrorMessages.address.subDivision.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.subDivision.required,
          }),

    location: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.location.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .min(1, { message: Messages.ErrorMessages.address.location.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.location.required,
          }),

    vtc: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.vtc.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .min(1, { message: Messages.ErrorMessages.address.vtc.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.vtc.required,
          }),

    mmc: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.mmc.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .min(1, { message: Messages.ErrorMessages.address.mmc.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.mmc.required,
          }),

    district: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.district.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %,  or "` })
          .min(1, { message: Messages.ErrorMessages.address.district.required })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .optional()
          .refine((val) => !val || val.length >= 1, {
            message: Messages.ErrorMessages.address.district.required,
          }),

    pinCode: isRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.pincode.required })
          .trim()
          .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
          .length(6, { message: Messages.ErrorMessages.address.pincode.length })
          .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid })
      : z
          .string()
          .trim()
          .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
          .optional()
          .refine((val) => !val || val.length === 6, {
            message: Messages.ErrorMessages.address.pincode.length,
          })
          .refine((val) => !val || patterns.pincode.test(val), {
            message: Messages.ErrorMessages.address.pincode.invalid,
          }),
  });

export const legacyFormSchema = z.object({
  licenseLevel: z.nativeEnum(Level, {
    required_error: 'License level is required',
  }),
  licenseType: z
    .nativeEnum(SubCategory, {
      required_error: 'License Type is required',
    })
    .nullable()
    .optional(),
  firmName: firmNameValidation(),
  licenseNumber: licenseNumberValidation(),
  dateOfLicenseIssue: dateValidation('License issued date'),
  dateOfValidity: dateValidation('Date of Validity'),
  phoneNumber: mobileNumberValidation(),
  emailID: z
    .string()
    .optional()
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
      message: 'Please enter a valid email address',
    }),
  aadharNumber: EncryptedAadhaarValidation(),
  applicantPostalAddress: addressValidation(false, false, false, true, false, true),
  applicantFullName: fullnameValidation(),
  saleAddress: addressValidation(false, false, false, true, false, true),
  storageAddresses: z.array(addressValidation(false, false, false, true, false, true)),
  responsiblePersons: z.array(LegacyResponsiblePersonsSchema),
  documentUpload: singleFileValidationSchema(true, 'Form-B license is required'),
});

export const LegacyNotifiedSchema = legacyFormSchema.extend({
  notifiedKinds: z.array(LegacyNotifiedKindsSchema),
  processingAddresses: z.array(optionalAddressValidation(false)),
});

export const LegacyNonNotifiedSchema = legacyFormSchema.extend({
  nonNotifiedVarieties: z.array(LegacyNonNotifiedKindsSchema),
  processingAddresses: z.array(optionalAddressValidation(false)),
});

export const LegacyBothSchema = legacyFormSchema.extend({
  notifiedKinds: z.array(LegacyNotifiedKindsSchema),
  nonNotifiedVarieties: z.array(LegacyNonNotifiedKindsSchema),
  processingAddresses: z.array(optionalAddressValidation(false)),
});

export const LegacyPesticidesSchema = z.object({
  licenseLevel: z.nativeEnum(Level, {
    required_error: 'License level is required',
  }),
  licenseType: z.nativeEnum(Category, {
    required_error: 'License type is required',
  }),
  firmName: firmNameValidation(),
  licenseNumber: licenseNumberValidation(),
  phoneNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(false),
  applicantFullName: fullnameValidationOptional(),
});

export const LegacyFertilizerSchema = z.object({
  licenseCategory: z.nativeEnum(Category, {
    required_error: 'License category is required',
  }),
  licenseType: nameValidation('License type'),
  oldLicenseNumber: licenseNumberValidation(),
  firmName: firmNameValidation(),
  dateOfLicenseIssue: dateValidation('License issued date'),
  dateOfValidity: dateValidation('Date of Validity'),
  applicantPremises: addressValidation(false, false, false, true, false, true),
  documentUpload: singleFileValidationSchema(true, 'Issued license is required'),
});
