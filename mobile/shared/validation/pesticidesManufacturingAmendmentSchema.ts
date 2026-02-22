import {
  AadharNumberValidation,
  addressValidation,
  ageValidation,
  booleanValidation,
  dateValidation,
  dropDownValidation,
  emailValidation,
  EncryptedAadhaarValidation,
  fileValidation,
  mobileNumberValidation,
  multiSelectValidation,
  multiSelectforNumberValidation,
  nameValidation,
  singleFileValidationSchema,
  nameValidationWithChars,
  cibNumberValidation,
  AppcbDetailsSchema,
  normalNameValidation,
  qualificationValidation,
  experienceValidation,
} from './validation-schema';
import { appcbConsentCapacitySchema, operatorTrainingDetailsSchema, techincalsappcbEstablishment, technicalsappcboperationsSchemas } from './pesticides-schemas';
import { z } from 'zod';

export const pesticideManufacturingAmendmentSchema = z.object({
  firmType: dropDownValidation('Amendment Type'),
});

export const inclusionOfStorageStockPointSchema = z.object({
  inclusionOfStorageStockPoint: z.object({
    proposedStorageAddress: z.array(addressValidation(true, true, true, true, false, true)),
    requiredDocs: z.object({
      ownershipCertificate: fileValidation(),
      proposedStorageStock: fileValidation(),
      copyOfLicense: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});

export const deletionOfStorageStockPointSchema = z.object({
  deletionOfStorageStockPoint: z.object({
    indexesOfStorageAddressToBeDeleted: z.array(z.number()).optional(),
    requiredDocs: z.object({
      ownershipCertificate: fileValidation(),
      proposedStorageStock: fileValidation(),
      copyOfLicense: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});
const QualificationDetailsSchem = z.object({
  name: nameValidation('Name'),
  designation: nameValidation('Designation'),
  qualification: qualificationValidation('Qualification'),
  experience: experienceValidation('Experience'),
});
export const inclusionOfResponsibleAndLegalPersonSchema = z.object({
  inclusionOfResponsibleAndLegalPerson: z.object({
    responsibleFor: z
      .enum(['legalAndDayToDay', 'both'])
      .nullable()
      .transform((val) => val ?? undefined)
      .refine((val) => !!val, {
        message: 'Please select the type of responsible person.',
      }),
    proposedResponsibleAndLegalPerson: z.array(QualificationDetailsSchem),
    requiredDocs: z.object({
      copyOfAuthorisationLetter: fileValidation(),
      copyOfManufacturingLicense: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});

export const changeOfFirmNameOrPremisesSchema = z.object({
  changeOfFirmNameOrPremises: z.object({
    proposedFirmName: nameValidation("Firm Name"),
    proposedManufacturingAddress: addressValidation(true, true, false, true, false, true),
    requiredDocs: z.object({
      requestLetter: fileValidation(),
      copyOfLicense: fileValidation(),
      chemistAffidavit: fileValidation(),
      certificateOfIndustries: fileValidation(),
      appcbOrder: fileValidation(),
      doctorLetter: fileValidation(),
    })
  }),
});
export const changeOfFirmNameOrPremisesPCOSchema = z.object({
  changeOfFirmNameOrPremises: z.object({
    proposedFirmName: nameValidation("Firm Name"),
    proposedManufacturingAddress: addressValidation(true, true, false, true, false, true),
    requiredDocs: z.object({
      certificateOfIncorporation: fileValidation(),
      ownershipCertificate: fileValidation(),
      copyOfGST: fileValidation(),
      copyOfPAN: fileValidation(),
      copyOfLicense: fileValidation()
    })
  }),
});

const CibrcDetailsSchema = z.object({
  name: normalNameValidation('Name of the Pesticides/Insectides'),

  registrationNo: cibNumberValidation('Registration Number'),

  validityType: normalNameValidation('Validity date'),
  validity: z.any().optional(),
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

export const inclusionOfInsecticidePesticideFormulationSchema = z.object({
  inclusionOfPesticide: z.object({
    proposedPesticideFormulation: z.array(CibrcDetailsSchema),
    existingManufacturing: booleanValidation(
      'This field is required. Please indicate if the company name/address has changed.',
    ),
    requiredDocs: z.object({
      copyOfManufacturingLicense: z.array(singleFileValidationSchema(true)),
      copyOfFormII: z.array(singleFileValidationSchema(true)),
      requestLetter: z.array(singleFileValidationSchema(true)),
      attestedCopiesOfCIBRC: z.array(singleFileValidationSchema(true)),
      consentLetter: z.array(singleFileValidationSchema(true)),
      authorizationLetter: z.array(singleFileValidationSchema(true)),
      affidavit: z.array(singleFileValidationSchema(true)),
      undertakingOfMD: z.array(singleFileValidationSchema(true)),
      additionalFactory: z.array(singleFileValidationSchema(false)).optional(),
      changeOfCompany: z.array(singleFileValidationSchema(false)).optional(),
    }),
  }).superRefine((data, ctx) => {
    if (data.existingManufacturing) {
      // If existingManufacturing is true, require additionalFactory
      if (!data.requiredDocs.additionalFactory || data.requiredDocs.additionalFactory.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Additional Factory documents are required when existing manufacturing is selected.',
          path: ['requiredDocs', 'additionalFactory'],
        });
      }
      // If existingManufacturing is true, require changeOfCompany
      if (!data.requiredDocs.changeOfCompany || data.requiredDocs.changeOfCompany.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Change of Company documents are required when existing manufacturing is selected.',
          path: ['requiredDocs', 'changeOfCompany'],
        });
      }
    }
    // If false, no additional validation needed (fields are optional)
  }),
});

export const updationOfPCBConsentFormulationSchema = z.object({
  updationOfPCBConsentFormulation: z.object({
    proposedappcbDetails: appcbConsentCapacitySchema,
    requiredDocs: z.object({
      manufacturingLicense: fileValidation(),
      copyOfNewPCBConsentOrder: fileValidation(),
      copyOfPreviousPCBConsentOrder: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});

export const updationOfPCBConsentTechnicalsSchema = z.object({
  updationOfPCBConsentTechnicals: z.object({
    proposedappcbEstablishment:
      techincalsappcbEstablishment,
    proposedappcbOperations: z.array(
      z.object({
        dropDownPCB: nameValidationWithChars("dropDownPCB"),
        proposedOperations:
          technicalsappcboperationsSchemas,
      })
    ),
    requiredDocs: z.object({
      manufacturingLicense: fileValidation(),
      copyOfNewPCBConsentOrder: fileValidation(),
      copyOfPreviousPCBConsentOrder: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});

export const deletionOfInsecticidePesticideFormulationSchema = z.object({
  deletionOfPesticide: z.object({
    existedPesticideFormulation: multiSelectValidation('cibrcDetails'),
    existingManufacturing: booleanValidation('existingManufacturing'),
    requiredDocs: z.object({
      copyOfManufacturingLicense: z.array(singleFileValidationSchema(true)),
      copyOfFormII: z.array(singleFileValidationSchema(true)),
      requestLetter: z.array(singleFileValidationSchema(true)),
      attestedCopiesOfCIBRC: z.array(singleFileValidationSchema(true)),
      consentLetter: z.array(singleFileValidationSchema(true)),
      authorizationLetter: z.array(singleFileValidationSchema(true)),
      affidavit: z.array(singleFileValidationSchema(true)),
      undertakingOfMD: z.array(singleFileValidationSchema(true)),
      additionalFactory: z.array(singleFileValidationSchema(true)),
      changeOfCompany: z.array(singleFileValidationSchema(true)),
    }),
  }),
});

export const InclusionOfOperatorSchema = z.object({
  inclusionOfOperator: z.object({
    proposedOperator: z.array(
      z.object({
        nameOfOperator: nameValidation('Operator Name'),
        nameOfTraining: nameValidation('Name of Training'),
        durationOfTraining: nameValidation('Duration of Training'),
        certificateAwardedDate: dateValidation('Certificate Awarded Date'),
        designation: nameValidation('Designation'),
        qualification: nameValidation('Qualification'),
        copyOfAcademicCertificate: singleFileValidationSchema(true),
        fumigationRegistrationCertificate: fileValidation(),
        copyOfRecognitionCertificate: fileValidation(),
        nameOfInsecticide: nameValidation('Name of Insecticide'),
      }),
    ),
  }),
});

export const qualificationSchema = z.object({
  name: nameValidation('name'),
  designation: nameValidation('designation'),
  qualification: nameValidation('qualification'),
  experience: nameValidation('experience'),
  isQualified: booleanValidation('isQualified'),
});
export const QualificationDetailsSchema = z.object({
  name: nameValidation('Name'),
  designation: nameValidation('Designation'),
  experience: nameValidation('Experience'),
  qualification: nameValidation('Qualification'),
  qualificationDocs: singleFileValidationSchema(true, 'Qualification document is required.'),
});

export const ChemistDocs = z.object({
  photo: singleFileValidationSchema(true, 'Chemist Photo is required'),
  aadhar: singleFileValidationSchema(true, 'Aadhar is required'),
  bioData: singleFileValidationSchema(true, 'Biodata is required'),
  qualificationDoc: singleFileValidationSchema(true, 'Qualification Document is required'),
  authorizationLetter: singleFileValidationSchema(
    true,
    'Authorization Letter Document is required',
  ),
  affidavitChemist: singleFileValidationSchema(true, 'Affidavit Chemist Document is required'),
  // requestLetter: fileValidation(),
});

export const ChemistSchema = QualificationDetailsSchema.extend({
  isQualified: booleanValidation('Qualified'),
  chemistDocs: ChemistDocs,
  qualificationDocs: singleFileValidationSchema(false).optional(),
});

export const inclusionOfChemistSchema = z.object({
  inclusionOfChemist: z.object({
    chemistDetails: z.array(ChemistSchema),
    requestLetter: fileValidation()
  }),
});

export const deletionOfChemistSchema = z.object({
  deletionOfChemist: z.object({
    indexesOfChemistToBeDeleted: z.array(z.number()).optional(),
    existingChemist: z.array(
      z.object({
        dropDownName: nameValidation('Chemist name'),
        name: nameValidation('Name'),
        designation: nameValidation('Designation'),
        experience: nameValidation('Experience'),
        qualification: nameValidation('Qualification'),
        chemistDocs: z.object({
          photo: singleFileValidationSchema(true, 'Chemist Photo is required'),
          aadhar: singleFileValidationSchema(true, 'Aadhar is required'),
          bioData: singleFileValidationSchema(true, 'Biodata is required'),
          qualificationDoc: singleFileValidationSchema(true, 'Qualification Document is required'),
          authorizationLetter: singleFileValidationSchema(
            true,
            'authorizationLetter Document is required',
          ),
          affidavitChemist: singleFileValidationSchema(
            true,
            'affidavitChemist Document is required',
          ),
          requestLetter: fileValidation(),
        }),
      }),
    ),
  }),
});

export const inclusionOfMarketersDocs = z.object({
  requestLetter: fileValidation(),
  copyOfLicense: fileValidation(),
  marketingEndorsement: fileValidation(),
  marketingAgreement: fileValidation(),
});


export const deletionOfResponsibleAndLegalPersonSchema = z.object({
  deletionOfResponsibleAndLegalPerson: z.object({
    existedPersonResponsiblePerson: z.object({
      nameOfPerson: nameValidation('name of person'),
      designation: nameValidation('designation'),
      qualification: nameValidation('qualification'),
      experience: nameValidation('experience'),
    }),
    requiredDocs: z.object({
      copyOfAuthorisationLetter: fileValidation(),
      copyOfManufacturingLicense: fileValidation(),
    }),
  }),
});

export const deletionOfResponsiblePersonSchema = z.object({
  deletionOfResponsibleAndLegalPerson: z.object({
    indexesOfResponsiblePersonToBeDeleted: z.array(z.number()).optional(),
    existedPersonResponsiblePerson: z.array(
      z.object({
        dropDownName: nameValidation('drop down name'),
        copyOfAuthorisationLetter: fileValidation(),
      }),
    ),
    requiredDocs: z.object({
      copyOfAuthorisationLetter: fileValidation(),
      copyOfManufacturingLicense: fileValidation(),
      requestLetter: fileValidation(),
    }),
  }),
});

// Accept either a single file object or an array of them
export const singleOrArrayFileSchema = (required: boolean = false, message?: string) =>
  z
    .union([
      singleFileValidationSchema(required, message),
      z.array(singleFileValidationSchema(required, message)),
    ])
    .refine(
      (val) => {
        const files = Array.isArray(val) ? val : [val];
        return !required || files.some((f) => (f && !!f.url) || (f && !!f.file));
      },
      {
        message: message || 'Upload a file. This is a required field',
        path: [],
      },
    )
    .transform((val) => (Array.isArray(val) ? val : [val]));

export const inclusionOfMarketerLicenseSchema = z.object({
  inclusionOfMarketerLicense: z.object({
    proposedMarketerDetails: z.array(
      z.object({
        nameOfMarketer: nameValidation('Name of marketer'),
        marketerAddress: z.object({
          doorNo: z
            .string()
            .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
            .min(1, 'Door number is required'),
          location: z
            .string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
            .min(1, 'Location is required'),
          district: z
            .string()
            .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
            .min(1, 'District is required'),
          pinCode: z
            .string()
            .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
            .min(1, 'Pin code is required'),

        }),
        validUpto: dateValidation('Validity'),
        marketerPesticides: multiSelectValidation('Pesticides'),
      }),
    ),
    requiredDocs: inclusionOfMarketersDocs
  }),
});

export const deletionOfMarketerLicenseSchema = z.object({
  deletionOfMarketerLicense: z.object({
    marketerNameIndex: multiSelectforNumberValidation('Marketer Name'),
    requestLetter: fileValidation(),
  })
})

export const ChangeOfInsecticideFirmNameSchema = z.object({
  changeOfFirmName: z.object({
    proposedFirmDetails: z.object({
      firmName: nameValidation('Firm Name'),
      address: addressValidation(true, true, false, true, false, true),
    }),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
});

export const changeOfOwnershipSchema = z.object({
  changeOfOwnership: z.object({
    proposedOwnerShipDetails: z.object({
      firmName: nameValidation('Retail Name'),
      concernName: nameValidation('Dealer Name'),
      dealerType: nameValidation('Dealer Type'),
      concernAdharNumber: EncryptedAadhaarValidation(),
      address: addressValidation(true, true, false, true, false, true),
    }),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      autherizationDocument: fileValidation(),
    }),
  }),
});

export const extensionofRentalagreementSchema = z.object({
  extensionofRentalagreement: z.object({
    requiredDocs: z.object({
      copyOfRentalAgreement: fileValidation(),
      originalLicense: fileValidation(),
    }),
    addressType: z.enum(['SALE_POINT', 'GODOWN', 'BOTH'], {
      required_error: "Select a validity extension option to continue.",
      invalid_type_error: "Select a validity extension option to continue.",
    }),
    salePointExtension: z.object({
      leaseDate: z.any().optional(),
    }).optional(),
    godownExtension: z.array(z.object({
      godownIndex: z.number({ required_error: 'Please select a godown address' }),
      leaseDate: z.any().optional(),
    })).optional(),
  }).superRefine((data, ctx) => {
    // Validate Sale Point
    if (data.addressType === 'SALE_POINT' || data.addressType === 'BOTH') {
      if (!data.salePointExtension?.leaseDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'New lease date is required for sale point address.',
          path: ['salePointExtension', 'leaseDate'],
        });
      }
    }

    // Validate Godown
    if (data.addressType === 'GODOWN' || data.addressType === 'BOTH') {
      if (!data.godownExtension || data.godownExtension.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one godown extension is required.',
          path: ['godownExtension'],
        });
      } else {
        // Validate individual godown entries if they exist
        data.godownExtension.forEach((g, index) => {
          if (!g.leaseDate) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Lease Date is required",
              path: ['godownExtension', index, 'leaseDate'],
            });
          }
        });
      }
    }
  }),
});
export const CancellationAndSurrenderOfLicenseSchema = z.object({
  cancellationAndSurrenderOfLicense: z.object({
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      originalLicense: fileValidation(),
    }),
  }),
});

export const ChangeOfSalePointSchema = z.object({
  changeOfSalePoint: z.object({
    proposedSalePointAddress: z.object({
      address: addressValidation(true, true, false, true, false, true),
      residentailAdress: booleanValidation('Residentail address'),
      foodArticle: booleanValidation('Food of Articles'),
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
        message: 'Rental Agreement Date is required',
        path: ['leaseDate'],
      }
    ),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
});

export const DeletionOfSalePointSchema = z.object({
  deletionOfSalePoint: z.object({
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
});

export const GodDownSchema = z.object({
  additionOfGodown: z.object({
    godownAddress: z
      .array(
        z.object({
          address: addressValidation(true, true, false, true, false, true),
          isAddressInResidentialArea: booleanValidation("This field"),
          isFoodArticalsStored: booleanValidation("This field"),
          goDownType: nameValidation("Type of godown is required"),
          goDownleaseDate: z.any().optional(),
        })
      )
      .superRefine((array, ctx) => {
        array.forEach((item, index) => {
          if (item.goDownType === "LEASE" && !item.goDownleaseDate) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Rental Agreement Date is required for leased godowns",
              path: [index, "goDownleaseDate"],
            });
          }
        });
      }),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
});

export const DeletionOfGodownSchema = z.object({
  deletionOfGodown: z.object({
    indexesOfGodownToBeDeleted: z.array(z.number()).optional(),
    existingGodownAdress: multiSelectValidation('choose the godown'),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
});

const requiredDocsSchemaforInclusion = (alp?: boolean, mbr?: boolean) =>
  z.object({
    requestLetter: fileValidation(),
    manufacturingLicense: fileValidation(),
    formII: fileValidation(),

    fumigationALP: alp ? fileValidation() : fileValidation().optional(),
    accrediationALP: alp ? fileValidation() : fileValidation().optional(),

    fumigationMBR: mbr ? fileValidation() : fileValidation().optional(),
    accrediationMBR: mbr ? fileValidation() : fileValidation().optional(),

    educational: fileValidation(),
    invoice: fileValidation(),
    accessories: fileValidation(),
  });

const requiredDocsSchema = z.object({ copyOfPrincipal: fileValidation(), pcOperations: fileValidation(), fumigationEquip: fileValidation(), });

const methylBromideSchema = z.object({
  nameOfInsecticides: z.literal('Methyl Bromide'),
  requiredDocs: requiredDocsSchemaforInclusion(false, true),
  proposedMethylBromide: z.object({
    nameOfInsecticide: nameValidation('Name of the Insecticide Formulation'),
    nameOfManufacturer: nameValidation('Name of the Manufacturer/Importer'),
    CIBNumber: nameValidation('CIB & RC Number'),
    principalCertificateNumber: nameValidation('Principal Certificate Number'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    uploadDoc: singleFileValidationSchema(true, 'Please upload a related document'),
  }),
  operatorTrainingDetails: z.array(operatorTrainingDetailsSchema),
});

const aluminumPhosphineSchema = z.object({
  nameOfInsecticides: z.literal('Aluminium Phosphide'),
  requiredDocs: requiredDocsSchemaforInclusion(true, false),
  proposedAluminumPhosphine: z.object({
    nameOfInsecticide: nameValidation('Name of the Insecticide Formulation'),
    nameOfManufacturer: nameValidation('Name of the Manufacturer/Importer'),
    CIBNumber: nameValidation('CIB & RC Number'),
    principalCertificateNumber: nameValidation('Principal Certificate Number'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    uploadDoc: singleFileValidationSchema(true, 'Please upload a related document'),
  }),
  operatorTrainingDetails: z.array(operatorTrainingDetailsSchema),
});

export const InclusionOfInsecticidesSchema = z.discriminatedUnion('nameOfInsecticides', [
  methylBromideSchema,
  aluminumPhosphineSchema,
]);

export const InclusionOrDeletionOfInsecticidesSchema = z.object({
  inclusionOfInsecticides: InclusionOfInsecticidesSchema,
});

export const DeletionOfInsecticidesSchema = z.object({
  DeletionOfInsecticides: z.object({
    nameOfInsecticides: multiSelectValidation('Choose particular of the insecticide'),
    requiredDocs: requiredDocsSchema,
  }),
});
export const DeletionOfOperatorsSchema = z.object({
  deletionOfOperator: z.object({
    nameOfOperator: multiSelectValidation('Choose particular of the operator'),
    requiredDocs: z.object({
      copyOfAcademicCertificate: fileValidation(),
      fumigationRegistrationCertificate: fileValidation(),
      copyOfRecognitionCertificate: fileValidation(),
    }),
  }),
});

export const UpdateOfPesticideValiditySchema = z.object({
  updateOfPesticideValidity: z.object({
    pesticideDetails: z.array(
      z.object({
        dropDownValue: dropDownValidation('Name of the Insecticide Formulation'),
        newValidity: dateValidation('Date of validity'),
      }),
    ),
    requiredDocs: z.object({
      copyOfPrincipal: fileValidation(),
      accreditationCertificate: fileValidation(),
      registrationCertificate: fileValidation(),
    }),
  }),
});

const responsiblePersonSchema = z.object({
  name: nameValidation('Full Name'),
  age: ageValidation(),
  aadharNumber: AadharNumberValidation(),
  designation: nameValidation('Designation'),
  mobileNumber: mobileNumberValidation(),
  qualification: nameValidation('Qualification'),
  email: emailValidation(),
});

const proposedPersonSchema = z.object({
  responsiblePerson: responsiblePersonSchema,
  isSameAsPresentAddress: booleanValidation('Same as present address').optional(),
  presentAddress: addressValidation(false, true, false, true, false, true),
  permanantAddress: addressValidation(false, true, false, true, false, true),
  qualificationCertificate: fileValidation(),
  applicantPhoto: singleFileValidationSchema(true, 'photo is required'),
});

const TechnicalPersonRequiredDocsSchema = z.object({
  formII: fileValidation(),
  affidivateFirm: fileValidation(),
  bioDataOfPerson: fileValidation(),
});

export const ChangeOfTechnicalPersonSchema = z.object({
  changeOfResponsiblePerson: z
    .object({
      proposedPerson: z.array(proposedPersonSchema),
      requiredDocs: TechnicalPersonRequiredDocsSchema,
    })
    .extend({
      indexesOfPersonToBeChanged: z.array(z.number()).optional(),
    }),
});

export const inclusionOfTechnicalPersonSchema = z.object({
  inclusionOfResponsiblePerson: z.object({
    proposedPerson: z.array(proposedPersonSchema),
    requiredDocs: TechnicalPersonRequiredDocsSchema,
  }),
});

export const RentalAgreementSchema = z.object({
  rentalAgreement: z.object({
    requiredDocs: z.object({
      rentalAgreement: fileValidation(),
      gst: fileValidation(),
      licenseCopy: fileValidation(),
    }),
  }),
});
export const DuplicateLicenseSchema = z.object({
  duplicateLicense: z.object({
    requiredDocs: z.object({
      representationOfDealer: fileValidation(),
      inspectionReport: fileValidation(),
      gst: fileValidation(),
      photos: fileValidation(),
    }),
  }),
});

export const SurrenderSchema = z.object({
  cancellationOfLicense: z.object({
    requiredDocs: z.object({
      licenseCopy: fileValidation(),
      inspectionReport: fileValidation(),
    }),
  }),
});
export const PestControlSchema = z.object({
  pestControl: z.object({
    requiredDocs: z.object({
      licenseCopy: fileValidation(),
      gst: fileValidation(),
      photos: fileValidation(),
      aadharCard: fileValidation(),
      responsiblePerson: fileValidation(),
      rentalAgreement: fileValidation(),
      bachelorOfScience: fileValidation(),
    }),
  }),
});

export const GodownAgreementSchema = z.object({
  inclusionOfGodown: z.object({
    godownDetails: z.array(addressValidation(true, true, false, true, false, true)),
    requiredDocs: z.object({
      rentalAgreement: fileValidation(),
      gst: fileValidation(),
      licenseCopy: fileValidation(),
    }),
  }),
});

export const HouseHoldTechnicalSchema = z.object({
  changeOfTechnicalPerson: z.object({
    operatorDetails: z.array(
      z.object({
        dropDownName: z.string().min(1, 'Please select the operator.'),
        index: z.number().optional(),
        proposedOperatorDetails: z.object({
          nameOfOperator: nameValidation('Name of the operator'),
          nameOfTrainig: nameValidation('Name of training'),
          durationOfTraining: nameValidation('Duration of training'),
          certificateAwardedDate: dateValidation('Certificate Awarded Date'),
          operatorPhoto: singleFileValidationSchema(true),
          operatorTrainingDetailsDocs: z.object({
            trainingCertificate: fileValidation(),
            bioDataCertificate: fileValidation(),
            appointmentLetter: fileValidation(),
            affidavitOperatorDoc: fileValidation(),
            adhaar: fileValidation(),
          }),
        }),
      }),
    ),
    requiredDocs: z.object({
      underTakingTechnicalPerson: fileValidation(),
      responsiblePerson: fileValidation(),
      inspectionReport: fileValidation(),
      copyOfLicense: fileValidation(),
    }),
  }),
});

export const HouseHoldResponsiblePersonSchema = z.object({
  changeOfResponsibleperson: z.object({
    responsiblePersonDetails: z.object({
      responsiblePerson: z.object({
        nameOfPerson: nameValidation('Name of the person'),
        age: ageValidation(),
        ownerShipType: nameValidation('Person ownerShipType'),
        qualification: nameValidation('Person qualification'),
        personPhoto: singleFileValidationSchema(true),
        reqDocs: singleFileValidationSchema(true),
        aadharCard: singleFileValidationSchema(true),
        mobileNumber: mobileNumberValidation(),
        aadharNumber: AadharNumberValidation()
      }),
    }),
    requiredDocs: z.object({
      responsiblePersonWillingLetter: fileValidation(),
      declarationOfResponsiblePerson: fileValidation(),
      copyOfLicense: fileValidation(),
      gst: fileValidation(),
    }),
  }),
});
export const numberValidation = (name: string) =>
  z.number({
    required_error: `${name} is required`,
    invalid_type_error: `${name} must be a number`,
  });
export const ChangeOfgodownSchema = z.object({
  changeOfGodwn: z.object({
    indexToBeDeleted: z.any(),
    existingGodownAddress: z
      .string()
      .min(1, { message: 'Select existing godowns' }),
    proposedGodownAddress: z.array(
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
          message: 'Rental Agreement Date is required',
          path: ['goDownleaseDate'],
        }
      )
    ),
    requiredDocs: z.object({
      formII: fileValidation(),
      affidivateFirm: fileValidation(),
      ownershipDoc: fileValidation(),
    }),
  }),
})

export const InclusionOfTechnicalPersonHouseHoldSchema = z.object({
  inclusionOfTechnicalPerson: z.object({
    proposedOperatorDetails: z.array(
      z.object({
        nameOfOperator: nameValidation('Name of the operator'),
        nameOfTrainig: nameValidation('Name of training'),
        durationOfTraining: nameValidation('Duration of training'),
        certificateAwardedDate: dateValidation('Certificate Awarded Date'),
        operatorPhoto: singleFileValidationSchema(true),
        operatorTrainingDetailsDocs: z.object({
          trainingCertificate: fileValidation(),
          bioDataCertificate: fileValidation(),
          appointmentLetter: fileValidation(),
          affidavitOperatorDoc: fileValidation(),
          adhaar: fileValidation(),
        }),
      })
    ),
    requiredDocs: z.object({
      underTakingTechnicalPerson: fileValidation(),
      responsiblePerson: fileValidation(),
      inspectionReport: fileValidation(),
      copyOfLicense: fileValidation(),
    }),
  }),
});
