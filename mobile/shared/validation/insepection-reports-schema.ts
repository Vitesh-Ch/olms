import { z } from 'zod';
import {
  addressValidation,
  booleanValidation,
  dateValidation,
  fileValidation,
  mobileNumberValidation,
  multiSelectValidation,
  nameValidation,
  normalNameValidation,
  numberValidation,
  singleFileValidationSchema,
  booleanOrNAValidation,
  inspectionNameValidation,
  dropDownValidation,
} from './validation-schema';
import { SubCategory, Type } from '../utilities/enum/type';
import { Messages } from '../utilities/messages';

const addressInspectionReportSchema = (
  isProcessSame: boolean,
  isState: boolean,
  isProcessRequired?: boolean,
) =>
  z.object({
    siteAddress: addressValidation(false, true, false, true, false, true),
    sitePhoto: singleFileValidationSchema(true, 'Site Photo is required'),
    nameBoard: nameValidation('Please specify name board details'),
    stockBoard: nameValidation('Please specify stock board details'),
    usedForSale: nameValidation('Please specify usage details'),
    space: nameValidation('Please specify space details'),
    ventilation: nameValidation('Please specify ventilation details'),
    ifProcessAndPacking:
      (isProcessSame || isProcessRequired) && isState
        ? nameValidation('Please specify processing and packing details')
        : z.any().optional(),
    processingMachinery:
      (isProcessSame || isProcessRequired) && isState
        ? nameValidation('Please specify processing machinery details')
        : z.any().optional(),
    apsscaRegNo:
      (isProcessSame || isProcessRequired) && isState
        ? nameValidation('Please specify APSSCA registration number')
        : z.any().optional(),
    apsscaValidity:
      (isProcessSame || isProcessRequired) && isState
        ? dateValidation('APSSCA Validity Date')
        : z.any().optional(),
    stockRegisters: nameValidation('Please specify stock registers details'),
    cashOrCredit: nameValidation('Please specify cash or credit details'),
    packingPremises: nameValidation('Please specify packing premises details'),
    formD: nameValidation('Please specify Form-D submission details'),
    underSuspension: nameValidation('Please specify if under suspension'),
    anyCases: nameValidation('Please specify if there are any cases'),
    history: nameValidation('Please specify history details'),
    specificRecommendations: nameValidation('Please specify specific recommendations'),
  });

export const seedInspectionFormSchema = (
  isAnyAddressSame: boolean,
  isSaleRequired: boolean,
  isProcessRequired: boolean,
  isStorageRequired: boolean,
  isProcessSame: boolean,
  isState: boolean,
) =>
  z
    .object({
      nameOfInspector: inspectionNameValidation('Inspector name'),
      headQuarters: dropDownValidation('Head quarters'),
      dateOfInspection: dateValidation('Inspection Date'),
      firmName: nameValidation('Firm name'),
      firmAddress: addressValidation(false, true, false, true, false, true),
      applicationType: nameValidation('Application Type'),
      licenseNumber: z.string().optional(),
      validity: z.any().optional(),
      saleInspectionDetails:
        !isSaleRequired && isAnyAddressSame
          ? z.any().optional()
          : addressInspectionReportSchema(isProcessSame, isState).optional(),
      storageInspectionDetails:
        !isStorageRequired && isAnyAddressSame
          ? z.any().optional()
          : z.array(addressInspectionReportSchema(isProcessSame, isState)).optional(),
      processingInspectionDetails:
        !isProcessRequired && isAnyAddressSame
          ? z.any().optional()
          : z
            .array(addressInspectionReportSchema(isProcessSame, isState, isProcessRequired))
            .optional(),
      sameSaleStorageProcessingDetails: isAnyAddressSame
        ? addressInspectionReportSchema(isProcessRequired, isState, isProcessSame).optional()
        : z.any().optional(),
    })
    .refine(
      (data) => {
        if (data.applicationType !== Type.NEW) {
          return !!data.licenseNumber && data.licenseNumber.trim() !== '';
        }
        return true;
      },
      {
        message: 'License Number is required for Renewal or Amendment applications',
        path: ['licenseNumber'],
      },
    )
    .refine(
      (data) => {
        if (data.applicationType !== Type.NEW) {
          return !!data.validity;
        }
        return true;
      },
      {
        message: 'Validity is required for Renewal or Amendment applications',
        path: ['validity'],
      },
    )
    .refine(
      (data) => {
        if (!isSaleRequired || isAnyAddressSame) {
          return true;
        }
        const hasSaleSiteAddress =
          data.saleInspectionDetails?.siteAddress &&
          Object.values(data.saleInspectionDetails.siteAddress).some(
            (value) => value !== '' && value !== undefined && value !== null,
          );
        return !hasSaleSiteAddress || (hasSaleSiteAddress && !!data.saleInspectionDetails);
      },
      {
        message:
          'Sale Inspection Details are required when a site address is provided and sale is required',
        path: ['saleInspectionDetails'],
      },
    )
    .refine(
      (data) => {
        if (!isStorageRequired || isAnyAddressSame) {
          return true;
        }
        const hasStorageSiteAddress =
          data.storageInspectionDetails &&
          Array.isArray(data.storageInspectionDetails) &&
          data.storageInspectionDetails.length > 0 &&
          data.storageInspectionDetails.some(
            (item) =>
              item.siteAddress &&
              Object.values(item.siteAddress).some(
                (value) => value !== '' && value !== undefined && value !== null,
              ),
          );
        return (
          !hasStorageSiteAddress ||
          (hasStorageSiteAddress &&
            Array.isArray(data.storageInspectionDetails) &&
            data.storageInspectionDetails.length > 0 &&
            data.storageInspectionDetails.every((item) => !!item.siteAddress))
        );
      },
      {
        message:
          'Storage Inspection Details are required when a site address is provided and storage is required',
        path: ['storageInspectionDetails'],
      },
    )
    .refine(
      (data) => {
        console.log('isProcees Refine', isAnyAddressSame, isProcessRequired, isProcessSame);
        if (!isProcessRequired || isAnyAddressSame) {
          return true;
        }
        const hasProcessingSiteAddress =
          data.processingInspectionDetails &&
          Array.isArray(data.processingInspectionDetails) &&
          data.processingInspectionDetails.length > 0 &&
          data.processingInspectionDetails.some(
            (item) =>
              item.siteAddress &&
              Object.values(item.siteAddress).some(
                (value) => value !== '' && value !== undefined && value !== null,
              ),
          );
        return (
          !hasProcessingSiteAddress ||
          (hasProcessingSiteAddress &&
            Array.isArray(data.processingInspectionDetails) &&
            data.processingInspectionDetails.length > 0 &&
            data.processingInspectionDetails.every((item) => !!item.siteAddress))
        );
      },
      {
        message:
          'Processing Inspection Details are required when a site address is provided and processing is required',
        path: ['processingInspectionDetails'],
      },
    )
    .refine(
      (data) => {
        if (!isAnyAddressSame) {
          return true;
        }
        const hasSameSiteAddress =
          data.sameSaleStorageProcessingDetails?.siteAddress &&
          Object.values(data.sameSaleStorageProcessingDetails.siteAddress).some(
            (value) => value !== '' && value !== undefined && value !== null,
          );
        return (
          !hasSameSiteAddress || (hasSameSiteAddress && !!data.sameSaleStorageProcessingDetails)
        );
      },
      {
        message: 'Inspection Details are required when a same address is provided',
        path: ['sameSaleStorageProcessingDetails'],
      },
    );

export const weightBagSchema = z.object({
  nameOfWeightBag: z.string().optional(),
  avgWeight: z.string().optional(),
});

export const sampleInspectionSchema = z.object({
  // category: nameValidation('Category', /^[^=+@*]*$/),
  // gradeAndComposition: multiSelectValidation('Grade and composition'),
  // noOfSamples: nameValidation('Number of Samples'),
  category: z.string().optional(),
  gradeAndComposition: z.array(z.string()).optional(),
  noOfSamples: z.string().optional(),
});

export const groundAndEPOsBalanceSchema = z.object({
  // category: normalNameValidation('Category'),
  // gradeAndComposition: multiSelectValidation('Grade and composition are required'),
  // manufactureCompany: nameValidation('Manufacturer company'),
  // eposBalance: nameValidation('EPOS balance'),
  // bookBalance: nameValidation('Book balance'),
  // actualBalance: nameValidation('Actual balance'),
  // remarks: z
  //   .string()
  //   .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
  //   .optional(),
  category: z.string().optional(),
  gradeAndComposition: z.array(z.string()).optional(),
  manufactureCompany: z.string().optional(),
  eposBalance: z.string().optional(),
  bookBalance: z.string().optional(),
  actualBalance: z.string().optional(),
  remarks: z.string().optional(),
});

export const stockSeizedSchema = z
  .object({
    category: z.string().optional(),
    gradeAndComposition: z.any().optional(),
    source: z.any().optional(),
    quantity: z.string().optional(),
    value: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.category && data.category.trim() !== '') {
      if (!data.gradeAndComposition || data.gradeAndComposition.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['gradeAndComposition'],
          message: 'Grade and composition are required when category is provided',
        });
      }

      // Validate source
      if (!data.source || data.source.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['source'],
          message: 'Source is required when category is provided',
        });
      }

      // Validate quantity
      if (!data.quantity || data.quantity.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quantity'],
          message: 'Quantity are required when category is provided',
        });
      }

      // Validate value
      if (!data.value || data.value.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['value'],
          message: 'Value are required when category is provided',
        });
      }
    }
  });

export const godownInspectionReportSchema = z.object({
  storageAddress: addressValidation(false, true, false, true, false, true),
  isOtherFertilizers: booleanValidation(''),
  isSuitabletoStore: booleanValidation(''),
  isFertilizerPertains: booleanValidation(''),
  plinthAreaPhoto: singleFileValidationSchema(true),
  additionalInfo: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
});

const saleInspectionDetailsSchema1 = z.object({
  isDisplayedFAndA2Certificate: booleanOrNAValidation('Displayed License copy (Form A2)'),
  isDealerExhibitedPrice: booleanOrNAValidation('Exhibited Price & Stock Board'),
  isGodownSuitable: booleanOrNAValidation('Godown Suitable for Fertilizer Storage'),
  isNonStandardStocksAvailable: booleanOrNAValidation('Non-Standard Stocks Available'),
  weightBag: z.array(weightBagSchema),
  isDealerIssuingFormM: booleanOrNAValidation('Dealer Issuing Bills in Form M'),
  isBillBookCertified: booleanOrNAValidation('Bill Book Certified'),
  isBillsPurchaseSigned: booleanOrNAValidation('Bills Containing Purchaser Signature'),
  isDealerMaintainStoksInFormN: booleanOrNAValidation('Dealer Maintaining Stocks in Form N'),
  isStocksUpdated: booleanOrNAValidation('Stocks Updated as on Date'),
  isStocksMaintainedGradeWise: booleanOrNAValidation('Stocks Maintained Grade-Wise, Company-Wise'),
  isDealerStockRegister: booleanOrNAValidation('Dealer Entering Source and Invoice Number'),
  isStockRegisterCertified: booleanOrNAValidation('Stock Register Certified'),
});

export const fertilizerRetailInspectionReportSchema1 = z.object({
  saleInspectionDetails: saleInspectionDetailsSchema1,
});

const anyPendingCases = z
  .object({
    anyPendingCases: booleanOrNAValidation('This field'),
    anyPendingCasesRemarks: z.any().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.anyPendingCases === true) {
      if (!data.anyPendingCasesRemarks || data.anyPendingCasesRemarks.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['anyPendingCasesRemarks'],
          message: 'Remarks is required',
        });
      }
    }
  });

const saleInspectionDetailsSchema2 = z
  .object({
    samplesInspection: z.array(sampleInspectionSchema),
    numberOfActSamples: nameValidation('Number of Act Samples'),
    numberOfNonStandardSamples: nameValidation('Number of Non-Standard Samples'),
    actionTakenOnNonStandardFertilizers: nameValidation('Action taken on Non-Standard Fertilizers'),
    isDealerLicenseWithValidity: booleanOrNAValidation('Dealer license validity status'),
    groundAndEPOsBalance: z.array(groundAndEPOsBalanceSchema),
    stockSeizedFCO1985: z.array(stockSeizedSchema),
    actionOfRectifiableOffences: nameValidation('Action of Rectifiable Offences'),
    actionOfNonRectifiableOffences: nameValidation('Action of Non-Rectifiable Offences'),
    anyPendingCases: anyPendingCases,
    stockRegisterRemarks: nameValidation('Remarks'),
    encloseDetails: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const licenseValid = data.isDealerLicenseWithValidity;
    const isLicenseInvalid = licenseValid === false || licenseValid === 'false';

    if (isLicenseInvalid) {
      if (!data.encloseDetails || data.encloseDetails.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['encloseDetails'],
          message: 'Enclose details is required',
        });
      }
    }
  });

export const fertilizerRetailInspectionReportSchema2 = z.object({
  saleInspectionDetails: saleInspectionDetailsSchema2,
});

const fertilizerSaleInspectionDetailsSchema1 = z.object({
  siteLocation: z
    .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
    .trim()
    .min(1, {
      message: Messages.ErrorMessages.address.coordinates.required,
    }),
  // nameOfOwner: nameValidation('Name of owner'),
  // designationOfOwner: nameValidation('Designation of owner'),
  isDisplayedFAndA2Certificate: booleanOrNAValidation('Displayed License copy (Form A2)'),
  isFirmGrades: booleanOrNAValidation('Fertilizers grades'),
  isListOfProducts: booleanOrNAValidation('List of products'),
  isDetailsRawMaterial: booleanOrNAValidation('Raw material'),
  // isPackageMaterialLabelled: booleanOrNAValidation('Packaging material'),
  externalPhoto: singleFileValidationSchema(true, 'External photo'),
  internalPhoto: singleFileValidationSchema(true, 'Internal photo'),
  // packageMaterialInstruction: nameValidation('Instruction'),
  isRawMaterialRegister: booleanOrNAValidation('Raw material register'),
  isManufacturerGoodsRegister: booleanOrNAValidation('Goods register'),
  isManufacturerLabAnalysisRegister: booleanOrNAValidation('Lab analysis'),
  isManufacturerDispatchRegister: booleanOrNAValidation('Dispatch register'),
  isManufacturerStockRegister: booleanOrNAValidation('Stock register'),
});

export const fertilizerManufacturingReportSchema1 = z.object({
  marketingLicenseNumber: z.any().optional(),
  marketingValidity: z.any().optional(),
  storageAddress: z.any().optional(),
  manufacturingFirmName: z.any().optional(),
  manufacturingLicenseNumber: z.any().optional(),
  saleInspectionDetails: fertilizerSaleInspectionDetailsSchema1,
});

export const manufacturingStock = z
  .object({
    category: z.string().optional(),
    gradeAndComposition: z.any().optional(), // Temporarily set as optional
    value: z.any().optional(), // Temporarily set as optional
    units: z.string().optional(),
    reasons: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // If category has a value (non-empty string), enforce required fields
    if (data.category && data.category.trim() !== '') {
      if (!data.gradeAndComposition || data.gradeAndComposition.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['gradeAndComposition'],
          message: 'Grade and composition are required when category is provided',
        });
      }

      // Validate value
      if (!data.value || data.value.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['value'],
          message: 'Value is required when category is provided',
        });
      }

      // Validate units
      if (!data.units || data.units.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['units'],
          message: 'Units are required when category is provided',
        });
      }

      // Validate reasons
      if (!data.reasons || data.reasons.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['reasons'],
          message: 'Reasons are required when category is provided',
        });
      }
    }
  });

const saleInspectionManufacturingSchema2 = z.object({
  samplesInspection: z.array(sampleInspectionSchema),
  numberOfActSamples: nameValidation('Number of Act Samples'),
  numberOfNonStandardSamples: nameValidation('Number of Non-Standard Samples'),

  stocksFCO: z.array(manufacturingStock),
  actionOfRectifiableOffences: nameValidation('Action Rectifible Offences', /^[^/=+\-@*]*$/),
  actionOfNonRectifiableOffences: nameValidation(
    'Action Non-Rectifiable Offences',
    /^[^/=+\-@*]*$/,
  ),

  anyPendingCases: anyPendingCases,
  stockRegisterRemarks: nameValidation('Stock Register Remarks', /^[^/=+\-@*]*$/),
});

export const fertilizerManufacturingSchema2 = z.object({
  saleInspectionDetails: saleInspectionManufacturingSchema2,
});
export const wholesaleInspectionStep1Schema = (isEncloseDetails: boolean) =>
  z.object({
    isDisplayedLicenseCopy: booleanOrNAValidation('Displayed License copy (Form A2)'),
    isGodownSuitableForFertilizers: booleanOrNAValidation(
      'godown suitable for fertilisers storage',
    ),
    stockRegisterMaintainedDealer: booleanOrNAValidation(
      'Check stock registers maintained by the dealer?',
    ),
    businessFetilizersLicenseWithValidity: booleanOrNAValidation(
      'Check all Form “O” for which the dealer is carrying business of fertilizers are included in the License along with validity',
    ),
    encloseDetails:
      isEncloseDetails === true
        ? z.string().min(1, 'Enclose details is required')
        : z.string().optional(),
    businessFertilizersNotifiedAuthority: booleanOrNAValidation(
      'the dealer is carrying business of fertilizers out of Notified Authority jurisdiction',
    ),
    notifiedAuthorityInstruction: nameValidation('This field'),
    isDealerInvoiceFormM: booleanOrNAValidation('the dealer issuing invoice in Form “M”'),
    FormMLicenseNumber: booleanOrNAValidation('the Form “M” contains License Number'),
    isDealerMaintainingFormN: booleanOrNAValidation('the dealer maintaining Form N'),
    isStocksUpdated: booleanOrNAValidation(' Are the stocks updated as on date'),
    isStocksMaintainedGradeWise: booleanOrNAValidation(
      'the stocks are maintained grade wise, company wise in the Stock Register',
    ),
    dealerSourceAndInvoice: booleanOrNAValidation(
      'the dealer entering source and invoice number in Stock Register',
    ),
    stocksRegisterCertified: booleanOrNAValidation('the Stock Register certified'),
    siteLocation: z
      .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
      .trim()
      .min(1, {
        message: Messages.ErrorMessages.address.coordinates.required,
      }),
  });

export const wholesaleInspectionStep2Schema = z.object({
  samplesInspection: z.array(sampleInspectionSchema),
  cumulativeSamples: numberValidation('Number of Act Samples'),
  nonStandardSamples: numberValidation('Number of Non-Standard Samples'),
  stocksDetainedSeized: z.array(stockSeizedSchema),
  actionOfRectifiableOffences: nameValidation('Action of Rectifiable Offences'),
  actionOfNonRectifiableOffences: nameValidation('Action of Non-Rectifiable Offences'),
  anyPendingCases: anyPendingCases,
  stockRegisterRemarks: nameValidation('Remarks'),
});

const inspectionDetailsSchema = z
  .object({
    inspectorName: nameValidation('Inspector Name'),
    inspectorDesignation: nameValidation('Inspector Designation'),
    recommended: booleanValidation('Recommendation'),
    reason: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(), // base schema; we refine it below
  })
  .superRefine((data, ctx) => {
    if (data.recommended === false && (!data.reason || data.reason.trim() === '')) {
      ctx.addIssue({
        path: ['reason'],
        code: z.ZodIssueCode.custom,
        message: 'Reason is required when not recommended.',
      });
    }
  });

export const pesticidesInsecticideInspectionSchema = z
  .object({
    saleInspectionDetails: z.object({
      siteAddress: addressValidation(false, false, false, true, false, true),
      isEligibleForEducationalExemption: booleanValidation('This field'),
      hasResponsiblePersonQualification: booleanValidation('This field'),
      hasApplicantPaidChallanFee: booleanValidation('This field'),
      // hasApplicantSubmittedNOCForStorage: booleanValidation('This field'),
      isGodownSuitableForPesticideStorage: booleanValidation('This field'),
      isFoodStoredInPremises: booleanValidation('This field'),
      isGodownWellVentilated: booleanValidation('This field'),
      hasGodownSufficientStorageSpace: booleanValidation('This field'),
      approximateStorageSpaceAreaSqFt: booleanValidation('This field'),
      storageSpaceAreaSqFt: z.string().optional(),
      inspectionDetails: z.array(inspectionDetailsSchema),
      premisesPhoto: fileValidation(),
    }),
  })
  .superRefine((saleDetails, ctx) => {
    if (saleDetails.saleInspectionDetails?.approximateStorageSpaceAreaSqFt) {
      if (
        !saleDetails.saleInspectionDetails?.storageSpaceAreaSqFt ||
        saleDetails.saleInspectionDetails?.storageSpaceAreaSqFt.trim() === ''
      ) {
        ctx.addIssue({
          path: ['saleInspectionDetails', 'storageSpaceAreaSqFt'],
          message: 'Enter Storage space in square foot',
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

const StaffDetails = z.object({
  name: normalNameValidation('Name'),
  qualification: normalNameValidation('Qualification'),
  experience: normalNameValidation('Experience'),
  residentialAddress: normalNameValidation('Residential Address'),
});

const ResponsiblePerson = StaffDetails.extend({
  fatherName: normalNameValidation('Father Name'),
});

const expertStaffConnectedSchema = StaffDetails.extend({
  otherStaff: normalNameValidation('Other Staff'),
});

export const PesticideManufacturingInspectionStepTwoSchema = z
  .object({
    saleInspectionDetails: z.object({
      expertStaffConnected: z.array(expertStaffConnectedSchema),
      responsiblePersonNominated: z.array(ResponsiblePerson),
      anyContractFormulation: booleanValidation('Any Contract Formulation'),
      contractDescription: z
        .string()
        .optional()
        .refine((value) => !value || value.trim() !== '', {
          message: 'Contract Description cannot be an empty string',
          path: ['contractDescription'],
        }),
      areProductsManufactured: booleanValidation('Are Products Manufactured'),
      nameOfAgency: z.string().optional(),
      addressOfAgency: z.string().optional(),
      sourceProcurementOfTGM: z.object({
        testingFacilityOfTGM: normalNameValidation('Testing Facility of TGM'),
        noOfTestsCarriedOut: normalNameValidation('Number of Tests Carried Out'),
        frequencyTests: normalNameValidation('Frequency of Tests'),
      }),
      bioPesticideFormulatedList: fileValidation(),
      periodFrom: dateValidation('Period From'),
      periodTo: dateValidation('Period To'),
    }),
  })
  .refine(
    (data) => {
      const { anyContractFormulation, contractDescription } = data.saleInspectionDetails;

      if (anyContractFormulation) {
        return !!contractDescription && contractDescription.trim() !== '';
      }
      return true;
    },
    {
      message: 'Contract Description is required when Any Contract Formulation',
      path: ['saleInspectionDetails', 'contractDescription'],
    },
  )
  .refine(
    (data) => {
      if (data.saleInspectionDetails.areProductsManufactured) {
        return (
          data.saleInspectionDetails.nameOfAgency &&
          data.saleInspectionDetails.nameOfAgency.trim() !== ''
        );
      }
      return true;
    },
    {
      message: 'Name of Agency is required',
      path: ['saleInspectionDetails', 'nameOfAgency'],
    },
  )
  .refine(
    (data) => {
      if (data.saleInspectionDetails.areProductsManufactured) {
        return (
          data.saleInspectionDetails.addressOfAgency &&
          data.saleInspectionDetails.addressOfAgency.trim() !== ''
        );
      }
      return true;
    },
    {
      message: 'Address of Agency is required',
      path: ['saleInspectionDetails', 'addressOfAgency'],
    },
  );

export const FormulationAndTechnicalSchema = z.object({
  minimumInfrastructure: z.object({
    feedingChannelChute: booleanValidation('This field'),
    jawCrusher: booleanValidation('This field'),
    rawMaterialFeedTank: booleanValidation('This field'),
    pulveriser: booleanValidation('This field'),
    blender: booleanValidation('This field'),
    siever: booleanValidation('This field'),
    bagFilter: booleanValidation('This field'),
    homogenizer: booleanValidation('This field'),
    ballMill: booleanValidation('This field'),
    weighingMachine: booleanValidation('This field'),
    platformBalance: booleanValidation('This field'),
    vesselWithStirrer: booleanValidation('This field'),
    drier: booleanValidation('This field'),
    coolingMachine: booleanValidation('This field'),
    sprayer: booleanValidation('This field'),
    waterTankForLiquid: booleanValidation('This field'),
    filter: booleanValidation('This field'),
  }),
  epquipmentForQualityControl: z.object({
    weighingBalance: booleanValidation('This field'),
    oven: booleanValidation('This field'),
    refrigerator: booleanValidation('This field'),
    phMeter: booleanValidation('This field'),
    spcMeter: booleanValidation('This field'),
    ghAnalyzer: booleanValidation('This field'),
    labSGCR: booleanValidation('This field'),
    pestiRepo: booleanValidation('This field'),
    bismForm: booleanValidation('This field'),
    sieveshaker: booleanValidation('This field'),
    fumeHood: booleanValidation('This field'),
    distilPure: booleanValidation('This field'),
    fpApparatus: booleanValidation('This field'),
    mpApparatus: booleanValidation('This field'),
  }),
  packagingPlantAndEquipment: z.object({
    pMachinery: booleanValidation('This field'),
    fMachine: booleanValidation('This field'),
    wMachine: booleanValidation('This field'),
    bMachine: booleanValidation('This field'),
    sMachine: booleanValidation('This field'),
    lEquipment: booleanValidation('This field'),
  }),
});

const unitRegisterSchema = z
  .object({
    isUnitRegistered: booleanValidation('This field'),
    registrationNumber: z.string().optional(),
    yearOfRegistration: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.isUnitRegistered) {
        return !!data.registrationNumber && data.registrationNumber.trim() !== '';
      }
      return true;
    },
    {
      message: 'Registration number is required',
      path: ['registrationNumber'],
    },
  )
  .refine(
    (data) => {
      if (data.isUnitRegistered) {
        return !!data.yearOfRegistration && data.yearOfRegistration.trim() !== '';
      }
      return true;
    },
    {
      message: 'Year of Registration is required',
      path: ['yearOfRegistration'],
    },
  );

const unitMadeSchema = z
  .object({
    hasUnitMade: booleanValidation('This field'),
    unitDescription: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.hasUnitMade) {
        return !!data.unitDescription && data.unitDescription.trim() !== '';
      }
      return true;
    },
    {
      message: 'Unit Description is required',
      path: ['unitDescription'],
    },
  );

const arrangementsSchema = z
  .object({
    detailsOfArrangements: booleanValidation('This field'),
    arrangementDetails: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.detailsOfArrangements) {
        return !!data.arrangementDetails && data.arrangementDetails.trim() !== '';
      }
      return true;
    },
    {
      message: 'Description is required',
      path: ['arrangementDetails'],
    },
  );
const internalAnalysisSchemas = z.object({
  nameOfBioPesticides: z.string().min(1, 'Name of bio-pesticide is required'),
  year: z.string().min(1, 'Year is required'),
  frequencyOfAnalysis: z.string().min(1, 'Frequency of Analysis is required'),
});

const detailsMachinerySchema = z
  .object({
    isRequiredMachinery: booleanValidation('This field'),
    machineryDetails: z.any().optional(),
  })
  .superRefine(
    (data, ctx) => {
      if (data.isRequiredMachinery === true && (!data.machineryDetails || data.machineryDetails.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['machineryDetails'],
          message: 'Plaease upload a document',
        });
      }
    },
  )

const manufacturingSaleInspectionDetailsSchema = (subCategory?: SubCategory) =>
  z.object({
    nameOfManufacturingUnit: nameValidation('unit is required'),
    siteAddress: addressValidation(false, false, false, true, false, true),
    purposeOfInspection: nameValidation('purpose of inspection'),
    otherPurposeOfInspection: z.string().optional(),
    unitRegister: unitRegisterSchema,
    isUnitCertifiedByAuthority: booleanValidation('This field'),
    whetherSufficientProvisions: booleanValidation('This field'),
    hasUnitSeparate: booleanValidation('This field'),
    isMachineryWorking: booleanValidation('This field'),
    detailsOfMachinery: z.object({
      ecFormulation: detailsMachinerySchema,
      dpFormulation: detailsMachinerySchema,
      wpFormulation: detailsMachinerySchema,
      weedicides: detailsMachinerySchema,
      other: detailsMachinerySchema,
    }),
    pesticidesFormulationDetails:
      subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS
        ? FormulationAndTechnicalSchema
        : z.any().optional(),
    pesticidesTechnicalDetails:
      subCategory !== SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS
        ? FormulationAndTechnicalSchema
        : z.any().optional(),
    // internalAnalysis: booleanValidation('This field'),
    internalAnalysisList: z.array(internalAnalysisSchemas),
    whetherBathRoomFacility: booleanValidation('This field'),
    unitMade: unitMadeSchema,
    arrangements: arrangementsSchema,
  }).superRefine(
    (data, ctx) => {
      if (data.purposeOfInspection === 'OTHERS' && (!data.otherPurposeOfInspection || data.otherPurposeOfInspection.trim() === '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['otherPurposeOfInspection'],
          message: 'Please specify other purpose of inspection',
        });
      }
    },
  )
export const PesticideManufacturingInspectionStepOneSchema = (subCategory?: SubCategory) =>
  z.object({
    saleInspectionDetails: manufacturingSaleInspectionDetailsSchema(subCategory),
  });

const insecticidesAndSampleDrawnParticularsSchema = z.object({
  year: nameValidation('Year'),
  numberOfInspectionsConductedByDAO: nameValidation('No.of inspections conducted by (DAO)'),
  numberOfBatchesManufacturedTechnical: nameValidation('No.of batches manufactured in technical'),
  numberOfBatchesManufacturedFormulation: nameValidation(
    'No.of batches manufactured in formulation',
  ),
  numberOfSamplesDrawnTechnical: nameValidation('No.of samples drawn for technical'),
  numberOfSamplesDrawnFormulation: nameValidation('No.of samples drawn for formulation'),
  numberOfSamplesMisbrandedTechnical: nameValidation('No.of samples misbranded in technical'),
  numberOfSamplesMisbrandedFormulation: nameValidation('No.of samples misbranded in formulation'),
});

const detailsOfInstalledSchema = z.object({
  formulationType: nameValidation('Formulation Type'),
  installedCapacity: nameValidation('Installed Capacity (KL/MTs)'),
  appcbConsentCapacity: nameValidation('APPCB Consent Capacity (KL/MTs)'),
  existingProduction: nameValidation('Existing Production (KL/MTs)'),
  balance: nameValidation('Balance (KL/MTs)'),
  proposedQuantity: nameValidation('Proposed Quantity to be manufactured'),
  remarks: nameValidation('Remarks'),
});

export const PesticideManufacturingInspectionStepFourSchema = (subCategory?: SubCategory) =>
  z.object({
    saleInspectionDetails: z.object({
      insecticidesAndSampleDrawnParticulars: z.array(insecticidesAndSampleDrawnParticularsSchema),
      gatherPremises: fileValidation(),
      detailsOfInspectingOfficer: z.array(inspectionDetailsSchema),
      detailsOfInstalled:
        subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS
          ? z.array(detailsOfInstalledSchema)
          : z.any().optional(),
    }),
  });

const registrationSchema = z
  .object({
    departmentOfIndustries: booleanValidation('Department of Industries Registration'),
    registrationNumber: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    yearOfRegistration: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
  })
  .refine(
    (data) => {
      if (data.departmentOfIndustries) {
        return !!data.registrationNumber && data.registrationNumber.trim() !== '';
      }
      return true;
    },
    {
      message: 'Registration number is required',
      path: ['registrationNumber'],
    },
  )
  .refine(
    (data) => {
      if (data.departmentOfIndustries) {
        return !!data.yearOfRegistration && data.yearOfRegistration.trim() !== '';
      }
      return true;
    },
    {
      message: 'Year is required',
      path: ['yearOfRegistration'],
    },
  );

const internalAnalysisSchema = z.object({
  nameOfBioPesticides: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Name of bio-pesticide is required'),
  year: z.string().min(1, 'Year is required'),
  frequencyOfAnalysis: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Frequency of analysis is required'),
  analysisResults: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Analysis results are required'),
});

const PesticidesBioPesticidesReportDataSchema = z.object({
  registration: registrationSchema,
  isUnitCertified: booleanValidation('Unit Certification Status'),
  isWhetherSufficientProvision: booleanValidation('Sufficient Provision Available'),
  hasUnitSeparate: booleanValidation('Separate Unit Availability'),
  isMachineryWorking: booleanValidation('Machinery Working Condition'),
  detailsOfMachinery: z.object({
    forBotanicalBiopesticides: fileValidation(),
    forMicrobialBiopesticides: fileValidation(),
    forBacculoViruses: fileValidation(),
    forAnyOther: fileValidation(),
  }),
  laboratoryEquipment: z
    .array(
      z.object({
        name: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .min(1, 'Equipment name is required'),
        existing: booleanValidation('Equipment Existence'), // Corrected from 'exsting'
      }),
    )
    .optional(),
  internalAnalysis: z.array(internalAnalysisSchema).optional(),
  isBathroomFacility: booleanValidation('Bathroom Facility'),
  hasUnitMade: unitMadeSchema,
  detailsOfArrangements: arrangementsSchema.optional(),
});

export const bioPesticidesInspectionReportSchema1 = z.object({
  nameOfManufacturingUnit: nameValidation('Name of Manufacturing Unit'),
  purposeOfInspection: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Purpose of inspection is required'),
  address: addressValidation(false, true, false, true, false, true),
  saleInspectionDetails: PesticidesBioPesticidesReportDataSchema,
});

const optionalnameValidation = (fieldName: string) =>
  z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .max(100, `${fieldName} must not exceed 100 characters`)
    .regex(
      /^[a-zA-Z0-9\s.,-]*$/,
      `${fieldName} can only contain letters, numbers, spaces, commas, periods, and hyphens`,
    )
    .optional();

const staffDetailsSchema = z.object({
  name: nameValidation('Name'),
  fatherName: optionalnameValidation("Father's Name"),
  qualification: nameValidation('Qualification'),
  experience: nameValidation('Experience'),
  residentialAddress: nameValidation('Residential Address'),
  qualificationCertificate: fileValidation().optional(),
});

const sourceProcurementOfTGMSchema = z.object({
  qualityAssurance: fileValidation().optional(),
  testingFacilityOfTGM: nameValidation('Testing facilities for TGM'),
  noOfTestsCarriedOut: nameValidation('Number of tests'),
  frequencyTests: nameValidation('Frequency of tests'),
});

const quantityOfBioPesticidesSchema = z
  .object({
    isQuantity: booleanValidation('Please specify if the quantity is documented'),
    bioPesticidesFormulatedList: fileValidation().optional(),
    periodFrom: dateValidation('Period from'),
    periodTo: dateValidation('Period To'),
  })
  .refine(
    (data) => {
      if (data.periodFrom && data.periodTo) {
        return new Date(data.periodFrom) <= new Date(data.periodTo);
      }
      return true;
    },
    {
      message: 'Period To must be after Period From',
      path: ['periodTo'],
    },
  );

const saleInspectionDetailsSchema = z
  .object({
    isContractFormulation: booleanValidation('Please specify if contract formulation is done'),
    contactFormulationText: nameValidation(
      'Details of contract formulation must not exceed 500 characters',
    ).optional(),
    isUnitMarketed: booleanValidation('Please specify if the unit is marketed by another agency'),
    nameOfAgency: optionalnameValidation('Name of agency'),
    addressOfAgency: optionalnameValidation('Address of agency'),
    sourceProcurementOfTGM: sourceProcurementOfTGMSchema,
    quantityOfBioPesticides: quantityOfBioPesticidesSchema,
    expertStaffConnected: z.array(staffDetailsSchema),
    responsiblePersonNominated: z.array(staffDetailsSchema),
  })
  .refine(
    (data) => {
      if (data.isContractFormulation) {
        return data.contactFormulationText && data.contactFormulationText.length > 0;
      }
      return true;
    },
    {
      message: 'Details of contract formulation are required when contract formulation is selected',
      path: ['contactFormulationText'],
    },
  )
  .refine(
    (data) => {
      if (data.isUnitMarketed) {
        return data.nameOfAgency && data.addressOfAgency;
      }
      return true;
    },
    {
      message:
        'Name and address of agency are required when the unit is marketed by another agency',
      path: ['nameOfAgency'],
    },
  );

export const bioPesticidesInspectionReportSchema2 = z.object({
  saleInspectionDetails: saleInspectionDetailsSchema,
});

const hasUnitAdequateSchema = z.object({
  isSufficientArea: booleanValidation('This field'),
  isSeparatedSections: booleanValidation('This field'),
  isVesselsFitted: booleanValidation('This field'),
  packingLines: booleanValidation('This field'),
  sealingLines: booleanValidation('This field'),
  sufficientTechnicalManPower: booleanValidation('This field'),
});

const hasUnitAppliedSchema = z
  .object({
    registrationOfNewProducts: booleanValidation('This field'),
    applicationNumber: z.string().optional(),
    dateOfValidity: dateValidation('Date Of Validity').optional(),
  })
  .refine(
    (data) => !data.registrationOfNewProducts || data.applicationNumber?.trim() !== undefined,
    {
      message: 'Application Number is required',
      path: ['applicationNumber'],
    },
  )
  .refine((data) => !data.registrationOfNewProducts || data.dateOfValidity !== undefined, {
    message: 'Date of Validity is required',
    path: ['dateOfValidity'],
  });

const securingLicenseSchema = z
  .object({
    securingLicense: booleanValidation('This field'),
    manufacturingState: z.array(z.string()).optional(),
    sellingState: z.array(z.string()).optional(),
  })
  .refine(
    (data) => !data.securingLicense || (data.manufacturingState as string | unknown[]).length > 0,
    {
      message: 'Name of the manufacturing state is required',
      path: ['manufacturingState'],
    },
  )
  .refine((data) => !data.securingLicense || (data.sellingState as string | unknown[]).length > 0, {
    message: 'Selling State is required',
    path: ['sellingState'],
  });

const detailsOfMedicalOfficer = z.object({
  name: normalNameValidation('Name'),
  qualification: normalNameValidation('Qualification'),
});

const basicDetailsSchema = z
  .object({
    areMedicalFacilities: booleanValidation('This field'),
    hasUnitStandard: booleanValidation('This field'),
    areWorkersExamined: booleanValidation('This field'),
    atWhatIntervals: z.string().optional(),
    isUnitMaintaining: booleanValidation('This field'),
    numberOfPersonsAffected: normalNameValidation('Number of persons affected'),
    isMedicalExpert: booleanValidation('This field'),
    detailsOfMedicalOfficer: detailsOfMedicalOfficer,
    howClinicSituated: normalNameValidation('How clinic situated'),
    arrangements: normalNameValidation('Arrangements'),
    areAntidotesReadily: booleanValidation('This field'),
  })
  .refine(
    (data) => {
      if (data.areWorkersExamined) {
        return !!data.atWhatIntervals && data.atWhatIntervals.trim() !== '';
      }
      return true;
    },
    {
      message: 'At what intervals is required',
      path: ['atWhatIntervals'],
    },
  );

export const PesticideManufacturingInspectionStepThreeSchema = z.object({
  saleInspectionDetails: z
    .object({
      hasUnitAdequate: hasUnitAdequateSchema,
      howAreContainersStored: booleanValidation('This field'),
      isDrinkingWater: booleanValidation('This field'),
      areWorkersTrained: booleanValidation('This field'),
      hasUnitProvidedClothing: booleanValidation('This field'),
      protectiveClothingDetails: z.string().optional(),
      hasUnitMadeArrangements: booleanValidation('This field'),
      hasFirmValidated: booleanValidation('This field'),
      airDateOfValidity: dateValidation('Air Date of Validity').optional(),
      waterDateOfValidity: dateValidation('Water Date of Validity').optional(),
      hazardousWasteDateOfValidity: dateValidation('Hazardous Waste Date of Validity').optional(),
      hasUnitApplied: hasUnitAppliedSchema,
      securingALicense: securingLicenseSchema,
      basicDetails: basicDetailsSchema,
    })
    .refine((data) => !data.hasFirmValidated || data.airDateOfValidity !== undefined, {
      message: 'Air Date of Validity is required',
      path: ['airDateOfValidity'],
    })
    .refine((data) => !data.hasFirmValidated || data.waterDateOfValidity !== undefined, {
      message: 'Water Date of Validity is required',
      path: ['waterDateOfValidity'],
    })
    .refine((data) => !data.hasFirmValidated || data.hazardousWasteDateOfValidity !== undefined, {
      message: 'Hazardous Waste Date of Validity is required',
      path: ['hazardousWasteDateOfValidity'],
    }),
});

export const bioPesticidesInspectionReportSchema3 = z.object({
  saleInspectionDetails: z.object({
    isContractFormulation: z.boolean().optional(),
    isUnitMarketed: z.boolean().optional(),
    sourceProcurementOfTGM: z
      .object({
        testingFacilityOfTGM: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        noOfTestsCarriedOut: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        frequencyTests: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        isSourceProcurementOfTGM: z.boolean().optional(),
        qualityAssurance: fileValidation().optional(),
      })
      .optional(),
    quantityOfBioPesticides: z
      .object({
        periodFrom: z.date().optional(),
        periodTo: z.date().optional(),
        isQuantity: z.boolean().optional(),
      })
      .optional(),

    hasUnitAdequate: z
      .object({
        isSufficientArea: z.boolean().optional(),
        isSeparatedSections: z.boolean().optional(),
        isVesselsFitted: z.boolean().optional(),
        packingLines: z.boolean().optional(),
        sealingLines: z.boolean().optional(),
        sufficientTechnicalManPower: z.boolean().optional(),
        isDrinkingWaterAvailable: z.boolean().optional(),
        areWorkersTrained: z.boolean().optional(),
        isUnitProvided: z.boolean().optional(),
        isUnitArrangement: z.boolean().optional(),
      })
      .optional(),

    expertStaffConnected: z
      .object({
        name: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        fatherName: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        qualification: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        Experience: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
        residentialAddress: z.string().optional(),
        otherStaff: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .optional(),
      })
      .optional(),

    basicDetails: z
      .object({
        areMedicalFacilities: z.boolean().optional(),
        hasunitStandard: z.boolean().optional(),
        areWorkersExamined: z.boolean().optional(),
        isUnitMaintaining: z.boolean().optional(),
        isPersonsAffected: z.boolean().optional(),
        isMedicalExpert: z.boolean().optional(),
        detailsOfMedicalOfficer: z
          .object({
            name: z.string().optional(),
            qualification: z.string().optional(),
          })
          .optional(),
        howClinicSituated: z.string().optional(),
        arrangements: z.string().optional(),
        areAntidotesReadily: z.boolean().optional(),
      })
      .optional(),
  }),
});

const unitAdequateDetailsSchema = z.object({
  year: nameValidation('Year'),
  numberOfInspectionsConducted: nameValidation('Number of Inspections Conducted'),
  numberOfBatches: nameValidation('Number of Batches'),
  nameOfSampleInsecticides: nameValidation('Name of Sample Insecticides'),
  numberOfSampleDrawn: optionalnameValidation('Number of Samples Drawn'),
  numberOfSamplesMisbranded: nameValidation('Number of Samples Misbranded'),
});

const inspectionsAndSampleDrawnParticularsSchema = z.object({
  year: nameValidation('Year'),
  numberOfInspectionsConductedByDAO: nameValidation('Number of Inspections Conducted By DAO'),
  numberOfBatchesManufacturedTechnical: nameValidation('Number of Batches Manufactured Technical'),
  numberOfSamplesDrawnTechnical: nameValidation('Number of Samples Drawn Technical'),
  numberOfSamplesMisbrandedTechnical: nameValidation('Number of Samples Misbranded Technical'),
});

const inspectingOfficerSchema = z.object({
  inspectorName: nameValidation('Name'),
  inspectorDesignation: nameValidation('Designation'),
  recommended: booleanValidation('Recommended details'),
});

export const bioPesticidesInspectionReportSchema4 = z.object({
  saleInspectionDetails: z.object({
    hasUnitAdequate: z.array(unitAdequateDetailsSchema),
    getherPremises: fileValidation(),
    inspectingOfficer: z.array(inspectingOfficerSchema),
  }),
});
export const bioPesticidesInspectionReport4 = z.object({
  saleInspectionDetails: z.object({
    inspectionsAndSampleDrawnParticulars: z.array(inspectionsAndSampleDrawnParticularsSchema),
    getherPremises: fileValidation(),
    inspectingOfficer: z.array(inspectingOfficerSchema),
  }),
});

const minimumInfrastructureSchema = z.object({
  technicalPlant: booleanValidation('This field'),
  formulationPlant: booleanValidation('This field'),
});

const MinimumInfrastructureTechnicalSchema = z.object({
  controlConsole: booleanValidation('This field'),
  feedTankForRawMaterial: booleanValidation('This field'),
  reactors: booleanValidation('This field'),
  distillationTowers: booleanValidation('This field'),
  evaporators: booleanValidation('This field'),
  condenserBoilerPlantSystem: booleanValidation('This field'),
  crystallizer: booleanValidation('This field'),
  centrifuge: booleanValidation('This field'),
  drier: booleanValidation('This field'),
  phaseSeparator: booleanValidation('This field'),
  extractor: booleanValidation('This field'),
  storageTank: booleanValidation('This field'),
  processWaterTank: booleanValidation('This field'),
  pipelinesWithColourCode: booleanValidation('This field'),
  gasPlant: booleanValidation('This field'),
});

const subFormulationPlantSchema = z.object({
  solid: booleanValidation('This field'),
  wgOrG: booleanValidation('This field'),
  liquid: booleanValidation('This field'),
});

const MinimumInfrastructureFormulationSchema = z.object({
  feedingChannelChute: subFormulationPlantSchema,
  jawCrusher: subFormulationPlantSchema,
  rawMaterialFeedTank: subFormulationPlantSchema,
  pulveriser: subFormulationPlantSchema,
  blender: subFormulationPlantSchema,
  siever: subFormulationPlantSchema,
  bagFilter: subFormulationPlantSchema,
  homogenizer: subFormulationPlantSchema,
  ballMill: subFormulationPlantSchema,
  weighingMachine: subFormulationPlantSchema,
  platformBalance: subFormulationPlantSchema,
  vesselWithStirrer: subFormulationPlantSchema,
  drier: subFormulationPlantSchema,
  coolingMachine: subFormulationPlantSchema,
  sprayer: subFormulationPlantSchema,
  waterTankForLiquid: subFormulationPlantSchema,
  filter: subFormulationPlantSchema,
});

const equipmentForQualityControlSchema = z.object({
  analyticalWeighingBalance: booleanValidation('This field'),
  hotAirOven: booleanValidation('This field'),
  refrigerator: booleanValidation('This field'),
  pHmeter: booleanValidation('This field'),
  spectroPhotometerOrColourimeter: booleanValidation('This field'),
  glc: booleanValidation('This field'),
  hplc: booleanValidation('This field'),
  standardGlasswareChemicalRequirements: booleanValidation('This field'),
  pesticideRepository: booleanValidation('This field'),
  specificationOrBISStandard: booleanValidation('This field'),
  sieveShaker: booleanValidation('This field'),
  fumeHood: booleanValidation('This field'),
  distilledWaterStill: booleanValidation('This field'),
  flashPointApparatus: booleanValidation('This field'),
  meltingPointApparatus: booleanValidation('This field'),
});

const technicalAndFormulationPlantSchema = z.object({
  packagingMachinery: booleanValidation('This field'),
  fillingMachineAutomaticOrSemiAutomatic: booleanValidation('This field'),
  weighingMachine: booleanValidation('This field'),
  baggingMachine: booleanValidation('This field'),
  sealingMachine: booleanValidation('This field'),
  labellingEquipment: booleanValidation('This field'),
});

export const PesticideManufacturingInspectionStepFiveSchema = (subCategory?: SubCategory) =>
  z.object({
    saleInspectionDetails: z.object({
      minimumInfrastructure: z.object({
        productionManager: minimumInfrastructureSchema,
        supervisor: minimumInfrastructureSchema,
        instrumentAndProcessControl: minimumInfrastructureSchema,
        maintenance: minimumInfrastructureSchema,
        storeKeeper: minimumInfrastructureSchema,
        qualityControlChemist: minimumInfrastructureSchema,
        securityPersonnel: minimumInfrastructureSchema,
      }),
      minimumInfrastructureMachinery: z.object({
        technicalPlant:
          subCategory !== SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS
            ? MinimumInfrastructureTechnicalSchema
            : z.any().optional(),
        formulationPlant:
          subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS
            ? MinimumInfrastructureFormulationSchema
            : z.any().optional(),
      }),
      equipmentForQualityControl: equipmentForQualityControlSchema,
      technicalAndFormulationPlant: technicalAndFormulationPlantSchema,
    }),
  });
export const operatorTrainingDetailsSchema = z.object({
  operatorFullName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  operatorQualification: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  operatorAddress: addressValidation(false, true, false, true, false, true),
  operatorMobileNumber: mobileNumberValidation(),
  fumigationOperator: booleanValidation('This field'),
  fumigationAgency: booleanValidation('This field'),
});

export const FumigationsaleInspectionDetailsSchema = z
  .object({
    siteAddress: addressValidation(false, true, false, true, false, true),
    ALPAndMBStockOnInspection: booleanValidation('This field'),
    isFumigationEquipmentWorking: booleanValidation('This field'),
    hasSeparateFumigantStorage: booleanValidation('This field'),
    arePrincipalCertificatesAttached: booleanValidation('This field'),
    registersMaintained: booleanValidation('This field'),
    fumigationAndSafetyEquipment: booleanValidation('This field'),
    premisesPhoto: z.any().optional(),
    additionalInfo: z
      .string()
      .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
      .optional(),
    fumigationAndSafetyEquipmentDoc: fileValidation(true),
    inspectionDetails: z.array(inspectionDetailsSchema),
    listofRegisters: fileValidation(true),
  })
  .refine(
    (data) => {
      if (data.fumigationAndSafetyEquipment) {
        return data.fumigationAndSafetyEquipmentDoc;
      }
      return true;
    },
    {
      message: 'At least one file  is required',
      path: ['fumigationAndSafetyEquipmentDoc'],
    },
  )
  .refine(
    (data) => {
      if (data.registersMaintained) {
        return data.listofRegisters;
      }
      return true;
    },
    {
      message: 'At least one file  is required',
      path: ['listofRegisters'],
    },
  );

export const pesticidesPCOFumigationStep1Schema = z.object({
  officerName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  officerDesignation: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  inspectionReportDate: dateValidation('Inspection Report Date'),
  placeOfInspection: dropDownValidation('Place of Inspection').optional(),
  firmName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  applicantName: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  applicantAddress: addressValidation(false, true, false, true, false, true).optional(),
  applicantMobileNumber: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .optional(),
  operatorTrainingDetails: z.array(operatorTrainingDetailsSchema),
  saleInspectionDetails: FumigationsaleInspectionDetailsSchema,
});

export const equipmentDetailsSchema = z.object({
  minUnits: nameValidation('Minimum units'),
  availableUnits: nameValidation('Available units'),
  specifications: nameValidation('Specifications'),
  purpose: nameValidation('Purpose'),
});
export const fumigationCoversSchema = (values: string[]) =>
  z.object({
    dropDown: multiSelectValidation(''),
    lowDensityPolytheneFilms: values.includes('lowDensityPolytheneFilms')
      ? equipmentDetailsSchema
      : z.any().optional(),
    rubberizedPolytheneSheets: values.includes('rubberizedPolytheneSheets')
      ? equipmentDetailsSchema
      : z.any().optional(),
  });
export const aluminimumEquipmentSchema = (values: string[]) =>
  z.object({
    fumigationCovers: fumigationCoversSchema(values),
    sandSnakes: equipmentDetailsSchema.optional(),
    hygrometer: equipmentDetailsSchema.optional(),
    toolBox: equipmentDetailsSchema.optional(),
    adhesiveTape: equipmentDetailsSchema.optional(),
    metalProbeALPTablets: equipmentDetailsSchema.optional(),
    gasMask: equipmentDetailsSchema.optional(),
    canisterALP: equipmentDetailsSchema.optional(),
    dustMasks: equipmentDetailsSchema.optional(),
    portableOxgyenCylinder: equipmentDetailsSchema.optional(),
    firstAidBox: equipmentDetailsSchema.optional(),
    goggles: equipmentDetailsSchema.optional(),
    gloves: equipmentDetailsSchema.optional(),
    resusciator: equipmentDetailsSchema.optional(),
    gumBoats: equipmentDetailsSchema.optional(),
    phosphineGas: equipmentDetailsSchema.optional(),
    dragerType: equipmentDetailsSchema.optional(),
    phosphineAlertnal: equipmentDetailsSchema.optional(),
    fireExtinguishers: equipmentDetailsSchema.optional(),
    magnifier: equipmentDetailsSchema.optional(),
    specimenTubes: equipmentDetailsSchema.optional(),
    plasticSamplingBags: equipmentDetailsSchema.optional(),
    gasMonitor: equipmentDetailsSchema.optional(),
    computerAndInternet: equipmentDetailsSchema.optional(),
    digitalCameraPhotography: equipmentDetailsSchema.optional(),
  });

export const methylBromideEquipmentSchema = z
  .object({
    fumigationCovers: equipmentDetailsSchema.optional(),
    gasLeakChecker: equipmentDetailsSchema.optional(),
    halideLeakDetector: equipmentDetailsSchema.optional(),
    vaporizerLPG: equipmentDetailsSchema.optional(),
    gasMonitor: equipmentDetailsSchema.optional(),
    stopWatch: equipmentDetailsSchema.optional(),
    thermometer: equipmentDetailsSchema.optional(),
    axialFans: equipmentDetailsSchema.optional(),
    gasMask: equipmentDetailsSchema.optional(),
    selfContainedApparatus: equipmentDetailsSchema.optional(),
    MBCanApplicator: equipmentDetailsSchema.optional(),
    sandSnakes: equipmentDetailsSchema.optional(),
    calculator: equipmentDetailsSchema.optional(),
    measuringTape: equipmentDetailsSchema.optional(),
    gasDistributionPipes: equipmentDetailsSchema.optional(),
    gasSamplingTube: equipmentDetailsSchema.optional(),
    yTConnection: equipmentDetailsSchema.optional(),
    adhesiveTape: equipmentDetailsSchema.optional(),
    gasDetector: equipmentDetailsSchema.optional(),
    pumpGasDetectors: equipmentDetailsSchema.optional(),
    gloves: equipmentDetailsSchema.optional(),
    Resuscitator: equipmentDetailsSchema.optional(),
    toolBox: equipmentDetailsSchema.optional(),
    firstAidBox: equipmentDetailsSchema.optional(),
    plasticRopes: equipmentDetailsSchema.optional(),
    fireExtinguishers: equipmentDetailsSchema.optional(),
    ProtectiveApron: equipmentDetailsSchema.optional(),
  })
  .optional();

// export const pesticidesPCOFumigationStep2Schema = z.object({
//   aluminiumPhosphideEquipment: aluminimumEquipmentSchema,
//   methylBromideEquipment: methylBromideEquipmentSchema,
// });

export const houseHoldInspectionReport = z.object({
  saleInspectionDetails: z.object({
    applicationType: nameValidation('Application type'),
    nameOfThePerson: nameValidation('Operator name'),
    isAgencyMaintainingStockRecords: booleanValidation('This field'),
    insecticideStockPositionOnInspectionDate: fileValidation(),
    technicalPerson: booleanValidation('This field'),
    saftyApplication: booleanValidation('This field'),
    isFirmSubmittingMonthlyActivityReports: booleanValidation('This field'),
    gatherThePremises: fileValidation(),
    inspectionDetails: z.array(inspectionDetailsSchema),
    premisesAddress: addressValidation(false, true, false, true, false, true),
    storageUnitAddress: addressValidation(false, false, false, true, false, true),
    inspectionType: nameValidation(''),
  }),
});

export const houseHoldInspectionReport2 = z.object({
  saleInspectionDetails: z.object({
    applicationType: nameValidation('Application type'),
    nameOfThePerson: nameValidation('Firm name'),
    isAgencyMaintainingStockRecords: booleanValidation('This field'),
    insecticideStockPositionOnInspectionDate: fileValidation(),
    isFirmSubmittingMonthlyActivityReports: booleanValidation('This field'),
    gatherThePremises: fileValidation(),
    inspectionDetails: z.array(inspectionDetailsSchema),
    premisesAddress: addressValidation(false, true, false, true, false, true),
    storageUnitAddress: addressValidation(false, false, false, true, false, true),
    inspectionType: nameValidation(''),
  }),
});

const equipCardSchema = z.object({
  // specification: z.string()
  //   .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional(),
  numberOfEquip: numberValidation('No of Units'),
  workingCondition: booleanValidation('Working Condition'),
});

export const FMicroNutrientsSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMicroNutrientReport: z.object({
      atomicAbsorption: equipCardSchema,
      spectrophotometer: equipCardSchema,
      phMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      deionizer: equipCardSchema,
      waterPlant: equipCardSchema,
      routineEquipment: equipCardSchema,
      image1: singleFileValidationSchema(true, 'Image 1 is required'),
      image2: singleFileValidationSchema(true, 'Image 2 is required'),
    }),
  }),
});

export const FNpkGranulatedMixtureSchema = z.object({
  equipmentInspectionReport: z.object({
    equipNPKGranulatedReport: z.object({
      analyticalBalance: equipCardSchema,
      chemicalBalance: equipCardSchema,
      oven: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hotPlates: equipCardSchema,
      vacuumPump: equipCardSchema,
      heatingMantle: equipCardSchema,
      sampleGrinder: equipCardSchema,
      distillationUnit: equipCardSchema,
      cumShaker: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      refrigerator: equipCardSchema,
      routineEquipment: equipCardSchema,
      image1: singleFileValidationSchema(true, 'Image 1 is required'),
      image2: singleFileValidationSchema(true, 'Image 2 is required'),
    }),
  }),
});

export const A2BioFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipBioFertlizersReport: z.object({
      hotAirOven: equipCardSchema,
      autoClave: equipCardSchema,
      bodIncubator: equipCardSchema,
      phMeter: equipCardSchema,
      laminarAirflow: equipCardSchema,
      incubatorShaker: equipCardSchema,
      countingDevice: equipCardSchema,
      waterBath: equipCardSchema,
      electronicBlance: equipCardSchema,
      distillationUnit: equipCardSchema,
      digestionUnit: equipCardSchema,
      distillationAssembly: equipCardSchema,
      standardIsSieve: equipCardSchema,
      spectrophotometer: equipCardSchema,
      microScope: equipCardSchema,
      falmePhotometer: equipCardSchema,
      rotaryShaker: equipCardSchema,
      vacuumDevice: equipCardSchema,
      vacuumPump: equipCardSchema,
      earthenPost: equipCardSchema,
      cabinetForSamples: equipCardSchema,
      vacuumDryer: equipCardSchema,
    }),
  }),
});

export const A2OrganicFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipOrganicFertlizersReport: z.object({
      hotAirOven: equipCardSchema,
      rotaryShaker: equipCardSchema,
      vacuumFiltration: equipCardSchema,
      vacuumPump: equipCardSchema,
      phMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      conductivityMeter: equipCardSchema,
      flamePhotometer: equipCardSchema,
      spectrophotometer: equipCardSchema,
      muffleFurnace: equipCardSchema,
      cumStirrer: equipCardSchema,
      atomicAbsorption: equipCardSchema,
      assemblyForAAS: equipCardSchema,
      digestionUnit: equipCardSchema,
      distillationAssembly: equipCardSchema,
      exhaustFacility: equipCardSchema,
      refluxing: equipCardSchema,
    }),
  }),
});

export const A2MicroNutrientsSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMicroNutrientsStraightReport: z.object({
      // hotAirOven: equipCardSchema,
      spectrophotometer: equipCardSchema,
      phMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      routineEquipment: equipCardSchema,
    }),
  }),
});

export const A2PotassiumSchema = z.object({
  equipmentInspectionReport: z.object({
    equipPotassiuReport: z.object({
      analyticalBalance: equipCardSchema,
      chemicalBalance: equipCardSchema,
      oven: equipCardSchema,
      muffleFurncace: equipCardSchema,
      hotPlates: equipCardSchema,
      vacuumPump: equipCardSchema,
      heatingMentle: equipCardSchema,
      sampleGrinder: equipCardSchema,
      distillationUnit: equipCardSchema,
      cumDistillation: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      refrigerator: equipCardSchema,
      routineEquipments: equipCardSchema,
    }),
  }),
});

export const A2NonEditOiledSchema = z.object({
  equipmentInspectionReport: z.object({
    equipNonEdibleReport: z.object({
      hotAirOven: equipCardSchema,
      rotaryShaker: equipCardSchema,
      vacuumFiltration: equipCardSchema,
      vacuumPump: equipCardSchema,
      phMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      conductivityMeter: equipCardSchema,
      flamePhotometer: equipCardSchema,
      spectrophotometer: equipCardSchema,
      muffleFurnace: equipCardSchema,
      cumStirrer: equipCardSchema,
      atomicAbsorption: equipCardSchema,
      assemblyForAAS: equipCardSchema,
      digestionUnit: equipCardSchema,
      distillationAssembly: equipCardSchema,
      exhaustFacility: equipCardSchema,
      refluxing: equipCardSchema,
    }),
  }),
});

export const A2WaterSolubleSchema = z.object({
  equipmentInspectionReport: z.object({
    equipWaterSoubleRerport: z.object({
      analyticalBalance: equipCardSchema,
      chemicalBalance: equipCardSchema,
      oven: equipCardSchema,
      muffleFurncace: equipCardSchema,
      hotPlates: equipCardSchema,
      vacuumPump: equipCardSchema,
      heatingMentle: equipCardSchema,
      sampleGrinder: equipCardSchema,
      distillationUnit: equipCardSchema,
      cumDistillation: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      refrigerator: equipCardSchema,
      routineEquipments: equipCardSchema,
    }),
  }),
});
export const A2BenficialSchema = z.object({
  equipmentInspectionReport: z.object({
    equipBeneficialReport: z.object({
      spectrophotometer: equipCardSchema,
      phMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      otherRoutine: equipCardSchema,
    }),
  }),
});

export const A2NitrogenousSchema = z.object({
  equipmentInspectionReport: z.object({
    equipNitrogenousReport: z.object({
      analyticalBalance: equipCardSchema,
      chemicalBalance: equipCardSchema,
      oven: equipCardSchema,
      muffleFurncace: equipCardSchema,
      hotPlates: equipCardSchema,
      vacuumPump: equipCardSchema,
      heatingMentle: equipCardSchema,
      sampleGrinder: equipCardSchema,
      distillationUnit: equipCardSchema,
      cumDistillation: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      refrigerator: equipCardSchema,
      routineEquipments: equipCardSchema,
    }),
  }),
});

export const A2SulphurSchema = z.object({
  equipmentInspectionReport: z.object({
    equipSulphurReport: z.object({
      analyticalBalance: equipCardSchema,
      phMeter: equipCardSchema,
      sieveShaker: equipCardSchema,
      oven: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vacuumPump: equipCardSchema,
      hotPlates: equipCardSchema,
      deionizer: equipCardSchema,
      sampleGrinder: equipCardSchema,
      waterDistillationPlate: equipCardSchema,
      magneticStirrer: equipCardSchema,
      routineEquip: equipCardSchema,
    }),
  }),
});

export const A2FortifiedSchema = z.object({
  equipmentInspectionReport: z.object({
    equipFortifiedReport: z.object({
      atomicAbsorption: equipCardSchema,
      spectrophotometer: equipCardSchema,
      phMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      sieveShaker: equipCardSchema,
      routineEquipment: equipCardSchema,
    }),
  }),
});

export const A2WaterMixtureSchema = z.object({
  equipmentInspectionReport: z.object({
    equipWaterMixtureRerport: z.object({
      analyticalBalance: equipCardSchema,
      chemicalBalance: equipCardSchema,
      oven: equipCardSchema,
      muffleFurncace: equipCardSchema,
      hotPlates: equipCardSchema,
      vacuumPump: equipCardSchema,
      heatingMentle: equipCardSchema,
      sampleGrinder: equipCardSchema,
      distillationUnit: equipCardSchema,
      cumDistillation: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      refrigerator: equipCardSchema,
      routineEquipments: equipCardSchema,
    }),
  }),
});

export const A2LiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipLiquidReport: z.object({
      atomicAbsorption: equipCardSchema,
      spectrophotometer: equipCardSchema,
      phMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      deionizer: equipCardSchema,
      distillationPlant: equipCardSchema,
      sieveShaker: equipCardSchema,
      routineEquipment: equipCardSchema,
    }),
  }),
});

export const A2SSRReportSchema = z.object({
  equipmentInspectionReport: z.object({
    equipSSPReport: z.object({
      analyticalBalance: equipCardSchema,
      phMeter: equipCardSchema,
      sieveShaker: equipCardSchema,
      oven: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vacuumPump: equipCardSchema,
      hotPlates: equipCardSchema,
      deionizer: equipCardSchema,
      sampleGrinder: equipCardSchema,
      magneticStirrer: equipCardSchema,
      routineEquip: equipCardSchema,
    }),
  }),
});

// 45 inspection reports

export const A2HumicAcidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcid5PercentPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2PotassiumHumateSchema = z.object({
  equipmentInspectionReport: z.object({
    equipPotassiumHumate49PercentPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumatesAndFulvatesSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumatesAndFulvates22PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2Humates12Point5PercentFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumates12Point5PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumicAcid51PercentFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcid51PercentGranularReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      hotAirOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumicAcid6PercentLiquidFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcid6PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      magneticStirrer: equipCardSchema,
      waterBath: equipCardSchema,
      whatmanGrade934AHRTUGlassMicrofiberFilters: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumicAcid15PercentGranularFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcid15PercentGranularReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTemperatureControl: equipCardSchema,
      whatmanGrade934AHRTUGlassMicrofiberFilters: equipCardSchema,
      muffleFurnace: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumicAcidAndFulvicAcidFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcidAndFulvicAcid2505PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      magneticStirrer: equipCardSchema,
      waterBath: equipCardSchema,
      whatmanGrade934AHRTUGlassMicrofiberFilters: equipCardSchema,
      muffleFurnace: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2HumicAcidAndFulvicAcid76FertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipHumicAcidAndFulvicAcid76PercentPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      magneticStirrer: equipCardSchema,
      waterBath: equipCardSchema,
      whatmanGrade934AHRTUGlassMicrofiberFilters: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});

export const A2AscophyllumNodosumFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipAscophyllumNodosum15PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hplcridSystem: equipCardSchema,
      analyticalBalance: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      refractiveIndexMeter: equipCardSchema,
      onlineVaccuumDegasser: equipCardSchema,
      quarternaryPump: equipCardSchema,
      vortexMixer: equipCardSchema,
      sonicator: equipCardSchema,
    }),
  }),
});

export const A2KappaphycusAlvareziFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipKappaphycusAlvarezii24PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      fumeHood: equipCardSchema,
      spectrophotometer: equipCardSchema,
    }),
  }),
});
export const A2SargassumTenerrimumFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipSargassumTenerrimum2PercentGranularReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      hplcridSystem: equipCardSchema,
      analyticalBalance: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
    }),
  }),
});

export const A2SargassumTenerrimum10PercentFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipSargassumTenerrimum10PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      analyticalBalance: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
    }),
  }),
});

export const A2AscophyllumNodosum7PercentFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipAscophyllumNodosum7PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      analyticalBalance: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
    }),
  }),
});

export const A2KappaphycusAlvarezii7Point2FertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipKappaphycusAlvarezii7Point2PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vortexMixer: equipCardSchema,
      spectrophotometer: equipCardSchema,
    }),
  }),
});

export const A2KappaphycusAlvarezii9Point5FertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipKappaphycusAlvarezii9Point5PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vortexMixer: equipCardSchema,
      spectrophotometer: equipCardSchema,
    }),
  }),
});

export const A2KappaphycusAlvareziiAndSargassumSwartziiFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
    }),
  }),
});

export const A2AdhatodaVassicaFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipAdhatodaVassicaPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hplc: equipCardSchema,
      uvDetector: equipCardSchema,
      microBalance: equipCardSchema,
      analyticalBalance: equipCardSchema,
      sonicator: equipCardSchema,
    }),
  }),
});

export const A2SpirulinaFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipSpirulina10PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      waterBath: equipCardSchema,
      spectrophotometer: equipCardSchema,
      automaticPipetters: equipCardSchema,
      timer: equipCardSchema,
    }),
  }),
});

export const A2AdhatodaVasicaExtractFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipAdhatodaVasicaExtract2PercentLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      hplc: equipCardSchema,
      uvDetector: equipCardSchema,
      microBalance: equipCardSchema,
      sonicator: equipCardSchema,
    }),
  }),
});

export const A2MixtureHumicAminoVitaminsBioChemicalsSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureHumicAminoVitaminsBioChemicalsPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      analyticalBalance: equipCardSchema,
      dryingOven: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
      uhplcSystemWithFLD: equipCardSchema,
      adjustableMicropipettes: equipCardSchema,
      vortexMixer: equipCardSchema,
      heatingBlock: equipCardSchema,
      laboratoryOven: equipCardSchema,
      hplcWithAminoColumn: equipCardSchema,
      elsdDetector: equipCardSchema,
      syringeFilter022: equipCardSchema,
      uvDetector: equipCardSchema,
    }),
  }),
});

export const A2MixtureSeaweedAndAlgalExtractSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureSeaweedAndAlgalExtractLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      waterBathOrDryBlockThermostat: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2MixtureSeaweedHumicFulvicAminoVitaminsSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate2: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      dryingOven: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      muffleFurnace: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
      uhplcSystemWithFLD: equipCardSchema,
      chromatographyColumnC18_3_9x150_4u: equipCardSchema,
      adjustableMicropipettes: equipCardSchema,
      heatingBlock: equipCardSchema,
      chromatographyColumnC18_250x4_6mm_5u: equipCardSchema,
      uvDetector: equipCardSchema,
      syringeFilter022: equipCardSchema,
    }),
  }),
});

export const A2MixtureAntioxidantAndVitaminsSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureAntioxidantAndVitaminsPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      chromatographyColumnC18_250x4_6mm_5u: equipCardSchema,
      uvDetector: equipCardSchema,
      syringeFilter022: equipCardSchema,
      reversePhaseLC18Column: equipCardSchema,
      sonicator: equipCardSchema,
      vacuumFiltrationAssembly: equipCardSchema,
      micropipettes: equipCardSchema,
    }),
  }),
});

export const A2MixtureHumicAcidSeaweedExtractSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureHumicAcidSeaweedExtractLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      dryingOven: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
      spectrophotometer2: equipCardSchema,
    }),
  }),
});

export const A2MixtureHumicAcidSeaweedExtractPowderSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureHumicAcidSeaweedExtractPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      analyticalBalance2: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
    }),
  }),
});
export const A2MixtureHumicAcidSeaweedExtractGranulesSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureHumicAcidSeaweedExtractGranulesReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      analyticalBalance: equipCardSchema,
      hotAirOven: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      highSpeedCentrifuge2: equipCardSchema,
      rotaryEvaporator: equipCardSchema,
      spectrophotometer: equipCardSchema,
      peristalticPump: equipCardSchema,
      rotatingShakingMixer: equipCardSchema,
      dessicator: equipCardSchema,
      waterBathOrDryBlockThermostat: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2MixtureBotanicalSeaweedExtractLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMixtureBotanicalSeaweedExtractLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      muffleFurnace: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
      highSpeedCentrifuge: equipCardSchema,
      syringeFilter045: equipCardSchema,
      spectrophotometer: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate62AnimalLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate62AnimalLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      muffleFurnace: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      vortexMixer: equipCardSchema,
      hplcRIDSystem: equipCardSchema,
    }),
  }),
});
export const A2ProteinHydrolysate36AnimalLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate36AnimalLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysates25PlantLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysates25PlantLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      waterBathOrDryBlockThermostat: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2VinasseResidueGlutamicAcid18LiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipVinasseResidueGlutamicAcid18LiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      uhplcSystemWithFLD: equipCardSchema,
      chromatographyColumnC18_4um: equipCardSchema,
      adjustableMicropipettes: equipCardSchema,
      vortexMixer: equipCardSchema,
      heatingBlock: equipCardSchema,
      laboratoryOven: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate169PlantLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate169PlantLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2BacterialBiomassHydrolysateAminoAcids2LiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipBacterialBiomassHydrolysateAminoAcids2LiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      muffleFurnace: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate15PlantGranulesSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate15PlantGranulesReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
      kjeldahlDigestionAndDistillationApparatus: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate625AnimalLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate625AnimalLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
      kjeldahlDigestionAndDistillationApparatus: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate10PlantLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate10PlantLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      waterBathOrDryBlockThermostat: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
      analyticalBalance: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate5PlantPowderSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate5PlantPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTempControl: equipCardSchema,
      constantTempWaterBath: equipCardSchema,
      whatman934AHFilter: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate20PlantLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate20PlantLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTemperatureControl: equipCardSchema,
      constantTemperatureWaterBath: equipCardSchema,
      whatmanGrade934AHGlassMicrofiberFilters: equipCardSchema,
      muffleFurnace: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
      kjeldahlDigestionAndDistillationApparatus: equipCardSchema,
      calibratedPipettes: equipCardSchema,
      autoSamplerVialWithScrewCaps: equipCardSchema,
      centrifugeTubes: equipCardSchema,
      vortexMixer: equipCardSchema,
      sonicator: equipCardSchema,
    }),
  }),
});

export const A2ProteinHydrolysate27PlantPowderSchema = z.object({
  equipmentInspectionReport: z.object({
    equipProteinHydrolysate27PlantPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      waterBathOrDryBlockThermostat: equipCardSchema,
      spectrophotometer: equipCardSchema,
      centrifuge: equipCardSchema,
      analyticalBalance: equipCardSchema,
      kjeldahlDigestionAndDistillationApparatus: equipCardSchema,
    }),
  }),
});

export const A2LipoChitooligosaccharidesEColiLiquidSchema = z.object({
  equipmentInspectionReport: z.object({
    equipLipoChitooligosaccharidesEColiLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTemperatureControl: equipCardSchema,
      constantTemperatureWaterBath: equipCardSchema,
      whatmanGrade934AHGlassMicrofiberFilters: equipCardSchema,
      calibratedPipettes: equipCardSchema,
      autoSamplerVialWithScrewCaps: equipCardSchema,
      centrifugeTubes: equipCardSchema,
      vortexMixer: equipCardSchema,
      sonicator: equipCardSchema,
    }),
  }),
});

export const A2LipaseSaccharomycesCerevisiaePowderSchema = z.object({
  equipmentInspectionReport: z.object({
    equipLipaseSaccharomycesCerevisiaePowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      spectrophotometer: equipCardSchema,
      fumeHood: equipCardSchema,
      analyticalBalance: equipCardSchema,
      waterBath: equipCardSchema,
      automaticPipettes: equipCardSchema,
      timer: equipCardSchema,
      magneticStirrer: equipCardSchema,
      pHStatTitrationSystem: equipCardSchema,
      pHElectrode: equipCardSchema,
    }),
  }),
});

export const A2MicrobialCellMethylococcusCapsulatusFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMicrobialCellMethylococcusCapsulatusPowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      hotAirOven: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTemperatureControl: equipCardSchema,
      constantTemperatureWaterBath: equipCardSchema,
      whatmanGrade934AHGlassMicrofiberFilters: equipCardSchema,
      autoclave: equipCardSchema,
      bioSafetyCabinetOrLaminarAirflowChamber: equipCardSchema,
      incubator: equipCardSchema,
      colonyCounters: equipCardSchema,
      refrigeratedMicroCentrifuge: equipCardSchema,
      vortexMixer: equipCardSchema,
      uvVisSpectrophotometer: equipCardSchema,
      thermalCycler: equipCardSchema,
      gelDocumentationSystem: equipCardSchema,
      dnaSequencer: equipCardSchema,
    }),
  }),
});

export const A2MicrobialConsortium107PowderFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equipMicrobialConsortium107PowderReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      weighingBalance: equipCardSchema,
      waterBath: equipCardSchema,
      autoclave: equipCardSchema,
      hotAirOven: equipCardSchema,
      bioSafetyCabinetOrLaminarAirflowChamber: equipCardSchema,
      incubator: equipCardSchema,
      colonyCounters: equipCardSchema,
      refrigeratedMicroCentrifuge: equipCardSchema,
      vortexMixer: equipCardSchema,
      uvVisSpectrophotometer: equipCardSchema,
      thermalCycler: equipCardSchema,
      gelDocumentationSystem: equipCardSchema,
      dnaSequencer: equipCardSchema,
    }),
  }),
});

export const A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizersSchema = z.object({
  equipmentInspectionReport: z.object({
    equip2BromoIndole3Carboxaldehyde1ppmLiquidReport: z.object({
      rotaryShaker: equipCardSchema,
      pHMeter: equipCardSchema,
      pycnometer: equipCardSchema,
      analyticalBalance: equipCardSchema,
      rotaryEvaporatorOrHotAirOvenOrHotPlate: equipCardSchema,
      magneticStirrerWithTemperatureControl: equipCardSchema,
      constantTemperatureWaterBath: equipCardSchema,
      whatmanGrade934AHGlassMicrofiberFilters: equipCardSchema,
      muffleFurnace: equipCardSchema,
      hplcUVSystem: equipCardSchema,
      syringeFilter045um: equipCardSchema,
    }),
  }),
});

// Seasonal Seed Dealer Inspection Schema
export const seasonalSeedDistrictInspectionSchema = z.object({
  dateOfInspection: dateValidation('Date of Inspection'),
  nameOfDealer: nameValidation('Name of the dealer'),
  locationAndPlaceOfBusiness: z.object({
    storage: addressValidation(false, true, false, true, false, true),
    sale: addressValidation(false, true, false, true, false, true),
  }),
  seedLicenseNo: nameValidation('Seed License No.'),
  licenseValidity: dateValidation('License Validity'),
  licenseDisplayed: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether license is displayed is required',
  }),
  stockAndSalePremisesSame: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether stock and sale premises are the same is required',
  }),
  suitabilityOfPremises: nameValidation('Suitability of premises'),
  stockAndPriceBoardExhibited: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether stock and price Board exhibited is required',
  }),
  stockRegisterMaintained: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether Stock register maintained properly is required',
  }),
  groundBalancesTallying: nameValidation('Whether ground balances are tallying'),
  billsInvoicesVerified: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether all Bills/Invoices verified is required',
  }),
  sourceOfSupplyVerified: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Source of supply certificate verified is required',
  }),
  containersLabeled: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether containers are labeled is required',
  }),
  coMarketingList: z.string().optional(),
  informingArrivals: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether the Dealer is informing arrivals is required',
  }),
  formDSubmitted: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether the Dealer is submitting Form-D is required',
  }),
  formDFailureDuration: z.string().optional(),
  properBillsIssued: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether the Dealer issuing proper bills is required',
  }),
  farmersSignaturesObtained: z.union([z.boolean(), z.literal('NA')], {
    required_error: 'Whether the dealer obtained farmers signatures is required',
  }),
  stockDetainedDetails: z.string().optional(),
  stockSeizedDetails: z.string().optional(),
  seedSamplesDrawn: z.string().optional(),
  remarks: z.string().optional(),
  photoAndLocationUpload: z.object({
    photo: singleFileValidationSchema(false, 'Photo'),
    latitude: z.number(),
    longitude: z.number(),
  }),
});

// Seasonal Seed State Inspection Schema (Storage/Processing/Packing Facility)
export const seasonalSeedStateInspectionSchema = z
  .object({
    dateOfInspection: dateValidation('Date of Inspection'),
    nameOfProcessingPackingUnit: nameValidation('Name of the Seed Processing/Packing Unit'),
    locationOfProcessingPackingUnit: addressValidation(false, true, false, true, false, true),
    licenseNumber: nameValidation('License Number'),
    licenseDateOfIssue: dateValidation('License Date of Issue'),
    licenseValidity: dateValidation('License Validity'),
    apscaRegistrationNo: nameValidation('APSCA Registration No.'),
    apscaValidity: dateValidation('APSCA Validity'),
    numberOfUnitsMachinery: nameValidation('No. of Units/Machinery available'),
    licensesDisplayed: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Licenses displayed is required',
    }),
    prescribedRegistersAvailable: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether prescribed registers are available is required',
    }),
    seedProcessingRegister: z.union([z.boolean(), z.literal('NA')]).optional(),
    seedStockRegister: z.union([z.boolean(), z.literal('NA')]).optional(),
    foundationSeedDistributionRegister: z.union([z.boolean(), z.literal('NA')]).optional(),
    processingDetailsFurnished: z.union([z.boolean(), z.literal('NA')]).optional(),
    registersCertifiedByInspector: nameValidation('Whether registers are certified is required'),
    foundationSeedCertificateAvailable: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Foundation Seed certificate is available is required',
    }),
    foundationSeedDetails: z.string().optional(),
    transferCertificateMaintained: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Transfer certificate is maintained is required',
    }),
    registersMaintainedSeparately: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether registers are maintained separately is required',
    }),
    stocksMaintainedVarietyLotWise: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether stocks are maintained variety/lot wise is required',
    }),
    seedPackedAfterGermination: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether seed is packed after germination is required',
    }),
    germinationRegisterAvailable: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether germination register is available is required',
    }),
    formDSubmitted: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Form-D is submitted is required',
    }),
    processingType: nameValidation('Processing Type (Own/Custom)'),
    customProcessingFor: z.string().optional(),
    sufficientStorageSpace: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether sufficient storage space is provided is required',
    }),
    storageSpaceAvailable: z.string().optional(),
    sufficientVentilation: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether sufficient ventilation is provided is required',
    }),
    exhaustFansProvided: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether exhaust fans are provided is required',
    }),
    disposalOfTreatedSeed: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether disposal of treated seed is properly done is required',
    }),
    stockRegisterForTreatmentChemical: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether stock register for treatment chemical is maintained is required',
    }),
    stockRegisterBalanceTallying: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether stock register balance is tallying is required',
    }),
    stockRegisterBalanceTallyingReason: z.string().optional(),
    processingUnitNameDisplayed: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether processing unit name is displayed is required',
    }),
    labelsInPrescribedProforma: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether labels are in prescribed proforma is required',
    }),
    labelsInPrescribedProformaReason: z.string().optional(),
    specificRemarks: nameValidation('Specific remarks'),
    photoAndLocationUpload: z.object({
      photo: singleFileValidationSchema(true, 'Photo'),
      latitude: z.number({
        required_error: 'Latitude is required',
        invalid_type_error: 'Latitude must be a number',
      }),
      longitude: z.number({
        required_error: 'Longitude is required',
        invalid_type_error: 'Longitude must be a number',
      }),
    }),
  })
  .superRefine((data, ctx) => {
    // Validate sub-items of prescribedRegistersAvailable when it's true
    if (data.prescribedRegistersAvailable === true) {
      if (data.seedProcessingRegister === undefined || data.seedProcessingRegister === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['seedProcessingRegister'],
          message: 'Seed Processing Register is required',
        });
      }
      if (data.seedStockRegister === undefined || data.seedStockRegister === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['seedStockRegister'],
          message: 'Seed Stock Register is required',
        });
      }
      if (
        data.foundationSeedDistributionRegister === undefined ||
        data.foundationSeedDistributionRegister === null
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['foundationSeedDistributionRegister'],
          message: 'Foundation Seed Distribution Register is required',
        });
      }
      if (
        data.processingDetailsFurnished === undefined ||
        data.processingDetailsFurnished === null
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['processingDetailsFurnished'],
          message: 'Processing Details furnished is required',
        });
      }
    }

    // Validate foundationSeedDetails when foundationSeedCertificateAvailable is true
    if (data.foundationSeedCertificateAvailable === true) {
      if (!data.foundationSeedDetails || data.foundationSeedDetails.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['foundationSeedDetails'],
          message: 'Foundation Seed Details is required when certificate is available',
        });
      }
    }

    // Validate customProcessingFor when processingType is 'Custom'
    if (data.processingType === 'Custom') {
      if (!data.customProcessingFor || data.customProcessingFor.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customProcessingFor'],
          message: 'For whom they are processing is required when processing type is Custom',
        });
      }
    }

    // Validate storageSpaceAvailable when sufficientStorageSpace is true
    if (data.sufficientStorageSpace === true) {
      if (!data.storageSpaceAvailable || data.storageSpaceAvailable.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['storageSpaceAvailable'],
          message: 'Storage space available is required when sufficient storage space is provided',
        });
      }
    }

    // Validate stockRegisterBalanceTallyingReason when stockRegisterBalanceTallying is false
    if (data.stockRegisterBalanceTallying === false) {
      if (
        !data.stockRegisterBalanceTallyingReason ||
        data.stockRegisterBalanceTallyingReason.trim() === ''
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stockRegisterBalanceTallyingReason'],
          message:
            'Reason is required when stock register balance is not tallying with ground balance',
        });
      }
    }

    // Validate labelsInPrescribedProformaReason when labelsInPrescribedProforma is false
    if (data.labelsInPrescribedProforma === false) {
      if (
        !data.labelsInPrescribedProformaReason ||
        data.labelsInPrescribedProformaReason.trim() === ''
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['labelsInPrescribedProformaReason'],
          message: 'Reason is required when labels are not in prescribed proforma',
        });
      }
    }
  });

export const insecticideDealerInspectionSchema = z
  .object({
    dateOfInspection: dateValidation('Date of Inspection'),
    nameOfDealer: nameValidation('Name of the Dealer'),
    sellingLicenseNo: nameValidation('Selling License No.'),
    address: z.object({
      sellingPoint: addressValidation(false, true, false, true, false, true),
      storagePoint: addressValidation(false, true, false, true, false, true),
    }),
    saleAndStockPremisesSame: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether sale and stock premises are the same is required',
    }),
    stockPositionAtInspection: nameValidation('Stock position at the time of Inspection'),
    groundBalanceTallying: nameValidation('Ground balance of stocks tallying details'),
    stockRegisterMaintained: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Stock Register is maintained is required',
    }),
    stockRegisterDetails: z.string().optional(),
    licenseNoMentionedOnInvoices: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether license No. is mentioned on sales invoices is required',
    }),
    purchasingFromApprovedSources: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether purchasing from approved sources is required',
    }),
    priceListExhibited: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether price list is exhibited is required',
    }),
    billsWithBatchAndTradeName: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether bills mention batch No and trade name is required',
    }),
    stocksStoredAsPerAct: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether stocks are stored as per Act is required',
    }),
    expiredStocksSegregated: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether expired stocks are segregated is required',
    }),
    expiredPesticideRegisterMaintained: z.union([z.boolean(), z.literal('NA')]).optional(),
    reportsSentRegularly: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether reports are sent regularly is required',
    }),
    formXSubmitted: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether Form.X is submitted is required',
    }),
    educationalQualificationComplied: z.union([z.boolean(), z.literal('NA')], {
      required_error: 'Whether educational qualification is complied is required',
    }),
    samplesDrawnDetails: nameValidation('Details of Samples drawn'),
    remarks: nameValidation('Remarks'),
  })
  .superRefine((data, ctx) => {
    if (data.stockRegisterMaintained === false) {
      if (!data.stockRegisterDetails || data.stockRegisterDetails.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stockRegisterDetails'],
          message: 'Stock register details are required when not maintained',
        });
      }
    }
    if (data.expiredStocksSegregated === true) {
      if (data.expiredPesticideRegisterMaintained === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['expiredPesticideRegisterMaintained'],
          message: 'Whether expired pesticide register is maintained is required',
        });
      }
    }
  });
