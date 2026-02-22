import { z } from 'zod';
import { fertiliserApplicationSchema } from './schemas';
import {
  addressValidation,
  ageValidation,
  emailValidation,
  fullnameValidation,
  mobileNumberValidation,
  nameValidation,
  fileValidation,
  multiSelectValidation,
  dateValidation,
  booleanValidation,
  singleFileValidationSchema,
  dropDownValidation,
} from './validation-schema';
import { F2ApplicationType, FertilizerA2Type } from '../utilities/enum/fertilizers';
import { RetailLicenseType } from '../interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { Messages } from '../utilities/messages';

export const FertilizersStepOneFormSchema = z.object({
  applicantDetails: fertiliserApplicationSchema,
  applicantAddress: addressValidation(true, true, false, true, false, true),
});

const responsiblePersonSchemaForA2 = z.object({
  personResponsibleDetails: z.object({
    name: fullnameValidation(),
    fatherName: nameValidation("Person responsible's father's name"),
    age: nameValidation("Person responsible's age"),
    qualification: nameValidation('Qualification'),
    designation: nameValidation('Designation'),
    mobileNumber: mobileNumberValidation(),
    email: emailValidation(),
  }),
  presentAddressOfResponsiblePerson: addressValidation(true, true, false, true, false, true),
  permanentAddressOfresponsiblePersons: addressValidation(
    true,
    true,
    true,
    true,
    false,
    false,
  ).refine((data) => data.isOutsideAp || !!data.subDivision, {
    message: 'Subdivision is required when address is within AP',
    path: ['permanentAddressOfresponsiblePersons', 'subDivision'],
  }),
});

export const FertilizerA2StepFourSchema = z.object({
  responsiblePerson: z.array(responsiblePersonSchemaForA2),
});

const chemistDetailsSchema = z.object({
  detailsOfChemist: z.object({
    name: fullnameValidation(),
    fatherName: nameValidation("Chemist's father's name"),
    age: ageValidation(),
    mobileNumber: mobileNumberValidation(),
    designation: nameValidation('Designation'),
    qualification: nameValidation('Qualification'),
    email: emailValidation(),
  }),
  presentChemistAddress: addressValidation(true, true, false, true, false, true),
  permanentChemistAddress: addressValidation(true, true, true, true, false, false).refine(
    (data) => data.isOutsideAp || !!data.subDivision,
    {
      message: 'Subdivision is required when address is within AP',
      path: ['permanentChemistAddress', 'subDivision'],
    },
  ),
});

export const FertilizerA2StepFiveSchema = z.object({
  chemistDetails: z.array(chemistDetailsSchema),
});

export const ImportGradeAndCompositionTypeSchema = z
  .string()
  .min(1, 'Grade and composition type is required');

export const ImportProductsCategorySchema = z.string().min(1, 'Fertilizer category is required');

export const ProductDetailsSchema = z.object({
  category: z
    .string({
      required_error: `Category ${Messages.ErrorMessages.name.required}`,
      invalid_type_error: `Category is required`,
    })
    .trim()
    .min(1, { message: `Category is required` }),
  gradeAndComposition: multiSelectValidation('Grades'),
});

export const ApplicantSchema = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Applicant name is required'),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .regex(/^\d{10}$/, 'Phone number must be 10 digits'),
});

export const ChallanDetailsSchema = z.object({
  challanNumber: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Challan number is required'),
  date: z.string().datetime(),
  amount: z.number().positive('Amount must be positive'),
});

export const DetailsOfChemistSchema = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Chemist name is required'),
  qualification: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Qualification is required'),
  experience: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
});

export const PersonResponsibleDetailsSchema = z.object({
  name: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Person name is required'),
  designation: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Designation is required'),
  contact: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .regex(/^\d{10}$/, 'Contact number must be 10 digits'),
});

export const BusinessDetailsSchema = z.object({
  nameOfConcern: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Name of concern is required'),
  f2ApplicationType: z.nativeEnum(F2ApplicationType, {
    errorMap: () => ({ message: 'Invalid application type' }),
  }),
});

export const A2ProductDetailsSchema = z.object({
  nameOfProduct: z.string().min(1, 'Product name is required'),
  chooseGrades: z.array(z.string()).min(1, 'At least one grade must be selected'),
});

export const RequiredDocsForA2LicenseSchema = z.object({
  uploadFormDWithSignature: fileValidation(),
  requestLetter: fileValidation(),
  memorandumFormD: fileValidation(),
  responsiblePerson: fileValidation(),
  copyOfSSICertificate: fileValidation(),
  listofLabEquipment: fileValidation(),
  listOfProductsToBeManufactured: fileValidation(),
  listOfSourceOfRawMaterial: fileValidation(),
  chemistAppointment: fileValidation(),
  aadharOfApplicant: fileValidation(),
});

export const FormODetailsSchema = z.object({
  fertilizerA2Type: z
    .nativeEnum(FertilizerA2Type, { errorMap: () => ({ message: 'Invalid fertilizer type' }) })
    .optional(),
  formOIssuerLicenseNumber: z.string().min(1, 'License number is required'),
  dateOfIssue: dateValidation('Date of Isusue'),
  dateOfValidity: dateValidation('Date of Validity'),
  firmName: z.string().optional(),
  uploadFormO: fileValidation(true).refine(
    (files) => {
      const uploadedCount = files.filter((f) => f.file || f.url).length;
      return uploadedCount >= 2;
    },
    { message: 'Please upload atleast 2 documents.' },
  ),
});

export const FormFDetailsSchema = z.object({
  fertilizerA2Type: z.nativeEnum(FertilizerA2Type, {
    errorMap: () => ({ message: 'Invalid fertilizer type' }),
  }),
  licensenumber: z.string().min(1, 'License number is required'),
  firmName: z.string().optional(),
  dateOfIssue: dateValidation('Date of Issue'),
  dateOfValidity: dateValidation('Date of validity'),
  uploadFormF: fileValidation(),
  // productDetails: z.array(ProductDetailsSchema),
});

export const FormA2DetailsSchema = z.object({
  // fertilizerA2Type: z.nativeEnum(FertilizerA2Type, {
  //   errorMap: () => ({ message: 'Invalid fertilizer type' }),
  // }),
  selectState: nameValidation('Select state'),
  formA2License: dropDownValidation('Form A2 license number'),
  dateOfIssuance: dateValidation('Date of issuance'),
  dateOfValidity: dateValidation('Date of validity'),
  uploadNotarizedFormA2: fileValidation(true).refine(
    (files) => {
      const uploadedCount = files.filter((f) => f.file || f.url).length;
      return uploadedCount >= 2;
    },
    { message: 'Please upload atleast 2 documents.' },
  ),
  firmName: nameValidation('Name of the Firm', /^[^=+*]*$/).optional(),
});

export const FertilizerGradeSchema = z.object({
  grade: ImportGradeAndCompositionTypeSchema.optional(),
  uploadBillOfLading: fileValidation(),
  uploadCertificateOfOrigin: fileValidation(),
  uploadCommercialInvoice: fileValidation(),
  uploadAnalyticalReportFromRFQCL: fileValidation(),
});

export const ImportedProductsSchema = z.object({
  fertilizerA2Type: z
    .nativeEnum(FertilizerA2Type, { errorMap: () => ({ message: 'Invalid fertilizer type' }) })
    .optional(),
  importCategory: z.object({
    chooseFertilizerCategory: z.string().min(1, 'Fertilizer category is required'),
    gradeTypes: multiSelectValidation('Grade and Composition Type'),
    fertilizerGrade: z.array(FertilizerGradeSchema),
    // firmName: nameValidation('Name of the Firm').optional(),
  }),
  certificateIssueDate: dateValidation('Certificate Issued Date'),
  uploadCopyOfImportCertificate: fileValidation(),
});

export const FertilizersManufacturingA2StepFourSchema = (types: FertilizerA2Type[]) =>
  z.object({
    fertilizersType: z.array(z.nativeEnum(FertilizerA2Type)).optional(),
    formODetails: types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
      ? z.array(FormODetailsSchema)
      : z.array(z.any()).optional(),
    formFDetails: types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
      ? z.array(FormFDetailsSchema)
      : z.array(z.any()).optional(),
    importedProducts: types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)
      ? z.array(ImportedProductsSchema)
      : z.any().optional(),
    formA2Details: types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
      ? z.array(FormA2DetailsSchema)
      : z.array(z.any()).optional(),
    addressOfManufacturingUnit: addressValidation(true, true, true, true, false, true),
    storageAddress: z.array(addressValidation(true, true, true, true, false, true)),
  });

export const retailStepThreeValidationSchema = (types: FertilizerA2Type[]) =>
  z.object({
    fertilizerType: z.array(z.string()).min(1, 'At least one fertilizer type is required'),
    formODetails: types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
      ? z.array(FormODetailsSchema)
      : z.array(z.any()).optional(),
    formFDetails: types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
      ? z.array(FormFDetailsSchema)
      : z.array(z.any()).optional(),
    importedProducts: types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)
      ? z.array(ImportedProductsSchema)
      : z.any().optional(),
    formA2Details: types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
      ? z.array(FormA2DetailsSchema)
      : z.array(z.any()).optional(),
  });

export const addressSchema = z.object({
  doorNo: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'Door number is required'),
  location: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'Location is required'),
  vtc: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'VTC is required'),
  mmc: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'MMC is required'),
  subDivision: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'Subdivision is required'),
  district: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'District is required'),
  pinCode: z
    .string()
    .regex(/^[^=+.@*%'"]*$/, { message: `cannot contain =, +, @, *, %, ', or "` })
    .min(1, 'Pin code is required'),
  coordinates: z.string().min(1, 'Coordinates are required'),
});

export const FertilizersRetailStep2Schema = z.object({
  retailLicenseType: dropDownValidation('Retail license type'),
  toApplyFor: z.any().optional(),
  businessDetails: z.object({
    nameOfConcern: nameValidation('Name of concern', /^[^=+*]*$/),
    f2ApplicationType: nameValidation('Application type'),
  }),
  saleAddress: addressValidation(true, true, true, true, false, true),
  storageAddress: z.array(addressValidation(true, true, true, true, false, true)),
});

export const FertilizersWholesaleStep2Schema = z.object({
  wholesaleLicenseType: dropDownValidation('Wholesale license type'),
  businessDetails: z.object({
    nameOfConcern: nameValidation('Name of concern', /^[^=+*]*$/),
    f2ApplicationType: nameValidation('Application type'),
  }),
  saleAddress: addressValidation(true, true, true, true, false, true),
  storageAddress: z.array(addressValidation(true, true, true, true, false, true)),
});

export const FertilizersResponsiblePersonSchema = responsiblePersonSchemaForA2.extend({
  toApplyCertificate: z.any().optional(),
});

export const FertilizersRetailOptionsSchema = z.object({
  responsiblePerson: z.array(FertilizersResponsiblePersonSchema),
});

export const FertilizerRetailStepFourSchema = z.object({
  responsiblePerson: z.array(responsiblePersonSchemaForA2),
});

export const FertilizersRetailRequiredDocsSchema = (
  isWaterSolubleMixture: boolean,
  type: RetailLicenseType | undefined,
  responsiblePersonLength?: number,
  storageAddressLength?: number,
) =>
  z.object({
    fertilizersRetailRequiredDocs: z.object({
      requestLetter: fileValidation(),
      memorandomOfIntimation: fileValidation(),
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
      qualificatinDoc: fileValidation(),
      appointmentLetter: fileValidation(
        type && type === RetailLicenseType.PRIVATE_RETAIL ? true : false,
      ),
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
      // formA2OandO: fileValidation(),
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

export const RetailRenewalStepOneSchema = (isChecked: boolean) =>
  z.object({
    isApplicantAddressChange: z.boolean(),
    applicantDetails: fertiliserApplicationSchema,
    exsistingData: z.object({
      applicantAddress: addressValidation(true, true, false, true, false, true),
    }),
    praposedData: z.object({
      applicantAddress: isChecked
        ? addressValidation(true, true, false, true, false, true).optional()
        : z.any().optional(),
    }),
  });

// const retailStepTwoExistingSchema = (selectedType: string) =>
//   z
//     .object({
//       ...(selectedType === 'retail'
//         ? { retailLicenseType: dropDownValidation('Retail license type') }
//         : { wholesaleLicenseType: dropDownValidation('Wholesale license type') }),
//       saleAddress: addressValidation(true, true, true, true, false, true),
//       toApplyFor: z.any().optional(),
//     })
//     .refine(
//       (data) =>
//         !('retailLicenseType' in data) || data.retailLicenseType !== RetailLicenseType.PRIVATE_RETAIL || data.toApplyFor === true,
//       {
//         message: "Can't apply without the certificate",
//         path: ['toApplyFor'],
//       },
//     );

const retailStepTwoExistingSchema = (selectedType: string) => {
  const baseSchema = z.object({
    saleAddress: addressValidation(true, true, true, true, false, true),
    toApplyFor: z.any().optional(),
    businessDetails: z.object({
      nameOfConcern: nameValidation('Firm Name', /^[^=+*]*$/),
    }),
  });

  const specificSchema =
    selectedType === 'retail'
      ? baseSchema
          .extend({
            retailLicenseType: dropDownValidation('Retail license type'),
          })
          .refine(
            (data) =>
              data.retailLicenseType !== RetailLicenseType.PRIVATE_RETAIL ||
              data.toApplyFor === true,
            {
              message: "Can't apply without the certificate",
              path: ['toApplyFor'],
            },
          )
      : baseSchema.extend({
          wholesaleLicenseType: dropDownValidation('Wholesale license type'),
        });

  return specificSchema;
};

export const RetailRenewalStepTwoSchema = (sameAddress: boolean, selectedType: string) =>
  z
    .object({
      exsistingData: retailStepTwoExistingSchema(selectedType),
      praposedData: z.object({
        businessDetails: z.object({
          nameOfConcern: z.string().optional(),
          f2ApplicationType: nameValidation('Application type'),
        }),
        isNewFirm: z.boolean(),
        isSaleAddressChanged: z.boolean().optional(),
        saleAddress: sameAddress
          ? addressValidation(true, true, true, true, false, true)
          : z.any().optional(),
        storageAddress: z
          .array(addressValidation(true, true, true, true, false, true))
          .min(1, 'At least one storage address is required'),
      }),
    })
    .superRefine((data, ctx) => {
      if (data.praposedData.isNewFirm) {
        if (!data.praposedData.businessDetails?.nameOfConcern) {
          ctx.addIssue({
            path: ['praposedData', 'businessDetails', 'nameOfConcern'],
            code: z.ZodIssueCode.custom,
            message: 'Firm Name is required',
          });
        }
      }
    });

export const RetailRenewalStepFourSchema = z.object({
  praposedData: z.object({
    responsiblePerson: z.array(
      FertilizersResponsiblePersonSchema.refine((data) => data.toApplyCertificate === true, {
        message: "Can't apply without the certificate",
        path: ['toApplyCertificate'],
      }),
    ),
  }),
});

export const RetailRenewalRequiredDocsSchema = z.object({
  requiredDocsForRetailRenewal: z.object({
    memorandumOfIntimation: fileValidation(),
    requestLetter: fileValidation(),
    copyOfExistingFormA2: fileValidation(),
    challan: fileValidation(),
    responsiblePerson: fileValidation(),
    educationQualification: fileValidation(),
    proofOfLeaseDeed: fileValidation(),
    formA2AndO: fileValidation(),
    detailsOfSamples: fileValidation(),
    productWise: fileValidation(),
    nonConviction: fileValidation(),
    additionalDocuments: fileValidation(true),
  }),
});

export const FertilizersWholesaleRequiredDocsSchema = (
  isWaterSolubleMixture: boolean,
  responsiblePersonLength?: number,
  storageAddressLength?: number,
) =>
  z.object({
    requiredDocsForWholesale: z.object({
      requestLetter: fileValidation(),
      memorandomOfIntimation: fileValidation(),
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

export const wholeSaleInspectionSchema = z.object({
  isDisplayedLicenseCopy: booleanValidation('Displayed license copy'),
  isGodownSuitableForFertilizers: booleanValidation('Godown suitable for fertilizers'),
  stockRegisterMaintainedDealer: booleanValidation(
    'Check stock registers maintained by the dealer',
  ),
  businessFetilizersLicenseWithValidity: booleanValidation(
    ' dealer is carrying business of fertilizers are included in the License along with validity ',
  ),
  businessFertilizersNotifiedAuthority: booleanValidation(
    'The dealer is carrying business of fertilizers out of Notified Authority jurisdiction',
  ),
  notifiedAuthorityInstruction: nameValidation('Notified authority instruction').optional(),
  isDealerInvoiceFormM: booleanValidation('Is the dealer issuing invoice in Form “M”'),
  FormMLicenseNumber: booleanValidation('Is the Form “M” contains License Number'),
  isDealerMaintainingFormN: booleanValidation('Is the dealer maintaining Form N'),
  isStocksUpdated: booleanValidation('Stocks updated'),
  isStocksMaintainedGradeWise: booleanValidation('Stocks maintained grade wise'),
  dealerSourceAndInvoice: booleanValidation('Dealer source and invoice'),
  stocksRegisterCertified: booleanValidation('Stocks register certified'),
  // samplesInspection?: SampleInspection[],
  cumulativeSamples: nameValidation('Cumulative samples'),
  nonStandardSamples: nameValidation('Non standard samples'),
  // stocksDetainedSeized: Stocks[],
  actionOfRectifiableOffences: nameValidation('Action of rectifiable offences'),
  actionOfNonRectifiableOffences: nameValidation('Action of non rectifiable offences'),
  anyPendingCases: booleanValidation('Any pending cases'),
  stockRegisterRemarks: nameValidation('Stocks register remarks'),
});

const plinthAreaValidation = z
  .string({
    required_error: 'Plinth area in sq. m is required',
  })
  .regex(/^[^/=+\-@*]*$/, { message: `cannot contain /, =, +, -, @, or *` })
  .min(1, 'Plinth area in sq. m is required')
  .regex(/^[0-9.,]+$/, 'Plinth area must contain only numbers, commas, or decimal points');

export const godownInspectionSchema = z.object({
  address: addressValidation(true, true, false, true, false, true),
  godownLocation: z
    .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
    .trim()
    .min(1, {
      message: Messages.ErrorMessages.address.coordinates.required,
    }),
  plinthArea: plinthAreaValidation,
  isOtherFertilizers: booleanValidation('Other fertilizers'),
  isSuitabletoStore: booleanValidation('Suitable to store'),
  isFertilizerPertains: booleanValidation('Fertilizer pertains'),
  plinthAreaPhoto: singleFileValidationSchema(true, 'Plinth area photo is required'),
  additionalInfo: nameValidation('Additional info', /^[^/=+\-@*]*$/),
});
