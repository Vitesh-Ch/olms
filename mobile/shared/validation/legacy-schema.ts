import { z } from 'zod';
import {
  addressValidation,
  ageValidation,
  booleanValidation,
  dateValidation,
  emailValidation,
  EncryptedAadhaarValidation,
  mobileNumberValidation,
  multiSelectValidation,
  nameValidation,
  newGSTNumberValidation,
  panNumberValidationOptional,
  singleFileValidationSchema,
  firmNameValidation,
  dropDownValidation,
  qualificationValidation,
  experienceValidation,
  licenseNumberValidation,
  cibrcRegistrationNoValidation,
  normalNameValidation,
  addressPremisesDistributorValidation,
  chemistManufacturingUnitValidation,
  nameValidationWithChars,
  inspectionNameValidation
} from './validation-schema';
import { Messages } from '../utilities/messages';
import { ResponsiblePersonSchema } from './schemas';

export const AadharNumberValidationOptinal = () =>
  z
    .string()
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
const cibrcLegacyDetailsSchema = z
  .object({
    name: dropDownValidation('Name'),
    registrationNo: cibrcRegistrationNoValidation('Registration Number'),
    dateOfLicenseIssue: dateValidation('CIB & RC issue'),
    pesticidesOption: nameValidation('Select Option'),
    pesticidesCategory: z.string().optional(),
    validity: z.string().optional(),
    validityType: nameValidation("Select Validity Type")
  }).refine(
    (data) => {
      if (data.validityType === 'date') {
        return data.validity !== undefined;
      }
      return true;
    },
    {
      message: "Validity is required when Validity is 'date'",
      path: ['validity'],
    },

  )
  .refine((data) => data.pesticidesOption !== 'text' || (data.name && data.name.trim() !== ''), {
    message: `Name of the Insecticide${Messages.ErrorMessages.name.required}`,
    path: ['name'],
  })
  // Validate pesticidesCategory when option is 'dropdown'
  .refine((data) => data.pesticidesOption !== 'dropdown' || !!data.pesticidesCategory, {
    message: `Select Category ${Messages.ErrorMessages.name.required}`,
    path: ['pesticidesCategory'],
  })
  // Validate name when option is 'dropdown'
  .refine(
    (data) => data.pesticidesOption !== 'dropdown' || (data.name && data.name.trim() !== ''),
    {
      message: `Name of the Insecticide${Messages.ErrorMessages.name.required}`,
      path: ['name'],
    },
  );

export const manufacturingLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'License copy is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: z.object({
      fullName: nameValidation('Full Name'),
      aadharNumber: EncryptedAadhaarValidation(),
      mobileNumber: mobileNumberValidation(),
      panNumber: panNumberValidationOptional(true),
      gstNumber: newGSTNumberValidation(true),
    }),
    firmDetails: z.object({
      firmName: firmNameValidation(false),
    }),
    manufacturingAddress: addressValidation(false, false, false, true, false, true),
    chemistQualification: z.array(
      z.object({
        name: nameValidation('Name of the person'),
        fatherName: nameValidation("Person Father's Name"),
        qualification: qualificationValidation('Qualification'),
        designation: nameValidationWithChars('Designation'),
        mobileNumber: mobileNumberValidation(),
        aadhaar: EncryptedAadhaarValidation(),
        postalAddress: z.string().regex(/^[^=+@*]*$/, { message: `Postal Address Cannot Contain  =, +, @, or * ` }),
        age: ageValidation(),
        experience: experienceValidation('Experience'),
      }),
    ),
    cibrcDetails: z.array(cibrcLegacyDetailsSchema),
  }),
});

const technicalExpertiseType = ['both', 'methylBromide', 'aluminumPhosphine'] as const;

export const MethylBromideAndAluminumPhosphine = z
  .object({
    stateReferenceNumber: cibrcRegistrationNoValidation('Registration Number'),
    dateOfValidity: dateValidation('Date of validity'),
    operatorDetails: z.array(
      z.object({
        nameOfOperator: nameValidation('Name of the person'),
        designation: nameValidation('Designation'),
      }),
    ),
  })
  .optional();

export const approvalOfTechnicalExpertise = z
  .object({
    pesticidesType: z.enum(technicalExpertiseType, {
      errorMap: () => ({ message: 'Please select an option' }),
    }),
    methylBromide: MethylBromideAndAluminumPhosphine,
    aluminumPhosphine: MethylBromideAndAluminumPhosphine,
  })
  .refine(
    (data) => {
      const { pesticidesType, methylBromide, aluminumPhosphine } = data;

      if (pesticidesType === 'both') {
        return !!methylBromide && !!aluminumPhosphine;
      } else if (pesticidesType === 'methylBromide') {
        return !!methylBromide;
      } else if (pesticidesType === 'aluminumPhosphine') {
        return !!aluminumPhosphine;
      }
      return true;
    },
    {
      message: 'Please fill in the required fields for the selected insecticide type',
    },
  );

export const pcoLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  dateOfValidity: dateValidation('Date of validity'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: z.object({
      fullName: nameValidation('Full Name'),
      aadharNumber: EncryptedAadhaarValidation(),
      mobileNumber: mobileNumberValidation(),
      panNumber: panNumberValidationOptional(true),
      gstNumber: newGSTNumberValidation(true),
    }),
    fumigationFirmDetails: z.object({
      firmName: firmNameValidation(false),
    }),
    premisesAddress: addressValidation(false, false, false, true, false, true),
    approvalOfTechnicalExpertise: approvalOfTechnicalExpertise,
    // operator: multiSelectValidation('Oprerator'),
    operatorTrainingDetails: z.array(
      z.object({
        nameOfOperator: nameValidation('Name of the person'),
        designation: nameValidation('Designation'),
      }),
    ),
  }),
});

export const retailLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of Issue is required'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: z.object({
      fullName: nameValidationWithChars('Full Name'),
      aadharNumber: EncryptedAadhaarValidation(),
      mobileNumber: mobileNumberValidation(),
      emailID: emailValidation(),
      // designation: nameValidation('Designation'),
      gstNumber: newGSTNumberValidation(true),
      panNumber: panNumberValidationOptional(true),
      designation: z.string()
        .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or * ` }).optional(),
    }),
    insecticideFirmDetails: z.object({
      firmName: firmNameValidation(false),
    }),
    applicantAddress: addressValidation(false, false, false, true, false, true),
    salePointAddress: z.object({
      address: addressValidation(false, false, false, true, false, true),
      salePointType: nameValidationWithChars('Type of sale point (own / lease)'),
    }),
    godownAddress: z.array(
      z.object({
        address: addressValidation(false, false, false, true, false, true),
        isAddressInResidentialArea: booleanValidation('This field'),
        isFoodArticalsStored: booleanValidation('This field'),
        godDownType: nameValidationWithChars('Type of godown is required'),
      }),
    ),
    insecticideResponsiblePerson: z.array(
      z.object({
        responsiblePerson: z.object({
          name: nameValidationWithChars('Name of the Person'),
          fatherName: nameValidationWithChars('Father Name'),
          age: ageValidation(),
          designation: nameValidationWithChars('Designation'),
          qualification: qualificationValidation('Qualification'),
          presentAddress: nameValidationWithChars('Complete Present address'),
          permanentAddress: nameValidationWithChars('Complete Permanent address'),
          mobileNumber: mobileNumberValidation(),
          aadharNumber: EncryptedAadhaarValidation(),
        }),
      }),
    ),
  }),
});

export const responsiblePersonLegacySchema = z.object({
  name: nameValidationWithChars('Name of the person'),
  fatherName: nameValidationWithChars("Person Father's Name"),
  age: ageValidation(),
  designation: nameValidationWithChars('Designation'),
  residentialAddress: nameValidationWithChars('Residential Address'),
  postalAddress: nameValidationWithChars('Postal Address'),
  mobileNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
});

export const PesticdesLegacySchema = z.object({
  name: nameValidationWithChars('Name of the Insecticide'),
  tradeName: nameValidationWithChars('Trade Name'),
  cibrcRegistrationNo: cibrcRegistrationNoValidation('CIB & RC Registration No'),
}).optional();

export const chemistLegacySchema = z.object({
  name: inspectionNameValidation('Name of the person'),
  fatherName: inspectionNameValidation("Person Father's Name"),
  qualification: qualificationValidation('Qualification'),
  designation: nameValidationWithChars('Designation'),
  postalAddress: z.string().regex(/^[^=+@*]*$/, { message: `Postal Address Cannot Contain  =, +, @, or * ` }),
  mobileNumber: mobileNumberValidation(),
  aadhaar: EncryptedAadhaarValidation(),
});

export const chemistQualificationLegacySchema = chemistLegacySchema.extend({
  manufactureUnit: chemistManufacturingUnitValidation('Manufacture Unit'),
})

const marketerPesticidesDetailsSchema = z.object({
  marketerName: nameValidation('Name of the Marketer'),
  marketerFirmAddress: nameValidation('Firm Address'),
  marketerValidity: dateValidation('Validity of marketing agreement'),
  marketerPesticides: z.array(PesticdesLegacySchema).optional(),
}).optional();

// const marketerOfDetailsSchema = z.object({
//   nameOfMarketer: z.string()
//   pesticides: z.array(z.string()
//   validityOfMarketing: z.date({ required_error: "Validity of marketing agreement is required" }),
//   tradeName: z.string()
// });

export const distributorsLegacySchema = z.object({
  distributorName: nameValidation('Name of the Distributor'),
  stockAddress: nameValidation('Complete Address of the Premises'),
  licenseNo: licenseNumberValidation(),
  validUpto: dateValidation('Date of Validity'),
  licensingAuthorityAddress: nameValidation('Detailed Address for the Sources'),
  districtsForSupply: multiSelectValidation('District'),
});

export const applicantDetailsLegacySchema = z.object({
  fullName: nameValidation('Full Name'),
  aadharNumber: EncryptedAadhaarValidation(),
  mobileNumber: mobileNumberValidation(),
  panNumber: panNumberValidationOptional(true),
  gstNumber: newGSTNumberValidation(true),
  // firmName: nameValidation('Firm Name'),
});

const basePesticdesMarketingLegacySchema = z.object({
  pesticidesOption: z.string().optional(),
  pesticidesCategory: z.string().optional(),
  name: z.string().optional(),
  tradeName: nameValidationWithChars('Trade Name'),
  cibrcRegistrationNo: cibrcRegistrationNoValidation('CIBRC Registration No'),
  validityType: nameValidation("validity type"),
  licenseValidity: dateValidation("License Validity is required").optional()
}).refine(
  (data) => {
    if (data.validityType === 'date') {
      return data.licenseValidity !== undefined;
    }
    return true;
  },
  {
    message: "License Validity is required when Validity is 'date'",
    path: ['licenseValidity'],
  },
);

export const PesticdesMarketingLegacySchema = basePesticdesMarketingLegacySchema
  .refine((data) => data.pesticidesOption !== 'text' || (data.name && data.name.trim() !== ''), {
    message: `Name of the Insecticide ${Messages.ErrorMessages.name.required}`,
    path: ['name'],
  })
  // Validate pesticidesCategory when option is 'dropdown'
  .refine((data) => data.pesticidesOption !== 'dropdown' || !!data.pesticidesCategory, {
    message: `Select Category ${Messages.ErrorMessages.name.required}`,
    path: ['pesticidesCategory'],
  })
  // Validate name when option is 'dropdown'
  .refine(
    (data) => data.pesticidesOption !== 'dropdown' || (data.name && data.name.trim() !== ''),
    {
      message: `Name of the Insecticide ${Messages.ErrorMessages.name.required}`,
      path: ['name'],
    },
  );

export const coMarketingPesticidesLeagcySchema = basePesticdesMarketingLegacySchema
  // .extend({
  //   // agreementPeriod: nameValidation('Agreement Period'),
  // })
  .refine((data) => data.pesticidesOption !== 'text' || (data.name && data.name.trim() !== ''), {
    message: `Name of the Insecticide ${Messages.ErrorMessages.name.required}`,
    path: ['name'],
  })
  // Validate pesticidesCategory when option is 'dropdown'
  .refine((data) => data.pesticidesOption !== 'dropdown' || !!data.pesticidesCategory, {
    message: `Select Category ${Messages.ErrorMessages.name.required}`,
    path: ['pesticidesCategory'],
  })
  // Validate name when option is 'dropdown'
  .refine(
    (data) => data.pesticidesOption !== 'dropdown' || (data.name && data.name.trim() !== ''),
    {
      message: `Name of the Insecticide ${Messages.ErrorMessages.name.required}`,
      path: ['name'],
    },
  );

export const marketingManufactureUnitLegacySchema = z.object({
  firmName: firmNameValidation(),
  firmStatus: nameValidation('Firm Status'),
  name: normalNameValidation('Name'),
  address: chemistManufacturingUnitValidation('Address'),
  licenseNo: licenseNumberValidation(),
  dateofIssue: dateValidation('Date of Issue'),
  validity: nameValidation('Validity'),
  validUpto: dateValidation('').optional(),
  licenseAuthority: chemistManufacturingUnitValidation('License authority'),
  licenseAuthorityAddress: chemistManufacturingUnitValidation('License authority address'),
});
export const otherMarketingManufactureUnitSchema = marketingManufactureUnitLegacySchema
  .extend({
    pesticides: z.array(coMarketingPesticidesLeagcySchema).optional(),
    marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchema).optional(),
  })
  .refine(
    (data) => {
      if (data.validity === 'date') {
        return data.validUpto !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validUpto'],
    },
  );
export const OtherThanAPMarketingUnitSchema = marketingManufactureUnitLegacySchema
  .extend({
    pesticides: z.array(PesticdesMarketingLegacySchema).optional(),
    marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchema).optional(),
  })
  .refine(
    (data) => {
      if (data.validity === 'date') {
        return data.validUpto !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validUpto'],
    },
  );

export const ownMarketingManufactureUnitSchema = marketingManufactureUnitLegacySchema
  .extend({
    pesticides: z.array(PesticdesMarketingLegacySchema).optional(),
    marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchema).optional(),
  })
  .refine(
    (data) => {
      if (data.validity === 'date') {
        return data.validUpto !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validUpto'],
    },
  );

export const marketerDetailsSchema = z
  .object({
    nameOfMarketer: nameValidationWithChars('Name of the Marketer'),
    pesticides: multiSelectValidation('Pesticide'),
    validityOfMarketing: dateValidation('Validity of marketing agreement'),
    // endorsementNumber: nameValidation('Endorsement Number').optional(),
  })
  .optional();

export const existingMarketerDetailsSchema = z
  .object({
    isCoMarketing: booleanValidation('Marketer'),
    marketerDetails: marketerDetailsSchema,
  })
  .refine(
    (data) => {
      return data.isCoMarketing ? !!data.marketerDetails : true;
    },
    {
      message: 'Marketer details are required when co-marketing is enabled',
      path: ['marketerDetails'],
    },
  );

export const marketerDistributorsSchema = z.object({
  distributorName: nameValidationWithChars('Name of the Distributor'),
  sourceAddress: addressPremisesDistributorValidation('Detailed Address for the Sources'),
  addressPremises: addressPremisesDistributorValidation('Complete Address of the Premises'),
  licenseNo: licenseNumberValidation(),
  validity: nameValidation('Validity'),
  districtsForSupply: multiSelectValidation('District'),
  validUpto: z.any().optional(),
}).refine(
  (data) => {
    if (data.validity === 'date') {
      return data.validUpto !== undefined;
    }
    return true;
  },
  {
    message: "Valid Upto is required when Validity is 'date'",
    path: ['validUpto'],
  },
)

export const marketerLegacySchema = z.object({
  nameOfMarketer: z.string()
    .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).min(1, "Name of the Marketer is required"),
  pesticides: z.array(z.string().trim().min(1, "Pesticide name cannot be empty"))
    .min(1, "At least one pesticide is required"),
  validityOfMarketing: nameValidationWithChars('Validity of marketing'),
  validUpto: z.any().optional(),
  tradeName: z.string()
    .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @ or *` }).min(1, "Trade Name is required"),
})
  .refine(
    (data) => {
      if (data.validityOfMarketing === 'date') {
        return data.validUpto !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['validUpto'],
    },
  )
const marketerPesticidesDetailsSchemsss = z.object({
  marketerName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  marketerFirmAddress: z.string().optional(),
  marketerValidity: z.any().optional(),
  marketerValidUpto: z.any().optional(),
  tradeName: z.any().optional(),
  marketerPesticides: z.any().optional(),
  selectedMarketerPesticides: z.array(z.object({
    marketerPesticides: z.string().optional(),
    tradeName: z.string().optional(),
  })).optional(),
  tradeNameofIndex: z.array(z.object({
    index: z.string().optional(),
    tradeName: z.string()
      .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
  })).optional(),
}).optional();
export const marketingWithInAPLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z
    .object({
      applicantDetails: applicantDetailsLegacySchema,
      firmDetails: z.object({
        firmName: firmNameValidation(false),
      }),
      manufactureUnitDetail: z.object({
        firmName: firmNameValidation(),
        firmStatus: normalNameValidation('Firm Status'),
        name: normalNameValidation('Name of the Manufacturer'),
        manufactureAddress: addressValidation(false, true, false, true, false, true),
      }),
      ownManufactureUnitDetails: z.array(
        z.object({
          firmName: firmNameValidation(),
          firmStatus: nameValidation('Firm Status'),
          name: normalNameValidation('Name'),
          address: chemistManufacturingUnitValidation('Address'),
          licenseNo: licenseNumberValidation(),
          dateofIssue: dateValidation('Date of Issue'),
          validity: nameValidation('Validity'),
          validUpto: dateValidation('').optional(),
          licenseAuthority: chemistManufacturingUnitValidation('License authority'),
          licenseAuthorityAddress: chemistManufacturingUnitValidation('License authority address'),

          pesticides: z.array(coMarketingPesticidesLeagcySchema).optional(),
          marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),
        }),
      ),
      saleAddress: z.array(addressValidation(false, true, false, true, false, true)),
      chemistQualification: z.array(chemistQualificationLegacySchema),
      responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
      responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
      isCoMarketing: booleanValidation('CoMarketing'),
      // marketerDetails: z.array(marketerLegacySchema),
      isDristubutorExists: booleanValidation('Distributor'),
      distributors: z
        .array(marketerDistributorsSchema)
        .optional(),
    })
    .refine(
      (data) => {
        if (data.isDristubutorExists) {
          return data.distributors && data.distributors.length > 0;
        }
        return true;
      },
      {
        message: 'At least one distributor is required when distributor exists is enabled',
        path: ['distributors'],
      },
    )
    // .refine(
    //   (data) => {
    //     if (data.isCoMarketing) {
    //       return data.marketerDetails && data.marketerDetails.length > 0;
    //     }
    //     return true;
    //   },
    //   {
    //     message: 'At least one marketer details is required when is co marketer exists is enabled',
    //     path: ['marketerDetails'],
    //   },
    // )
});

export const CoMarketingLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z
    .object({
      applicantDetails: applicantDetailsLegacySchema,
      firmDetails: z.object({
        firmName: firmNameValidation(false),
      }),
      mainManufactureUnitDetails: z.object({
        firmName: firmNameValidation(),
        firmStatus: normalNameValidation('Firm Status'),
        name: normalNameValidation('Name of the Manufacturer'),
        manufactureAddress: addressValidation(false, true, false, true, false, true),
      }),
      // ownManufactureUnitDetails: z.array(
      //   z.object({
      //     firmName: firmNameValidation(false),
      //     firmStatus: z.string()
      //       .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
      //     name: z.string()
      //       .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, @, or * ` }).optional(),
      //     address: z.string().optional(),
      //     licenseNo: z.string()
      //       .regex(/^[^=+.@*]*$/, { message: `cannot contain  =, +, @, or * .` }).optional(),
      //     dateofIssue: z.any().optional(),
      //     validity: z.string().optional(),
      //     validUpto: z.any().optional(),
      //     licenseAuthority: z.string()
      //       .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
      //     licenseAuthorityAddress: z.string().optional(),

      //     pesticides: z.array(
      //       z.object({
      //         name: z.string().optional(),
      //         pesticidesOption: z.string().optional(),
      //         tradeName: z.string()
      //           .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
      //         cibrcRegistrationNo: z.string()
      //           .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or *` }).optional(),
      //         agreementPeriod: z.string().optional(),
      //         pesticidesCategory: z.string().optional(),
      //         validityType: z.string()
      //           .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or * ` }).optional(),
      //         licenseValidity: dateValidation("License Validity is required").optional()
      //       }).refine(
      //         (data) => {
      //           if (data.validityType === 'date') {
      //             return data.licenseValidity !== undefined;
      //           }
      //           return true;
      //         },
      //         {
      //           message: "License Validity is required when Validity is 'date'",
      //           path: ['licenseValidity'],
      //         },
      //       )
      //     ),
      //   }),
      // ),
      // otherManufactureUnitDetails: z.array(
      //   z.object({
      //     firmName: firmNameValidation(false),
      //     firmStatus: z.string()
      //       .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or *` }).optional(),
      //     name: z.string()
      //       .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or *` }).optional(),
      //     address: z.string().optional(),
      //     licenseNo: z.string()
      //       .regex(/^[^=+.@*]*$/, { message: `cannot contain  =, +, @, or * .` }).optional(),
      //     dateofIssue: z.any().optional(),
      //     validity: z.string().optional(),
      //     validUpto: z.any().optional(),
      //     licenseAuthority: z.string()
      //       .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @ or *` }).optional(),
      //     licenseAuthorityAddress: z.string()
      //       .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or *` }).optional(),

      //     pesticides: z.array(
      //       z.object({
      //         name: z.string().optional(),
      //         pesticidesOption: z.string().optional(),
      //         tradeName: z.string()
      //           .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
      //         cibrcRegistrationNo: z.string()
      //           .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or * ` }).optional(),
      //         pesticidesCategory: z.string().optional(),
      //         agreementPeriod: z.string()
      //           .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
      //         validityType: z.string()
      //           .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
      //         licenseValidity: dateValidation("License Validity is required").optional()
      //       }).refine(
      //         (data) => {
      //           if (data.validityType === 'date') {
      //             return data.licenseValidity !== undefined;
      //           }
      //           return true;
      //         },
      //         {
      //           message: "License Validity is required when Validity is 'date'",
      //           path: ['licenseValidity'],
      //         },
      //       ),
      //     ),
      //   }),
      // ),
      ownManufactureUnitDetails: z.array(
        z.object({
          firmName: firmNameValidation(false),
          firmStatus: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
          name: z.string()
            .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @ or *` }).optional(),
          address: z.string().optional(),
          licenseNo: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
          dateofIssue: z.any().optional(),
          validity: z.string().optional(),
          validUpto: z.any().optional(),
          licenseAuthority: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @ or *` }).optional(),
          licenseAuthorityAddress: z.string().optional(),
  
          pesticides: z.array(
            z.object({
              name: z.string().optional(),
              tradeName: z.string()
                .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
              pesticidesOption: z.string().optional(),
              pesticidesCategory: z.string().optional(),
              cibrcRegistrationNo: z.string()
                .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or * ` }).optional(),
              agreementPeriod: z.string().optional(),
              validityType: z.string()
                .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
              licenseValidity: dateValidation("License Validity is required").optional()
            }).refine(
              (data) => {
                if (data.validityType === 'date') {
                  return data.licenseValidity !== undefined;
                }
                return true;
              },
              {
                message: "License Validity is required when Validity is 'date'",
                path: ['licenseValidity'],
              },
            ),
          ),
          marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),
  
        }),
      ),
      otherManufactureUnitDetails: z.array(
        z.object({
          firmName: firmNameValidation(false),
          firmStatus: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
          name: z.string()
            .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +,@, or *` }).optional(),
          address: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
          licenseNo: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
          dateofIssue: z.any().optional(),
          validity: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
          validUpto: z.any().optional(),
          licenseAuthority: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain =, +,@, or *` }).optional(),
          licenseAuthorityAddress: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain =, +,@, or *` }).optional(),
  
          pesticides: z.array(
            z.object({
              name: z.string().optional(),
              tradeName: z.string()
                .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, or *` }).optional(),
              pesticidesOption: z.string().optional(),
              pesticidesCategory: z.string().optional(),
              cibrcRegistrationNo: z.string()
                .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or *` }).optional(),
              agreementPeriod: z.string()
                .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
              validityType: z.string()
                .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
              licenseValidity: dateValidation("License Validity is required").optional()
            }).refine(
              (data) => {
                if (data.validityType === 'date') {
                  return data.licenseValidity !== undefined;
                }
                return true;
              },
              {
                message: "License Validity is required when Validity is 'date'",
                path: ['licenseValidity'],
              },
            ),
          ),
          marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),
  
        }),
      ),
      coMarketingManufactureUnitDetails: z.array(otherMarketingManufactureUnitSchema),
      saleAddress: z.array(addressValidation(false, true, false, true, false, true)),
      chemistQualification: z.array(chemistQualificationLegacySchema),
      responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
      responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
      isCoMarketing: booleanValidation('CoMarketing'),
      // marketerDetails: z.array(
      //   marketerLegacySchema
      // ),
      isDristubutorExists: booleanValidation('Distributor'),

      distributors: z
        .array(marketerDistributorsSchema
        )
        .optional(),
    })
    .refine(
      (data) => {
        if (data.isDristubutorExists) {
          return data.distributors && data.distributors.length > 0;
        }
        return true;
      },
      {
        message: 'At least one distributor is required when distributor exists is enabled',
        path: ['distributors'],
      },
    )
    // .refine(
    //   (data) => {
    //     if (data.isCoMarketing) {
    //       return data.marketerDetails && data.marketerDetails.length > 0;
    //     }
    //     return true;
    //   },
    //   {
    //     message: 'At least one marketer details is required when is co marketer exists is enabled',
    //     path: ['marketerDetails'],
    //   },
    // ),
});

export const mainManufactureUnit = z.object({
  firmName: firmNameValidation(),
  firmStatus: nameValidation('Firm Status'),
  name: nameValidation('Name of the Manufacturer'),
  address: nameValidation('Address'),
  licenseNo: licenseNumberValidation(),
  dateofIssue: dateValidation('Date of Issue'),
  licenseAuthority: nameValidation('License Authority'),
  licenseAuthorityAddress: nameValidation('License Authority Address'),
})

export const marketingByOthersLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: applicantDetailsLegacySchema,
    firmDetails: z.object({
      firmName: firmNameValidation(false),
    }),
    mainManufacturingUnitWithinAp: z.object({
      firmName: firmNameValidation(),
      firmStatus: normalNameValidation('Firm Status'),
      name: normalNameValidation('Name of the Manufacturer'),
      manufactureAddress: addressValidation(false, true, false, true, false, true),

    }),
    manufacturingUnitWithinAp: z.array(
      z.object({
        firmName: firmNameValidation(false),
        firmStatus: z.string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
        name: z.string()
          .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @ or *` }).optional(),
        address: z.string().optional(),
        licenseNo: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
        dateofIssue: z.any().optional(),
        validity: z.string().optional(),
        validUpto: z.any().optional(),
        licenseAuthority: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @ or *` }).optional(),
        licenseAuthorityAddress: z.string().optional(),

        pesticides: z.array(
          z.object({
            name: z.string().optional(),
            tradeName: z.string()
              .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
            pesticidesOption: z.string().optional(),
            pesticidesCategory: z.string().optional(),
            cibrcRegistrationNo: z.string()
              .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or * ` }).optional(),
            agreementPeriod: z.string().optional(),
            validityType: z.string()
              .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
            licenseValidity: dateValidation("License Validity is required").optional()
          }).refine(
            (data) => {
              if (data.validityType === 'date') {
                return data.licenseValidity !== undefined;
              }
              return true;
            },
            {
              message: "License Validity is required when Validity is 'date'",
              path: ['licenseValidity'],
            },
          ),
        ),
        marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),

      }),
    ),
    manufacturingUnitsOtherThanAp: z.array(
      z.object({
        firmName: firmNameValidation(false),
        firmStatus: z.string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
        name: z.string()
          .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +,@, or *` }).optional(),
        address: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
        licenseNo: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
        dateofIssue: z.any().optional(),
        validity: z.string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
        validUpto: z.any().optional(),
        licenseAuthority: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain =, +,@, or *` }).optional(),
        licenseAuthorityAddress: z.string()
          .regex(/^[^=+@*]*$/, { message: `cannot contain =, +,@, or *` }).optional(),

        pesticides: z.array(
          z.object({
            name: z.string().optional(),
            tradeName: z.string()
              .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, or *` }).optional(),
            pesticidesOption: z.string().optional(),
            pesticidesCategory: z.string().optional(),
            cibrcRegistrationNo: z.string()
              .regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or *` }).optional(),
            agreementPeriod: z.string()
              .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
            validityType: z.string()
              .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
            licenseValidity: dateValidation("License Validity is required").optional()
          }).refine(
            (data) => {
              if (data.validityType === 'date') {
                return data.licenseValidity !== undefined;
              }
              return true;
            },
            {
              message: "License Validity is required when Validity is 'date'",
              path: ['licenseValidity'],
            },
          ),
        ),
        marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),

      }),
    ),
    coMarketingbyOthersManufacturingUnit: z
      .array(
        z.object({
          firmName: firmNameValidation(false),
          firmStatus: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
          name: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
          address: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
          licenseNo: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or *` }).optional(),
          dateofIssue: z.any().optional(),
          validity: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
          validUpto: z.any().optional(),
          licenseAuthority: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +,@, or *` }).optional(),
          licenseAuthorityAddress: z.string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain =, +,@, or *` }).optional(),

          // pesticides: z.array(PesticdesMarketingLegacySchema),
          pesticides: z.array(
            z.object({
              name: z.string().optional(),
              tradeName: z.string()
                .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or * ` }).optional(),
              pesticidesOption: z.string().optional(),
              pesticidesCategory: z.string().optional(),
              cibrcRegistrationNo: z.string().regex(/^[^=@*]*$/, { message: `cannot contain  =, @, or * ` }).optional(),
              agreementPeriod: z.string().optional(),
              validityType: normalNameValidation("validity type").optional(),
              licenseValidity: dateValidation("License Validity is required").optional()
            }).refine(
              (data) => {
                if (data.validityType === 'date') {
                  return data.licenseValidity !== undefined;
                }
                return true;
              },
              {
                message: "License Validity is required when Validity is 'date'",
                path: ['licenseValidity'],
              },
            )
          ),
        }),
      )
      .optional(),
    // chemistQualification: z.array(chemistQualificationLegacySchema),
    chemistQualification: z.array(z.object({
      name: nameValidationWithChars('Name of the person'),
      fatherName: nameValidationWithChars("Person Father's Name"),
      qualification: qualificationValidation('Qualification'),
      designation: nameValidationWithChars('Designation'),
      postalAddress: z.string().regex(/^[^=+@*]*$/, { message: `Postal Address Cannot Contain  =, +, @, or * ` }),
      mobileNumber: mobileNumberValidation(),
      aadhaar: EncryptedAadhaarValidation(),
      manufactureUnit: chemistManufacturingUnitValidation('Manufacture Unit'),
    })),
    saleAddress: z.array(addressValidation(false, true, false, true, false, true)),
    responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
    responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
    // marketerDetails: z.array(marketerLegacySchema).optional(),
    isDristubutorExists: booleanValidation('Distributor'),
    distributors: z
      .array(
        marketerDistributorsSchema
      )
      .optional(),
  })
    .refine(
      (data) => {
        if (data.isDristubutorExists) {
          return data.distributors && data.distributors.length > 0;
        }
        return true;
      },
      {
        message: 'At least one distributor is required when distributor exists is enabled',
        path: ['distributors'],
      },
    )
});

export const householdLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of Issue'),
  dateOfValidity: dateValidation('Date of validity'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: z.object({
      fullName: nameValidationWithChars('Full Name'),
      aadharNumber: EncryptedAadhaarValidation(),
      mobileNumber: mobileNumberValidation(),
      emailID: emailValidation(),
      // designation: nameValidation('Designation'),
      gstNumber: newGSTNumberValidation(true),
      panNumber: panNumberValidationOptional(true),
      designation: z.string()
        .regex(/^[^/=+@*]*$/, { message: `cannot contain /, =, +, @, or *` }).optional(),
    }),
    nonFumigationFirmDetails: z.object({
      firmName: firmNameValidation(false).optional(),
    }),
    applicantAddress: addressValidation(false, false, false, true, false, true),
    salePointAddress: z.object({
      address: addressValidation(false, false, false, true, false, true),
      salePointType: dropDownValidation('Sale Point Type'),
    }),
    responsiblePerson: z.object({
        nameOfPerson: nameValidationWithChars('Name of the Person'),
        designation: nameValidationWithChars('Designation'),
        qualification: qualificationValidation('Qualification'),
        mobileNumber: mobileNumberValidation(),
        aadharNumber: EncryptedAadhaarValidation(),
      }),
  }),
});

export const bioPesticidesLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License Issue'),
  licenseNumber: licenseNumberValidation(),
  licenseData: z.object({
    applicantDetails: z.object({
      fullName: nameValidation('Full Name'),
      aadharNumber: EncryptedAadhaarValidation(),
      mobileNumber: mobileNumberValidation(),
      panNumber: panNumberValidationOptional(true),
      gstNumber: newGSTNumberValidation(true),
    }),
    firmDetails: z.object({
      firmName: firmNameValidation(false),
    }),
    manufacturingAddress: addressValidation(false, false, false, true, false, true),
    chemistQualification: z.array(chemistLegacySchema),
    cibrcDetails: z.array(cibrcLegacyDetailsSchema),
  }),
});
// export const distributorsSchema = z.object({

export const manufactureUnitDetailsSchema = z.array(
  z
    .object({
      firmName: firmNameValidation(),
      firmStatus: nameValidation('Firm Status'),
      name: nameValidationWithChars('Name'),
      address: nameValidationWithChars('Address'),
      licenseNo: licenseNumberValidation(),
      dateofIssue: dateValidation('Date of Issue'),
      validity: nameValidation('Validity'), // This will hold either "Permanent" or "Date"
      validUpto: z
        .union([
          dateValidation('Valid Upto'), // Valid date
          z.literal('').optional(), // Optional empty string for "Permanent"
        ])
        .optional(),
      licenseAuthority: nameValidationWithChars('License Authority'),
      licenseAuthorityAddress: nameValidationWithChars('License Authority Address'),
      pesticides: z.array(PesticdesMarketingLegacySchema),
    })
    .refine(
      (data) => {
        // If validity is "Date", ensure validUpto is provided and is a valid date
        if (
          data.validity === 'Date' &&
          (!data.validUpto || (typeof data.validUpto !== 'object' && data.validUpto === ''))
        ) {
          return false;
        }
        // If validity is "Permanent", ensure validUpto is not provided
        if (data.validity === 'Permanent' && data.validUpto) {
          return false;
        }
        return true;
      },
      {
        message:
          'Valid Upto is required when Validity is "Date" and must not be provided when Validity is "Permanent"',
        path: ['validUpto'], // Error will be associated with the validUpto field
      },
    ),
);

export const marketingOtherThanAPLegacySchema = z.object({
  documentUpload: singleFileValidationSchema(true, 'Document is required'),
  dateOfLicenseIssue: dateValidation('Date of License issue'),
  licenseNumber: licenseNumberValidation(),
  // dateOfValidity: dateValidation('Date of validity'),
  licenseData: z
    .object({
      applicantDetails: z.object({
        fullName: nameValidation('Full Name'),
        aadharNumber: EncryptedAadhaarValidation(),
        mobileNumber: mobileNumberValidation(),
        panNumber: panNumberValidationOptional(true),
        gstNumber: newGSTNumberValidation(true),
      }),

      firmDetails: z.object({
        firmName: firmNameValidation(false),
      }),

      mainManufactureUnitDetails: z.object({
        firmName: firmNameValidation(),
        firmStatus: normalNameValidation('Firm Status'),
        name: normalNameValidation('Name of the Manufacturer'),
        manufactureAddress: addressValidation(false, true, true, true, false, true),
      }),

      // manufactureUnitDetails: manufactureUnitDetailsSchema,
      manufactureUnitDetails: z.array(
        z.object({
          firmName: firmNameValidation(),
          firmStatus: nameValidation('Firm Status'),
          name: normalNameValidation('Name'),
          address: chemistManufacturingUnitValidation('Address'),
          licenseNo: licenseNumberValidation(),
          dateofIssue: dateValidation('Date of Issue'),
          validity: nameValidation('Validity'),
          validUpto: dateValidation('').optional(),
          licenseAuthority: chemistManufacturingUnitValidation('License authority'),
          licenseAuthorityAddress: chemistManufacturingUnitValidation('License authority address'),

          pesticides: z.array(coMarketingPesticidesLeagcySchema).optional(),
          marketerPesticidesDetails: z.array(marketerPesticidesDetailsSchemsss).optional(),
        }),
      ),

      saleAddress: z.array(addressValidation()),

      chemistQualification: z.array(
        z.object({
          name: nameValidationWithChars('Name of the person'),
          fatherName: nameValidationWithChars("Person Father's Name"),
          qualification: qualificationValidation('Qualification'),
          designation: nameValidationWithChars('Designation'),
          postalAddress: z.string()
            .regex(/^[^=+@*]*$/, { message: `Postal Address cannot contain  =, +, @, or *` }),
          mobileNumber: mobileNumberValidation(),
          aadhaar: EncryptedAadhaarValidation(),
          manufactureUnit: chemistManufacturingUnitValidation('Manufacture Unit'),
        }),
      ),
      responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
      responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
      isCoMarketing: booleanValidation('CoMarketing'),
      // marketerDetails: z.array(
      //   marketerLegacySchema
      // ),
      isDristubutorExists: booleanValidation('Distributor'),
      distributors: z
        .array(marketerDistributorsSchema
        )
        .optional(),
    })
    .refine(
      (data) => {
        if (data.isDristubutorExists) {
          return data.distributors && data.distributors.length > 0;
        }
        return true;
      },
      {
        message: 'At least one distributor is required when distributor exists is enabled',
        path: ['distributors'],
      },
    ),
    // .refine(
    //   (data) => {
    //     if (data.isCoMarketing) {
    //       return data.marketerDetails && data.marketerDetails.length > 0;
    //     }
    //     return true;
    //   },
    //   {
    //     message: 'At least one marketer details is required when is co marketer exists is enabled',
    //     path: ['marketerDetails'],
    //   },
    // ),
});
