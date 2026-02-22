import { z } from 'zod';
import { DocumentSchemaMobile } from './schemas';
import {
  AadharNumberValidation,
  addressValidation,
  ageValidation,
  booleanValidation,
  dateValidation,
  EncryptedAadhaarValidation,
  fileValidation,
  fullnameValidation,
  mobileNumberValidation,
  multiSelectValidation,
  nameValidation,
  responsiblePersonSchema,
  dropDownValidation,
  numberValidation,
  licenseNumberValidation,
} from './validation-schema';
import { ManufacturedByType } from '../interfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { distributorsSchema, pesticideMarketingSchema } from './pesticides-schemas';



const PesticideSchema = z.object({
  pesticidesOption: nameValidation('Pesticides Option'),
  pesticidesCategory: z
    .string()
    .regex(/^[\w\s@#$%^&*()-+=]*$/, "Invalid characters in pesticidesCategory")
    .optional()
  ,
  name: z.string(),
  tradeName: nameValidation('Trade Name'),
  validityType: nameValidation('Validity Type'),
  cibrcRegistrationNo: nameValidation('CIBRC Registration Number'),
  cibrcDateOfIssue: dateValidation('Date of Issue'),
  dateOfLicenseIssue: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
}).refine(
  (data) => data.validityType !== 'date' || data.dateOfLicenseIssue instanceof Date,
  {
    message: 'Valid Upto is required when validity is DATE',
    path: ['validUpto'],
  }
).refine(data => {
  // If dropdown is selected, validate pesticidesCategory is required
  if (data.pesticidesOption === 'dropdown') {
    return !!data.pesticidesCategory;
  }
  return true;
}, {
  message: 'Pesticides Category is required when choosing from dropdown',
  path: ['pesticidesCategory']
}).refine(data => {
  // If text is selected, validate name is required (though it's already required)
  if (data.pesticidesOption === 'text') {
    return !!data.name;
  }
  return true;
}, {
  message: 'Name is required when entering manually',
  path: ['name']
});
export const proposedPersonSchema = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty({ message: 'Name is required' }),
  fatherName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty({ message: 'Father Name is required' }),
  residentialAddress: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .nonempty({ message: 'Residential Address is required' }),
  age: z
    .string()
    .max(2, { message: 'Age must not exceed 99' })
    .nonempty({ message: 'Age is required' })
    .regex(/^\d+$/, { message: 'Age must be a number' }),
  mobileNo: z
    .string()
    .nonempty({ message: 'Mobile number is required' })
    .regex(/^\d+$/, { message: 'Mobile number must be a number' }),
  emailId: z
    .string()
    .nonempty({ message: 'Email ID is required' })
    .email({ message: 'Invalid email address' }),
});

export const formSchema = z.object({
  proposedPersons: z
    .array(proposedPersonSchema)
    .min(1, { message: 'At least one person is required' }),
});

export const storageAddressSchema = z.object({
  newFirm: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'New Firm name is required'),
  licenseNumber: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'License number is required'),
  address: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'Address is required'),
  nameOfDistricts: z.array(z.string()).min(1, 'At least one district must be selected'),
});

export const storageFormSchema = z.object({
  proposedStorageAddress: z.array(storageAddressSchema).min(1),
  requiredDocs: z.record(z.array(DocumentSchemaMobile).min(1, 'Document is required')),
});

export const deletionOfStoragePointSchema = z.object({
  existingEndorsementNumber: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty('Existing Endorsement Number is required'),

  existingStorageAddress: z
    .array(storageAddressSchema)
    .min(1, 'At least one storage address is required'),

  requiredDocs: z.record(
    z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .min(1, 'Document is required'),
  ),
});
const schema = z.array(
  z.object({
    name: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .nonempty({ message: 'Name is required' }),
    fatherName: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .nonempty({ message: 'Father Name is required' }),
    residentialAddress: z
      .string()
      .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
      .nonempty({ message: 'Residential Address is required' }),
    postalAddress: z
      .string()
      .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
      .nonempty({ message: 'postalAddress is required' }),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: AadharNumberValidation(),
    age: ageValidation(),
    designation: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .nonempty({ message: 'Designation is required' }),
  }),
);

export const qualityControl = z.object({
  inclusionOfPersonResponsibleForQualityControl: z.object({
    proposedPerson: schema,
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      affidavitFromPerson: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Affidavit is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
    }),
  }),
});

export const dayTodayAdminstration = z.object({
  inclusionOfPersonResponsibleDayToDay: z.object({
    proposedPersonResponsibleDayToDay: schema,
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
    }),
  }),
});

export const authorizedPerson = z.object({
  inclusionOfAuthorizedPerson: z.object({
    proposedPerson: schema,
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
      affidavitFromPerson: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Affidavit is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
    }),
  }),
});

export const deletionOfPersonResponsible = z.object({
  deletionOfPersonResponsibleForQualityControl: z.object({
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
      affidavitFromPerson: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Affidavit is required' }),
    }),
  }),
});

export const deletionOfPersonResponsibleDayToDay = z.object({
  deletionOfPersonResponsibleDayToDay: z.object({
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
    }),
  }),
});

export const deletionOfAuthorizedPerson = z.object({
  deletionOfAuthorizedPerson: z.object({
    requiredDocs: z.object({
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Previous Endorsement is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Request Letter is required' }),
      copyOfResolutionBoard: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Copy of Resolution is required' }),
      copiesOfPcs: z.array(DocumentSchemaMobile).nonempty({ message: 'Copy of PC is required' }),
      nameAndAddressOfPerson: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'Name and Address is required' }),
    }),
  }),
});
const documentValidation = z
  .array(DocumentSchemaMobile)
  .nonempty({ message: 'At least one document is required' });

export const inclusionOfProductWithInAp = z.object({
  inclusionOfInsecticideInPC: z.object({
    proposedProducts: z.array(
      z.object({
        manufacturedBy: z
          .string()
          .regex(/^.*$/, { message: `can contain any characters` })
          .nonempty({ message: 'Name of Pesticide is required' }),
        pesticides: z.array(PesticideSchema),
      }),
    ),
    requiredDocs: z.object({
      copyOfManufacturingLicenseFormIII: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      copyOfPreviousEndorsement: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      affidavitPersonResponsible: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      letterOfRequestingApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      attestedCopyOfCIB: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      copiesOfLabels: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      monthlySales: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      nonOffense: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      newSpecimen: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
      requestLetterAndApproval: z
        .array(DocumentSchemaMobile)
        .nonempty({ message: 'At least one document is required' }),
    }),
  }),
});
// agreementPeriod: dateValidation('Agreement Period')
const sharedRequiredDocs = z.object({
  copyOfManufacturingLicenseFormIII: documentValidation,
  copyOfPreviousEndorsement: documentValidation,
  affidavitPersonResponsible: documentValidation,
  attestedCopyOfCIB: documentValidation,
  copyOfResolution: documentValidation,
  copiesOfLabels: documentValidation,
  monthlySales: documentValidation,
  requestLetterAndApproval: documentValidation,
  copyOfPreviousPc: documentValidation,
  copyOfMarketing: documentValidation,
  copyOfPcs: documentValidation,
  letterOfRequestingApproval: documentValidation,
});

// Base product object without `agreementPeriod`
const baseProductFields = {
  manufacturedBy: z.nativeEnum(ManufacturedByType, {
    errorMap: () => ({ message: 'Please select a manufacturing unit' }),
  }),
  nameOfPesticide: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty({ message: 'Name of Pesticide is required' }),
  tradeName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty({ message: 'Trade is required' }),
  cibAndRcNo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .nonempty({ message: 'CIB & RC is required' }),
};

// Version for ProductOtherThanAP (no agreementPeriod)
export const inclusionOfProductOtherThanAp = z.object({
  inclusionOfInsecticideInPC: z.object({
    proposedProducts:
      z.object({
        manufacturedBy: z
          .string()
          .regex(/^.*$/, { message: `can contain any characters` })
          .nonempty({ message: 'Name of Pesticide is required' }),
        pesticides: z.array(PesticideSchema),
      }),
    requiredDocs: sharedRequiredDocs,
  }),
});

// Version for ProductBoth (with agreementPeriod)
export const inclusionOfProductBoth = z.object({
  inclusionOfInsecticideInPC: z.object({
    proposedProducts: z.array(
      z.object({
        manufacturedBy: z
          .string()
          .regex(/^.*$/, { message: `can contain any characters` })
          .nonempty({ message: 'Name of Pesticide is required' }),
        pesticides: z.array(PesticideSchema),
      })
    ),
    requiredDocs: sharedRequiredDocs,
  }),
});

export const deletionOfProduct = z.object({
  deletionOfInsecticide: z.object({
    proposedInsecticides: z
      .array(z.string())
      .min(1, { message: 'At least one insecticide is required' }),
    requiredDocs: sharedRequiredDocs,
  }),
});

// ********* Web Pesticides Manufacturing schemas ************* //

const baseSchema = {
  copyOfPreviousEndorsement: fileValidation(),
  requestLetter: fileValidation(),

};
const salePointRequiredDocument = z.object({
  copyOfPrevious: fileValidation(),
  letterRequesting: fileValidation(),
  copyOfPesticide: fileValidation(),
  addressOfOffice: fileValidation(),
  copiesOfPCs: fileValidation(),
});

const RequiredDocsPersonResponsibleDayToDaySchema = z.object({
  ...baseSchema,
  nameAndAddressOfPerson: fileValidation(),
  copiesOfPcs: fileValidation()
});
const RequiredAuthorizedSignatorySchema = z.object({
  ...baseSchema,
  copyOfResolutionBoard: fileValidation(),
  nameAndAddressOfPerson: fileValidation(),
  copiesOfPcs: fileValidation()
});

const RequiredDocsDeletePersonResponsibleDayToDaySchema = z.object({
  ...baseSchema,
});

const RequiredDocsForQualityControl = z.object({
  ...baseSchema,
  affidavitFromPerson: fileValidation(),
  copyOfManufacturingLicense: fileValidation(),
  undertakingDocs: fileValidation()
});

const responsiblePersonMarketingAmendmentschema = z.object({
  name: nameValidation('Full Name'),
  fatherName: nameValidation('Father Name'),
  age: ageValidation(),
  mobileNumber: mobileNumberValidation(),
  isMobileNumberVerified: responsiblePersonSchema.shape.isMobileNumberVerified.optional(),
  responsibleFor: responsiblePersonSchema.shape.responsibleFor.optional(),
  residentialAddress: nameValidation('Residential address'),
  postalAddress: nameValidation('Postal address'),
  qualification: nameValidation('Qualification'),
  aadharNumber: EncryptedAadhaarValidation(),
  designation: nameValidation('designation'),
});
const chemistAmendmentschema = responsiblePersonMarketingAmendmentschema
  .omit({ age: true, residentialAddress: true, aadharNumber: true })
  .extend({
    experience: numberValidation('Experience'),
    aadhaar: EncryptedAadhaarValidation(),
  });
export const inclusionOfPersonResponsibleDayToDaySchema = z.object({
  inclusionOfPersonResponsibleDayToDay: z.object({
    chooseThePerson: dropDownValidation('Person'),
    proposedPersonResponsibleDayToDay: z.array(responsiblePersonMarketingAmendmentschema),
    requiredDocs: RequiredDocsPersonResponsibleDayToDaySchema
  }),
});

export const PersonSchema = z
  .object({
    name: fullnameValidation().optional(),
    fatherName: nameValidation("Father's name").optional(),
    age: ageValidation().optional(),
    designation: nameValidation('Designation').optional(),
    residentialAddress: nameValidation('Residential Address').optional(),
    postalAddress: nameValidation('Postal Address').optional(),
    mobileNumber: mobileNumberValidation().optional(),
    isMobileNumberVerified: booleanValidation('Mobile Number Verification').optional(),
    aadharNumber: AadharNumberValidation().optional(),
    responsibleFor: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .trim()
      .min(1, 'Responsible person is required')
      .optional(),
  })
  .optional();

export const deletionOfPersonResponsibleDayToDaySchema = z.object({
  deletionOfPersonResponsibleDayToDay: z.object({
    indexesToDelete: z.array(z.number()),
    chooseThePerson: dropDownValidation('person'),
    // existingPersonResponsibleDayToDay: PersonSchema,
    requiredDocs: RequiredDocsDeletePersonResponsibleDayToDaySchema,
  }),
});

export const inclusionOfPersonResponsibleForQualityControlSchema = z.object({
  inclusionOfPersonResponsibleForQualityControl: z.object({
    chooseThePerson: z.array(z.string()),
    proposedPerson: z.array(chemistAmendmentschema),
    requiredDocs: RequiredDocsForQualityControl,
  }),
});

export const deletionOfPersonResponsibleForQualityControlSchema = z.object({
  deletionOfPersonResponsibleForQualityControl: z.object({
    // existingProposedPerson: PersonSchema,
    indexesToDelete: z.array(z.number()),
    chooseThePerson: dropDownValidation('person'),
    requiredDocs: RequiredDocsForQualityControl,
  }),
});
export const inclusionOfAuthorizedPersonSchema = z.object({
  inclusionOfAuthorizedPerson: z.object({
    chooseThePerson: z.any().optional(),
    proposedPerson: z.array(responsiblePersonMarketingAmendmentschema),
    requiredDocs: RequiredAuthorizedSignatorySchema
  }),
});

export const deletionOfAuthorizedPersonSchema = z.object({
  deletionOfAuthorizedPerson: z.object({
    // existingProposedPerson: PersonSchema,
    indexesToDelete: z.array(z.number()),
    chooseThePerson: dropDownValidation('person'),
    requiredDocs: RequiredDocsForQualityControl,
  }),
});

export const inclusionOfSalePointSchema = z.object({
  inclusionOfSalePoint: z.object({
    proposedSaleAddress: z.array(addressValidation(false, true, false, true, false, true)),
    requiredDocs: salePointRequiredDocument,
  }),
});

export const deletionOfSalePointSchema = z.object({
  deletionOfSalePoint: z.object({
    indexesToDelete: z.array(z.number()),
    nameOfAddress: multiSelectValidation('person'),
    // existingSaleAddress: z.array(addressValidation()).optional(),
    requiredDocs: salePointRequiredDocument,
  }),
});

export const ProposedProductsSchema = z.object({
  manufacturedBy: nameValidation('Manufacturing Unit'),
  nameOfPesticide: nameValidation('Name of pesticide'),
  tradeName: nameValidation('Trade name'),
  cibAndRcNo: nameValidation('CIB & RC number'),
});

export const ProposedProductsSchemaCO = ProposedProductsSchema.extend({
  cibrcDateOfIssue: dateValidation('CIBRC Date of Issue'),
});

export const ProposedProductsSchemaCO_OTHERS = ProposedProductsSchema.extend({
  cibrcDateOfIssue: dateValidation('CIBRC Date of Issue'),
  agreementPeriod: dateValidation('Agreement Period'),
});

export const InclusionOfProductsDocsSchema = z.object({
  copyOfManufacturingLicenseFormIII: fileValidation(),
  copyOfPreviousEndorsement: fileValidation(),
  affidavitPersonResponsible: fileValidation(),
  attestedCopyOfCIB: fileValidation(),
  copiesOfLabels: fileValidation(),
  monthlySales: fileValidation(),
  nonOffense: fileValidation(),
  newSpecimen: fileValidation(),
  requestLetter: fileValidation(),
  mdUndertakingDocument: fileValidation(),
  qualityPerformanceCertificate: fileValidation(),
  comarketingEndorsement: fileValidation().optional(),
  marketingAgreement: fileValidation().optional(),
});

export const inclusionOfProductsInPcSchema = z.object({
  inclusionOfProductsInPC: z.object({
    existingEndorsementNumber: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    proposedProducts: z.array(ProposedProductsSchema),
    requiredDocs: InclusionOfProductsDocsSchema,
  }),
});

export const amendmentPesticidesSchema = z.object({
  manufacturedBy: dropDownValidation('Manufacture Unit'),
  pesticides: z.array(pesticideMarketingSchema),
});

export const inclusionOfInsecticideSchema = z
  .object({
    inclusionOfInsecticideInPC: z.object({
      existingEndorsementNumber: z
        .string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
        .optional(),
      proposedProducts: z.array(amendmentPesticidesSchema),
      requiredDocs: InclusionOfProductsDocsSchema,
    }),
  })

export const inclusionOfInsecticideCO_OTHERS = inclusionOfInsecticideSchema.extend({
  inclusionOfInsecticideInPC: z.object({
    proposedProducts: z.array(amendmentPesticidesSchema),
    requiredDocs: InclusionOfProductsDocsSchema,
  }).refine((data) => {
    const hasCoMarketing = data.proposedProducts.some(product =>
      product.manufacturedBy.includes('Co-Marketing')
    );
    const docs = data.requiredDocs;
    if (hasCoMarketing) {
      return docs.comarketingEndorsement && docs.comarketingEndorsement.length > 0 &&
        docs.marketingAgreement && docs.marketingAgreement.length > 0;
    }
    return true;
  }, {
    message: 'Co-Marketing Endorsement and Marketing Agreement are required when Co-Marketing is selected.',
    path: ['requiredDocs'],
  }),
});


export const deletionRequiredDocs = z.object({
  requestLetter: fileValidation()
})

export const deletionPesticides = z.object({
  manufactureUnit: dropDownValidation('Manufacture unit'),
  indexesToDelete: z.array(z.number()).optional(),
  nameOfInsecticides: multiSelectValidation('insecticide'),
});

export const deletionOfInsecticidesSchema = z.object({
  deletionOfInsecticideInPC: z.object({
    deletedInsecticides: z.array(deletionPesticides),
  }),
  requiredDocs: deletionRequiredDocs
});

export const RequiredDocumentsForMarketerSchema = z.object({
  manufacturingLicenseWithNOC: fileValidation(),
  letterRequesting: fileValidation(),
  copyOfPreviousMarketing: fileValidation(),
  copyOfNewMarketing: fileValidation(),
  affidavit: fileValidation(),
  newSpecimen: fileValidation(),
  requestLetter: fileValidation(),
  undertaking: fileValidation(),
  letterStating: fileValidation(),
  printedLabels: fileValidation(),
  monthlySale: fileValidation(),
  nonOffenseDeclaration: fileValidation(),
});

const RequiredDocsForSaleStockPointSchema = z.object({
  copyOfPrevious: fileValidation(),
  letterRequesting: fileValidation(),
  copyOfPesticide: fileValidation(),
  copiesOfPCs: fileValidation(),
});

export const inclusionOfDistributorsPrincipalCertificateSchema = z.object({
  inclusionOfDistributorsPrincipalCertificate: z.object({
    proposedDistributors: z.array(distributorsSchema),
    requiredDocs: RequiredDocsForSaleStockPointSchema,
  }),
});

export const deletionOfDistributorsPrincipalCertificateSchema = z.object({
  deletionOfDistributorsPrincipalCertificate: z.object({
    indexesToDelete: z.array(z.number()),
    chooseDistributors: multiSelectValidation('Distributors'),
    requiredDocs: z.object({
      requestLetter: fileValidation()
    })
  }),
});

export const pesticidesDetailsSchema = z.object({
  marketerPesticides: multiSelectValidation('Pesticides'),
  tradeName: nameValidation('Trade Name'),
});

export const pesticidesDetailsSchemaForInclusionOfMarketers = z.object({
  marketerPesticides: dropDownValidation('Pesticides'),
  tradeName: nameValidation('Trade Name'),
});

export const marketersSchema = z
  .object({
    marketerName: nameValidation('Marketer Name'),
    marketerFirmAddress: nameValidation('Marketer Firm Address'),
    marketerValidity: dropDownValidation('validity'),
    marketerValidUpto: z.any().optional(),
    selectedMarketerPesticides: z.array(pesticidesDetailsSchemaForInclusionOfMarketers),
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

export const manufactureUnitMarketersSchema = z.object({
  manufactureUnit: dropDownValidation('Manufacture unit'),
  marketerDetails: z.array(marketersSchema),
});

export const inclusionOfMarketerSchema = z.object({
  inclusionOfMarketers: z.object({
    proposedMarketers: z.array(manufactureUnitMarketersSchema),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      copyOfLicense: fileValidation(),
      marketingEndorsement: fileValidation(),
      marketingAgreement: fileValidation(),
      pesticideLicence: fileValidation(),
      labelsOfOtherMarketers: fileValidation(),
    })
  }),
});

export const deletionOfMarketersSchema = z.object({
  deletionOfMarketers: z.object({
    proposedDeletionMarketers: z.array(
      z.object({
        marketersIndex: multiSelectValidation('Marketers'),
        manufactureUnit: dropDownValidation('Manufacture Unit'),
      }),
    ),
    requiredDocs: z.object({
      requestLetter: fileValidation()
    })

  }),
});

export const marketerPesticidesSchema = z.object({
  marketerName: dropDownValidation('Name of Marketer'),
  pesticidesDetails: z.array(pesticidesDetailsSchema),
  unitName: z.any().optional(),
  unitLicense: z.any().optional(),
});

export const inclusionOfMarketerPesticidesSchema = z.object({
  inclusionOfMarketerPesticides: z.object({
    proposedMarketerPesticides: z.array(marketerPesticidesSchema),
  }),
});

export const deletionOfMarketerPesticidesSchema = z.object({
  deletionOfMarketerPesticides: z.object({
    proposedMarketersData: z.array(
      z.object({
        marketerIndex: dropDownValidation('Marketer'),
        pesticidesIndex: multiSelectValidation('Pesticides'),
      }),
    ),
    requiredDocs: deletionRequiredDocs
  }),
});

export const firmNameAmendmentSchema = z.object({
  existingFirmName: dropDownValidation('Firm Name'),
  proposedFirmName: nameValidation('Firm Name'),
  proposedFirmAddress: nameValidation('Firm Address'),
});

export const changeOfFirmNamesSchema = z.object({
  changeOfFirmName: z.object({
    firmNameDetails: z.array(firmNameAmendmentSchema),
    requiredDocs: deletionRequiredDocs
  })
});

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
  specimenSignature: fileValidation(),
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

// export const inclusionOfNewManufactureunitSchema = z.object({
//   inclusionOfNewManufactureUnit: z.object({
//     manufactureUnitCategory: dropDownValidation('Manufacture Unit Type'),
//     proposedManufactureUnit: z.object({
//       firmName: nameValidation('Firm Name'),
//       firmStatus: nameValidation('Firm Status'),
//       name: nameValidation('Name'),
//       address: nameValidation('Address'),
//       licenseNo: licenseNumberValidation(),
//       dateofIssue: dateValidation('Date of Issue'),
//       validity: nameValidation('Validity'),
//       validUpto: z.any().optional(),
//       licenseAuthority: nameValidation('License authority'),
//       licenseAuthorityAddress: nameValidation('License authority address'),

//       pesticides: z.array(pesticideMarketingSchema),
//     }),
//     proposedChemistQualification: z.array(
//       z.object({
//         name: z.string()
//           .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Name is required'),
//         fatherName: z.string()
//           .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
//         designation: z.string()
//           .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Designation is required'),
//         qualification: z.string()
//           .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` }).min(1, 'Qualification is required'),
//         experience: z.string()
//           .regex(/^[^=/+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` }).min(1, 'Experience is required'),
//         age: z.number().optional(),
//         mobileNumber: mobileNumberValidation(),
//         postalAddress: nameValidation('Postal Address'),
//         aadhaar: AadharNumberValidation()
//       }),
//     ),
//     requiredDocs: z.object({
//       ownCoMarketingDocs: ownCoMarketingDocsSchema.optional(),
//       coMarketingDocs: coMarketingDocsSchema.optional()
//     }),
//   }).refine(
//     (data) => {
//       if (data.proposedManufactureUnit.validity === 'date') {
//         return data.proposedManufactureUnit.validUpto !== undefined;
//       }
//       return true;
//     },
//     {
//       message: "Valid Upto is required when Validity is 'date'",
//       path: ['validUpto'],
//     },
//   ).refine(
//     (data) => {
//       const requiresCoMarketing = data.manufactureUnitCategory === 'own-and-comarketing(co-marketing)' ||
//         data.manufactureUnitCategory === 'own-and-comarketing(other-marketing)';
//       if (requiresCoMarketing) {
//         return data.requiredDocs.coMarketingDocs !== undefined;
//       }
//       return true;
//     },
//     {
//       message: "Co-marketing documents are required for this manufacture type",
//       path: ['requiredDocs', 'coMarketingDocs'],
//     },
//   ).refine(
//     (data) => {
//       const isCoMarketing = data.manufactureUnitCategory === 'own-and-comarketing(co-marketing)' ||
//         data.manufactureUnitCategory === 'own-and-comarketing(other-marketing)';
//       if (!isCoMarketing) {
//         return !!data.requiredDocs.ownCoMarketingDocs;
//       }
//       return true;
//     },
//     {
//       message: "Required documents are missing",
//       path: ['requiredDocs', 'ownCoMarketingDocs'],
//     }
//   ),
// })

export const inclusionOfNewManufactureunitSchema = z.object({
  inclusionOfNewManufactureUnit: z
    .object({
      manufactureUnitCategory: dropDownValidation('Manufacture Unit Type'),

      proposedManufactureUnit: z.object({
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
        pesticides: z.array(pesticideMarketingSchema),
      }),

      proposedChemistQualification: z.array(
        z.object({
          name: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .min(1, 'Name is required'),

          fatherName: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .optional(),

          designation: z.string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .min(1, 'Designation is required'),

          qualification: z.string()
            .regex(/^[^=+\-@*]*$/, { message: `cannot contain  =, +, -, @, or * ` })
            .min(1, 'Qualification is required'),

          experience: z.string()
            .regex(/^[^=/+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * ` })
            .min(1, 'Experience is required'),

          age: z.number().optional(),
          mobileNumber: mobileNumberValidation(),
          postalAddress: nameValidation('Postal Address'),
          aadhaar: AadharNumberValidation(),
        }),
      ),

      // 🔥 BOTH OPTIONAL AT BASE LEVEL
      requiredDocs: z.object({
        ownCoMarketingDocs: ownCoMarketingDocsSchema.optional(),
        coMarketingDocs: coMarketingDocsSchema.optional(),
      }),
    })

    // ✅ VALID UPTO CONDITIONAL
    .superRefine((data, ctx) => {
      if (
        data.proposedManufactureUnit.validity === 'date' &&
        !data.proposedManufactureUnit.validUpto
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Valid Upto is required when Validity is 'date'",
          path: ['proposedManufactureUnit', 'validUpto'],
        });
      }
    })

    // ✅ DOCUMENT CONDITIONAL VALIDATION
    .superRefine((data, ctx) => {
      const category = data.manufactureUnitCategory;

      const isCoMarketing =
        category === 'own-and-comarketing(co-marketing)' ||
        category === 'own-and-comarketing(other-marketing)';

      // If Co-Marketing selected → require coMarketingDocs
      if (isCoMarketing) {
        if (!data.requiredDocs?.coMarketingDocs) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Co-marketing documents are required',
            path: ['requiredDocs', 'coMarketingDocs'],
          });
        }
      }

      // If NOT Co-Marketing → require ownCoMarketingDocs
      if (!isCoMarketing) {
        if (!data.requiredDocs?.ownCoMarketingDocs) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Own unit documents are required',
            path: ['requiredDocs', 'ownCoMarketingDocs'],
          });
        }
      }
    }),
});
