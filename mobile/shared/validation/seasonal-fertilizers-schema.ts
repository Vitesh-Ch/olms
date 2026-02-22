import { z } from 'zod';
import {
  addressValidation,
  booleanOrNAValidation,
  nameValidation,
  singleFileValidationSchema,
} from './validation-schema';

// Common schemas for contravention details
const detentionSeizureValidation = z.enum(['Detention', 'Seizure'], {
  required_error: 'Detention/Seizure is required',
  invalid_type_error: 'Detention/Seizure must be either "Detention" or "Seizure"',
});

// Schema for WhetherLicenseDetails (isRequired, briefDetails, relevantDocuments)
const whetherLicenseDetailsSchema = z
  .object({
    isRequired: booleanOrNAValidation('Whether required'),
    briefDetails: z.string().optional(),
    relevantDocuments: z.any().optional(),
  })
  .superRefine((data, ctx) => {
    // If isRequired is true, briefDetails and relevantDocuments should be provided
    if (data.isRequired === true) {
      if (!data.briefDetails || data.briefDetails.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['briefDetails'],
          message: 'Brief details is required when the field is true',
        });
      }
      if (!data.relevantDocuments || data.relevantDocuments.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['relevantDocuments'],
          message: 'At least one relevant document is required when the field is true',
        });
      }
    }
  });

// Diversion details schema (for WholesaleRetailSeasonal)
const diversionDetailsSchema = (isAddMoreMode: boolean) => z
  .object({
    detentionSeizure: detentionSeizureValidation,
    category: nameValidation('Category', /^[^@*]*$/),
    grade: nameValidation('Grade', /^[^@*]*$/),
    quantityInMTs: nameValidation('Quantity in MTs'),
    valueInLakhs: nameValidation('Value in Lakhs'),
    whetherSCNIssued: isAddMoreMode  ? whetherLicenseDetailsSchema : z.any().optional(),
    whether6ACaseFiled: isAddMoreMode ? whetherLicenseDetailsSchema : z.any().optional(),
    whetherFIRCaseFiled: isAddMoreMode ? whetherLicenseDetailsSchema : z.any().optional(),
    whetherLicenseSuspended: isAddMoreMode ? whetherLicenseDetailsSchema : z.any().optional(),
    whetherLicenseCancelled: isAddMoreMode ? whetherLicenseDetailsSchema : z.any().optional(),
    remarks: isAddMoreMode ? nameValidation('Remarks') : z.any().optional(),
  });

// Product Manufacturing Details Schema
const productManufacturingDetailsSchema = z
  .object({
    category: nameValidation('Category', /^[^@*]*$/),
    grade: nameValidation('Grade', /^[^@*]*$/),
    productionCapacityMTs: nameValidation('Production Capacity of the Firm (MTs)'),
    totalQtyProducedPreviousYearMTs: nameValidation('Total Qty Produced during Previous Year (MTs)'),
    overallQtySoldPreviousYearMTs: nameValidation('Overall Qty Sold during previous Year (MTs)'),
    totalQtySoldAPPreviousYearMTs: nameValidation('Total Qty Sold in A.P. during Previous Year (MTs)'),
    totalQtyProducedCurrentYearMTs: nameValidation('Total Qty Produced during the current Year as on date of inspection (MTs)'),
    overallQtySoldCurrentYearMTs: nameValidation('Overall Qty Sold during the current Year (MTs)'),
    totalQtySoldAPCurrentYearMTs: nameValidation('Total Qty. Sold with in A.P State during the current year as on date of inspection (MTs)'),
  });

// Raw Material Details Schema
const rawMaterialDetailsSchema = z
  .object({
    category: nameValidation('Category', /^[^@*]*$/),
    nameOfRawMaterial: z.string().optional(),
    openingBalanceAsOn01AprilMTs: z.string().optional(),
    rawMaterialProcuredFrom01AprilMTs: z.string().optional(),
    totalAvailabilityMTs: z.string().optional(),
    rawMaterialConsumedMTs: z.string().optional(),
    balanceAvailableAsOnDateMTs: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // If category is NPK_GRANULATED_MIXTURE, all other fields are required
    if (data.category === 'NPK_GRANULATED_MIXTURE') {
      if (!data.nameOfRawMaterial || data.nameOfRawMaterial.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nameOfRawMaterial'],
          message: 'Name of Raw Material is required when category is NPK Granulated Mixture',
        });
      }
      if (!data.openingBalanceAsOn01AprilMTs || data.openingBalanceAsOn01AprilMTs.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['openingBalanceAsOn01AprilMTs'],
          message: 'Opening Balance as on 01.04 (MTs) is required when category is NPK Granulated Mixture',
        });
      }
      if (!data.rawMaterialProcuredFrom01AprilMTs || data.rawMaterialProcuredFrom01AprilMTs.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rawMaterialProcuredFrom01AprilMTs'],
          message: 'Raw Material Procured from 01.04 (MTs) is required when category is NPK Granulated Mixture',
        });
      }
      if (!data.totalAvailabilityMTs || data.totalAvailabilityMTs.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['totalAvailabilityMTs'],
          message: 'Total Availability (MTs) is required when category is NPK Granulated Mixture',
        });
      }
      if (!data.rawMaterialConsumedMTs || data.rawMaterialConsumedMTs.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['rawMaterialConsumedMTs'],
          message: 'Raw Material Consumed (MTs) is required when category is NPK Granulated Mixture',
        });
      }
      if (!data.balanceAvailableAsOnDateMTs || data.balanceAvailableAsOnDateMTs.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['balanceAvailableAsOnDateMTs'],
          message: 'Balance Available as on Date (MTs) is required when category is NPK Granulated Mixture',
        });
      }
    }
  });

// Ground Balance Details Schema
const groundBalanceDetailsSchema = z
  .object({
    category: nameValidation('Category', /^[^@*]*$/),
    grade: nameValidation('Grade', /^[^@*]*$/),
    groundBalanceMTs: nameValidation('Ground Balance (MTs)'),
    balanceAsPerStockRegisterMTs: nameValidation('Balance as per Stock Register (MTs)'),
    differenceOfStocksMTs: nameValidation('Difference of Stocks (MTs)'),
    stockReportDocument: singleFileValidationSchema(false, 'Stock Report Document'),
  });

// Fertilizers Seasonal Inspection Report Schema
export const fertilizersSeasonalInspectionReportSchema = (
  isAddMoreMode: boolean,
  isProductionOfDenotifiedNPK: boolean,
  isProductionOfFertilizersNotInLicense: boolean,
  isOtherContraventions: boolean,
  isGroundBalanceDetails: boolean,
) => z
  .object({
    licenseNumber: z.string().optional(),
    firmName: z.string().optional(),
    dateOfValidity: z.any().optional(),
    saleAddress: addressValidation(false, true, false, true, false, true).optional(),
    storageAddresses: z.array(addressValidation(false, true, false, true, false, true)).optional(),
    inspectionData: z.object({
      natureOfLicense: z.string().optional(),
      dealerDisplayedLicense: booleanOrNAValidation('Dealer displayed License copy'),
      isGodownSuitableForFertilizersStorage: booleanOrNAValidation('Godown suitable for fertilizers storage'),
      listOfProductsManufacturing: z.array(productManufacturingDetailsSchema),
      rawMaterialsPurchasedDetails: z.array(rawMaterialDetailsSchema),
      isRawMaterialRegister: booleanOrNAValidation('Raw Material Register'),
      isFinishedGoodsRegister: booleanOrNAValidation('Finished Goods Register'),
      isLabAnalysisRegister: booleanOrNAValidation('Lab Analysis Register'),
      isDispatchRegister: booleanOrNAValidation('Dispatch Register'),
      isStockRegisterFormN: booleanOrNAValidation('Stock Register Form N'),
      groundBalancesTallied: booleanOrNAValidation('Ground balances tallied'),
      groundBalanceDetails: isGroundBalanceDetails ? z.array(groundBalanceDetailsSchema) : z.any().optional(),
      didStockRegisterCertified: booleanOrNAValidation('Stock Register certified'),
      isRequiredEquipmentAvailable: booleanOrNAValidation('Required equipment available'),
      samplesDrawnDuringInspection: z
        .union([z.number(), z.string()])
        .refine(
          (val) => {
            if (val === undefined || val === null || val === '') return true;
            const num = typeof val === 'string' ? parseFloat(val) : val;
            return !isNaN(num) && num >= 0;
          },
          { message: 'Samples drawn must be a valid non-negative number' }
        ),
      productionOfDenotifiedNPK: z
        .object({
          isProductionOfDenotifiedNPK: booleanOrNAValidation('Production of Denotified NPK'),
          contraventionDetails: isProductionOfDenotifiedNPK ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        }),
      productionOfFertilizersNotInLicense: z
        .object({
          isProductionNotInLicense: booleanOrNAValidation('Production not in License'),
          contraventionDetails: isProductionOfFertilizersNotInLicense ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        }),
      otherContraventions: z
        .object({
          isOtherContraventions: booleanOrNAValidation('Other Contraventions'),
          anyOtherContraventionNoticed: isOtherContraventions ? nameValidation('Details of `Contravention noticed') : z.string().optional(),
          contraventionDetails: isOtherContraventions ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        }),
      remarksOfFertilizerInspector: z.string(),
      photoAndLocationUpload: z.object({
        photo: singleFileValidationSchema(false, 'Photo'),
        latitude: z.number(),
        longitude: z.number(),
      }),
    }),
  });

// Wholesale Retail Seasonal Inspection Report Schema
export const wholesaleRetailSeasonalInspectionReportSchema = (
  isAddMoreMode: boolean,
  isDiversion: boolean,
  isExcessMRP: boolean,
  isHoarding: boolean,
  isTagging: boolean,
  isSpurious: boolean,
  isOtherContraventions: boolean,
) => z
  .object({
    licenseNumber: z.string().optional(),
    firmName: z.string().optional(),
    dateOfValidity: z.any().optional(),
    saleAddress: addressValidation(false, true, false, true, false, true).optional(),
    storageAddresses: z.array(addressValidation(false, true, false, true, false, true)).optional(),
    subCategory: z.any().optional(),
    inspectionData: z.object({
      dealerDisplayedLicenseCopy: booleanOrNAValidation('Dealer displayed License copy'),
      isGodownSuitableForFertilizersStorage: booleanOrNAValidation('Godown suitable for fertilizers storage'),
      checkStockRegistersMaintainedInFormN: booleanOrNAValidation('Stock registers maintained in Form N'),
      isDealerIssuingInvoiceInFormM: booleanOrNAValidation('Dealer issuing invoice in Form M'),
      isFormMContainsLicenseNumber: booleanOrNAValidation('Form M contains License Number'),
      areStocksUpdatedAsOnDate: booleanOrNAValidation('Stocks updated as on date'),
      whetherGroundBalancesTalliedWithStockRegisterAndEPos: nameValidation('Whether Ground Balances Tallied With Stock Register And EPos'),
      areStocksMaintainedGradeWiseCompanyWise: booleanOrNAValidation('Stocks maintained grade wise company wise'),
      isDealerEnteringSourceAndInvoiceNumber: booleanOrNAValidation('Dealer entering source and invoice number'),
      didStockRegisterCertified: booleanOrNAValidation('Stock Register certified'),
      samplesDrawnDuringInspection: z
        .union([z.number(), z.string()])
        .refine(
          (val) => {
            if (val === undefined || val === null || val === '') return true;
            const num = typeof val === 'string' ? parseFloat(val) : val;
            return !isNaN(num) && num >= 0;
          },
          { message: 'Samples drawn must be a valid non-negative number' }
        ),
      diversion: z
        .object({
          isRequired: booleanOrNAValidation('Diversion'),
          diversionToOtherStates: isDiversion ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
          diversionToNonAgriculturalPurpose: isDiversion ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        }),
      excessMRPBlackMarketing: z
        .object({
          isRequired: booleanOrNAValidation('Excess MRP/Black Marketing'),
          detentionSeizureDetails: isExcessMRP ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        })
        ,
      hoarding: z
        .object({
          isRequired: booleanOrNAValidation('Hoarding'),
          detentionSeizureDetails: isHoarding ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        })
        ,
      tagging: z
        .object({
          isRequired: booleanOrNAValidation('Tagging'),
          detentionSeizureDetails: isTagging ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        })
        ,
      spuriousFertilizers: z
        .object({
          isRequired: booleanOrNAValidation('Spurious Fertilizers'),
          detentionSeizureDetails: isSpurious ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        })
        ,
      otherContraventions: z
        .object({
          isOtherContraventions: booleanOrNAValidation('Other Contraventions'),
          anyOtherContraventionNoticed: isOtherContraventions ? nameValidation('Details of `Contravention noticed') : z.string().optional(),
          contraventionDetails: isOtherContraventions ? z.array(diversionDetailsSchema(isAddMoreMode)) : z.any().optional(),
        }),
      remarksOfFertilizerInspector: nameValidation('Remarks of Fertilizer Inspector'),
      photoAndLocationUpload: z.object({
        photo: singleFileValidationSchema(false, 'Photo'),
        latitude: z.number(),
        longitude: z.number(),
      }),
    }),
  });

