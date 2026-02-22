/* eslint-disable @typescript-eslint/no-explicit-any */
import { z } from 'zod';
import {
  addressValidation,
  booleanValidation,
  companyNameValidation,
  dateValidation,
  declarationDetails,
  fileValidation,
  mobileNumberValidation,
  nameValidation,
  singleFileValidationSchema,
  multiSelectValidation,
  CibrcDetailsSchema,
  ApplicantQualificationSchemaWeb,
  emailValidation,
  AadharNumberValidation,
  ageValidation,
  newGSTNumberValidation,
  fullnameValidation,
  landlineNumberValidation,
  panNumberValidation,
  EncryptedAadhaarValidation,
  dropDownValidation, experienceValidation, qualificationValidation, licenseNumberValidation,
  cibrcRegistrationNoValidation,
  normalNameValidation,
  agreementPeriodValidation,
  appcbEstablishmentSchema,
  appcboperationssSchema,
} from './validation-schema';
import { DocumentSchemaMobile, optionsSchema, pesticidesFormulations, ResponsiblePersonSchema } from './schemas';
import { RegistrationCategory } from '../utilities/enum/registrationCategory';
import { ResponsiblePersonType } from '../utilities/enum/responsiblePersonType';

export const pesticidesApplicantDetailsSchema = z.object({
  fullName: fullnameValidation(),
  fatherName: nameValidation(`Father's name`),
  age: ageValidation(),
  landLineNumber: landlineNumberValidation(),
  mobileNumber: mobileNumberValidation(),
  emailID: emailValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  alternateMobileNumber: z.string().optional(),
  panNumber: panNumberValidation(),
  gstNumber: newGSTNumberValidation(false),
  photo: singleFileValidationSchema(true, 'Applicant photo is required'),
  signature: singleFileValidationSchema(true, 'Applicant Signature is required'),
  addressProof: singleFileValidationSchema(true, 'Address proof is required').optional(),
});

export const pesticidesManufactureFirmDetailsSchema = z.object({
  firmName: nameValidation('Firm Name'),
  firmType: nameValidation('Firm Type'),
  idType: nameValidation('ID Type'),
  idNumber: dropDownValidation('ID number'),
  // uploadDocs: singleFileValidationSchema(true, 'Document is required'),
});

export const pesticidesStepOneSchemaWithoutCompanyName = z.object({
  applicantDetails: pesticidesApplicantDetailsSchema.extend({
    addressProof: addressValidation(false).optional(),
    alternateMobileNumber: mobileNumberValidation(),
  }),
  applicantAddress: addressValidation(false, true, false, true, false, true),
});

export const pesticidesStepOnePcoSchema = z.object({
  applicantDetails: z.object({
    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    landLineNumber: landlineNumberValidation(),
    mobileNumber: mobileNumberValidation(),
    alternateMobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    panNumber: panNumberValidation(),
    gstNumber: newGSTNumberValidation(false),
    photo: singleFileValidationSchema(true, 'Applicant photo is required'),
    signature: singleFileValidationSchema(true, 'Applicant Signature is required'),
  }),
  applicantAddress: addressValidation(false, true, false, true, false, true),
});

export const pesticidesStepOneSchemaWithoutAlternateNumber = z.object({
  applicantDetails: pesticidesApplicantDetailsSchema.extend({
    companyName: companyNameValidation(),
    addressProof: addressValidation(false).optional(),
    photo: singleFileValidationSchema(true, 'Applicant photo is required'),
    signature: singleFileValidationSchema(true, 'Applicant Signature is required'),
  }),
  applicantAddress: addressValidation(false, true, false, true, false, true),
});

export const pesticidesStepOneSchema = z.object({
  applicantDetails: pesticidesApplicantDetailsSchema.extend({
    companyName: companyNameValidation(),
  }),
  applicantAddress: addressValidation(false, true, false, true, false, true),
});

export const QualificationDetailsSchema = z.object({
  name: nameValidation('Name'),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  experience: experienceValidation('Experience'),
  // qualificationDocs: singleFileValidationSchema(true, 'Authorization Letter is required.'),
});
export const QualificationDetailsSchemas = z.object({
  responsibleFor: z.nativeEnum(ResponsiblePersonType),
  name: nameValidation('Name'),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  experience: experienceValidation('Experience'),
});

export const QualificationDetailsSchemaBio = z.object({
  name: nameValidation('Name'),
  designation: nameValidation('Designation'),
  experience: experienceValidation('Experience'),
  qualification: qualificationValidation('Qualification'),
  qualificationDocs: singleFileValidationSchema(true, 'Authorization Letter is required.'),
});

export const ChemistDocs = z.object({
  photo: singleFileValidationSchema(true, 'Chemist Photo is required'),
  aadhar: singleFileValidationSchema(true, 'Aadhaar is required'),
});

export const ChemistSchema = QualificationDetailsSchema.extend({
  chemistDocs: ChemistDocs,
  qualification: qualificationValidation('Qualification'),

  qualificationDocs: singleFileValidationSchema(false).optional(),
});

export const pesticidesStepThreeSchema = z.object({
  applicantQualification: ApplicantQualificationSchemaWeb,
  chemistQualification: z.array(ChemistSchema),
  responsiblePersonQualification: z.array(QualificationDetailsSchemas),
});


const manPowerDetailsSchema = z.object({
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

const manPowerInfraSchema = z.object({
  productionManager: manPowerDetailsSchema,
  supervisor: manPowerDetailsSchema,
  manualControl: manPowerDetailsSchema,
  autoControl: manPowerDetailsSchema,
  maintenance: manPowerDetailsSchema,
  storKeeper: manPowerDetailsSchema,
  qc: manPowerDetailsSchema,
  security: manPowerDetailsSchema,
});



const binaryOnlySchema = z.object({
  isAvailable: booleanValidation('Availability'),
  count: z.string().optional(), // or omit entirely
});


const equipmentOptionSchema = z.object({
  isAvailable: z.boolean({
    required_error: "Availability is required",
  }),
  count: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.isAvailable === true) {
    if (!data.count || data.count.trim() === "" || Number(data.count) < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Number of units is required when equipment is available",
        path: ["count"],
      });
    }
  }
});

const categorySchema = z.record(z.string(), equipmentOptionSchema);

const machineryEquipSchema = z.object({
  isRequired: booleanValidation('Equipment'),
  solid: categorySchema.optional(),
  liquid: categorySchema.optional(),
  wg: categorySchema.optional(),
}).superRefine((data, ctx) => {
  if (data.isRequired === true) {
    const hasAnyType = Object.keys(data).some(key =>
      key !== "isRequired" && data[key] && typeof data[key] === "object" && Object.keys(data[key] as any).length > 0
    );

    if (!hasAnyType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one formulation type must be selected when equipment is required",
        path: [],
      });
    }
  }
});


export const mEquipmentSchema = z.object({
  fChannel: machineryEquipSchema,
  jCrusher: machineryEquipSchema,
  rawMaterial: machineryEquipSchema,
  pulveriser: machineryEquipSchema,
  blender: machineryEquipSchema,
  siever: machineryEquipSchema,
  bFilter: machineryEquipSchema,
  homogenizer: machineryEquipSchema,
  bMill: machineryEquipSchema,
  wMachine: optionsSchema,
  platformBalance: optionsSchema,
  vessel: machineryEquipSchema,
  drier: machineryEquipSchema,
  cMachine: machineryEquipSchema,
  sprayer: machineryEquipSchema,
  waterTank: machineryEquipSchema,
  filter: machineryEquipSchema,
});

const qcLabEquipmentSchema = z.object({
  weighingBalance: optionsSchema,
  oven: optionsSchema,
  refrigerator: optionsSchema,
  phMeter: optionsSchema,
  spcMeter: optionsSchema,
  ghAnalyzer: optionsSchema,
  hplcAnalyzer: optionsSchema,
  labSGCR: binaryOnlySchema,
  pestiRepo: binaryOnlySchema,
  bismForm: binaryOnlySchema,
  sieveshaker: optionsSchema,
  fumeHood: optionsSchema,
  distilPure: optionsSchema,
  fpApparatus: optionsSchema,
  mpApparatus: optionsSchema,
});

const packingPlantEquipmentSchema = z.object({
  pMachinery: optionsSchema,
  fMachine: optionsSchema,
  wMachine: optionsSchema,
  bMachine: optionsSchema,
  sMachine: optionsSchema,
  lEquipment: optionsSchema,
});
export const appcbDetailsbaseSchemas = z.object({
  capacity: nameValidation('Capacity'),
  appcbCapacity: nameValidation('APPCB Capacity'),
  validity: dateValidation('Valid Upto'),
})

export const techincalsappcbEstablishment = appcbDetailsbaseSchemas.extend({
  formulationType: nameValidation('Formulation Type'),
})
export const technicalsappcboperationsSchemas = appcbDetailsbaseSchemas.extend({
  formulationType: multiSelectValidation('Formulations Type'),
})



export const appcbConsentCapacitySchema = z.object({
  establishment: appcbEstablishmentSchema,
  operations: appcboperationssSchema,
});
export const pesticidesStepTwoSchema = z.object({
  firmDetails: pesticidesManufactureFirmDetailsSchema,
  manufacturingAddress: addressValidation(true, true, false, true, false, true),
  storageAddress: addressValidation(true, true, false, true, false, true),
  cibrcDetails: z.array(CibrcDetailsSchema),
});

export const pesticideFormulationsSchema = z.object({
  pesticidesFormulations: z.object({
    manPowerInfra: manPowerInfraSchema,
    machineryEquip: mEquipmentSchema,
    qcLabEquipment: qcLabEquipmentSchema,
    packing: packingPlantEquipmentSchema,
    appcbConsentCapacity: appcbConsentCapacitySchema,
    otherInfo: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  }),
});

export const manufactureStepValidation = z.object({
  pesticidesFormulations: pesticidesFormulations,
});
export const declarationDetailsSchema = z.object({
  declarationDetails: declarationDetails,
});

export const requiredDocsForPesticidesManufacturingSchema = z.object({
  requiredDocs: z.object({
    affidavit: fileValidation(),
    cibrcCertificate: fileValidation(),
    responsibleDaytoDayDocs: fileValidation(),
    chemistBioData: fileValidation(),
    md_undertaking: fileValidation(),
    doctorLetter: fileValidation(),
    staffQualificationCert: fileValidation(),
    incoporationCertificate: fileValidation(),
    memorandumOfAssociation: fileValidation(),
    industriesCertificate: fileValidation(),
    pcbConsentOrder: fileValidation(),
    firmStatus: fileValidation(),
  }),
});
export const pesticideStepSixSchema = z
  .object({
    otherStateLicense: z
      .object({
        hasLicense: booleanValidation('Manufacturing license'),
        licenses: z.array(
          z.object({
            state: nameValidation('State'),
            licenseNo: licenseNumberValidation(),
            address: nameValidation('Address'),
          }),
        ),
      })
      .optional(),
  })
  .refine(
    (data) => {
      if (
        data.otherStateLicense &&
        data.otherStateLicense.hasLicense &&
        data.otherStateLicense.licenses.length === 0
      ) {
        return false;
      }
      return true;
    },
    {
      message: "At least one license must be provided if 'Yes' is selected",
      path: ['licenses'],
    },
  );

export const PesticideSchema = z.object({
  name: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
  tradeName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Trade Name is required'),
  cibrcRegistrationNo: z.string()
    .regex(/^[^=+.@*]*$/, { message: `cannot contain  =, +, @, or * .` }).min(1, 'CIBRC Registration No. is required'),
  manufacturingFirmName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Manufacturing Firm Name is required'),
  manufacturingPremisesAddress: z.string()
    .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` }).min(1, 'Manufacturing Premises Address is required'),
  licenseNo: z.string()
    .regex(/^[^=+.\\@*]*$/, { message: `cannot contain  =, +, @, or * .` }).min(1, 'License No. is required'),
  dateOfIssue: dateValidation('Date of Issue'),
  validUpTo: dateValidation('Vlaidity'),
  licensingAuthorityName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Licensing Authority Name is required'),
  licensingAuthorityAddress: z.string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` }).min(1, 'Licensing Authority Address is required'),
  agreementPeriod: z.string().min(1, 'Agreement Period is required'),
});

export const pesticidesChallanDetailsSchema = z
  .object({
    challanNo: z
      .string({ required_error: 'Challan no is required' })
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .min(1, 'Challan no is required'),
    challanDate: dateValidation('Challan date'),
    amount: z.string({ required_error: 'Amount is required' })
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Amount is required'),
    bank: nameValidation('Bank/Treasury name'),
    treasuryName: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(), // Conditional validation below
    location: nameValidation('Location'),
    uploadChallanFile: singleFileValidationSchema(true, 'Challan document is required'),
  })
  .refine((data) => data.bank !== 'Bank' || !!data.treasuryName?.trim(), {
    path: ['treasuryName'],
    message: 'Bank Name is required',
  })
  .refine((data) => data.bank !== 'Treasury' || !!data.treasuryName?.trim(), {
    path: ['treasuryName'],
    message: 'Treasury Name is required',
  });

export const pesticideMarketingOwnAPReqDocsSchema = z.object({
  apRequiredDocs: z.object({
    requestLetter: fileValidation(),
    formIII: fileValidation(),
    affidavit: fileValidation(),
    undertakingDocs: fileValidation(),
    resolutionCopy: fileValidation(),
    responsiblePersonDocs: fileValidation(),
    authorizedPersonDocs: fileValidation(),
    nonOffenceCertificate: fileValidation(),
    qualityPerformanceCertificate: fileValidation(),
    leaflets: fileValidation(),
    addressOfOffice: fileValidation(),
    declaration: fileValidation(),
    districtLicense: fileValidation(),
    productRegistrationCertificate: fileValidation(),
  }),
});

export const pesticideMarketingOtherAPOrCoMarketingReqDocsSchema = z.object({
  otherApRequiredDocs: z.object({
    requestLetter: fileValidation(),
    formIII: fileValidation(),
    affidavit: fileValidation(),
    undertakingDocs: fileValidation(),
    resolutionCopy: fileValidation(),
    responsiblePersonDocs: fileValidation(),
    authorizedPersonDocs: fileValidation(),
    nonOffenceCertificate: fileValidation(),
    qualityPerformanceCertificate: fileValidation(),
    leaflets: fileValidation(),
    addressOfOffice: fileValidation(),
    declaration: fileValidation(),
    districtLicense: fileValidation(),
    // specimenSignature: fileValidation(),
    productRegistrationCertificate: fileValidation(),
  }),
});

export const pesticidesMarketingStepFiveSchema = z.object({
  saleAddress: z.array(addressValidation(false, true, false, true, false, true)),
});

export const pesticideMarketingSchema = z.object({
  pesticidesOption: dropDownValidation('Select Option'),
  pesticidesCategory: z.string().optional(),
  name: dropDownValidation('Name'),
  tradeName: normalNameValidation('Trade Name'),
  cibrcRegistrationNo: cibrcRegistrationNoValidation('CIBRC Registration No'),
  cibrcDateOfIssue: dateValidation('Date of Issue'),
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


export const optionalPesticideMarketingSchema = z.object({
  pesticidesOption: z.any().optional(),
  pesticidesCategory: z.string().optional(),
  name: z.any().optional(),
  tradeName: z.any().optional(),
  cibrcRegistrationNo: z.any().optional(),
  cibrcDateOfIssue: z.any().optional(),
  agreementPeriod: z.any().optional(),
  validityType: z.any().optional(),
  licenseValidity: z.any().optional(),
});

export const otherPesticidesMarketingSchema = z.object({
  pesticidesOption: dropDownValidation('Select Option'),
  pesticidesCategory: z.string().optional(),
  name: dropDownValidation('Name'),
  tradeName: nameValidation('Trade Name'),
  cibrcRegistrationNo: cibrcRegistrationNoValidation('CIBRC Registration No'),
  cibrcDateOfIssue: dateValidation('Date of Issue'),
  agreementPeriod: agreementPeriodValidation('Agreement Period').optional(),
  validityType: dropDownValidation("validity type"),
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


export const marketingManufactureUnitSchema = z.object({
  firmName: nameValidation('Firm Name'),
  firmStatus: nameValidation('Firm Status'),
  name: nameValidation('Name'),
  address: normalNameValidation('Address'),
  licenseNo: licenseNumberValidation(),
  dateofIssue: dateValidation('Date of Issue'),
  validity: nameValidation('Validity'),
  validUpto: z.any().optional(),
  licenseAuthority: nameValidation('License authority'),
  licenseAuthorityAddress: nameValidation('License authority address'),
});

export const otherMarketingManufactureUnitSchema = marketingManufactureUnitSchema
  .extend({
    pesticides: z.array(otherPesticidesMarketingSchema).optional(),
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

export const ownMarketingManufactureUnitSchema = marketingManufactureUnitSchema
  .extend({
    pesticides: z.array(pesticideMarketingSchema).optional(),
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

export const coMarketingManufactureUnitSchema = z.object({
  firmName: nameValidation('Firm Name'),
  firmStatus: nameValidation('Firm Status'),
  name: nameValidation('Name'),
  address: nameValidation('Address'),
  licenseNo: licenseNumberValidation(),
  dateofIssue: dateValidation('Date of Issue'),
  validity: nameValidation('Validity'),
  validUpto: z.any().optional(),
  licenseAuthority: nameValidation('License authority'),
  licenseAuthorityAddress: nameValidation('License authority address'),

  pesticides: z.array(otherPesticidesMarketingSchema).optional(),
});

export const coMarketingOptionalManufacturingUnitSchema = z.object({
  firmName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  firmStatus: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  name: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  address: z.string()
    .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` }).optional(),
  licenseNo: z.string()
    .regex(/^[^=+.@\\*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  dateofIssue: z.any().optional(),
  validity: z.string().optional(),
  validUpto: z.any().optional(),
  licenseAuthority: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  licenseAuthorityAddress: z.string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` }).optional(),

  pesticides: z
    .array(
      z.object({
        pesticidesOption: z.any().optional(),
        pesticidesCategory: z.string().optional(),
        name: z.any().optional(),
        tradeName: z.any().optional(),
        cibrcRegistrationNo: z.any().optional(),
        cibrcDateOfIssue: z.any().optional(),
        agreementPeriod: z.any().optional(),
        validityType: z.any().optional(),
        licenseValidity: z.any().optional(),
      }),
    )
    .optional(),

  marketerPesticidesDetails: z
    .array(
      z.object({
        marketerName: z.string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
        marketerFirmAddress: z.string()
          .regex(/^[^=+@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` }).optional(),
        marketerValidity: z.any().optional(),
        marketerValidUpto: z.any().optional(),
        selectedMarketerPesticides: z.array(z.any()).optional()
      }),
    )
    .optional(),
});

export const ChemistDocsSchema = z.object({
  photo: DocumentSchemaMobile,
  aadhar: DocumentSchemaMobile,
  bioData: DocumentSchemaMobile,
  qualificationDoc: DocumentSchemaMobile,
});

export const chemistQualificationSchema = z.object({
  name: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
  fatherName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  designation: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Designation is required'),
  qualification: z.string()
    .regex(/^[^=+\-@*]*$/, { message: `cannot contain =, +, -, @, or * ` }).min(1, 'Qualification is required'),
  experience: z.string()
    .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` }).min(1, 'Experience is required'),
  age: z.number().optional(),
  mobileNumber: z.string().optional(),
  isQualified: z.boolean().optional().default(false),
  ChemistDocs: ChemistDocsSchema,
});
export const chemistQualificationArraySchema = z.array(chemistQualificationSchema);

export const MarketingchemistQualificationArraySchema = z.array(
  z.object({
    name: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
    fatherName: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
    designation: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Designation is required'),
    qualification: z.string()
      .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` }).min(1, 'Qualification is required'),
    experience: z.string()
      .regex(/^[^=/+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` }).min(1, 'Experience is required'),
    age: z.number().optional(),
    mobileNumber: mobileNumberValidation(),
    manufactureUnit: dropDownValidation('Manufacture Unit'),
    postalAddress: dropDownValidation('Postal Address'),
    aadhaar: AadharNumberValidation()
  }),
);

export const pesticidesStepThreeMarketingInAp = z.object({
  chemistQualification: MarketingchemistQualificationArraySchema,
  responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
  responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
});

export const ResponsiblePersonQualificationSchema = z.object({
  name: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
  fatherName: nameValidation("Father's Name is requires").optional(),
  age: z.number().optional(),
  mobileNumber: z.string().optional(),
  designation: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Designation is required'),
  qualification: z.string()
    .regex(/^[^=+\-@*]*$/, { message: `cannot contain =, +, -, @, or * ` }).min(1, 'Qualification is required'),
  experience: z.string()
    .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` }).min(1, 'Experience is required'),
  isQualified: z.boolean().optional(),
  qualificationDocs: z
    .custom<z.infer<typeof DocumentSchemaMobile>>()
    .refine((value) => value?.name && value.name.trim().length > 0, {
      message: 'Authorization Letter docuemnt is required',
    }),
});

export const NocDocsSchemaMobile = z.object({
  appliedPersonLicenseCopy: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  premisesProviderLicenseCopy: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  leaveAgreement: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  cibrcCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
});

export const ApplicantQualificationSchemaMobile = z
  .object({
    name: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
    fatherName: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
    age: z.number().optional(),
    mobileNumber: z.string().optional(),
    designation: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
    qualification: z.string()
      .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` }).optional(),
    experience: z.string()
      .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` }).optional(),
    isQualified: z.boolean().optional(),
    qualificationDoc: DocumentSchemaMobile.optional(),
  })
  .optional();

export const ChemistDocsSchemaMobile = z.object({
  photo: DocumentSchemaMobile,
  aadhar: DocumentSchemaMobile,
  bioData: DocumentSchemaMobile,
  qualificationDoc: DocumentSchemaMobile,
});

export const chemistQualificationSchemaMobile = z.object({
  name: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
  fatherName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  designation: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Designation is required'),
  qualification: z.string()
    .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` }).min(1, 'Qualification is required'),
  experience: z.string()
    .regex(/^[^/=+\-@*]*$/, { message: `cannot contain =, +, -, @, or * ` }).min(1, 'Experience is required'),
  age: z.number().optional(),
  mobileNumber: z.string().optional(),
  isQualified: z.boolean().optional().default(false),
  chemistDocs: ChemistDocsSchema,
});

// NOC Form-B
const nocDetail = z.object({
  appliedPersonName: nameValidation('Applied Person Name'),
  premisesProviderName: nameValidation('Permises Provider Name'),
  manufacturingUnitName: nameValidation('Manufacturing Unit Name'),
});

export const stepTwoNocValidation = z.object({
  nocDetails: nocDetail,
  manufacturingAddress: addressValidation(false, true, false, true, false, true),
});

const companyDetail = z.object({
  productName: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
  categoryofRegistration: z.nativeEnum(RegistrationCategory),
  registrationNo: z.string()
    .regex(/^[^=+.@*]*$/, { message: `cannot contain  =, +, @, or * ` }).min(1, 'Registration No is required'),
});

export const stepThreeNocValidation = z.object({
  companyDetails: z.array(companyDetail),
});

export const requiredDocsForPesticidesNocSchema = z.object({
  nocRequiredDocs: z.object({
    appliedPersonLicenseCopy: fileValidation(),
    premisesProviderLicenseCopy: fileValidation(),
    leaveAgreement: fileValidation(),
    cibrcCertificate: fileValidation(),
  }),
});

export const stepThreeNocValidationWeb = z.object({
  companyDetails: z.array(
    z.object({
      productName: z.string()
        .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, or *` }).min(1, 'Product Name is required'),
      categoryofRegistration: z.string()
        .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, or *` }).min(1, 'Category is required'),
      registrationNo: z.string()
        .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, or *` }).min(1, 'Registration No is required'),
    }),
  ),
});

export const distributorsSchema = z
  .object({
    distributorName: nameValidation('Distributor Name'),
    sourceAddress: normalNameValidation('Source Address'),
    licenseNo: licenseNumberValidation(),
    validity: nameValidation('Validity'),
    validUpto: z.any().optional(), // nameValidation('Validity'),
    addressPremises: dropDownValidation('Address Premises'),
    districtsForSupply: multiSelectValidation('District'),
    pesticides: z.array(pesticideMarketingSchema).optional(),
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

export const selectedPesticidesSchema = z.object({
  marketerPesticides: dropDownValidation('Pesticides'),
  tradeName: nameValidation('Trade Name'),
})

export const PestcidesMarketerDetailsSchema = z
  .object({
    marketerName: nameValidation('Marketer Name'),
    marketerFirmAddress: nameValidation('Firm Address'),
    marketerValidity: nameValidation('Validity'),
    marketerValidUpto: z.any().optional(),
    selectedMarketerPesticides: z.array(selectedPesticidesSchema)
  })
  .refine(
    (data) => {
      if (data.marketerValidity === 'date') {
        return data.marketerValidUpto !== undefined;
      }
      return true;
    },
    {
      message: "Valid Upto is required when Validity is 'date'",
      path: ['marketerValidUpto'],
    },
  );


export const ownCoMarketingDocsSchema = z.object({
  requestLetter: fileValidation(),
  formIII: fileValidation(),
  affidavit: fileValidation(),
  undertakingDocs: fileValidation(),
  qualityPerformanceCertificate: fileValidation(),
  cibrcDocs: fileValidation(),
  leaflets: fileValidation(),
  nonOffenceCertificate: fileValidation(),
  responsiblePersonDocs: fileValidation(),
  declaration: fileValidation(),
  addressOfOffice: fileValidation(),
  districtLicense: fileValidation(),
  authorizedPersonDocs: fileValidation(),
  resolutionCopy: fileValidation(),
});

export const coMarketingDocsSchema = z.object({
  coMarketingRequestLetter: fileValidation(),
  coMarketingformIII: fileValidation(),
  coMarketingEndorsement: fileValidation(),
  coMarketingAgreement: fileValidation(),
  coMarketingChemistAffidavit: fileValidation(),
  coMarketingUndertakingDocs: fileValidation(),
  coMarketingQualityCert: fileValidation(),
  coMarketingCIBRCCert: fileValidation(),
  coMarketingLeaflets: fileValidation(),
});
export const marketersByOthersDocsSchema = z.object({
  marketersEndorsement: fileValidation(),
  marketersAgreement: fileValidation(),
  marketersLeaflets: fileValidation(),
  otherMarketersPL: fileValidation(),
  marketersPC: fileValidation(),
});

export const pesticideCoMarketingReqDocsSchema = (hasOwn: boolean, hasCoMarketing: boolean) =>
  z.object({
    ownCoMarketingDocs: hasOwn
      ? ownCoMarketingDocsSchema.optional() // Required: all fields must be provided
      : ownCoMarketingDocsSchema.optional(), // Optional: can be undefined
    coMarketingDocs: hasCoMarketing
      ? coMarketingDocsSchema // Required: all fields must be provided
      : coMarketingDocsSchema.optional(), // Optional: can be undefined
  }).superRefine((data, ctx) => {
    if (hasOwn || hasCoMarketing) {
      if (!data.ownCoMarketingDocs || !data.coMarketingDocs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one of ownCoMarketingDocs or coMarketingDocs must be provided when manufacturing units are present',
        });
      }
    }
  })
export const pesticideMarketingByOtherReqDocsSchema = (hasOwn: boolean, hasCoMarketing: boolean) =>
  z.object({
    ownMarketingByOtherDocs: hasOwn
      ? ownCoMarketingDocsSchema // Required: all fields must be provided
      : ownCoMarketingDocsSchema.optional(), // Optional: can be undefined
    coMarketingByOthersDocs: hasCoMarketing
      ? coMarketingDocsSchema // Required: all fields must be provided
      : coMarketingDocsSchema.optional(), // Optional: can be undefined
    otherMarketersDocs: marketersByOthersDocsSchema
  }).refine(
    (data) => {
      if (hasOwn || hasCoMarketing) {
        return data.ownMarketingByOtherDocs !== undefined || data.coMarketingByOthersDocs !== undefined;
      }
      return true;
    },
    {
      message: 'At least one of ownCoMarketingDocs or coMarketingDocs must be provided when manufacturing units are present',
      path: [],
    }
  );

export const requiredDocsForPesticidesLeaveLicenseSchema = z.object({
  leaveLicenseRequiredDocs: z.object({
    manufacturingLicense: fileValidation(),
    affidavit: fileValidation(),
    md_undertaking: fileValidation(),
    leaveLicenseAgreement: fileValidation(),
    cibrcCertificate: fileValidation(),
    doctorLetter: fileValidation(),
    udyamCertificate: fileValidation(),
    formFour: fileValidation(),
    pcb: fileValidation(),
    chemistQualification: fileValidation(),
    chemistBioData: fileValidation(),
    daytoDayAdministrator: fileValidation(),
    memorandumAssociation: fileValidation(),
    industriesCertificate: fileValidation(),
  }),
});

// PCO Fumigation Validations

export const pcoFirmDetailsSchema = z.object({
  firmName: nameValidation('Firm Name'),
  firmStatus: nameValidation('Firm Status'),
});

export const operatorTrainingDetailsSchema = z.object({
  nameOfOperator: nameValidation('Operator Name'),
  nameOfTraining: nameValidation('Name of Training'),
  durationOfTraining: nameValidation('Duration of Training'),
  certificateAwardedDate: dateValidation('Certificate Awarded Date'),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  copyOfAcademicCertificate: singleFileValidationSchema(true),
  // fumigationRegistrationCertificate: fileValidation(),
  // copyOfRecognitionCertificate: fileValidation(),
});

export const pcoStepTwoValidationSchema = z.object({
  fumigationFirmDetails: pcoFirmDetailsSchema,
  premisesAddress: addressValidation(false, true, false, true, false, true),
  premisesDoc: singleFileValidationSchema(true),
  operatorTrainingDetails: z.array(operatorTrainingDetailsSchema),
});

export const MethylBromideAndAluminumPhosphine = z
  .object({
    stateReferenceNumber: nameValidation('State Reference Number of Approval'),
    nameOfRestrictedInsecticides: nameValidation('Name of restricted insecticides approved'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    operatorDetails: z.array(operatorTrainingDetailsSchema),
  })
  .optional();

export const TechnicalExpertise = (isTechnicalExpertise: boolean) => z.object({
  technicalExpertiseType: booleanValidation('Approval of technical expertise'),
  methylBromide: isTechnicalExpertise ? MethylBromideAndAluminumPhosphine : z.any().optional(),
  aluminumPhosphine: isTechnicalExpertise ? MethylBromideAndAluminumPhosphine : z.any().optional(),
});

const insecticideTypeOptions = [
  'BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE',
  'METHYL_BROMIDE',
  'ALUMINIUM_PHOSPHINE',
] as const;

export const insecticideLicenseFumigationSchema = z
  .object({
    nameOfInsecticide: nameValidation('Name of the Insecticide Formulation'),
    nameOfManufacturer: nameValidation('Name of the Manufacturer/Importer'),
    CIBNumber: cibrcRegistrationNoValidation('CIB & RC Number'),
    principalCertificateNumber: dropDownValidation('Principal Certificate Number'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    uploadDoc: singleFileValidationSchema(true, 'Please upload a related document'),
  })
  .optional();

export const pcoStepThreeValidationSchema = z
  .object({
    insecticideDetails: z.object({
      pesticideCategory: z.preprocess(
        (val) => (val === '' ? undefined : val),
        z.enum(insecticideTypeOptions, {
          required_error: 'Select any of the Product',
        }),
      ),
      insecticideMethylBromide: insecticideLicenseFumigationSchema,
      insecticideAluminumPhosphine: insecticideLicenseFumigationSchema,
    }),
    restrictedInsecticidePosssession: z.object({
      IsrestrictedInsecticides: booleanValidation('Quantity of restricted insecticide'),
      quantityOfRestrictedInsecticide: z.string().optional(),
      copyOfStatementInsecticides: singleFileValidationSchema(
        false,
        'Please upload a related document',
      ),
    }),
    safteyEpquipmemtDoc: singleFileValidationSchema(true, 'Please upload a related document'),
  })
  .refine(
    (data) => {
      const type = data.insecticideDetails.pesticideCategory;
      const methyl = data.insecticideDetails.insecticideMethylBromide;
      const aluminum = data.insecticideDetails.insecticideAluminumPhosphine;

      if (type === 'BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE') return !!methyl && !!aluminum;
      if (type === 'METHYL_BROMIDE') return !!methyl;
      if (type === 'ALUMINIUM_PHOSPHINE') return !!aluminum;
      return true;
    },
    { message: 'Quantity if restricted insectides in possessions' },
  )
  .refine(
    (data) => {
      const { IsrestrictedInsecticides, quantityOfRestrictedInsecticide } =
        data.restrictedInsecticidePosssession;
      if (IsrestrictedInsecticides) {
        return !!quantityOfRestrictedInsecticide && quantityOfRestrictedInsecticide.trim() !== '';
      }
      return true;
    },
    {
      message: 'Quantity of restricted insecticide is required',
      path: ['restrictedInsecticidePosssession.quantityOfRestrictedInsecticide'],
    },

  )
  .refine(
    (data) => {
      const { IsrestrictedInsecticides, copyOfStatementInsecticides } =
        data.restrictedInsecticidePosssession;
      if (IsrestrictedInsecticides) {
        return !!copyOfStatementInsecticides && copyOfStatementInsecticides.url !== undefined;
      }
      return true;
    },
    {
      message: 'Please upload a related document',
      path: ['restrictedInsecticidePosssession.copyOfStatementInsecticides'],
    },
  );

// In your schema file (pesticides-schemas.ts)
export const pcoStepFourValidationSchema = (isTechnicalExpertise: boolean) => z.object({
  addressOfRegisteredOffice: addressValidation(false, true, false, true, false, true),
  addressOfPremises: addressValidation(false, true, false, true, false, true),
  approvalOfTechnicalExpertise: TechnicalExpertise(isTechnicalExpertise),
  insecticidesRelevantInfo: z.string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  detailsOfDeclarationForm: z.object({
    name: nameValidation('Name of the person'),
    fatherName: nameValidation("Person father's name"),
    capacity: nameValidation('Capacity as'),
    attestedBy: nameValidation('Verified or attested by'),
  }),
});

export const requiredDocsForBioPesticidesSchema = z.object({
  bioRequiredDocs: z.object({
    chemistAffidavit: fileValidation(),
    md_undertaking: fileValidation(),
    expertStaff: fileValidation(),
    bioDtaChemist: fileValidation(),
    responsibleDaytoDayDocs: fileValidation(),
    statusOfFirm: fileValidation(),
    notarized: fileValidation(),
    doctorLetter: fileValidation(),
    udyam: fileValidation(),
    rule4: fileValidation(),
    microbialStatement: fileValidation(),
    botanicalStatement: fileValidation(),
    baculovirusesStatement: fileValidation(),
  }),
});

// export const pcoReqDocsSchema = z.object({
//   copyOfSSIM: fileValidation(),
//   copyOfAffidavit: fileValidation(),
//   copyOfGST: fileValidation(),
//   copyOfPANCard: fileValidation(),
//   copyOfStoreRoomPlan: fileValidation(),
//   copyOfCertificateOfApproval: fileValidation(),
//   copyOfCertificateOfRecognition: fileValidation(),
//   copyOfOwnerShip: fileValidation(),
//   copyOfAcademics: fileValidation(),
//   copyOfStatementShowStock: fileValidation(),
//   copyOfStatementEssentialFumigation: fileValidation(),
//   attestedCopiesOfRegistrationCertificates: fileValidation(),
//   copiesOfPrincipalCertificates: fileValidation(),
//   copyOfSignedStatementonLicense: fileValidation(),
//   copyOfParticulars: fileValidation(),
//   copyofDeclaration: fileValidation(),
// });

export const pcoDocumentsValidation = (opts: {
  requireAlp?: boolean;
  requireMbr?: boolean;
}) =>
  z.object({
    requiredDocsForPesticidesFumigation: z.object({
      qualification: fileValidation(),
      traningCertificate: fileValidation(),
      rentalAgreement: fileValidation(),
      sourceSupply: fileValidation(),
      safetyEquipment: fileValidation(),
      routeMap: fileValidation(),

      // optional by default
      alpRegistrationCertificate: opts.requireAlp
        ? fileValidation()
        : fileValidation().optional(),
      alpAccreditationCertificate: opts.requireAlp
        ? fileValidation()
        : fileValidation().optional(),

      mbrRegistrationCertificate: opts.requireMbr
        ? fileValidation()
        : fileValidation().optional(),
      mbrAccreditationCertificate: opts.requireMbr
        ? fileValidation()
        : fileValidation().optional(),
    }),
  });
export const insecticideFirmSchema = z.object({
  firmName: nameValidation('Firm Name'),
  concernName: nameValidation('Concern Name'),
  dealerType: nameValidation('Dealer Type'),
  concernAdharNumber: EncryptedAadhaarValidation(),
  address: addressValidation(false, true, false, true, false, true),
});

export const stockedAddressSchema = z.object({
  address: addressValidation(false, true, false, true, false, true),
  isAddressInResidentialArea: booleanValidation('Residential area '),
  isFoodArticalsStored: booleanValidation('Food articles'),
});

export const responsiblePerson = z.object({
  nameOfPerson: nameValidation('Name'),
  age: ageValidation(),
  mobileNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  reqDocs: singleFileValidationSchema(true, 'Affidavit Document is required'),
  personPhoto: singleFileValidationSchema(true, 'Person Photo is required'),
});

export const pesticideHouseholdStepFourSchema = z.object({
  declarationDetailsnonFumigation: z.object({
    name: nameValidation('Name'),
    fatherName: nameValidation("Father's Name"),
    capacity: nameValidation('Capacity as'),
    attestedBy: nameValidation('Verified or attested by'),
  }),
  nonFumigationInsecticideDetails: z.array(
    z.object({
      nameOfInsecticide: nameValidation('Name of Insecticide'),
      nameOfManufacturer: nameValidation('Name of Manufacturer'),
      licenseNumber: licenseNumberValidation(),
      EndorsementCertificate: cibrcRegistrationNoValidation('Endorsement Certificate Number'),
      dateOfIssue: dateValidation('Date of Issue'),
      dateOfValidity: z.any().optional(),
      validityType: nameValidation('Validity Type'),
    }).superRefine((item, ctx) => {
      if (item.validityType === 'date' && !item.dateOfValidity) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Valid Upto is required when Validity Type is 'date'",
          path: ['dateOfValidity'], // points to the correct field in the array item
        });
      }
    })
  ),
});

export const requiredDocsNonFumignationLicenseSchema = z.object({
  applicantPhoto: fileValidation(),
  certificateOfIncorporation: fileValidation(),
  copyOfGST: fileValidation(),
  panCard: fileValidation(),
  Affidavit: fileValidation(),
  routeMap: fileValidation(),
  trainingCertificate: fileValidation(),
  biodataQualification: fileValidation(),
  authorizationLetter: fileValidation(),
  pestControlAffidavit: fileValidation(),
  leaseAgreement: fileValidation(),
  personResponsibleAffidavit: fileValidation(),
  safetyStatement: fileValidation(),
  principalCertificates: fileValidation(),
  existingStock: fileValidation(),
  otherStateLicenses: fileValidation(),
  feeParticulars: fileValidation(),
  declaration: fileValidation(),
  formII: fileValidation(),
});

export const partnerSchema = z.object({
  name: nameValidation('Name'),
  email: emailValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  mobileNumber: mobileNumberValidation(),
  address: addressValidation(false, true, false, true, false, true),
  photo: singleFileValidationSchema(true, 'Partner Photo is Required'),
  isSalesTurnOver: booleanValidation('Sales Turn Over').optional(),
  requiredDocs: z.object({
    proofOfAge: fileValidation(),
    proofOfExperience: fileValidation(),
    // salesTurnOver: z.any().optional(),
    aadharCard: fileValidation(),
    qualificationCertificate: fileValidation(),
  }),
})

export const pesticideInsecticideFormThreeSChema = z.object({
  insecticideApplicantQualification: z.object({
    name: nameValidation('Name'),
    email: emailValidation(),
    fatherName: nameValidation('Father Name'),
    designation: nameValidation('Designation'),
    qualification: z.string().optional(),
    experience: experienceValidation('Experience'),
    salesTurnOver: nameValidation('Sales Turn Over'),
  }),
  isPartnerDetails: booleanValidation('Partner details'),
  partnerDetails: z.array(partnerSchema).optional(),
  insecticideResponsiblePerson: z.array(
    z.object({
      responsiblePerson: z.object({
        name: nameValidation('Full Name'),
        fatherName: nameValidation(`Father's Name`),
        age: ageValidation(),
        aadharNumber: EncryptedAadhaarValidation(),
        designation: nameValidation('Designation'),
        mobileNumber: mobileNumberValidation(),
        qualification: qualificationValidation('Qualification'),
        email: emailValidation(),
      }),
      isSameAsPresentAddress: booleanValidation('Same as present address').optional(),
      presentAddress: addressValidation(false, true, false, true, false, true),
      permanantAddress: addressValidation(false, true, false, true, false, true),
      applicantPhoto: singleFileValidationSchema(true, `Person Photo is Required`),
      personType: nameValidation('Person Type'),
    }),
  ),
}).refine((data) => {
  if (data.isPartnerDetails) {
    return data.partnerDetails && data.partnerDetails.length > 0

  }
  return true;
},
  {
    message: 'At least one partner details is required when  exists partner is enabled',
    path: ['partnerDetails'],

  }

)

export const insecticideFormFourSchema = z.object({
  salePointAddress: z.object({
    address: addressValidation(true, true, false, true, false, true),
    salePointType: nameValidation('salePoint'),
    photo: singleFileValidationSchema(true, 'Sale Point Photo is Required'),
    leaseDate: z.any()
      .optional(),
  }).refine(
    (data) => {
      if (data.salePointType === 'LEASE') {
        return data.leaseDate !== undefined && data.leaseDate !== null;
      }
      return true;
    },
    {
      message: 'Rental Agreement Date is required when Sale Point Type is LEASE',
      path: ['leaseDate'],
    }
  ),
  godownAddress: z.array(
    z.object({
      goDownType: nameValidation('Godown Type'),
      address: addressValidation(true, true, false, true, false, true),
      salePointPhoto: singleFileValidationSchema(true, 'Godown Photo is Required'),
      isAddressInResidentialArea: z.string()
        .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or * ` })
        .nonempty('Residential area is required'),
      isFoodArticalsStored: z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .nonempty('Food articles are required'),
      goDownleaseDate: z.any().optional(),
    }).refine(
      (data) => {
        if (data.goDownType === 'LEASE') {
          return data.goDownleaseDate !== undefined && data.goDownleaseDate !== null;
        }
        return true;
      },
      {
        message: 'Rental Agreement Date is required when GoDown Type is LEASE',
        path: ['goDownleaseDate'],
      }
    )
  ),
});


export const insecticideRequiredDocsSchema = z.object({
  insecticideRequiredDocs: z.object({
    requestLetter: fileValidation(),
    rentalAgreementOfSalePoint: fileValidation(),
    rentalAgreementOfGodown: fileValidation(),
    gst: fileValidation(),
    aadharAndPan: fileValidation(),
    responsibleQualification: fileValidation(),
    responsiblePersonLegalAction: fileValidation(),
    technicalPersonAadhar: fileValidation(true),
    appointmentLetter: fileValidation(true),
    technicalPersonWillingLetter: fileValidation(true),
  }),
});


export const nonFumigationStepTwoSchema = z.object({
  nonFumigationFirmDetails: z.object({
    firmName: nameValidation('Firm Name'),
    firmType: nameValidation('Firm Type'),
    idType: nameValidation('ID Type'),
    idNumber: dropDownValidation('ID Number'),
    uploadDocs: singleFileValidationSchema(true, 'Certificate of Incorporation'),
  }),

  premisesAddress: addressValidation(false, true, false, true, false, true),
  nonFumigationPremisesDoc: singleFileValidationSchema(
    true,
    'Upload the Copy of the store room plan & root map of the unit premises',
  ),
  responsiblePerson: z.object({
    nameOfPerson: nameValidation('Name'),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    qualification: qualificationValidation('Qualification'),
    reqDocs: singleFileValidationSchema(true, 'Affidavit Document is required'),
    personPhoto: singleFileValidationSchema(true, 'Person Photo is required'),
    ownerShipType: nameValidation('Ownership Type'),
  })
});

export const pcoStepValiadtionSchema = z.object({
  fullName: fullnameValidation(),
  fatherName: nameValidation(`Father's name`),
  age: ageValidation(),
  landLineNumber: landlineNumberValidation(),
  mobileNumber: mobileNumberValidation(),
  emailID: emailValidation(),
  aadharNumber: AadharNumberValidation(),
  companyName: companyNameValidation().optional(),
  panNumber: panNumberValidation(),
  gstNumber: newGSTNumberValidation(false),
  photo: singleFileValidationSchema(true, 'Applicant photo is required'),
  signature: singleFileValidationSchema(true, 'Applicant Signature is required'),
  addressProof: singleFileValidationSchema(true, 'Address proof is required'),
});

export const renewalChallanDetails = z.object({
  challanDetails: z.object({
    challanNo: z
      .string({ required_error: 'Challan no is required' })
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .min(1, 'Challan no is required'),
    challanDate: dateValidation('Challan date'),
    amount: z.string({ required_error: 'Amount is required' })
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Amount is required'),
    bank: nameValidation('Bank/Treasury name'),
    treasuryName: z.string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(), // Conditional validation below
    location: nameValidation('Location'),
    uploadChallanFile: singleFileValidationSchema(true, 'Challan document is required'),
  })
    .refine((data) => data.bank !== 'Bank' || !!data.treasuryName?.trim(), {
      path: ['treasuryName'],
      message: 'Bank Name is required',
    })
    .refine((data) => data.bank !== 'Treasury' || !!data.treasuryName?.trim(), {
      path: ['treasuryName'],
      message: 'Treasury Name is required',

    })

});
