import { z } from 'zod';
import {
  addressValidation,
  ageValidation,
  AppcbDetailsSchema,
  booleanValidation,
  companyNameValidation,
  dateValidation,
  emailValidation,
  fileValidation,
  fullnameValidation,
  gstNumberValidation,
  landlineNumberValidation,
  manPowerSchema,
  mobileNumberValidation,
  nameValidation,
  numberValidation,
  panNumberValidation,
  singleFileValidationSchema,
  QCSchema,
  varietyValidation,
  convictedDetails,
  cropValidation,
  firmDetailsSchema,
  newGSTNumberValidation,
  EncryptedAadhaarValidation,
  passwordValidation,
  qualificationValidation,
  nameValidationWithChars,
  cibNumberValidation,
  quantityNumberValidation,
  appcboperationssSchema,
} from './validation-schema';
import { Messages } from '../utilities/messages';
import { FirmType } from '../utilities/enum/firmType';
import { Designation, Suitability } from '../utilities/enum/nonNotified';
import { patterns } from '../utilities/regEx';
import { IndianStates } from '../utilities/enum/states';
import { F2ApplicationType } from '../utilities/enum/fertilizers';
import { ProcessingType } from '../interfaces/additionalInterfaces/seedsShared.interface';
import { ProductDetails } from '../interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

const ALLOWED_TYPES = [
  'image/png', // PNG
  'image/jpeg', // JPEG
  'application/pdf', // PDF
  'application/msword', // DOC (not DOCX)
];

export const convictedDetailsSchema = z
  .object({
    isConvicted: z.boolean().optional(),
    convictedDescription: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),
    convictedDocs: singleFileValidationSchema().optional(),
  })
  .refine(
    (data) =>
      !data.isConvicted ||
      (data.convictedDescription && data.convictedDescription.trim().length > 0),
    {
      message: 'Description is required when convicted',
      path: ['convictedDescription'],
    },
  )
  .refine(
    (data) =>
      !data.isConvicted || (data.convictedDocs && Object.keys(data.convictedDocs).length > 0),
    {
      message: 'Conviction documents are required when convicted',
      path: ['convictedDocs'],
    },
  );

export const stepTwoValidationsSchema = () =>
  z.object({
    firmDetails: firmDetailsSchema,
    saleAddress: addressValidation(true),
    storageAddresses: z.array(addressValidation(true)),
    convictedDetails: convictedDetails,
  });

export const stepTwoStateValidationsSchema = () =>
  stepTwoValidationsSchema().extend({
    processingAddresses: z.array(addressValidation(true)),
  });

export const sourceCertificatesSchema = z.object({
  firmName: nameValidation('Firm Name'),
  firmAddress: nameValidation('Firm Address', /^[^=+@*]*$/),
  licenseNumber: nameValidation('Seed License Number', /^[^=+.@*]*$/),
  expiryDate: dateValidation('valid upto date'),
  cropKind: cropValidation('crop kind'),
  sourceCertificate: fileValidation(),
});

export const notifiedkindFormSchema = z.object({
  crop: nameValidation('Name of the Crop'),
  variety: varietyValidation('Variety'),
  classOfSeed: nameValidation('Class Of Seed'),
  quantity: quantityNumberValidation('Purchased quantity'),
  billNo: nameValidation('Bill Number', /^[^=+.@*]*$/),
  billDate: dateValidation('Date of Purchase'),
  permittedForSaleUpTo: dateValidation('Permitted for sale up to'),
  universityDetails: nameValidation(
    'Purchase from(Name of university/ any Govt Org) ',
    /^[^=+@*]*$/,
  ),
  tagNo: nameValidation('Tag No', /^[^/=+@*]*$/),
});

export const step3ValidationSchema = z.object({
  name: nameValidation('Name'),
  age: ageValidation(),
  fatherName: nameValidation('Father’s name'),
  designation: nameValidation('Designation'),
  residentialAddress: addressValidation(false, false, false, true, false, true),
  postalAddress: addressValidation(false, false, false, true, false, true),
  mobileNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  responsibleFor: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'Responsible person is required'),
});

export const applicantDetailsSchema = z.object({
  fullName: fullnameValidation(),
  fatherName: nameValidation(`Father's name`, /^[^/=+\-@*]*$/),
  age: ageValidation(),
  landLineNumber: landlineNumberValidation(),
  mobileNumber: mobileNumberValidation(),
  emailID: emailValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  panNumber: panNumberValidation(),
  gstNumber: gstNumberValidation(false),
  photo: singleFileValidationSchema(false).optional(),
  signature: singleFileValidationSchema(false).optional(),
  addressProof: singleFileValidationSchema(true, 'Address proof is required'),
});

export const step5ValidationSchema = z.object({
  challanNo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'Challan no is required'),
  challanDate: dateValidation('Challan date'),
  amount: z.string().trim().min(1, 'amount is required'),
  bank: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'bank is required'),
  treasuryName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'Treasury name is required'),
  location: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .min(1, 'Location is required'),
  uploadChallanFile: z
    .custom<File>((file) => file instanceof File, {
      message: 'Upload challan is required',
    })
    .refine((file) => file.size > 0, 'File is required')
    .refine((file) => ALLOWED_TYPES.includes(file.type), {
      message: 'Only PNG, JPEG, PDF, and DOC files are allowed',
    }),
});

export const documentSchema = z.object({
  id: z.string().trim().optional(),
  name: nameValidation('Document Name'),
  url: z.string().trim().url('Invalid URL format').optional(),
  file: z
    .instanceof(File)
    .refine(
      (file) => ['image/png', 'image/jpeg', 'application/pdf'].includes(file.type),
      'Only PNG, JPEG, and PDF files are allowed.',
    )
    .optional(),
});

const PersonsDetailsSchema = z
  .object({
    personType: nameValidation('Person Type'),
    personName: nameValidation('Name'),
    fatherName: nameValidation("Father's name"),
    personAge: ageValidation(),
    // personDesignation: nameValidation('Designation'),
    // personSpecialization: nameValidation('Specialization'),
    personDOJ: dateValidation('Date of joining'),
    otherPersonType: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
  })
  .refine(
    (data) => {
      if (data.personType === Designation.OTHERS) {
        return data.otherPersonType && data.otherPersonType.length > 0;
      }
      return true;
    },
    {
      path: ['otherPersonType'],
      message: 'Other is required.',
    },
  );

export const nonNotifiedRDPersonalDetails = z
  .object({
    unitAddress: addressValidation(false, true, false, true, true, true),
    dateOfEstablishment: dateValidation('Date of establishment'),
    // personType: nameValidation('Person Type'),
    persons: z.array(PersonsDetailsSchema),

    isDsirRegister: booleanValidation('R & D is DSIR recognized'),
    dsirRegisterNo: nameValidation('DSIR Register number').optional().or(z.literal('')),
    dsirRegisterDateOfValidity: dateValidation('DSIR registered date of validity')
      .optional()
      .or(z.literal('')),
    dsirCertificateDoc: singleFileValidationSchema().optional(),

    registerOtherUniversity: booleanValidation('register other university'),
    dsirRegisterUniversityNo: nameValidation('University register number')
      .optional()
      .or(z.literal('')),
    dsirRegisterUniversityDate: dateValidation('University registered date of validity')
      .optional()
      .or(z.literal('')),
    registerUniversityDoc: singleFileValidationSchema().optional(),
  })
  .superRefine((data, ctx) => {
    // Condition: DSIR Registered = true, validate DSIR fields
    if (data.isDsirRegister) {
      if (!data.dsirRegisterNo || data.dsirRegisterNo === '') {
        ctx.addIssue({
          path: ['dsirRegisterNo'],
          message: 'DSIR Register number is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirRegisterDateOfValidity) {
        ctx.addIssue({
          path: ['dsirRegisterDateOfValidity'],
          message: 'DSIR registered date of validity is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirCertificateDoc) {
        ctx.addIssue({
          path: ['dsirCertificateDoc'],
          message: 'DSIR certificate document is required',
          code: z.ZodIssueCode.custom,
        });
      }
    }

    // Condition: Registered under other university = true, validate university fields
    if (data.registerOtherUniversity) {
      if (!data.dsirRegisterUniversityNo || data.dsirRegisterUniversityNo === '') {
        ctx.addIssue({
          path: ['dsirRegisterUniversityNo'],
          message: 'University register number is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirRegisterUniversityDate) {
        ctx.addIssue({
          path: ['dsirRegisterUniversityDate'],
          message: 'University registered date of validity is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.registerUniversityDoc) {
        ctx.addIssue({
          path: ['registerUniversityDoc'],
          message: 'University registration document is required',
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

const otherUniversitySchema = z
  .object({
    registerOtherUniversity: booleanValidation('Registration from any other university'),
    dsirRegisterUniversityNo: z
      .string()
      .regex(/^[^/=+.@*]*$/, { message: `cannot contain /, =, +, @, or * .` })
      .optional(),
    recognizedBy: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    dsirRegisterUniversityDate: dateValidation(
      'University risgistered date of validity',
    ).optional(),
    registerUniversityDoc: singleFileValidationSchema().optional(),
  })
  .refine(
    (data) =>
      !data.registerOtherUniversity ||
      (data.dsirRegisterUniversityNo && data.dsirRegisterUniversityNo.trim().length > 0),
    {
      message: `University Register Number ${Messages.ErrorMessages.name.required}`,
      path: ['dsirRegisterUniversityNo'],
    },
  )
  .refine(
    (data) =>
      !data.registerOtherUniversity || (data.recognizedBy && data.recognizedBy.trim().length > 0),
    {
      message: `Recognized By ${Messages.ErrorMessages.name.required}`,
      path: ['recognizedBy'],
    },
  )
  .refine((data) => !data.registerOtherUniversity || data.dsirRegisterUniversityDate, {
    message: `University Register Date ${Messages.ErrorMessages.name.required}`,
    path: ['dsirRegisterUniversityDate'],
  })
  .refine(
    (data) =>
      !data.registerOtherUniversity ||
      (data.registerUniversityDoc && Object.keys(data.registerUniversityDoc).length > 0),
    {
      message: 'University Registered documents are required',
      path: ['registerUniversityDoc'],
    },
  );

export const RandDPersonalDetailsSchemaWEB = z
  .object({
    unitAddress: addressValidation(false, true, false, true, true, true),
    dateOfEstablishment: dateValidation('Date of establishment'),
    persons: z.array(PersonsDetailsSchema),
    isDsirRegister: booleanValidation('DSIR registered'),
    dsirRegisterNo: z
      .string()
      .regex(/^[^/=+.@*]*$/, { message: `cannot contain /, =, +, @, or * .` })
      .optional(),
    dsirRegisterDateOfValidity: dateValidation('DSIR registered date of validity').optional(),
    dsirRegisterUniversityNo: z
      .string()
      .regex(/^[^/=+.@*]*$/, { message: `cannot contain /, =, +, @, or * .` })
      .optional(),

    dsirCertificateDoc: singleFileValidationSchema().optional(),
    otherUniversity: otherUniversitySchema,
  })
  .refine(
    (data) => {
      const res =
        !data.isDsirRegister || (data.dsirRegisterNo && data.dsirRegisterNo.trim().length > 0);

      return res;
    },
    {
      message: `DSIR Register Number ${Messages.ErrorMessages.name.required}`,
      path: ['dsirRegisterNo'],
    },
  )
  .refine(
    (data) => {
      const res = !data.isDsirRegister || data.dsirRegisterDateOfValidity;
      return res;
    },
    {
      message: `DSIR Register Date of Validity ${Messages.ErrorMessages.name.required}`,
      path: ['dsirRegisterDateOfValidity'],
    },
  )
  .refine(
    (data) => {
      const res =
        !data.isDsirRegister ||
        (data.dsirCertificateDoc && Object.keys(data.dsirCertificateDoc).length > 0);
      return res;
    },
    {
      message: 'DSIR Certificate documents are required',
      path: ['dsirCertificateDoc'],
    },
  );

export const RandDPersonalDetailsSchema = z
  .object({
    unitAddress: addressValidation(false, true, false, true, true, true),
    dateOfEstablishment: dateValidation('Date of establishment'),
    personType: nameValidation('Person Type'),
    persons: z.array(PersonsDetailsSchema),

    isDsirRegister: booleanValidation('DSIR registered?'),
    dsirRegisterNo: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    dsirRegisterDateOfValidity: z.date().optional(),
    dsirCertificateDoc: singleFileValidationSchema().optional(),

    registerOtherUniversity: booleanValidation('register other university?'),
    dsirRegisterUniversityNo: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    dsirRegisterUniversityDate: z.date().optional(),
    registerUniversityDoc: singleFileValidationSchema().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isDsirRegister) {
      if (!data.dsirRegisterNo || data.dsirRegisterNo.trim().length === 0) {
        ctx.addIssue({
          path: ['dsirRegisterNo'],
          message: 'DSIR Register Number is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirRegisterDateOfValidity) {
        ctx.addIssue({
          path: ['dsirRegisterDateOfValidity'],
          message: 'DSIR Register Date of Validity is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirCertificateDoc || Object.keys(data.dsirCertificateDoc).length === 0) {
        ctx.addIssue({
          path: ['dsirCertificateDoc'],
          message: 'DSIR Certificate Document is required',
          code: z.ZodIssueCode.custom,
        });
      }
    }

    if (data.registerOtherUniversity) {
      if (!data.dsirRegisterUniversityNo || data.dsirRegisterUniversityNo.trim().length === 0) {
        ctx.addIssue({
          path: ['dsirRegisterUniversityNo'],
          message: 'University Register Number is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.dsirRegisterUniversityDate) {
        ctx.addIssue({
          path: ['dsirRegisterUniversityDate'],
          message: 'University Register Date is required',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.registerUniversityDoc || Object.keys(data.registerUniversityDoc).length === 0) {
        ctx.addIssue({
          path: ['registerUniversityDoc'],
          message: 'University Document is required',
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export const BreederDetailsSchema = z.object({
  name: nameValidation('Name'),
  qualification: nameValidation('Qualification'),
  experience: numberValidation('Experience in years'),
  dateOfJoining: dateValidation('Date of Joining'),
  shift: nameValidation('Shift'),
  responsibility: nameValidation('Responsibility'),
  postHeld: nameValidation('Post Held'),
});
export const GermplasmDetailsSchema = z.object({
  crop: nameValidation('Crop'),
  noOfLines: numberValidation('Number of Lines'),
  country: nameValidation('orgin'),
});

const BaseSchema = z.object({
  surveyNumber: nameValidation('Survey Number'),
  address: addressValidation(false, false, true, true, false, true),
  areaInAcres: numberValidation('Area in Acres'),
  irrigationFacility: nameValidation('Irrigation Facility'),
  mechanizationDetails: nameValidation('Mechanization Details'),
  typeOfOwnership: nameValidation('Type Of Ownership'),
  taxDocument: singleFileValidationSchema().optional(),
  dateOfValidity: dateValidation('Date of validity').optional(),
  lessorDocument: singleFileValidationSchema().optional(),
  leaseDocument: singleFileValidationSchema().optional(),
});

export const ResearchFarmaAndGrowOutFarmSchema = BaseSchema.extend({
  crop: nameValidation('Crop on which research is being done'),
})
  .refine(
    (data) =>
      data.typeOfOwnership !== 'Own' ||
      (data.taxDocument && Object.keys(data.taxDocument).length > 0),
    {
      message: "Tax Document is required when ownership is 'Own'",
      path: ['taxDocument'],
    },
  )
  .refine(
    (data) =>
      data.typeOfOwnership !== 'Rented' ||
      (data.lessorDocument && Object.keys(data.lessorDocument).length > 0),
    {
      message: 'Lessor Document is required when ownership is Rented',
      path: ['lessorDocument'],
    },
  )
  .refine(
    (data) =>
      data.typeOfOwnership !== 'Rented' ||
      (data.leaseDocument && Object.keys(data.leaseDocument).length > 0),
    {
      message: 'Lease Document is required when ownership is Rented',
      path: ['leaseDocument'],
    },
  )
  .refine((data) => data.typeOfOwnership !== 'Rented' || data.dateOfValidity, {
    message: 'Date of Validity is required when ownership is Rented',
    path: ['dateOfValidity'],
  });

export const SeedMultiplicationFarmSchema = z
  .object({
    surveyNumber: nameValidation('Survey Number', /^[^=+@*]*$/),
    address: addressValidation(false, false, true, true, false, true, false),
    areaInAcres: numberValidation('Area in Acres'),
    irrigationFacility: nameValidation('Irrigation Facility'),
    mechanizationDetails: nameValidation('Mechanization Details'),
    typeOfOwnership: nameValidation('Type Of Ownership'),
    taxDocument: singleFileValidationSchema().optional(),
    dateOfValidity: dateValidation('date od validity').optional(),
    lessorDocument: singleFileValidationSchema().optional(),
    leaseDocument: singleFileValidationSchema().optional(),
  })

  .refine(
    (data) =>
      data.typeOfOwnership !== 'Rented' ||
      (data.lessorDocument && Object.keys(data.lessorDocument).length > 0),
    {
      message: 'Lessor Document is required when ownership is Rented',
      path: ['lessorDocument'],
    },
  )
  .refine(
    (data) =>
      data.typeOfOwnership !== 'Rented' ||
      (data.leaseDocument && Object.keys(data.leaseDocument).length > 0),
    {
      message: 'Lease Document is required when ownership is Rented',
      path: ['leaseDocument'],
    },
  )
  .refine((data) => data.typeOfOwnership !== 'Rented' || data.dateOfValidity, {
    message: 'Date of Validity is required when ownership is Rented',
    path: ['dateOfValidity'],
  });

export const SeedProcessingPlanSchema = z.object({
  address: addressValidation(false, true, true, false, false, true),
  listOfMachines: nameValidation('List of machines'),
  capacity: nameValidation('Capacity'),
  remarks: nameValidation('remarks'),
  appsscaNumber: nameValidation('APSSCA Registration Number'),
});

export const SeedTestingLaboratoriesSchema = z.object({
  address: addressValidation(false, true, true, false, false, true),
  nameOfEpquipment: nameValidation('Name of equipment'),
  specializations: nameValidation('Specializations'),
});

export const RandDPersonalFacilitiesSchema = z.object({
  // breederDetails: z.array(BreederDetailsSchema),
  // breedingStaff: z.array(BreederDetailsSchema),
  // seedProductionStaff: z.array(BreederDetailsSchema),
  // seedProcessingStaff: z.array(BreederDetailsSchema),
  // seedAnalystStaff: z.array(BreederDetailsSchema),
  breedingStaff: numberValidation('Staff available count'),
  seedProductionStaff: numberValidation('Staff available count'),
  seedProcessingStaff: numberValidation('Staff available count'),
  seedAnalystStaff: numberValidation('Staff available count'),
});

export const challanDetailsSchema = z.object({
  challanNo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  challanDate: dateValidation('Challan date'),
  amount: z.string({ required_error: 'Amount is required' }).min(1, 'Amount is required'),
  bank: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  treasuryName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  // location: nameValidation('Location'),
  dc: nameValidation('Department Code'), // CFMS
  dtId: z
    .string()
    // .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(), // CFMS
  rn: nameValidation('Name'), // CFMS
  rId: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(), // CFMS
  mobile: nameValidation('Mobile'), // CFMS
  email: emailValidation(), // CFMS
  hoa: nameValidation('Head of Account'), // CFMS
  ddoCode: nameValidation('DDO Code'), // CFMS
  serviceCode: nameValidation('Service Code'), // CFMS
  fiscalYear: z.string().optional(), // CFMS
});

export const nonNotifiedDOCSchema = z.object({
  morphology: fileValidation(),
  agronomic: fileValidation(),
  dnaFingerprint: fileValidation(true),
  dusReport: fileValidation(),
  labelOfVariety: fileValidation(),
  multiLocation: fileValidation(),
  geacApproval: fileValidation(true),
  leafLet: fileValidation(true),
  sauTrailReport: fileValidation(true),
});
export const suitabilityValidation = (name: string) =>
  z.array(z.nativeEnum(Suitability)).min(1, { message: `At least one ${name} must be selected` });

export const breederDetailsSchema = z.object({
  name: nameValidation('Name of Breeder developed'),
  educationalQualification: nameValidation('Breeder educational qualification', /^[^/=+\-@*]*$/),
  educationalQualificationCertificate: singleFileValidationSchema().optional(),
  breederCertificate: singleFileValidationSchema(true, 'Breeder Certificate is required'),
});

export const nonNotifiedVarietiesSchema = (isSAUDefault = false) =>
  z
    .object({
      NameOfCrop: nameValidation('Name of the Crop'),
      nameOfVariety: varietyValidation('Name of Variety'),
      suitability: suitabilityValidation('Suitability'),
      adaptability: nameValidation('Adaptability'),
      responseToPest: nameValidation('Response to Pest'),
      expectedYeild: nameValidation('Expected Yield', /^[^/=+\-@*]*$/),
      averageYield: nameValidation('Average yield obtained in trial conducted in AP'),
      howManyTrails: nameValidation('Trails conducted in AP'),
      locationTrails: nameValidation('Location of Trials'),
      seasonAndYear: nameValidation('Season and Year'),
      nonNotifiedDoc: nonNotifiedDOCSchema,
      breederDetails: breederDetailsSchema,
      // isTrailConducted: booleanValidation('Is Trail Conducted').optional(),
      // trailDoc: singleFileValidationSchema().optional(),
    })
    .refine(
      (data) => {
        const cropsRequiringSauReport = [
          'PADDY',
          'SUNFLOWER',
          'MAIZE',
          'GREEN_CHILLI',
          'COTTON',
          'CHILLIES_DRIED',
        ];
        const needsSauReport = isSAUDefault || cropsRequiringSauReport.includes(data.NameOfCrop);
        const hasSauReport = data.nonNotifiedDoc?.sauTrailReport?.length > 0;
        return !needsSauReport || hasSauReport;
      },
      {
        message: `SAU Trail Report document ${Messages.ErrorMessages.name.required}`,
        path: ['nonNotifiedDoc.sauTrailReport'],
      },
    )
    .refine(
      (data) => {
        return (
          data.NameOfCrop !== 'BT_COTTON' ||
          (data.nonNotifiedDoc.geacApproval && data.nonNotifiedDoc.geacApproval.length > 0)
        );
      },
      {
        message: `GEAC Approval document ${Messages.ErrorMessages.name.required}`,
        path: ['nonNotifiedDoc.geacApproval'],
      },
    )
    .refine(
      (data) => {
        return (
          data.NameOfCrop !== 'BT_COTTON' ||
          (data.nonNotifiedDoc.leafLet && data.nonNotifiedDoc.leafLet.length > 0)
        );
      },
      {
        message: `Leaflet document ${Messages.ErrorMessages.name.required}`,
        path: ['nonNotifiedDoc.leafLet'],
      },
    )
    .refine(
      (data) => {
        return (
          data.NameOfCrop !== 'BT_COTTON' ||
          (data.nonNotifiedDoc.sauTrailReport && data.nonNotifiedDoc.sauTrailReport.length > 0)
        );
      },
      {
        message: `SAU Trial Report ${Messages.ErrorMessages.name.required}`,
        path: ['nonNotifiedDoc.sauTrailReport'],
      },
    );

export const changeFirmNameSchema = z.object({
  firmName: nameValidation('Firm Name', /^[^=+*]*$/),
});

export const StorageAddressInclusionSchema = z.object({
  address: z.array(addressValidation()),
});
export const changeFirmSaleAddressSchema = z.object({
  address: addressValidation(),
});
export const IdSchema = z.object({
  ssi: nameValidation('SSI'),
  msme: nameValidation('MSME'),
  certificateOfIncorporation: nameValidation('Certificate Of Incorporation (COC)'),
  memorandumOfArticlesOfAssociation: nameValidation('Memorandum of Articles of Association (MoA)'),
  partnershipDeed: nameValidation('Partnership Deed'),
  resolutionOfBoardOfDirectorsOrPartners: nameValidation(
    'Resolution of the Board of Directors or Partners',
  ),
});

export const LicenseCancellationSchema = z.object({
  requestLetter: fileValidation(),
  originalSeedLicense: fileValidation(),
});

export const DocumentSchemaMobile = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim(),
  url: z.string().trim().optional(),
  base64Url: z.string().trim().optional(),
  label: z.string().trim().optional(),
  type: z
    .string()
    .trim()
    .refine((type) => type === 'application/pdf', {
      message: 'Only PDF files are allowed',
    })
    .optional(),
});

export const ApplicantQualificationSchemaMobile = z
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
    mobileNumber: z.string().trim().optional(),
    designation: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),
    qualification: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),
    experience: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .optional(),
    isQualified: z.boolean().optional(),
    qualificationDocs: DocumentSchemaMobile.optional(),
  })
  .optional();

export const RequiredDocsForDeletionStorageAddressSchema = z.object({
  requestLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  originalSeedLicense: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  validLeaseAgreement: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  selfDeclarationAuthorized: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  selfCertifiedNonConvictionCertificate: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  latestFormD: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  otherRelevantDocuments: z.array(DocumentSchemaMobile).optional(),
});

export const StorageAddressDeletionSchema = z.object({
  address: z.array(addressValidation()).optional(),
  requiredDocs: RequiredDocsForDeletionStorageAddressSchema,
});

export const OptionsSchema = z.object({
  title: z
    .string()
    .regex(/^[^=+.\-@*]*$/, { message: `cannot contain =, +, -, @, * or .` })
    .trim()
    .optional(),
  isAvailabile: z.boolean(),
  count: z.string().trim().min(1, 'Count is required'),
});

export const SolidSchema = z
  .object({
    dp: OptionsSchema.optional(),
    wg: OptionsSchema.optional(),
    sp: OptionsSchema.optional(),
  })
  .refine(
    (solid) => [solid.dp, solid.wg, solid.sp].filter((item) => item !== undefined).length <= 3,
    { message: 'Only one option (dp, wg, or sp) can be selected in Solid' },
  );

export const LiquidSchema = z
  .object({
    ec: OptionsSchema.optional(),
    ew: OptionsSchema.optional(),
    sl: OptionsSchema.optional(),
  })
  .refine(
    (liquid) => [liquid.ec, liquid.ew, liquid.sl].filter((item) => item !== undefined).length <= 3,
    { message: 'Only one option (ec, ew, or sl) can be selected in Liquid' },
  );

export const RequiredDocForNonNotifiedAmendements = z.object({
  requestLetter: fileValidation(),
  challan: fileValidation(),
  originalSeedLicense: fileValidation(),
  nonConvitionCertificate: fileValidation(),
  latestFormD: fileValidation(),
  morphologicalCharacters: fileValidation(),
  germplasmInfo: fileValidation(),
  yeildEvaluation: fileValidation(),
  evaluationReports: fileValidation(),
  farmerDetails: fileValidation(),
  marketplan: fileValidation(),
  otherDocs: fileValidation(),
});

const MachineryEquipSchema = z.object({
  title: z
    .string()
    .regex(/^[^=+.\-@*]*$/, { message: `cannot contain =, +, -, @, * or .` })
    .trim()
    .optional(),
  solid: SolidSchema.optional(),
  wg: OptionsSchema.optional(),
  liquid: LiquidSchema.optional(),
});

const manPowerInfra = z.object({
  productionManager: manPowerSchema,
  supervisor: manPowerSchema,
  manualControl: manPowerSchema,
  autoControl: manPowerSchema,
  maintenance: manPowerSchema,
  storKeeper: manPowerSchema,
  qc: manPowerSchema,
  security: manPowerSchema,
});

const machineryEquip = z.object({
  fChannel: MachineryEquipSchema,
  jCrusher: MachineryEquipSchema,
  rawMaterial: MachineryEquipSchema,
  pulveriser: MachineryEquipSchema,
  blender: MachineryEquipSchema,
  siever: MachineryEquipSchema,
  bFilter: MachineryEquipSchema,
  homogenizer: MachineryEquipSchema,
  bMill: MachineryEquipSchema,
  wMachine: MachineryEquipSchema,
  vessel: MachineryEquipSchema,
  drier: MachineryEquipSchema,
  cMachine: MachineryEquipSchema,
  sprayer: MachineryEquipSchema,
  waterTank: MachineryEquipSchema,
  filter: MachineryEquipSchema,
});

export const optionsSchema = z.object({
  // isRequired: z.boolean({
  //   required_error: 'Please select if this role is required',
  // }),
  title: z.string().optional(),
  isAvailable: booleanValidation('Availability'),
  count: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.isAvailable === true) {
      if (!data.count || data.count.trim() === '' || Number(data.count) < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Number of units is required when equipment is available',
          path: ['count'],
        });
      }
    }
  });

const qcLabEquipment = z.object({
  weighingBalance: optionsSchema,
  oven: optionsSchema,
  refrigerator: optionsSchema,
  phMeter: optionsSchema,
  spcMeter: optionsSchema,
  ghAnalyzer: optionsSchema,
  labSGCR: optionsSchema,
  pestiRepo: optionsSchema,
  bismForm: optionsSchema,
  sieveshaker: optionsSchema,
  fumeHood: optionsSchema,
  distilPure: optionsSchema,
  fpApparatus: optionsSchema,
  mpApparatus: optionsSchema,
});

const packing = z.object({
  pMachinery: optionsSchema,
  fMachine: optionsSchema,
  wMachine: optionsSchema,
  bMachine: optionsSchema,
  sMachine: optionsSchema,
  lEquipment: optionsSchema,
});

export const pesticidesFormulations = z.object({
  manPowerInfra,
  machineryEquip,
  qcLabEquipment,
  packing,
  appcbConsentCapacity: z.object({
    establishment: AppcbDetailsSchema,
    operations: AppcbDetailsSchema,
  }),
  otherInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
});

const machineryEquipTech = z.object({
  controlConsole: optionsSchema,
  feedTank: optionsSchema,
  reactors: optionsSchema,
  distillationTowers: optionsSchema,
  evaporators: optionsSchema,
  thermalEquipment: optionsSchema,
  crystallizer: optionsSchema,
  centrifuge: optionsSchema,
  drier: optionsSchema,
  phaseSeparator: optionsSchema,
  extractor: optionsSchema,
  storageTank: optionsSchema,
  processWaterTank: optionsSchema,
  pipeLines: optionsSchema,
  gasPlant: optionsSchema,
});

const pesticidesTechnical = z.object({
  manPowerInfra: manPowerInfra,
  machineryEquipTech,
  qcLabEquipment,
  packing,
  appcbEstablishment: AppcbDetailsSchema,
  otherInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
});

export const cibrcDetailsSchema = z.object({
  name: z.string().optional(),
  registrationNo: z.string().optional(),
  dateOfLicenseIssue: z.date().optional(),
  pesticidesOption: z.string().optional(),
  pesticidesCategory: z.string().optional(),
  validityType: z.string().optional(),
  appcbOperations: appcboperationssSchema,

  isStaffRejectedProduct: z.boolean().optional(),
});


export const manufactureStepFiveValidation = z.object({
  pesticidesTechnical: pesticidesTechnical,
 cibrcDetails: z.array(cibrcDetailsSchema),
});

export const BaseStepSixSchema = z.object({
  uploadSignedFormA: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  requestLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  proofOfOwnership: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  legalCorrespondenceBioData: z.array(DocumentSchemaMobile).optional(),
  dayToDayAdminBio: z.array(DocumentSchemaMobile).optional(),
  bothBioData: z.array(DocumentSchemaMobile).optional(),
  selfDeclaration: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  rentalSaleStorage: z.array(DocumentSchemaMobile).optional(),
  DetailsProcessingFacilities: z.array(DocumentSchemaMobile).optional(),
  otherDocs: z.array(DocumentSchemaMobile).optional(),
});

export const NotifiedAndNonNotifiedCommonSchema = z.object({
  copyOfPlantRegistration: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  processingFacility: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  detailsOfFarmer: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  detailsOfMarketPlan: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  inspectionReport: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
});

export const NonNotifiedExtraSchema = z.object({
  morphologicalCharacters: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  dateOnYeildEvaluation: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  evaluationReports: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  germplasmInformation: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
});

export const NotifiedExtraSchema = z.object({
  latestNotifiedBreeder: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
});
// const DistrictExtraSchema = z.object({
//   sourceCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
// });

export const DistrictStepSixSchema = BaseStepSixSchema;

export const NotifiedStepSixSchema = BaseStepSixSchema.merge(
  NotifiedAndNonNotifiedCommonSchema,
).merge(NotifiedExtraSchema);

export const NonNotifiedStepSixSchema = BaseStepSixSchema.merge(
  NotifiedAndNonNotifiedCommonSchema,
).merge(NonNotifiedExtraSchema);

export const BothStepSixSchema = BaseStepSixSchema.merge(NotifiedAndNonNotifiedCommonSchema)
  .merge(NonNotifiedExtraSchema)
  .merge(NotifiedExtraSchema);

export const ManufacturingUnitSchema = z.object({
  firmName: nameValidation('Firm name', /^[^=+*]*$/),
  firmStatus: z.nativeEnum(FirmType, {
    required_error: 'Firm status is required',
  }),
  name: nameValidation('Manufacturer name'),
  address: nameValidation('Manufacturing premises address'),
  licenseNo: cibNumberValidation('license number'),
  dateofIssue: dateValidation('Date of Issue'),
  validity: dateValidation('validity'),
  licenseAuthority: nameValidation('Name of License authority'),
  licenseAuthorityAddress: nameValidation('License authority address'),
});

export const ResponsiblePersonSchema = z.object({
  name: nameValidationWithChars('Name'),
  fatherName: nameValidationWithChars('Father name'),
  age: ageValidation(),
  designation: nameValidationWithChars('Designation'),
  qualification: qualificationValidation('Qualification'),
  residentialAddress: nameValidationWithChars('Permanent Address'),
  postalAddress: nameValidationWithChars('Postal Address'),
  mobileNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
});

export const MultipleManufacturingUNitSchema = z.array(ManufacturingUnitSchema);

export const applicantSchema = z.object({
  id: z.string().trim().optional(),
  fullName: fullnameValidation(),
  mobileNumber: mobileNumberValidation(),
  aadharNumber: EncryptedAadhaarValidation(),
  companyName: companyNameValidation(),
  gstNumber: gstNumberValidation(false),
});

export const chemistQualificationMarketingMobile = z.object({
  name: nameValidation('Name'),
  fatherName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
  age: z.number().optional(),
  mobileNumber: z.string().trim().optional(),
  designation: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
  qualification: nameValidation('Qualification'),
  experience: nameValidation('Experienece'),
  isQualified: z.boolean().optional(),
  qualificationDocs: z
    .custom<z.infer<typeof DocumentSchemaMobile>>()
    .refine((value) => value?.name && value.name.trim().length > 0, {
      message: 'Qualification Document is required',
    }),
});

const manPowerRequirement = z.object({
  qcBiologist: QCSchema,
  supervisor: QCSchema,
});

const generalRequirement = z.object({
  fungiFormulationUnit: QCSchema,
  bacteriaFormulationUnit: QCSchema,
  packagingStorage: QCSchema,
  qcLab: QCSchema,
  protectiveClothing: QCSchema,
  respiratoryDevices: QCSchema,
  firstAid: QCSchema,
  wasteDisposal: QCSchema,
});

const plantEquipmentRequirement = z.object({
  plantFermentor: QCSchema,
  steamBioler: QCSchema,
  chillingPoint: QCSchema,
  airCompressor: QCSchema,
  roSoftener: QCSchema,
  distillationUnit: QCSchema,
  microCentrifuge: QCSchema,
  magneticStirrer: QCSchema,
  sieves: QCSchema,
  electronicWeighingBalance: QCSchema,
  blenderHomogenizer: QCSchema,
  vortex: QCSchema,
  vibroScreen: QCSchema,
  autoclavableBag: QCSchema,
  airtightContainer: QCSchema,
  pouchSealingMachine: QCSchema,
  boxStrappingMachine: QCSchema,
  racksCabinet: QCSchema,
});

const labEquipmentRequirement = z.object({
  autoclave: QCSchema,
  waterBath: QCSchema,
  shakingIncubator: QCSchema,
  refrigerator: QCSchema,
  thermoHygrometer: QCSchema,
  uvLight: QCSchema,
  bodIncubator: QCSchema,
  hotAirOven: QCSchema,
  laminarFlow: QCSchema,
  pHMeter: QCSchema,
  balance: QCSchema,
  vacuumPump: QCSchema,
  vibroScreen: QCSchema,
  hotPlate: QCSchema,
  deepFreezer: QCSchema,
  spirit: QCSchema,
  microscope: QCSchema,
  glassware: QCSchema,
  petriDishes: QCSchema,
  titanium: QCSchema,
  pipetteFillers: QCSchema,
  pipettes: QCSchema,
  haemocytometer: QCSchema,
  colonyCounter: QCSchema,
});

// const appcbConsentCapacity = z.object({
//   establishment: AppcbDetailsSchema,
//   operations: AppcbDetailsSchema,
// });

const microbialBioPesticides = z.object({
  manPowerRequirement: manPowerRequirement,
  generalRequirement: generalRequirement,
  plantEquipmentRequirement: plantEquipmentRequirement,
  labEquipmentRequirement: labEquipmentRequirement,
  // appcbConsentCapacity: appcbConsentCapacity, for now not required
  otherInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
});

const botanicalGeneralRequirement = z.object({
  extractionRoom: QCSchema,
  productionRoom: QCSchema,
  formulationUnit: QCSchema,
  packingAndStoragRoom: QCSchema,
  qcLaboratory: QCSchema,
  protectiveClothing: QCSchema,
  respiratoryDevices: QCSchema,
  firstAidMeasures: QCSchema,
  wasteDisposal: QCSchema,
});

const botanicalPlantEquipmentRequirement = z.object({
  vessels: QCSchema,
  decanter: QCSchema,
  mixingVessels: QCSchema,
  centrifuge: QCSchema,
  soxhletApparatus: QCSchema,
  thermometer: QCSchema,
  chemicalCylinders: QCSchema,
  chemicalPumps: QCSchema,
  pressurePump: QCSchema,
  measuringCans: QCSchema,
  weighingMachine: QCSchema,
  counterScales: QCSchema,
  filtrationAssembly: QCSchema,
  distillationUnit: QCSchema,
  wristShaker: QCSchema,
  blender: QCSchema,
  vortex: QCSchema,
  largeContainers: QCSchema,
  fillingTrays: QCSchema,
  storageTank: QCSchema,
  fillingMachine: QCSchema,
  sealingMachine: QCSchema,
  packingAccessories: QCSchema,
});

const botanicalLabEquipmentRequirement = z.object({
  hpclSystem: QCSchema,
  phMeter: QCSchema,
  spectrophotometer: QCSchema,
  refrigerator: QCSchema,
  thermometer: QCSchema,
  microscope: QCSchema,
  autoclave: QCSchema,
  uvlamp: QCSchema,
  flashPointApparatus: QCSchema,
  incubator: QCSchema,
  glasswareEtc: QCSchema,
  pipetteFillers: QCSchema,
  pipette: QCSchema,
  burette: QCSchema,
  TLCApparatus: QCSchema,
  microSyringes: QCSchema,
});

const botanicalBioPesticides = z.object({
  manPowerRequirement: manPowerRequirement,
  generalRequirement: botanicalGeneralRequirement,
  plantEquipmentRequirement: botanicalPlantEquipmentRequirement,
  labEquipmentRequirement: botanicalLabEquipmentRequirement,
  // appcbConsentCapacity: appcbConsentCapacity, for now not required
  otherInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
});

const baculovirusesGeneralRequirement = z.object({
  postCultureRoom: QCSchema,
  mothOvipositionRoom: QCSchema,
  productionRoom: QCSchema,
  dietRoom: QCSchema,
  virusProcessingLab: QCSchema,
  qcLab: QCSchema,
  formulationUnit: QCSchema,
  coldStorage: QCSchema,
  washSterilizationFacility: QCSchema,
  storeRoom: QCSchema,
  protectiveClothing: QCSchema,
  respiratoryDevices: QCSchema,
  firstAid: QCSchema,
  wasteDisposal: QCSchema,
});

const equipmentRequirement = z.object({
  dietPrepMachine: QCSchema,
  dietDispenser: QCSchema,
  multiChannelPipette: QCSchema,
  vacuumPump: QCSchema,
  blenders: QCSchema,
  multiPurposeCentrifuges: QCSchema,
  bodIncubator: QCSchema,
  scaleBalance: QCSchema,
  digitalBalance: QCSchema,
  haemocytometer: QCSchema,
  hotAirOven: QCSchema,
  compoundResearchMicroscope: QCSchema,
  zoomMicroscope: QCSchema,
  vortexMixers: QCSchema,
  tallyCounters: QCSchema,
  electricStove: QCSchema,
  autoclave: QCSchema,
  shaker: QCSchema,
  waterDistillationUnit: QCSchema,
  airConditioners: QCSchema,
  humidifiers: QCSchema,
  ovipositionIronCage: QCSchema,
  washingMachine: QCSchema,
  racksAndCabinet: QCSchema,
  refrigerators: QCSchema,
});

const baculovirusesDetails = z.object({
  manPowerRequirement: manPowerRequirement,
  baculovirusesGeneralRequirement: baculovirusesGeneralRequirement,
  equipmentRequirement: equipmentRequirement,
  // appcbConsentCapacity: appcbConsentCapacity, for now not required
  otherInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .trim()
    .optional(),
});

export const bioPesticidesStep4Schema = z.object({
  microbialBioPesticides: microbialBioPesticides,
});

export const bioPesticidesStep5Schema = z.object({
  botanicalBioPesticides: botanicalBioPesticides,
});

export const bioPesticidesStep6Schema = z.object({
  baculovirusesDetails: baculovirusesDetails,
});

export const NotifiedAndNonNotifiedCommonSchema1 = z.object({
  copyOfPlantRegistration: z
    .array(DocumentSchemaMobile)
    .nonempty('At least one document is required'),
  processingFacility: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  detailsOfFarmer: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  detailsOfMarketPlan: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  inspectionReport: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
});

export const notifiedSixStepSechma = BaseStepSixSchema.merge(
  NotifiedAndNonNotifiedCommonSchema1,
).merge(NotifiedExtraSchema);

export const addressValidationFields = z.object({
  doorNo: nameValidation('Door Number'),
  location: nameValidation('Street / Area / Location'),
  vtc: nameValidation('Village / Town / City'),
  mmc: nameValidation('Mandal / Muncipality'),
  district: nameValidation('District'),
  subDivision: nameValidation('Subdivision'),
  state: nameValidation('State').optional(),
  coordinates: nameValidation('Coordinates'),
  pinCode: z
    .string({
      required_error: Messages.ErrorMessages.address.pincode.required,
    })
    .length(6, { message: Messages.ErrorMessages.address.pincode.length })
    .regex(patterns.pincode, {
      message: Messages.ErrorMessages.address.pincode.invalid,
    }),
});

export const fertiliserApplicationSchema = z.object({
  fullName: fullnameValidation(),
  fatherName: nameValidation(`Father's name`),
  age: ageValidation(),
  alternateMobileNumber: mobileNumberValidation(),
  mobileNumber: mobileNumberValidation(),
  emailID: emailValidation(),
  aadharNumber: EncryptedAadhaarValidation(false),
  panNumber: panNumberValidation(false),
  gstNumber: newGSTNumberValidation(false),
  designation: z.string().nonempty('Please enter designation'),
  photo: singleFileValidationSchema(true, 'Applicant photo is required'),
});

export const CertificateSchema = z.object({
  state: nameValidation('State'),
  resgistringAuthority: nameValidation('Authority'),
  typeOfLicense: nameValidation('Type of license'),
  licenseNumber: nameValidation('Licence number'),
  firmDetails: nameValidation('Firm details'),
  productDetails: nameValidation('Product details'),
  sourceCertificate: z
    .array(DocumentSchemaMobile)
    .min(1, 'At least one source certificate is required'),
});

const requiredBooleanField = (fieldName: string, label1: string, label2: string) =>
  z.boolean({
    required_error: `Please select either ${label1} or ${label2} for ${fieldName} `,
    invalid_type_error: `Please select either Applicable or Not Applicable for ${fieldName}`,
  });

const CertificateSchema1 = z.object({
  state: z.string().refine((val) => Object.values(IndianStates).includes(val as IndianStates), {
    message: 'State is Required',
  }),
  resgistringAuthority: nameValidation('Authority'),
  typeOfLicense: nameValidation('Type of license'),
  licenseNumber: nameValidation('Licence number'),
  firmDetails: nameValidation('Firm details'),
  productDetails: nameValidation('Product details'),
  sourceCertificate: z
    .array(DocumentSchemaMobile)
    .min(1, 'At least one source certificate is required')
    .optional(),
});

export const RegistrationAuthoritySchema = z.object({
  registrationAuthority: z
    .object({
      isRegistrationAuthority: booleanValidation('Authority'),
      certificate: z.array(CertificateSchema1).optional(),
      mixtureOfMicroNutrients: requiredBooleanField(
        'Mixture Of Micro Nutrients',
        'Not applicable',
        'Applicable',
      ),
      qunatitiesOfEachPhysical: requiredBooleanField(
        'Qunatities Of Each Physical',
        'None',
        'Mentioned',
      ),
      organicFertilizersoptions: requiredBooleanField(
        'Organic Fertilizers Options',
        'Not yet',
        'Done',
      ),
      bioFertilizersHandled: requiredBooleanField(
        'Bio Fertilizers Handled',
        'Not applicable',
        'Applicable',
      ),
      isApplicationRenewal: requiredBooleanField(
        'isApplicationRenewal',
        'Not applicable',
        'Applicable',
      ),
    })
    .superRefine((data, ctx) => {
      if (data.isRegistrationAuthority) {
        if (!data.certificate || data.certificate.length === 0) {
          ctx.addIssue({
            path: ['certificate'],
            code: z.ZodIssueCode.custom,
            message: 'Certificate is required when registration authority is true.',
          });
        }
      }
    }),
});

export const createRequiredDocsSchema = (
  productWithOtherThanAP: ProductDetails[],
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
  storageAddressLength?: number,
  hasOtherStateFormulations?: boolean,
  hasNPKOrAP?: boolean,
) =>
  z.object({
    requiredDocsForFLicense: z.object({
      uploadFormD: fileValidation(),
      requestLetter: fileValidation(),
      proofOfLeaseDeed: storageAddressLength
        ? fileValidation(true).refine(
            (files) => files.length >= storageAddressLength,
            `${storageAddressLength} proof of lease deed or rental deed document${storageAddressLength > 1 ? 's' : ''} ${storageAddressLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one proof of lease deed or rental deed document is required`,
          ),
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),
      copyOfSSI: fileValidation(),
      listofLabEquipment: fileValidation(),
      listOfProductsToBeManufactured: fileValidation(),
      listOfSourceOfRawMaterial: hasNPKOrAP
        ? fileValidation(false).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          )
        : fileValidation(true),
      chemistPerson: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= chemistPersonLength,
            `${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''} ${chemistPersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          ),
      gazetteNotificationAssam:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Assam State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationBihar:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Bihar State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationChhattisgarh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Chhattisgarh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationDelhi:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Delhi State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationGujarat:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Gujarat State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationHaryana:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Haryana State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationHimachalPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some(
          (product) => product.category === 'Himachal Pradesh State Grades',
        )
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationJharkhand:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Jharkhand State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationKarnataka:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Karnataka State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationMaharashtra:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Maharashtra State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationMadhyaPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Madhya Pradesh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationOrissa:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Orissa State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationPunjab:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Punjab State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationRajasthan:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Rajasthan State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationTamilNadu:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Tamil Nadu State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationUttarPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Uttar Pradesh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationWestBengal:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'West Bengal State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      aadharOfApplicant: fileValidation(true),
      chemistAppointment: fileValidation(),
    }),
  });

const praposedDataSchema = z.object({
  applicantAddress: z.any().optional(),
  premisesAddress: z.any().optional(),
  storageAddress: z
    .array(addressValidation(true, true, true, true, false, true))
    .min(1, 'At least one storage address is required'),
  manufacturingUnitName: z.string().min(1, 'Manufacturing unit name').optional(),
});

const exsistingDataSchema = z.object({
  premisesAddress: addressValidation().optional(),
});

export const renewalSchema = z
  .object({
    applicantDetails: fertiliserApplicationSchema,
    isApplicantAddressChange: z.boolean(),
    isPremisesAddressChange: z.boolean(),
    isManufacturer: z.boolean(),
    exsistingData: exsistingDataSchema,
    praposedData: praposedDataSchema,
  })
  .superRefine((data, ctx) => {
    if (data.isPremisesAddressChange) {
      if (!data.praposedData.premisesAddress?.district) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'district'],
          code: z.ZodIssueCode.custom,
          message: 'District is required',
        });
      }
      if (!data.praposedData.premisesAddress?.subDivision) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'subDivision'],
          code: z.ZodIssueCode.custom,
          message: 'Sub-Division is required',
        });
      }
      if (!data.praposedData.premisesAddress?.mmc) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'mmc'],
          code: z.ZodIssueCode.custom,
          message: 'Mandal / Muncipality is required',
        });
      }
      if (!data.praposedData.premisesAddress?.vtc) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'vtc'],
          code: z.ZodIssueCode.custom,
          message: 'Village / Town / City is required',
        });
      }
      if (!data.praposedData.premisesAddress?.location) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'location'],
          code: z.ZodIssueCode.custom,
          message: 'Street / Area / Location is required',
        });
      }
      if (!data.praposedData.premisesAddress?.doorNo) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'doorNo'],
          code: z.ZodIssueCode.custom,
          message: 'Door Number is required',
        });
      }
      if (!data.praposedData.premisesAddress?.coordinates) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'coordinates'],
          code: z.ZodIssueCode.custom,
          message: 'Coordinates is required',
        });
      }
      if (!data.praposedData.premisesAddress?.pinCode) {
        ctx.addIssue({
          path: ['praposedData', 'premisesAddress', 'pinCode'],
          code: z.ZodIssueCode.custom,
          message: 'Pincode is required',
        });
      }
    }

    if (data.isApplicantAddressChange) {
      if (!data.praposedData.applicantAddress?.district) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'district'],
          code: z.ZodIssueCode.custom,
          message: 'District is required',
        });
      }
      if (!data.praposedData.applicantAddress?.subDivision) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'subDivision'],
          code: z.ZodIssueCode.custom,
          message: 'Sub-Division is required',
        });
      }
      if (!data.praposedData.applicantAddress?.mmc) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'mmc'],
          code: z.ZodIssueCode.custom,
          message: 'Mandal / Muncipality is required',
        });
      }
      if (!data.praposedData.applicantAddress?.vtc) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'vtc'],
          code: z.ZodIssueCode.custom,
          message: 'Village / Town / City is required',
        });
      }
      if (!data.praposedData.applicantAddress?.location) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'location'],
          code: z.ZodIssueCode.custom,
          message: 'Street / Area / Location is required',
        });
      }
      if (!data.praposedData.applicantAddress?.doorNo) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'doorNo'],
          code: z.ZodIssueCode.custom,
          message: 'Door Number is required',
        });
      }
      if (!data.praposedData.applicantAddress?.coordinates) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'coordinates'],
          code: z.ZodIssueCode.custom,
          message: 'Coordinates is required',
        });
      }
      if (!data.praposedData.applicantAddress?.pinCode) {
        ctx.addIssue({
          path: ['praposedData', 'applicantAddress', 'pinCode'],
          code: z.ZodIssueCode.custom,
          message: 'Pincode is required',
        });
      }
    }

    if (data.isManufacturer) {
      if (
        !data.praposedData.manufacturingUnitName ||
        data.praposedData.manufacturingUnitName.trim() === ''
      ) {
        ctx.addIssue({
          path: ['praposedData', 'manufacturingUnitName'],
          code: z.ZodIssueCode.custom,
          message: 'Firm name is required',
        });
      }
    }
  });

export const RegistrationAuthoritySchema1 = z.object({
  registrationAuthority: z
    .object({
      isRegistrationAuthority: booleanValidation('This field'),
      certificate: z.array(CertificateSchema).default([]),
    })
    .refine(
      (data) => {
        if (data.isRegistrationAuthority) {
          return data.certificate && data.certificate.length > 0;
        }
        return true;
      },
      {
        path: ['certificate'],
        message: 'Certificate is required when registration authority is true.',
      },
    ),
  businessExperience: z
    .object({
      isApplicable: booleanValidation('This field'),
      experience: z
        .array(
          z.object({
            fertiliserCategory: nameValidation('Fertiliser Category'),
            yearsOfExperience: nameValidation('Years'),
            monthOfExperience: z.string().optional(),
          }),
        )
        .default([]),
    })
    .refine(
      (data) => data.isApplicable === false || (data.experience && data.experience.length > 0),
      {
        path: ['experience'],
        message: 'Experience details are required if applicable.',
      },
    ),
  fertilizersQuantity: z
    .object({
      isMentioned: booleanValidation('This field'),
      quantity: z
        .array(
          z.object({
            fertiliserCategory: nameValidation('Product name'),
            quantity: nameValidation('Quantity'),
            units: nameValidation('Units'),
          }),
        )
        .default([]),
    })
    .refine((data) => data.isMentioned === false || (data.quantity && data.quantity.length > 0), {
      path: ['quantity'],
      message: 'Fertilizer quantity details are required if mentioned.',
    }),
  fertilizerPreparationDetails: z
    .object({
      isApplicable: booleanValidation('This field'),
      fertilizerPreparationDetails: z
        .array(
          z.object({
            fertiliserCategory: nameValidation('Category'),
            gradeAndComposition: z.string().min(1, 'Grade and composition'),
            year: nameValidation('Year'),
            // place: nameValidation('Place'),
          }),
        )
        .default([]),
    })
    .refine(
      (data) =>
        data.isApplicable === false ||
        (data.fertilizerPreparationDetails && data.fertilizerPreparationDetails.length > 0),
      {
        path: ['fertilizerPreparationDetails'],
        message: 'Fertilizer preparation details are required if applicable.',
      },
    ),
  fertilizerYearlyUsages: z
    .object({
      isApplicable: booleanValidation('This field'),
      fertilizerYearlyUsages: z
        .array(
          z.object({
            fertiliserCategory: nameValidation('Category'),
            gradeAndComposition: z.string().min(1, 'Grade and composition'),
            year: nameValidation('Year'),
            quantity: nameValidation('Quantity'),
            units: nameValidation('Units'),
          }),
        )
        .default([]),
    })
    .refine(
      (data) =>
        data.isApplicable === false ||
        (data.fertilizerYearlyUsages && data.fertilizerYearlyUsages.length > 0),
      {
        path: ['fertilizerYearlyUsages'],
        message: 'Fertilizer Yearly usage is required if applicable.',
      },
    ), //9.ii
  certificateRenewalReason: z
    .object({
      isApplicable: booleanValidation('This field'),
      reason: z.string().optional(),
    })
    .refine((data) => data.isApplicable === false || (data.reason && data.reason.length > 0), {
      path: ['reason'],
      message: 'reason is required if applicable.',
    }),
  fertilizersMixture: z
    .object({
      isApplicable: booleanValidation('This field'),
      name: z.string().optional(),
      addressOfPerson: z
        .array(addressValidation(false, true, false, true, false, true))
        .default([]),
    })
    .refine(
      (data) => {
        if (data.isApplicable) {
          return data.addressOfPerson && data.addressOfPerson.length > 0 && data.name;
        }
        return true;
      },
      {
        path: ['addressOfPerson'],
        message: 'Name of the person is required if applicable.',
      },
    ),
});

export const requiredDocsForA2LicenseSchema = z.object({
  requiredDocsForA2License: z.object({
    // uploadFormDWithSignature: fileValidation(),
    requestLetter: fileValidation(),
    memorandumFormD: fileValidation(),
    challan: fileValidation(),
    responsiblePerson: fileValidation(),
    chemistDetailsDoc: fileValidation(),
    proofOfLeaseDeed: fileValidation(),
    copyOfSSICertificate: fileValidation(),
    listofLabEquipment: fileValidation(),
    listOfProductsToBeManufactured: fileValidation(),
    listOfSourceOfRawMaterial: fileValidation(),
    chemistAppointment: fileValidation(),
    additionalDocuments: fileValidation(true),
  }),
});

export const renewalStepFiveSchema = z.object({
  praposedData: z.object({
    registrationAuthority: z
      .object({
        isRegistrationAuthority: booleanValidation('Authority'),
        certificate: z.array(CertificateSchema).default([]),
      })
      .refine(
        (data) => {
          if (data.isRegistrationAuthority) {
            return data.certificate && data.certificate.length > 0;
          }
          return true;
        },
        {
          path: ['certificate'],
          message: 'Certificate is required when registration authority is true.',
        },
      ),
    businessExperience: z
      .object({
        isApplicable: booleanValidation('Experience'),
        experience: z
          .array(
            z.object({
              fertiliserCategory: nameValidation('Fertiliser Category'),
              yearsOfExperience: nameValidation('Years'),
              monthOfExperience: z.string().optional(),
            }),
          )
          .default([]),
      })
      .refine(
        (data) => data.isApplicable === false || (data.experience && data.experience.length > 0),
        {
          path: ['experience'],
          message: 'Experience details are required if applicable.',
        },
      ),
    fertilizersQuantity: z
      .object({
        isMentioned: booleanValidation('Quantity'),
        quantity: z
          .array(
            z.object({
              fertiliserCategory: nameValidation('Product name'),
              quantity: nameValidation('Quantity'),
              units: nameValidation('Units'),
            }),
          )
          .default([]),
      })
      .refine((data) => data.isMentioned === false || (data.quantity && data.quantity.length > 0), {
        path: ['quantity'],
        message: 'Fertilizer quantity details are required if mentioned.',
      }),
    fertilizerPreparationDetails: z
      .object({
        isApplicable: booleanValidation('Experience'),
        fertilizerPreparationDetails: z
          .array(
            z.object({
              fertiliserCategory: nameValidation('Category'),
              gradeAndComposition: z.string().min(1, 'Grade and composition'),
              year: nameValidation('Year'),
              // place: nameValidation('Place'),
            }),
          )
          .default([]),
      })
      .refine(
        (data) =>
          data.isApplicable === false ||
          (data.fertilizerPreparationDetails && data.fertilizerPreparationDetails.length > 0),
        {
          path: ['fertilizerPreparationDetails'],
          message: 'Fertilizer preparation details are required if applicable.',
        },
      ),
    fertilizerYearlyUsages: z
      .object({
        isApplicable: booleanValidation('Experience'),
        fertilizerYearlyUsages: z
          .array(
            z.object({
              fertiliserCategory: nameValidation('Category'),
              gradeAndComposition: z.string().min(1, 'Grade and composition'),
              year: nameValidation('Year'),
              quantity: nameValidation('Quantity'),
              units: nameValidation('Units'),
            }),
          )
          .default([]),
      })
      .refine(
        (data) =>
          data.isApplicable === false ||
          (data.fertilizerYearlyUsages && data.fertilizerYearlyUsages.length > 0),
        {
          path: ['fertilizerYearlyUsages'],
          message: 'Fertilizer Yearly usage is required if applicable.',
        },
      ),
    certificateRenewalReason: z
      .object({
        isApplicable: booleanValidation('Experience'),
        reason: z.string().optional(),
      })
      .refine((data) => data.isApplicable === false || (data.reason && data.reason.length > 0), {
        path: ['reason'],
        message: 'reason is required if applicable.',
      }),
    fertilizersMixture: z
      .object({
        isApplicable: booleanValidation('This field'),
        name: z.string().optional(),
        addressOfPerson: z
          .array(addressValidation(false, true, false, true, false, true))
          .default([]),
      })
      .refine(
        (data) => {
          if (data.isApplicable) {
            return data.addressOfPerson && data.addressOfPerson.length > 0 && data.name;
          }
          return true;
        },
        {
          path: ['addressOfPerson'],
          message: 'Name of the person is required if applicable.',
        },
      ),
  }),
});

export const firmDetailsSchema1 = z.object({
  firmName: nameValidation('Firm name', /^[^=+*]*$/),
});

export const stepOneValidationSchema = (selectedType: string) => {
  if (selectedType === 'LegacyMapping') {
    return z.object({
      applicantDetails: fertiliserApplicationSchema,
      applicantAddress: addressValidation(true, true, false, true, false, true),
      premisesAddress: addressValidation(true, true, false, true, false, true),
      storageAddress: z.array(addressValidation(true, true, false, true, false, true)),
      isNewComer: booleanValidation('This field'),
      order1985: booleanValidation('This field'),
      firmDetails: firmDetailsSchema1,
    });
  } else {
    return z.object({
      applicantDetails: fertiliserApplicationSchema,
      applicantAddress: addressValidation(true, true, false, true, false, true),
      premisesAddress: addressValidation(true, true, false, true, false, true),
      storageAddress: z.array(addressValidation(true, true, false, true, false, true)),
      isNewComer: booleanValidation('This field'),
      order1985: booleanValidation('This field'),
      firmName: nameValidation('Manufacturer name', /^[^=+*]*$/),
    });
  }
};

export const docSchemaForRenewalFLicense = z.object({
  fRenewalRequiredDocs: z.object({
    uploadFormD: fileValidation(),
    requestLetter: fileValidation(),
    proofOfLeaseDeed: fileValidation(),
    responsiblePerson: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one responsible person is required'),
    copyOfSSI: fileValidation(),
    listofLabEquipment: fileValidation(),
    listOfProductsToBeManufactured: fileValidation(),
    listOfSourceOfRawMaterial: fileValidation(),
    chemistPerson: z
      .array(DocumentSchemaMobile)
      .min(1, 'At least one chemist certificate is required'),
    gazetteNotification: fileValidation(),
    aadharOfApplicant: fileValidation(),
    challan: fileValidation(),
    uploadFormF: fileValidation().optional(),
    detailsOfSamples: fileValidation(),
    productWiseSale: fileValidation(),
    nonConvictionCertificate: fileValidation(),
    chemistAppointment: fileValidation(),
  }),
});

const proposedDataSchema = z.object({
  isApplicantAddressChanged: z.boolean(),
  applicantAddress: addressValidation(true, true, true, true, false, true).optional(),
});

export const A2RenewalStepOneSchema = z
  .object({
    applicantDetails: fertiliserApplicationSchema,
    praposedData: proposedDataSchema,
  })
  .refine(
    (data) => {
      return !data.praposedData.isApplicantAddressChanged || !!data.praposedData.applicantAddress;
    },
    {
      path: ['praposedData', 'applicantAddress'],
      message: 'Applicant address is required when address has changed',
    },
  );

const A2RStepTwo = z.object({
  isNameOfTheFirmChanged: z.boolean(),
  businessDetails: z.object({
    nameOfConcern: z.string().optional(),
    f2ApplicationType: z.enum(
      [
        F2ApplicationType.MANUFACTURER,
        F2ApplicationType.IMPORTER,
        F2ApplicationType.POOL_HANDLING_AGENCY,
        F2ApplicationType.WHOLESALE_DEALER,
        F2ApplicationType.RETAIL_DEALER,
      ],
      { message: 'Please select an application type' },
    ),
  }),
  productDetails: z
    .array(
      z.object({
        category: z.string().nonempty('Please select a product'),
        gradeAndComposition: z.array(z.string()).nonempty('Please select at least one grade'),
      }),
    )
    .min(1, 'At least one product must be added'),
});

export const A2RenewalStepTwoSchema = z
  .object({
    praposedData: A2RStepTwo,
  })
  .superRefine((data, ctx) => {
    if (
      data.praposedData.isNameOfTheFirmChanged &&
      (!data?.praposedData.businessDetails.nameOfConcern ||
        data.praposedData.businessDetails.nameOfConcern.trim() === '')
    ) {
      ctx.addIssue({
        path: ['praposedData', 'businessDetails', 'nameOfConcern'],
        code: z.ZodIssueCode.custom,
        message: 'Name of the firm is required when changing the firm name',
      });
    }
  });

export const docSchemaForRenewalA2License = (
  isWaterSolubleMixture: boolean,
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
  storageAddressLength?: number,
) =>
  z.object({
    a2RenewalRequiredDocs: z.object({
      requestLetter: fileValidation(),
      memorandumFormD: fileValidation(),
      proofOfLeaseDeed: storageAddressLength
        ? fileValidation(true).refine(
            (files) => {
              const uploadedCount = files.filter((f) => f.file || f.url).length;
              return uploadedCount >= storageAddressLength;
            },
            {
              message: `Please upload atleast ${storageAddressLength} proof of lease deed document${storageAddressLength > 1 ? 's' : ''}.`,
            },
          )
        : fileValidation(),
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => {
              const uploadedCount = files.filter((f) => f.file || f.url).length;
              return uploadedCount >= responsiblePersonLength;
            },
            {
              message: `Please upload atleast ${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''}.`,
            },
          )
        : fileValidation(),
      copyOfSSICertificate: fileValidation(),
      listofLabEquipment: fileValidation(),
      listOfProductsToBeManufactured: fileValidation(),
      listOfSourceOfRawMaterial: fileValidation(),
      chemistDetailsDoc: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= chemistPersonLength,
            `${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''} ${chemistPersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          ),
      detailsofSamplesParticulars: fileValidation(),
      nonConvictionCertificate: fileValidation(),
      chemistAppointment: fileValidation(),
      ProductWiseSale5Years: fileValidation(),
      copyofFormA2: fileValidation(),
      additionalDocuments: fileValidation(true),
      intimationLetterToAllDAO: fileValidation(!isWaterSolubleMixture),
      intimationLetterToSecretary: fileValidation(!isWaterSolubleMixture),
      intimationLetterToDirector: fileValidation(!isWaterSolubleMixture),
      intimationLetterToSecretaryIntegratedNutrient: fileValidation(!isWaterSolubleMixture),
      intimationLetterToDepartmentOfFertilizers: fileValidation(!isWaterSolubleMixture),
      intimationLetterToCentralfertilizerQualityControl: fileValidation(!isWaterSolubleMixture),
      advertisementInTwoLocal: fileValidation(!isWaterSolubleMixture),
    }),
  });

export const MInspectionReportSchema = z.object({
  isDisplayedFAndA2Certificate: z.boolean(),
  isFirmGrades: z.boolean(),
  isListOfProducts: z.boolean(),
  isDetailsRawMaterial: z.boolean(),
  packageMaterialPhotos: fileValidation(),
  isPackageMaterialLabelled: z.boolean(),
  packageMaterialInstruction: nameValidation('Material Instruction'),
  isRawMaterialRegister: z.boolean(),
  isManufacturerGoodsRegister: z.boolean(),
  isManufacturerFinishedRegister: z.boolean(),
  isManufacturerDispatchRegister: z.boolean(),
  isManufacturerStockRegister: z.boolean(),
});

export const getRequiredDocsForA2LicenseSchema = (
  isWaterSolubleMixture: boolean,
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
  storageAddressLength?: number,
) =>
  z.object({
    requiredDocsForA2License: z.object({
      requestLetter: fileValidation(),
      memorandumFormD: fileValidation(),
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => {
              const uploadedCount = files.filter((f) => f.file || f.url).length;
              return uploadedCount >= responsiblePersonLength;
            },
            {
              message: `Please upload atleast ${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''}.`,
            },
          )
        : fileValidation(),
      chemistDetailsDoc: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => {
              const uploadedCount = files.filter((f) => f.file || f.url).length;
              return uploadedCount >= chemistPersonLength;
            },
            {
              message: `Please upload atleast ${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''}.`,
            },
          )
        : fileValidation(),
      proofOfLeaseDeed: storageAddressLength
        ? fileValidation(true).refine(
            (files) => {
              const uploadedCount = files.filter((f) => f.file || f.url).length;
              return uploadedCount >= storageAddressLength;
            },
            {
              message: `Please upload atleast ${storageAddressLength} proof of lease deed document${storageAddressLength > 1 ? 's' : ''}.`,
            },
          )
        : fileValidation(),
      copyOfSSICertificate: fileValidation(),
      listofLabEquipment: fileValidation(),
      listOfProductsToBeManufactured: fileValidation(),
      listOfSourceOfRawMaterial: fileValidation(),
      chemistAppointment: fileValidation(),
      additionalDocuments: fileValidation(true),
      intimationLetterToAllDAO: fileValidation(!isWaterSolubleMixture),
      intimationLetterToSecretary: fileValidation(!isWaterSolubleMixture),
      intimationLetterToDirector: fileValidation(!isWaterSolubleMixture),
      intimationLetterToSecretaryIntegratedNutrient: fileValidation(!isWaterSolubleMixture),
      intimationLetterToDepartmentOfFertilizers: fileValidation(!isWaterSolubleMixture),
      intimationLetterToCentralfertilizerQualityControl: fileValidation(!isWaterSolubleMixture),
      advertisementInTwoLocal: fileValidation(!isWaterSolubleMixture),
    }),
  });

export const passwordSchema = z
  .object({
    oldPassword: passwordValidation(),
    newPassword: passwordValidation(),
    confirmPassword: passwordValidation(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const docSchemaForRenewalF = (
  productWithOtherThanAP: ProductDetails[],
  hasOtherStateFormulations: boolean,
  isNPKSelected: boolean,
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
  storageAddressLength?: number,
) =>
  z.object({
    fRenewalRequiredDocs: z.object({
      uploadFormD: fileValidation(),
      requestLetter: fileValidation(),
      proofOfLeaseDeed: storageAddressLength
        ? fileValidation(true).refine(
            (files) => files.length >= storageAddressLength,
            `${storageAddressLength} proof of lease deed or rental deed document${storageAddressLength > 1 ? 's' : ''} ${storageAddressLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one proof of lease deed or rental deed document is required`,
          ),
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),

      chemistPerson: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= chemistPersonLength,
            `${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''} ${chemistPersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          ),

      copyOfSSI: fileValidation(),
      listofLabEquipment: fileValidation(),
      listOfProductsToBeManufactured: fileValidation(),
      listOfSourceOfRawMaterial: isNPKSelected
        ? fileValidation(false).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          )
        : fileValidation(true),

      gazetteNotificationAssam:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Assam State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationBihar:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Bihar State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationChhattisgarh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Chhattisgarh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationDelhi:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Delhi State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationGujarat:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Gujarat State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationHaryana:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Haryana State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationHimachalPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some(
          (product) => product.category === 'Himachal Pradesh State Grades',
        )
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationJharkhand:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Jharkhand State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationKarnataka:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Karnataka State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationMaharashtra:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Maharashtra State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationMadhyaPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Madhya Pradesh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationOrissa:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Orissa State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationPunjab:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Punjab State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationRajasthan:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Rajasthan State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationTamilNadu:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Tamil Nadu State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationUttarPradesh:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'Uttar Pradesh State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      gazetteNotificationWestBengal:
        hasOtherStateFormulations &&
        productWithOtherThanAP.some((product) => product.category === 'West Bengal State Grades')
          ? fileValidation(false)
          : fileValidation(true),
      aadharOfApplicant: fileValidation(true),
      copyOfExixtingFormF: fileValidation(),
      detailsOfSamples: fileValidation(),
      productWiseSale: fileValidation(),
      nonConvictionCertificate: fileValidation(),
      chemistAppointment: fileValidation(),
    }),
  });
export const documentsValidation = (
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
) =>
  z.object({
    requiredDocsForFLicense: z.object({
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),
      chemistPerson: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= chemistPersonLength,
            `${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''} ${chemistPersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          ),
      copyOfExixtingFormF: fileValidation(),
    }),
  });

export const documentsValidationA2 = (
  responsiblePersonLength?: number,
  chemistPersonLength?: number,
) =>
  z.object({
    requiredDocsForA2License: z.object({
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),
      chemistDetailsDoc: chemistPersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= chemistPersonLength,
            `${chemistPersonLength} chemist certificate${chemistPersonLength > 1 ? 's' : ''} ${chemistPersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            'At least one chemist certificate is required',
          ),
      existingFormA2: fileValidation(),
    }),
  });

export const documentsValidationRetail = (responsiblePersonLength?: number) =>
  z.object({
    fertilizersRetailRequiredDocs: z.object({
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),

      existingFormA2: fileValidation(),
    }),
  });

export const documentsValidationWholesale = (responsiblePersonLength?: number) =>
  z.object({
    requiredDocsForWholesale: z.object({
      responsiblePerson: responsiblePersonLength
        ? fileValidation(true).refine(
            (files) => files.length >= responsiblePersonLength,
            `${responsiblePersonLength} responsible person document${responsiblePersonLength > 1 ? 's' : ''} ${responsiblePersonLength > 1 ? 'are' : 'is'} required`,
          )
        : fileValidation(true).refine(
            (files) => files.length >= 1,
            `At least one responsible person document is required`,
          ),

      existingFormA2: fileValidation(),
    }),
  });

export const CheckboxAddressSchema = z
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
    isOutsideAp: z.boolean({
      required_error: 'This field is required',
    }),
    processingType: z.enum([ProcessingType.OWN, ProcessingType.RENTED]).optional(),
    dateOfProcessing: z.date().optional().or(z.string().optional()),
  })
  .superRefine((data, ctx) => {
    if (data.isOutsideAp === false) {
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
    }
  });
