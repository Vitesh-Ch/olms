import { z } from 'zod';

import { patterns } from '../utilities/regEx';

import { Messages } from '../utilities/messages';

import { Crop } from '../utilities/enum/crop';
import { FirmCapacity } from '../utilities/enum/firmCapacity';
import { decryptAadhaar } from '../utilities/crypto/aadhaarCrypto';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

export const passwordValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.password.required })
    .trim()

    .nonempty(Messages.ErrorMessages.password.required)

    .min(8, { message: Messages.ErrorMessages.password.min })

    .max(12, { message: Messages.ErrorMessages.password.max })

    .regex(/[A-Z]/, { message: Messages.ErrorMessages.password.uppercase })

    .regex(/[a-z]/, { message: Messages.ErrorMessages.password.lowercase })

    .regex(/\d/, { message: Messages.ErrorMessages.password.digit })

    .regex(/[!@#$%^&*]/, { message: Messages.ErrorMessages.password.specialChar });

export const mobileNumberValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.mobileNumber.required })

    .trim()

    .nonempty(Messages.ErrorMessages.mobileNumber.required)

    .regex(patterns.extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .regex(/^\d+$/, { message: Messages.ErrorMessages.mobileNumber.numeric })

    .regex(patterns.mobile_number, { message: Messages.ErrorMessages.mobileNumber.invalid })

    .length(10, { message: Messages.ErrorMessages.mobileNumber.length });

export const AadharNumberValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.aadharNumber.required })

    .trim()

    .regex(patterns.extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .nonempty(Messages.ErrorMessages.aadharNumber.required)

    .regex(/^\d+$/, { message: Messages.ErrorMessages.aadharNumber.invalid })

    .regex(patterns.aadhar_number, { message: Messages.ErrorMessages.aadharNumber.length })

    .length(12, { message: Messages.ErrorMessages.aadharNumber.length });

// export const EncryptedAadhaarValidation = (required = true) => {
//   const baseSchema = required
//     ? z
//         .string()
//         .nonempty('Aadhaar number is required')
//         .refine(
//           (value) => {
//             if (!value) return false;
//             if (value.includes(':')) {
//               const decrypted = decryptAadhaar(value);
//               return /^\d{12}$/.test(decrypted || '');
//             }
//             return value.length === 12 && /^\d{12}$/.test(value);
//           },
//           { message: 'Aadhaar number must be exactly 12 digits' },
//         )
//     : z
//         .string()
//         .optional()
//         .refine(
//           (value) => {
//             if (!value) return true;
//             if (value.includes(':')) {
//               const decrypted = decryptAadhaar(value);
//               return /^\d{12}$/.test(decrypted || '');
//             }
//             return value.length === 12 && /^\d{12}$/.test(value);
//           },
//           { message: 'Aadhaar number must be exactly 12 digits' },
//         );

//   return baseSchema;
// };

export const EncryptedAadhaarValidation = (required = true) => {
  // Verhoeff algorithm multiplication table
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ];

  // Verhoeff algorithm permutation table
  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
  ];

  // Verhoeff algorithm inverse table
  // const inv = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

  // Verhoeff algorithm validation function
  const isValidVerhoeff = (number: string) => {
    let c = 0;
    const digits = number.split('').map(Number).reverse();
    for (let i = 0; i < digits.length; i++) {
      c = d[c][p[i % 8][digits[i]]];
    }
    return c === 0;
  };

  const baseSchema = required
    ? z
        .string()
        .nonempty('Aadhaar number is required')
        .refine(
          (value) => {
            if (!value) return false;
            let aadhaarNumber;
            if (value.includes(':')) {
              aadhaarNumber = decryptAadhaar(value);
              if (!aadhaarNumber) return false;
            } else {
              aadhaarNumber = value;
            }
            // Check if it's 12 digits and numeric
            if (aadhaarNumber.length !== 12 || !/^\d{12}$/.test(aadhaarNumber)) {
              return false;
            }
            // Apply Verhoeff algorithm
            return isValidVerhoeff(aadhaarNumber);
          },
          { message: 'Invalid Aadhaar number. Must be 12 digits.' },
        )
    : z
        .string()
        .optional()
        .refine(
          (value) => {
            if (!value) return true;
            let aadhaarNumber;
            if (value.includes(':')) {
              aadhaarNumber = decryptAadhaar(value);
              if (!aadhaarNumber) return false;
            } else {
              aadhaarNumber = value;
            }
            // Check if it's 12 digits and numeric
            if (aadhaarNumber.length !== 12 || !/^\d{12}$/.test(aadhaarNumber)) {
              return false;
            }
            // Apply Verhoeff algorithm
            return isValidVerhoeff(aadhaarNumber);
          },
          { message: 'Invalid Aadhaar number. Must be 12 digits.' },
        );
  return baseSchema;
};

export const companyNameValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.companyName.required })
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

    .trim()

    .nonempty(Messages.ErrorMessages.companyName.required)

    .regex(patterns.extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .regex(/^[^\s!@#$%^&*(),.?":{}|<>]/, { message: Messages.ErrorMessages.companyName.invalid })

    .min(5, { message: Messages.ErrorMessages.companyName.min })

    .max(100, { message: Messages.ErrorMessages.companyName.max })

    .regex(patterns.company_name, { message: Messages.ErrorMessages.companyName.invalid })

    .regex(patterns.no_extra_spaces, { message: Messages.ErrorMessages.companyName.extraSpaces });

export const gstNumberValidation = (required: boolean) => {
  const baseSchema = required
    ? z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .min(1, Messages.ErrorMessages.gstNumber.requied)
    : z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .optional();

  return baseSchema

    .refine((val) => !val || val.trim() !== '', {
      message: Messages.ErrorMessages.gstNumber.requied,
    })

    .refine((val) => !val || patterns.extra_spaces.test(val), {
      message: Messages.ErrorMessages.gstNumber.extra_spaces,
    })

    .refine((val) => !val || /^[^\s!@#$%^&*(),.?":{}|<>]/.test(val), {
      message: Messages.ErrorMessages.gstNumber.invalid,
    })
    .refine((val) => !val || patterns.gst_number.test(val), {
      message: Messages.ErrorMessages.gstNumber.invalid,
    });
};

export const emailValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.email.required })

    .regex(patterns.extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .email({ message: Messages.ErrorMessages.email.invalid })

    .max(320, { message: Messages.ErrorMessages.email.max });

export const panNumberValidation = (required = true) => {
  const panSchema = z
    .string({ required_error: Messages.ErrorMessages.panNumber.required })
    .trim()
    .regex(/^[^/=+.\-@*]*$/, { message: 'Cannot contain /, =, +, -, @, or *' })
    .regex(patterns.extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })
    .regex(/^[A-Z]/, { message: Messages.ErrorMessages.panNumber.invalid })
    .length(10, { message: Messages.ErrorMessages.panNumber.length })
    .regex(patterns.pan_number, { message: Messages.ErrorMessages.panNumber.invalid });

  const schema = required
    ? panSchema.min(1, { message: Messages.ErrorMessages.panNumber.required })
    : z
        .union([panSchema, z.literal('').transform(() => undefined)], {
          errorMap: () => ({ message: Messages.ErrorMessages.panNumber.required }),
        })
        .optional();

  return schema;
};

export const ageValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.age.required })

    .trim()

    .nonempty(Messages.ErrorMessages.age.required)

    .regex(patterns.no_extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .regex(/^\d+$/, { message: Messages.ErrorMessages.age.invalid })

    .min(1, { message: Messages.ErrorMessages.age.min })

    .max(120, { message: Messages.ErrorMessages.age.max });

export const fullnameValidation = () =>
  z

    .string({ required_error: Messages.ErrorMessages.fullName.required })
    .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or *` })

    .trim()

    .nonempty(Messages.ErrorMessages.fullName.required)

    .regex(patterns.full_name, { message: Messages.ErrorMessages.fullName.invalid })

    .regex(patterns.no_extra_spaces, { message: Messages.ErrorMessages.fullName.extraSpaces })

    .min(5, { message: Messages.ErrorMessages.fullName.min })

    .max(35, { message: Messages.ErrorMessages.fullName.max })

    .refine((name: string) => name.trim().split(/\s+/).length >= 2, {
      message: Messages.ErrorMessages.fullName.twoWords,
    });

export const applicantSchema = z.object({
  id: z.string().trim().optional(),

  fullName: fullnameValidation(),

  mobileNumber: mobileNumberValidation(),

  aadharNumber: AadharNumberValidation(),

  companyName: companyNameValidation(),

  gstNumber: gstNumberValidation(false),
});

export const certificateSchema = z.object({
  certificates: z.array(
    z.object({
      sno: z.preprocess(
        (val) => {
          if (typeof val === 'string') {
            if (val.trim() === '') return undefined;

            if (!/^\d+$/.test(val.trim())) return NaN;

            return Number(val.trim());
          }

          return val;
        },

        z

          .number({
            required_error: 'Sl.No. is required',

            invalid_type_error: 'Sl.No. must be a valid number',
          })

          .positive('Sl.No. must be a positive number')

          .int('Sl.No. must be an integer'),
      ),

      nameOfTheFirm: z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .trim()
        .min(1, 'Name of the Firm is required'),

      addressOfTheFirm: z
        .string()
        .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
        .trim()
        .min(1, 'Address of the Firm is required'),

      seedLicenseNumber: z.preprocess(
        (val) => {
          if (typeof val === 'string') {
            if (val.trim() === '') return undefined;

            if (!/^\d+$/.test(val.trim())) return NaN;

            return Number(val.trim());
          }

          return val;
        },

        z

          .number({
            required_error: 'Seed License Number is required',

            invalid_type_error: 'Seed License Number must be a valid number',
          })

          .positive('Seed License Number must be a positive number')

          .int('Seed License Number must be an integer'),
      ),

      validUpTo: z.preprocess(
        (val) => {
          if (val === undefined || val === null || val === '') {
            return undefined;
          }

          if (val instanceof Date) return val.toISOString().split('T')[0];

          return val;
        },

        z

          .string({
            required_error: 'Valid Upto date is required',

            invalid_type_error: 'Valid Upto must be a string',
          })
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

          .trim()

          .min(1, 'Valid Upto date is required')

          .refine((date) => !isNaN(Date.parse(date)), {
            message: 'Valid Upto must be a valid date',
          }),
      ),

      cropKind: z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .trim()
        .min(1, 'Crop kind is required'),
    }),
  ),
});

export const landlineNumberValidation = () =>
  z

    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

    .trim()

    .optional()

    .refine((val) => !val || /^[0-9]{8,11}$/.test(val), {
      message: Messages.ErrorMessages.landlineNumber.invalid,
    });

const getSpecialCharacters = (regex: RegExp): string[] => {
  const regexSource = regex.source;
  const match = regexSource.match(/\[\^(.*?)\]/);

  if (match && match[1]) {
    return match[1].split('').filter((char) => char !== '\\' && char !== '/'); // Exclude '/'
  }

  return [];
};

export const nameValidation = (name: string, specialCharacter = patterns.special_Char, isDoorNumber = false) => {
  if(isDoorNumber){
    specialCharacter = patterns.door_number;
  }
  const specialChars = getSpecialCharacters(specialCharacter);
  const errorMessage = specialChars.length
    ? `${name} cannot contain ${specialChars.join(', ')}`
    : `${name} contains invalid characters.`;

  return z
    .string({
      required_error: `${name} is required`,
      invalid_type_error: `${name} is required`,
    })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(specialCharacter, { message: errorMessage });
};

export const normalNameValidation = (name: string) => {
  return z
    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` });
};
export const nameValidationWithChars = (name: string) => {
  return z
    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+@*]*$/, { message: `${name} cannot contain  =, +, @, or * ` });
};

export const qualificationValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+\-@*]*$/, { message: `${name} cannot contain  =, +, -, @, or * ` });

export const experienceValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^/=+\-@*]*$/, { message: `${name} cannot contain /, =, +, -, @, or * ` });

export const dropDownValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` });

export const firmDetailsSchema = z
  .object({
    firmName: nameValidation('Firm Name', /^[^=+*]*$/),
    firmCapacity: nameValidation('Firm Capacity'),
    firmType: nameValidation('Firm Type'),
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
    },
  );

export const booleanValidation = (fieldName: string) =>
  z.boolean({ required_error: `${fieldName} ${Messages.ErrorMessages.name.required}` });

export const booleanOrNAValidation = (fieldName: string) =>
  z.union([
    z.boolean({
      required_error: `${fieldName} ${Messages.ErrorMessages.name.required}`,
    }),
    z.string({
      required_error: `${fieldName} ${Messages.ErrorMessages.name.required}`,
    }),
  ]);

export const addressValidation = (
  isCoordinatesRequired = false,
  isDoorNumber = true,
  isState = false,
  isPincode = true,
  isOutsideAp = false,
  isSubDivision = false,
  isLocation = true,
) =>
  z.object({
    doorNo: isDoorNumber
      ? z
          .string({ required_error: Messages.ErrorMessages.address.doorNo.required })
          .regex(/^[^=+@*%]*$/, { message: `cannot contain =, +, @, *, or %` })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.doorNo.required })
      : z.string().trim().optional(),
    state: isState
      ? z
          .string({ required_error: Messages.ErrorMessages.address.state.required })
          .trim()
          .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
          .min(1, { message: Messages.ErrorMessages.address.state.required })
      : z.string().trim().optional(),
    subDivision: z.string().trim().optional(),
    isOutsideAp: isOutsideAp ? booleanValidation('This field') : z.boolean().optional(),
    location: isLocation
      ? z
          .string({ required_error: Messages.ErrorMessages.address.location.required })
          .trim()
          .regex(/^[^=+@*%]*$/, { message: `cannot contain =, +, @, *, or %` })
          .min(1, { message: Messages.ErrorMessages.address.location.required })
      : z.string().trim().optional(),
    vtc: z
      .string({ required_error: Messages.ErrorMessages.address.vtc.required })
      .trim()
      .regex(/^[^=+@*%"]*$/, { message: `cannot contain =, +, @, *, %, or "` })
      .min(1, { message: Messages.ErrorMessages.address.vtc.required }),
    mmc: z.string().trim().optional(),
    district: z.string().trim().optional(),
    pinCode: isPincode
      ? z
          .string({ required_error: Messages.ErrorMessages.address.pincode.required })
          .trim()
          .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
          .length(6, { message: Messages.ErrorMessages.address.pincode.length })
          .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid })
      : z.string().trim().optional(),
    coordinates: isCoordinatesRequired
      ? z
          .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
          .trim()
          .min(1, {
            message: Messages.ErrorMessages.address.coordinates.required,
          })
      : z.string().trim().optional(),
  }).superRefine((data, ctx) => {
    if (!data.isOutsideAp) {
      if (!data.district || data.district.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['district'],
          message: Messages.ErrorMessages.address.district.required,
        });
      } else if (!/^[^=+@*%"]*$/.test(data.district)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['district'],
          message: `cannot contain =, +, @, *, %, or "`,
        });
      }

      if (isSubDivision && (!data.subDivision || data.subDivision.trim().length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['subDivision'],
          message: Messages.ErrorMessages.address.subDivision.required,
        });
      } else if (isSubDivision && data.subDivision && !/^[^=+@*%"]*$/.test(data.subDivision)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['subDivision'],
          message: `cannot contain =, +, @, *, %, or "`,
        });
      }

      if (!data.mmc || data.mmc.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mmc'],
          message: Messages.ErrorMessages.address.mmc.required,
        });
      } else if (!/^[^=+@*%"]*$/.test(data.mmc)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['mmc'],
          message: `cannot contain =, +, @, *, %, or "`,
        });
      }
    }
  });

export const fileValidation = (isOptional = false) =>
  z

    .array(
      z.object({
        id: z.string().trim().optional(),

        name: z.string().trim(),

        url: z.string().trim().optional(),

        label: z.string().trim().optional(),
        key: z.string().trim().optional(),

        file: z

          .instanceof(File)

          .refine((file) => ALLOWED_FILE_TYPES.includes(file.type), {
            message: Messages.ErrorMessages.file.invalid,
          })

          .refine((file) => file.size <= MAX_FILE_SIZE, {
            message: Messages.ErrorMessages.file.max,
          })

          .optional(),
      }),
    )

    .default([])

    .refine((files) => isOptional || files.length > 0, {
      message: Messages.ErrorMessages.file.min,
    });

//Variety should be case sensitie for Alpha & numeric only with no spacing / characters

export const varietyValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    // .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

    .trim()

    .min(1, { message: `${name}${Messages.ErrorMessages.name.required}` })

    .regex(patterns.upperAlphaNumericNoSpaces, {
      message: `${name} should be case sensitie for Alpha & numeric only with no spacing / characters`,
    });

export const classOfSeedValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

    .trim()

    .min(1, { message: `${name}${Messages.ErrorMessages.name.required}` });

export const purchasedQuantityValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })

    .trim()

    .min(1, { message: `${name}${Messages.ErrorMessages.name.required}` });

export const billNoValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .regex(/^[^=+@*]*$/, { message: `cannot contain , =, +, , @, or * ` })

    .trim()

    .min(1, { message: `${name}${Messages.ErrorMessages.name.required}` });

export const cropValidation = (name: string) =>
  z

    .array(z.enum([...Object.keys(Crop)] as [keyof typeof Crop]))

    .min(1, { message: `At least one ${name} must be selected` });

export const multiSelectValidation = (name: string) =>
  z.array(z.string().trim()).min(1, { message: `At least one ${name} must be selected` });

export const multiSelectforNumberValidation = (name: string) =>
  z.array(z.number()).min(1, { message: `At least one ${name} must be selected` });

export const universityDetailsValidation = (name: string) =>
  z
    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name}${Messages.ErrorMessages.name.required}` });

export const dateValidation = (name: string) =>
  z.preprocess(
    (val) => (typeof val === 'string' && val.trim() !== '' ? new Date(val) : val),

    z

      .union([
        z.date({ invalid_type_error: `${name} is required` }),
        z.literal(undefined),

        z.literal(null),
      ])

      .refine((val) => val !== undefined && val !== null, {
        message: `${name} is required`,
      }),
  );

export const notifiedKindSchema = z.object({
  notifiedKinds: z.array(
    z.object({
      crop: nameValidation('Crop Name'),

      variety: varietyValidation('Variety'),

      classOfSeed: classOfSeedValidation('Class of Seed'),

      quantity: purchasedQuantityValidation('Purchased Quantity'),

      billNo: billNoValidation('Bill No'),

      billDate: dateValidation('Date'),

      universityDetails: universityDetailsValidation('University Details'),
    }),
  ),
});

export const responsiblePersonSchemaForLegacy = z.object({
  name: fullnameValidation(),
  fatherName: nameValidation("Father's name", /^[^/=+\-@*]*$/),
  mobileNumber: mobileNumberValidation(),
  postalAddress: addressValidation(false, false, false, true, false, true),
  residentialAddress: z.any().optional(),
  designation: z.any().optional(),
  emailID: z.any().optional(),
  age: z.any().optional(),
  isMobileNumberVerified: z.any().optional(),
  aadharNumber: z.any().optional(),
  responsibleFor: z.any().optional()
});

export const responsiblePersonSchema = z.object({
  name: fullnameValidation(),

  fatherName: nameValidation("Father's name", /^[^/=+\-@*]*$/),

  age: ageValidation(),

  designation: nameValidation('Designation', /^[^/=+\-@*]*$/),
  residentialAddress: addressValidation(false, true, true, true, false, true),
  postalAddress: addressValidation(false, true, true, true, false, true),
  emailID: emailValidation(),
  mobileNumber: mobileNumberValidation(),

  isMobileNumberVerified: booleanValidation('Mobile Number Verification'),

  aadharNumber: EncryptedAadhaarValidation(),

  responsibleFor: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'Responsible person type is required'),
});

export const responsiblePersonValidation = z.object({
  responsiblePersons: z.array(
    responsiblePersonSchema

      .refine(
        (data) => {
          if (data.responsibleFor === 'LEGAL_MATTERS') {
            return (
              data.residentialAddress.isOutsideAp !== undefined &&
              data.postalAddress.isOutsideAp !== undefined
            );
          }

          return true;
        },

        {
          message: 'Residential and postal address "isOutsideAp" must be selected.',

          path: ['residentialAddress.isOutsideAp'], // this will highlight that field
        },
      )

      .refine(
        (data) => {
          if (
            data.responsibleFor === 'LEGAL_MATTERS' ||
            data.responsibleFor === 'DAY_TO_DAY_ACTIVITIES' ||
            data.responsibleFor === 'BOTH'
          ) {
            return data.isMobileNumberVerified === true;
          }

          return true;
        },

        {
          message: 'Mobile number must be verified.',

          path: ['isMobileNumberVerified'],
        },
      ),
  ),
});

// data.isMobileNumberVerified !== false &&

//             data.mobileNumber !== undefined

export const singleFileValidationSchema = (required: boolean = false, message?: string) =>
  z

    .object({
      id: z.string().trim().optional(),

      name: z.string().trim().optional(),

      url: z.string().trim().optional(),

      file: z.instanceof(File).optional(),
      label: z.string().trim().optional(),
      key: z.string().trim().optional(),
    })
    .nullable()
    .refine(
      (data) => {
        if (!required) return true;
        if (!data) return false;
        return !!data.url || !!data.file;
      },
      {
        message: message || 'Upload a file. This is a required field',
        path: [],
      },
    );

export const numberValidation = (name: string) =>
  z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();

        return trimmed === '' ? undefined : Number(trimmed);
      }

      return val;
    },

    z

      .union([
        z.number({ invalid_type_error: `${name}${Messages.ErrorMessages.number.invalid}` }),

        z.literal(undefined),

        z.literal(null),
      ])

      .refine((val) => val !== undefined && val !== null, {
        message: `${name}${Messages.ErrorMessages.name.required}`,
      })

      .refine((val) => typeof val === 'number', {
        message: `${name} is required`,
      })
      .refine((val) => val >= 0, {
        message: `${name} must be a non-negative number`,
      }),
  );

  export const quantityNumberValidation = (name: string) =>
  z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();

        if (trimmed === '') return undefined;

        // Allow integers or decimals (e.g., 1, 0.5, 10.25)
        const numberRegex = /^\d+(\.\d+)?$/;

        if (numberRegex.test(trimmed)) {
          return Number(trimmed);
        }

        return val; // Let Zod handle invalid cases
      }

      return val;
    },

    z
      .union([
        z.number({
          invalid_type_error: `${name}${Messages.ErrorMessages.number.invalid}`,
        }),
        z.literal(undefined),
        z.literal(null),
      ])
      .refine((val) => val !== undefined && val !== null, {
        message: `${name}${Messages.ErrorMessages.name.required}`,
      })
      .refine((val) => typeof val === 'number', {
        message: `${name} is required`,
      })
      .refine((val) => val >= 0, {
        message: `${name} must be a non-negative number`,
      }),
  );

export const documentSchema = z.object({
  type: z.enum(['application/pdf'], {
    message: 'We only accept PDF files. Please upload a valid PDF file.',
  }),
});

export const challanDetailsSchema = z.object({
  challanDetails: z.object({
    challanNo: nameValidation('challan no'),

    challanDate: dateValidation('Challan date'),

    amount: numberValidation('Amount'),

    bank: nameValidation('Bank'),

    treasuryName: nameValidation('Treasury name'),

    uploadChallanFile: z.any().optional(),
  }),
});

export const imageSchema = z

  .object({
    id: z.string().trim().optional(),
    name: z.string().trim().min(1, 'File name is required').optional(),
    url: z.string().trim().min(1, 'URL is required').optional(),
    binaryUrl: z.string().trim().optional(),
    label: z.string().trim().optional(),
    type: z.string().trim().optional(),
  })

  .optional()

  .nullable();

export const photoRequiredSchema = z
  .object({
    id: z.string().trim().optional(),
    name: z.string().trim().optional(),
    url: z.string().trim().optional(),
    binaryUrl: z.string().trim().optional(),
    type: z.string().trim().optional(),
  })
  .nullable()
  .optional()
  .refine(
    (val) => {
      // If null/undefined → invalid
      if (val == null) return false;
      // If name or url missing/empty → invalid
      return (
        typeof val.name === 'string' &&
        val.name.trim().length > 0 &&
        typeof val.url === 'string' &&
        val.url.trim().length > 0
      );
    },
    {
      message: 'Applicant photo is required',
      path: [],
    },
  );

export const ImageSchemaMobile = z.object({
  id: z.string().trim().optional(),

  name: z.string().trim().min(1, 'File name is required'),

  url: z.string().trim().min(1, 'URL is required'),

  binaryUrl: z.string().trim().optional(),

  lable: z.string().trim().optional(),

  type: z.string().trim().optional(),
});

export const document = z.object({
  id: z.string().trim().optional(),

  name: z.string().trim().min(1, 'File name is required'),

  url: z.string().trim().min(1, 'URL is required'),

  binaryUrl: z.string().trim().optional(),

  type: z

    .enum(['application/pdf'], {
      message: 'We only accept PDF files. Please upload a valid PDF file.',
    })

    .optional(),
});

export const ApplicantQualificationSchema = z

  .object({
    name: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),

    fatherName: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),

    age: z.number().optional(),

    mobileNumber: z.string().trim(),

    designation: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),

    qualification: z
      .string()
      .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` })
      .trim()
      .optional(),

    experience: z
      .string()
      .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` })
      .trim()
      .optional(),

    isQualified: z.boolean(),
  })

  .optional();

export const ApplicantQualificationSchemaWeb = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),

  fatherName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),

  age: z.number().optional(),

  mobileNumber: mobileNumberValidation().optional(),

  designation: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),

  qualification: z
    .string()
    .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` })
    .trim()
    .optional(),

  experience: z
    .string()
    .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` })
    .trim()
    .optional(),

  isQualified: z.boolean().optional(),

  // qualificationDocs: singleFileValidationSchema(false).optional(),
});

export const declarationDetails = z.object({
  name: nameValidation('Name of the Person'),

  fatherName: nameValidation("Person Father's Name"),

  capacity: nameValidation('Capacity as'),

  attestedBy: nameValidation('Verified or Attested'),
});

export const manPowerSchema = z.object({
title: z.string().optional(),
  isRequired: z.boolean({
    required_error: 'Please select if this role is required',
  }),
  isAvailable: z.boolean().optional(),
  count: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.isRequired === true) {
    if (data.isAvailable === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Availability is required when role is required',
        path: ['isAvailable'],
      });
    }

    if (data.isAvailable === true) {
      if (!data.count || data.count.trim() === '' || Number(data.count) < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Number of personnel must be at least 1',
          path: ['count'],
        });
      }
    }
  }
});

export const QCSchema = z.object({
  title: z.string().trim().optional(),

  isAvailable: z.boolean(),

  count: z

    .string()

    .trim()

    .min(1, { message: 'Number of units is required' })

    .regex(/^\d+$/, { message: 'Count must be a number' }),
});

export const Equip = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),

  isAvailable: z.boolean(),

  count: z.string().trim().regex(/^\d+$/, 'Count must be a number'),
});

export const AppcbDetailsSchema = z.object({
  formulationType: nameValidation('Formulation Type '),

  capacity: nameValidation('Capacity '),

  appcbCapacity: nameValidation('APPCB Capacity'),

  validityType: nameValidation('Validity'),
  validity: z.any().optional(),
}).refine(
    (data) => {
      if (data.validityType === 'date') {
        return data.validity !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validity'],
    },
  );

export const OperationsSchema = z.object({
  name: nameValidation('Name'),

  registrationNo: nameValidation('Registration Number'),

  validity: dateValidation('Validity date'),

  appcbOperations: AppcbDetailsSchema,
});
export const OperationSchema = z.object({
  name: nameValidation('Name'),

  registrationNo: nameValidation('Registration Number'),

  appcbOperations: AppcbDetailsSchema,
});

export const cibNumberValidation = (fieldName: string) =>
  z
    .string()
    .min(1, `${fieldName} is required`)
    .refine(
      (value) => {
        // Check if the value contains any of the restricted characters
        const restrictedChars = ['@', '=', '*'];
        //console.log('value', !restrictedChars.some((char) => value.includes(char)));
        return !restrictedChars.some((char) => value.includes(char));
      },
      {
        message: `${fieldName} cannot contain @, =, or * characters`,
      },
    );

export const CibrcDetailsSchema = z.object({
  name: nameValidation('Name of the Pesticides/Insectides'),

  registrationNo: cibNumberValidation('Registration Number'),

  validityType: nameValidation('Validity date'),
  validity : z.any().optional(),
  appcbOperations: AppcbDetailsSchema.optional(),
}).refine(
    (data) => {
      if (data.validityType === 'date') {
        return data.validity !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validity'],
    },
  );

export const CibrcDetailsArraySchema = z

  .array(CibrcDetailsSchema)

  .min(1, 'At least one CIBRC detail is required');

export const convictedDetails = z

  .object({
    isConvicted: z.boolean(),

    convictedDescription: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .min(1, 'Description is required')
      .optional(),

    convictedDocs: singleFileValidationSchema().optional(),
  })

  .refine(
    (data) => {
      if (data.isConvicted) {
        return !!data.convictedDocs;
      }

      return true;
    },

    {
      message: 'Description and documents are required if convicted',

      path: ['convictedDescription'], // path helps show the error near the related field
    },
  );

export const convictedDetailsMobile = z
  .object({
    isConvicted: z.boolean(),
    convictedDescription: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),
    convictedDocs: singleFileValidationSchema().optional().nullable(),
  })
  // 1 Description required if convicted
  .refine(
    (data) =>
      !data.isConvicted || // if not convicted → OK
      (data.convictedDescription?.trim().length ?? 0) > 0, // otherwise must have text
    {
      message: 'Description is required',
      path: ['convictedDescription'],
    },
  )
  // Docs required if convicted
  .refine(
    (data) => !data.isConvicted || !!data.convictedDocs, // if convicted  must have docs
    {
      message: 'Documents are required if convicted',
      path: ['convictedDocs'],
    },
  );

export const inclusionOfNotifiedVarietiesSchema = z.object({
  notifiedVarieties: z

    .array(
      z.object({
        crop: nameValidation('Crop Name'),

        variety: varietyValidation('Variety'),

        classOfSeed: classOfSeedValidation('Class Of Seed'),

        quantity: purchasedQuantityValidation('Purchased quantity'),

        billNo: billNoValidation('Bill Number'),

        billDate: dateValidation('Date'),

        universityDetails: universityDetailsValidation('University Details'),
      }),
    )

    .min(1, 'At least one notified variety is required'),
});

export const otherStateLicense = z

  .object({
    hasLicense: z.union([z.boolean(), z.null()]),

    licenses: z

      .array(
        z.object({
          state: z.string().trim().min(1, 'State is required'),

          licenseNo: z
            .string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .trim()
            .min(1, 'License No is required'),

          address: z
            .string()
            .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
            .trim()
            .min(1, 'Full Address is required'),
        }),
      )

      .optional()

      .default([]),
  })

  .refine(
    (data) => {
      if (data.hasLicense === true && data.licenses.length === 0) {
        return false;
      }

      return true;
    },

    {
      message: "At least one license must be provided if 'Yes' is selected",

      path: ['licenses'],
    },
  )

  .refine(
    (data) => {
      if (data.hasLicense === false && data.licenses.length > 0) {
        return false;
      }

      return true;
    },

    {
      message: "Licenses cannot be added if 'No' is selected",

      path: ['licenses'],
    },
  );

const qualificationSchema = z.object({
  name: fullnameValidation(),

  fatherName: nameValidation("Father's name").optional(),

  age: ageValidation(),

  mobileNumber: mobileNumberValidation().optional(),

  designation: nameValidation('Designation'),

  qualification: qualificationValidation('Qualification'),

  experience: experienceValidation('Experience').optional(),

  isQualified: z.boolean().optional(),

  email: emailValidation().optional(),
});

export const chemistQualificationSchema = z.object({
  name: fullnameValidation(),
  fatherName: nameValidation("Father's name"),
  age: ageValidation(),
  mobileNumber: mobileNumberValidation(),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  isQualified: z.boolean().optional(),
  email: emailValidation(),
});

export const personResponsibleDetailsSchema = z.object({
  personResponsibleDetails: chemistQualificationSchema,
  presentAddressOfResponsiblePerson: addressValidation(true, true, true, true, false, true),
  permanentAddressOfresponsiblePersons: addressValidation(true, true, true, true, false, true),
});

export const detailsOfChemistSchema = z.object({
  detailsOfChemist: chemistQualificationSchema,
  presentChemistAddress: addressValidation(true, true, true, true, false, true),
  permanentChemistAddress: addressValidation(true, true, true, true, false, true),
  isSameAddress: z.boolean().optional(),
});

export const personResponsibleValidation = z.object({
  responsiblePerson: z.array(personResponsibleDetailsSchema),
});

export const panNumberValidationOptional = (required: boolean) => {
  const schema = required
    ? z.string().regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    : z.optional(
        z.string().regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }),
      );

  return schema

    .refine((val) => !val || val.trim() !== '', {
      message: Messages.ErrorMessages.panNumber.required,
    })

    .refine((val) => !val || patterns.extra_spaces.test(val), {
      message: Messages.ErrorMessages.fullName.extraSpaces,
    })

    .refine((val) => !val || /^[^\s!@#$%^&*(),.?":{}|<>]/.test(val), {
      message: Messages.ErrorMessages.panNumber.invalid,
    })

    .refine((val) => !val || patterns.pan_number.test(val), {
      message: Messages.ErrorMessages.panNumber.invalid,
    })

    .refine((val) => !val || val.length === 10, {
      message: Messages.ErrorMessages.panNumber.length,
    });
};

export const chemistValidation = z.object({
  chemistDetails: z.array(detailsOfChemistSchema),
});
export const newGSTNumberValidation = (required: boolean) => {
  const baseSchema = required
    ? z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .min(1, Messages.ErrorMessages.gstNumber.requied)
    : z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .optional();

  return baseSchema

    .refine((val) => !val || val.trim() !== '', {
      message: Messages.ErrorMessages.gstNumber.requied,
    })

    .refine((val) => !val || patterns.extra_spaces.test(val), {
      message: Messages.ErrorMessages.gstNumber.extra_spaces,
    })

    .refine((val) => !val || /^[^\s!@#$%^&*(),.?":{}|<>]/.test(val), {
      message: Messages.ErrorMessages.gstNumber.invalid,
    })
    .refine((val) => !val || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9][A-Z][A-Z0-9]$/.test(val), {
      message: Messages.ErrorMessages.gstNumber.format,
    })
    .refine((val) => !val || val.length === 15, {
      //added to check the length of the number
      message: Messages.ErrorMessages.gstNumber.length,
    });
};
export const responsiblePersonSchemaforA2 = z.object({
  personResponsibleDetails: qualificationSchema,
  presentAddressOfResponsiblePerson: addressValidation(true, true, false, true, false, true),
  permanentAddressOfresponsiblePersons: addressValidation(true, true, false, true, false, true),
  isSameAddress: z.boolean().default(false),
});

export const responsiblePerson = z.object({
  responsiblePerson: z.array(responsiblePersonSchemaforA2),
});

export const chemistDetails = z.object({
  chemistDetails: z.array(detailsOfChemistSchema),
});

export const firmNameValidation = (required: boolean = true) => {
  const baseSchema = z.string().regex(/^[^=+*]*$/, { message: `Cannot contain =, + or *` }); // '/' allowed

  if (required) {
    return baseSchema.min(1, 'Firm name is required');
  }

  return baseSchema.optional();
};
export const licenseNumberValidation = (required = true) => {
  const baseSchema = z.string().regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` });

  if (required) {
    return baseSchema.min(1, 'License Number is required');
  }

  return baseSchema.optional();
};

export const cibrcRegistrationNoValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=@*]*$/, { message: `${name} cannot contain =, @, *` });

export const agreementPeriodValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+@*\\]*$/, { message: `${name} cannot contain =, +, @, *, or \\` });

export const inspectionNameValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+@*]*$/, { message: `${name} cannot contain =, +, @, *` });

export const addressPremisesDistributorValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+@*]*$/, { message: `${name} cannot contain =, +, @, *` });

export const chemistManufacturingUnitValidation = (name: string) =>
  z

    .string({ required_error: `${name}${Messages.ErrorMessages.name.required}` })
    .trim()
    .min(1, { message: `${name} is required` })
    .regex(/^[^=+@*]*$/, { message: `${name} cannot contain =, +, @, *` });

const baseSchema = z.object({
  capacity: nameValidation('Capacity'),
  appcbCapacity: nameValidation('APPCB Capacity'),
  validityType: nameValidation('Validity'),
  validity: z.any().optional(),
});

// Shared refinement
const withValidityRefine = <T extends typeof baseSchema>(schema: T) =>
  schema.refine(
    (data) => data.validityType !== 'date' || data.validity !== undefined,
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validity'],
    }
  );

// Base with refine
export const appcbDetailsSchema = withValidityRefine(baseSchema);

// Extended versions (with refine)
export const appcboperationssSchema = withValidityRefine(
  baseSchema.extend({
    formulationType: multiSelectValidation('Formulations Type'),
  })
);

export const appcbEstablishmentSchema = withValidityRefine(
  baseSchema.extend({
    formulationType: nameValidation('Formulation Type'),
  })
);