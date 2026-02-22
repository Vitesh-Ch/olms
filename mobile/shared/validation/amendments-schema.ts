import { z } from 'zod';
import {
  addressValidation,
  booleanValidation,
  dropDownValidation,
  emailValidation,
  fileValidation,
  nameValidation,
  normalNameValidation,
  responsiblePersonSchema,
  responsiblePersonSchemaForLegacy,
  singleFileValidationSchema,
  dateValidation,
} from './validation-schema';
import {
  nonNotifiedVarietiesSchema,
  notifiedkindFormSchema,
  RandDPersonalDetailsSchemaWEB,
  RandDPersonalFacilitiesSchema,
  GermplasmDetailsSchema,
  SeedMultiplicationFarmSchema,
  DocumentSchemaMobile,
} from './schemas';
import { processingAddressesSchema } from './processingAddressValidationSchema';
import { ProcessingType } from '../interfaces/additionalInterfaces/seedsShared.interface';

export const amendmentDistrictSchema = z.object({
  firmType: dropDownValidation('Amendment Type'),
});

const processingTypeValidation = z
  .nativeEnum(ProcessingType, {
    errorMap: () => ({ message: "Type is required" }),
  })
  .refine(
    (val) => val !== undefined && val !== null,
    { message: "Type is required" }
  );

  const addressSchema = (isRented: boolean) => {
    return z.object({
      doorNo: normalNameValidation('Door Number'),
      location: normalNameValidation('Street / Area / Location'),
      vtc: normalNameValidation('Village / Town / City'),
      mmc: normalNameValidation('Mandal / Muncipality'),
      district: normalNameValidation('District'),
      pinCode: normalNameValidation('Pin Code'),
      coordinates: normalNameValidation('Coordinates'),
      subDivision: normalNameValidation('Subdivision'),
      processingType: processingTypeValidation,
      dateOfProcessing: isRented
        ? dateValidation('Date of Processing')
        : z.any().optional(),
    });
  };
  
export const inclusionOfStorageUnitSchema = (isRented: boolean) => z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfStorageUnit: z.object({
    storageAddresses: z.array(addressSchema(isRented)),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      latestFormD: fileValidation(),
      selfCertifiedNonConvictionCertificate: fileValidation(),
      validLeaseNonJudicialStamp: fileValidation(),
      detailsOfProcessing: fileValidation(),
      otherRelevantDocuments: fileValidation(true),
    }),
  }),
});

export const inclusionOfProcessingUnitSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfProcessingUnit: z.object({
    addresses: z.array(processingAddressesSchema),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      latestFormD: fileValidation(),
      leaseAgreementNonJudicialStamp: fileValidation(),
      detailsOfProcessingfacility: fileValidation(),
      selfCertifiedNonConvictionCertificate: fileValidation(),
      otherRelevantDocuments: fileValidation(true),
    }),
  }),
});

export const changeOfFirmNameSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  changeOfFirmName: z.object({
    firmName: dropDownValidation('Firm Name'),
    firmType: dropDownValidation('Firm Type'),
    firmCapacity: dropDownValidation('Firm Capacity'),
    emailID: emailValidation(),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      affidavit: fileValidation(),
      declarationOfManagementChange: fileValidation(),
      certificateOfIncorporation: fileValidation(),
      firmTypeDocuments: fileValidation(),
      selfCertifiedNonConvictionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      otherRelevantDocuments: fileValidation(true),
    }),
  }),
});


export const changeOfFirmSaleAddressSchema = (isRented: boolean) => z.object({
  firmType: dropDownValidation('Firm Type'),
  changeOfFirmSaleAddress: z.object({
    address: addressSchema(isRented),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      affidavit: fileValidation(),
      selfCertified: fileValidation(),
      leaseAgreement: fileValidation(),
      latestFormD: fileValidation(),
      otherDocuments: fileValidation(true),
    }),
  }),
});

export const deletionOfStorageUnitSchema = (length: number) =>
  length <= 1
    ? z.any().optional()
    : z.object({
        firmType: dropDownValidation('Firm Type'),
        deletionOfStorageUnit: z.object({
          addresses: z.array(addressValidation(false, true, false, true, false, true)),
          requiredDocs: z.object({
            requestLetter: fileValidation(),
            originalSeedLicense: fileValidation(),
            validLeaseAgreement: fileValidation(),
            selfDeclarationAuthorized: fileValidation(),
            selfCertifiedNonConvictionCertificate: fileValidation(),
            latestFormD: fileValidation(),
            otherRelevantDocuments: fileValidation(true),
          }),
        }),
      });

export const selectedCropVarietySchema = z.object({
  crop: z.string().min(1, "Crop is required"),
  variety: z.string().min(1, "Variety is required"),
});

export const purchaseOfTheFirmSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  purchaseOfTheFirm: z.object({
    selectedLicense: z.string().min(1, "License selection is required"),
    selectedCropsAndVarieties: z.array(selectedCropVarietySchema).min(1, "At least one crop & variety is required"),
    sourceLicenseData: z.any().optional(),
    requiredDocs: z.object({
      requestLetterOfTheFirm: fileValidation(),
      originalCSLs: fileValidation(),
      registeredDocumentOfMerger: fileValidation(),
      certificateIssuedByRegistrar: fileValidation(),
      transferAgreement: fileValidation(),
      letterOfBindingOver: fileValidation(),
      selfCertifiedNonConvictionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      otherRelevantDocuments: z.array(z.any()).optional(),
    }),
  }),
});

export const requestCancellationOfLicenseSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  requestCancellationOfLicense: z.object({
    requestLetter: fileValidation(),
    originalSeedLicense: fileValidation(),
    nonConvictionCertificate: fileValidation(),
  }),
});

const rAndDFarmSchema = z.object({
  type: dropDownValidation('Type'),
  farmDetails: SeedMultiplicationFarmSchema,
});

export const inclusionOfNonNotifiedVarietiesSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfNonNotifiedVarietiesForSale: z.object({
    nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),
    rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
    rdPersonalFacilities: RandDPersonalFacilitiesSchema,
    rdGermplasmDetails: z.array(GermplasmDetailsSchema),
    rAndDFarm: z.array(rAndDFarmSchema),
    seedTestingLaboratories: booleanValidation('Seed Testing Laboratories'),
    detailedRDFacilitiesDoc: singleFileValidationSchema().optional(),
    // breederDetails: z.array(breederDetailsSchema),
    nonNotifiedRequiredDocuments: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      selfCertified: fileValidation(),
      latestFormD: fileValidation(),
      farmerDetails: fileValidation(),
      seedProductionPlan: fileValidation(),
      otherDocs: fileValidation().optional(),
    }),
  }),
});

export const inclusionOfNotifiedVarietiesSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfNotifiedVarietiesForSale: z.object({
    notifiedKinds: z.array(notifiedkindFormSchema),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      nonConvitionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      districtMarketPlan: fileValidation(),
      seedProductionPlan: fileValidation(),
      purchaseBills: fileValidation(),
      otherDocs: fileValidation().optional(),
    }),
  }),
});


const responsiblePersonValidationSchema = z.array(
  responsiblePersonSchema.refine(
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
      message: 'isOutsideAp is required for LEGAL_MATTERS responsible person type',
      path: ['residentialAddress.isOutsideAp'],
    },
  ),
);

export const changeResponsiblePersonschema = (responsibleFor: string) => z.object({
  firmType: dropDownValidation('Firm Type'),
  changeOfPersonResponsible: z.object({
    responsibleFor: z
        .enum(['legalAndDayToDay', 'both'], {
          required_error: 'Please select the type of responsible person.',
          invalid_type_error: 'Invalid selection.',
        })
        .refine((val) => val !== undefined, {
          message: 'Please select whether Legal & Day-to-Day or Both are the same.',
        }),
    oldPerson: z.array(responsiblePersonSchemaForLegacy),
    newPerson: responsiblePersonValidationSchema,
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      bioDataPerson: responsibleFor === 'legalAndDayToDay' ? fileValidation() : fileValidation(true),
      nomination: responsibleFor === 'legalAndDayToDay' ? fileValidation() : fileValidation(true),
      nonConvitionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      otherRelevantDocuments: fileValidation(true),
      both: responsibleFor === 'both' ? fileValidation() : fileValidation(true),
    }),
  }),
});

export const inclusionOfNewlyImportedVarietiesForSaleSchema = (isSAUDefault?: boolean) => z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfNewlyImportedVarieties: z.object({
    nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema(isSAUDefault)),
    rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
    rdPersonalFacilities: RandDPersonalFacilitiesSchema,
    rdGermplasmDetails: z.array(GermplasmDetailsSchema),
    rAndDFarm: z.array(rAndDFarmSchema),
    seedTestingLaboratories: booleanValidation('Seed Testing Laboratories'),
    detailedRDFacilitiesDoc: singleFileValidationSchema().optional(),
    // breederDetails: z.array(breederDetailsSchema),
    newlyImportedRequiredDocuments: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      selfCertifiedNonConvictionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      seedProductionPlan: fileValidation(),
      marketPlan: fileValidation(),
      foreignCompanyAgreementAndQualityCert: fileValidation(),
      quarantineOrPhytosanitaryCertificate: fileValidation(),
      importPermit: fileValidation(),
      otherRelevantDocuments: fileValidation(true),
    }),
  }),
});

export const changeFirmNameAddressSchema = z.object({
  existedFirmName: nameValidation('Firm name', /^[^=+*]*$/),
  proposedFirmName: nameValidation('Firm name', /^[^=+*]*$/),
  existedManufacturingAddress: addressValidation(),
  proposedManufacturingAddress: addressValidation(),
  requiredDocs: z.object({
    certificateOfIncorporation: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    ownershipCertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfGST: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfPAN: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfLicense: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  }),
});

export const inclusionOfBothVarietiesSchema = z.object({
  firmType: dropDownValidation('Firm Type'),
  inclusionOfBothNotifiedNonNotifiedVarieties: z.object({
    notifiedKinds: z.array(notifiedkindFormSchema),
    nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),
    rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
    rdPersonalFacilities: RandDPersonalFacilitiesSchema,
    rdGermplasmDetails: z.array(GermplasmDetailsSchema),
    rAndDFarm: z.array(rAndDFarmSchema),
    seedTestingLaboratories: booleanValidation('Seed Testing Laboratories'),
    detailedRDFacilitiesDoc: singleFileValidationSchema().optional(),
    // breederDetails: z.array(breederDetailsSchema),
    requiredDocumenetsForBoth: z.object({
      requestLetter: fileValidation(),
      originalSeedLicense: fileValidation(),
      nonConvitionCertificate: fileValidation(),
      latestFormD: fileValidation(),
      purchaseBills: fileValidation(),
      farmerDetails: fileValidation(),
      marketplan: fileValidation(),
      otherDocs: fileValidation().optional(),
    }),
  }),
});
