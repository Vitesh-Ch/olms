
import { DesignationName } from "@/shared/interfaces/staff/staff.interface";
import { SLAConfig, SLAHandler } from "./types";

/**
 * License to Manufacture Insecticides
 * Total SLA: 40 Days
 */
export const PESTICIDES_MANUFACTURING_SLA: SLAConfig = {
  [DesignationName.MAO]: 3,
  [DesignationName.ADA_R]: 3,
  [DesignationName.DAO]: [6, 6],
  [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 3,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 3,
  [DesignationName.AO_TECHNICAL]: 3,
  [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: [2, 2],
  [DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA]: 6,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA]: 6,
  [DesignationName.SUPDT_PP]: 2,
  [DesignationName.AGRICULTURAL_OFFICER_PESTICIDES]: 4,
  [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 3,
  [DesignationName.DDA]: 2,
  [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 2,
  [DesignationName.C_AND_DA]: 7,
};

/**
 * License to Stock & Use of Restricted Insecticides
 * (Commercial Pest Control – Fumigation)
 * Total SLA: 40 Days
 */
export const PESTICIDES_FUMIGATION_SLA: SLAConfig = {
  [DesignationName.MAO]: 3,
  [DesignationName.ADA_R]: 3,
  [DesignationName.DAO]: 6,
  [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: [2, 2],
  [DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA]: 6,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA]: 6,
  [DesignationName.SUPDT_PP]: 2,
  [DesignationName.AGRICULTURAL_OFFICER_PESTICIDES]: 4,
  [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 3,
  [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 2,
  [DesignationName.C_AND_DA]: 7,
};

/**
 * License for Marketing of Pesticides (Appendix / PC)
 * Total SLA: 24 Days
 */
export const PESTICIDES_MARKETING_SLA: SLAConfig = {
  [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: [2, 3],
  [DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA]: 7,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA]: 7,
  [DesignationName.SUPDT_PP]: 2,
  [DesignationName.AGRICULTURAL_OFFICER_PESTICIDES]: 4,
  [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 3,
  [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES]: 3,
};

/**
 * License to Sell / Stock / Distribute Insecticides (Retailer – DAO level)
 * Total SLA: 21 Days
 */
export const PESTICIDES_RETAILER_SLA: SLAConfig = {
  [DesignationName.MAO]: 5,
  [DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA]: 2,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_ADA]: 2,
  [DesignationName.ADA_R]: 2,
  [DesignationName.SUPERINTENDENT_DAO]: 3,
  [DesignationName.AO_TECHNICAL]: 2,
  [DesignationName.ADA]: 2,
  [DesignationName.DDA]: 2,
  [DesignationName.DAO]: 5,        // Final approval
};

/**
 * Commercial Pest Control (Non-Fumigation / Household) – District Level
 * Total SLA: 21 Days
 */
export const PESTICIDES_NON_FUMIGATION_SLA: SLAConfig = {
  [DesignationName.MAO]: 5,
  [DesignationName.ADA_R]: 2,
  [DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA]: 2,
  [DesignationName.SENIOR_OFFICE_ASSISTANT_ADA]: 2,
  [DesignationName.SUPERINTENDENT_DAO]: 3,
  [DesignationName.AO_TECHNICAL]: 2,
  [DesignationName.ADA]: 2,
  [DesignationName.DDA]: 2,
  [DesignationName.DAO]: 5,
};

export class PesticidesSLAHandler implements SLAHandler {
  getSLALimit(designation: string, category: string, stepNumber?: number): number | null {
    let table: SLAConfig | undefined;

    switch (category) {
      case "MANUFACTURING":
      case "BIO PESTICIDES": // Assuming Bio Pesticides follows Manufacturing SLA logic (Update if different)
        table = PESTICIDES_MANUFACTURING_SLA;
        break;
      case "FUMIGATION":
      case "PCO-FUMIGATION":
        table = PESTICIDES_FUMIGATION_SLA;
        break;
      case "MARKETING":
        table = PESTICIDES_MARKETING_SLA;
        break;
      case "RETAILER":
      case "INSECTICIDE LICENSE": // Assuming this refers to Sale/Stock/Distribute
        table = PESTICIDES_RETAILER_SLA;
        break;
      case "NON_FUMIGATION":
      case "COMMERCIAL PCO NON FUMIGATION":
        table = PESTICIDES_NON_FUMIGATION_SLA;
        break;
      default:
        // Try fallback based on string containment
        if (category.includes('MANUFACTURING')) {
          table = PESTICIDES_MANUFACTURING_SLA;
        } else if (category.includes('RETAIL')) {
          table = PESTICIDES_RETAILER_SLA;
        } else {
          return null;
        }
        break;
    }

    const configValue = table?.[designation as DesignationName];

    if (configValue === undefined) return null;

    if (Array.isArray(configValue)) {
      if (stepNumber && stepNumber > 0 && stepNumber <= configValue.length) {
        return configValue[stepNumber - 1];
      }
      return Math.max(...configValue);
    }

    return configValue as number;
  }

  determineCategory(app: any): string {
    const category = app.applicationForm?.category;
    console.log('category =', category);
    const formName = app.applicationForm?.name?.toUpperCase() || "";

    console.log(`[Pesticides] Category: '${category}', FormName: '${formName}'`);

    // Priority: Use DB 'category' field if available (matches the user's report requirement)
    if (category) {
      if (category === 'PCO') return 'PCO-FUMIGATION';
      if (category === 'COMMERCIAL_PCO_NON_FUMIGATION') return 'COMMERCIAL PCO NON FUMIGATION';
      if (category === 'BIO_PESTICIDES') return 'BIO PESTICIDES';
      if (category === 'INSECTICIDE_LICENSE') return 'INSECTICIDE LICENSE';

      // Return others as-is (e.g., MANUFACTURING, MARKETING)
      return category;
    }

    // Fallback: Use form name if category field is missing
    if (formName.includes("MANUFACTURING")) return "MANUFACTURING";

    // Improved PCO Logic: Check for FUMIGATION or RESTRICTED (Used for Stock & Use)
    if ((formName.includes("FUMIGATION") || formName.includes("RESTRICTED")) && !formName.includes("NON")) return "PCO-FUMIGATION";

    if (formName.includes("COMMERCIAL") && (formName.includes("NON-FUMIGATION") || formName.includes("NON FUMIGATION"))) return "COMMERCIAL PCO NON FUMIGATION";
    if (formName.includes("HOUSEHOLD")) return "COMMERCIAL PCO NON FUMIGATION";

    if (formName.includes("MARKETING") || formName.includes("APPENDIX") || formName.includes("PRINCIPAL")) return "MARKETING";

    if (formName.includes("RETAIL") || ((formName.includes("SELL") || formName.includes("STOCK")) && !formName.includes("MANUFACTURING"))) return "INSECTICIDE LICENSE";

    return "UNKNOWN";
  }
}