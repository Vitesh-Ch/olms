import { DesignationName } from '@/shared/interfaces/staff/staff.interface';
import { SLAConfig, SLAHandler } from './types';

/**
 * SLA (in days) for Fertilizer Manufacturing F License
 * Total SLA: 45 Days
 * Multi-step format: If a designation appears multiple times, use an array [1st_occurrence, 2nd_occurrence, ...]
 */
export const MANUFACTURING_F_SLA: SLAConfig = {
    [DesignationName.MAO]: 5,
    [DesignationName.ADA_R]: 4,
    [DesignationName.DAO]: [1, 4],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 3,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 3,
    [DesignationName.AO_TECHNICAL]: 3,
    [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: [1, 3],
    [DesignationName.SENIOR_OFFICE_ASSISTANT_FERTILIZERS]: 3,
    [DesignationName.SUPERINTENDENT_FERTILIZERS]: 2,
    [DesignationName.AGRICULTURAL_OFFICER_FERTILIZERS]: 3,
    [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 3,
    [DesignationName.DEPUTY_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 2,
    [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 3,
    [DesignationName.C_AND_DA]: 5,
};

/**
 * SLA for Manufacturing A2 License & State Wholesale License
 * Total SLA: 30 Days
 */
export const MANUFACTURING_A2_AND_STATE_WHOLESALE_SLA: SLAConfig = {
   [DesignationName.MAO]: 4,
    [DesignationName.ADA_R]: 3,
    [DesignationName.DAO]: [1, 3],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.AO_TECHNICAL]: 2,
    [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: [1, 2],
    [DesignationName.SENIOR_OFFICE_ASSISTANT_FERTILIZERS]: 2,
    [DesignationName.SUPERINTENDENT_FERTILIZERS]: 2,
    [DesignationName.AGRICULTURAL_OFFICER_FERTILIZERS]: 2,
    [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 2,
    [DesignationName.DEPUTY_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 2,
    [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_FERTILIZERS]: 2,
};

/**
 * SLA for District Wholesale License
 * Total SLA: 21 Days
 */
export const DISTRICT_WHOLESALE_SLA: SLAConfig = {
    [DesignationName.MAO]: 5,
    [DesignationName.ADA_R]: 3,
    [DesignationName.DAO]: [1, 4],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 3,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 3,
    [DesignationName.AO_TECHNICAL]: 3,
    [DesignationName.ADA]: 2,
};

/**
 * SLA for Divisional Wholesale License
 * Total SLA: 21 Days
 */
export const DIVISIONAL_WHOLESALE_SLA: SLAConfig = {
   [DesignationName.MAO]: 7,
    [DesignationName.ADA_R]: [5, 4],
    [DesignationName.SENIOR_OFFICE_ASSISTANT_ADA]: 5,
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA]: 5,
};

/**
 * SLA for Retail Fertilizer License
 * Total SLA: 21 Days
 * Structure same as Divisional Wholesale
 */
export const RETAIL_FERTILIZER_SLA: SLAConfig = {
    [DesignationName.MAO]: 7,
    [DesignationName.ADA_R]: [5, 4],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA]: 5,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_ADA]: 5,
};

export class FertilizerSLAHandler implements SLAHandler {
    getSLALimit(designation: string, category: string, stepNumber?: number): number | null {
        let table: SLAConfig | undefined;

        switch (category) {
            case 'MANUFACTURING_F_LICENSE':
                table = MANUFACTURING_F_SLA;
                break;
            case 'MANUFACTURING_A2_LICENSE':
            case 'WHOLESALE_STATE':
                table = MANUFACTURING_A2_AND_STATE_WHOLESALE_SLA;
                break;
            case 'WHOLESALE_DISTRICT':
                table = DISTRICT_WHOLESALE_SLA;
                break;
            case 'WHOLESALE_DIVISIONAL':
                table = DIVISIONAL_WHOLESALE_SLA;
                break;
            case 'RETAIL_PRIVATE':
            case 'RETAIL_FPO':
            case 'RETAIL_COOP':
            case 'RETAIL_RSK':
            case 'RETAIL':
                table = RETAIL_FERTILIZER_SLA;
                break;
            default:
                // Try to match partial names if category comes in as "RETAIL_PRIVATE" etc but fell through
                if (category.startsWith('RETAIL')) {
                    table = RETAIL_FERTILIZER_SLA;
                } else {
                    return null;
                }
        }

        // Config value can be number or number[]
        const configValue = table?.[designation as DesignationName];

        if (configValue === undefined) return null;

        // Handle repeated designations (Array support)
        if (Array.isArray(configValue)) {
            // If stepNumber (occurrence index) is provided, use it (1-based index)
            if (stepNumber && stepNumber > 0 && stepNumber <= configValue.length) {
                return configValue[stepNumber - 1];
            }
            return Math.max(...configValue);
        }

        return configValue as number;
    }

    determineCategory(app: any): string {
        const formData = app.formData || {};
        const subCategory = app.applicationForm?.subCategory;
        const category = app.applicationForm?.category;

        // 1. RETAIL: Use formData (retailLicenseType)
        if (category === 'RETAIL') {
            const retailType = formData.retailLicenseType || formData.businessDetails?.retailType;
            if (retailType) {
                const typeUpper = String(retailType).trim().toUpperCase();

                if (
                    typeUpper.includes('CO_OPERATIVE') ||
                    typeUpper.includes('CO-OPERATIVE') ||
                    typeUpper.includes('COOPERATIVE') ||
                    typeUpper.includes('PACS')
                ) {
                    return 'RETAIL_COOP';
                }
                if (typeUpper.includes('FPO')) {
                    return 'RETAIL_FPO';
                }
                if (typeUpper.includes('RSK')) {
                    return 'RETAIL_RSK';
                }
                if (typeUpper.includes('PRIVATE') || typeUpper.includes('PRIVATE_RETAIL')) {
                    return 'RETAIL_PRIVATE';
                }
                return `RETAIL_${retailType}`;
            }
            // Fallback for Retail if no type found
            return 'RETAIL_PRIVATE';
        }

        // 2. OTHERS: Use subCategory from ApplicationForm
        if (subCategory) {
            if (subCategory === 'MANUFACTURING_F_LICENSE') return 'MANUFACTURING_F_LICENSE';
            if (subCategory === 'MANUFACTURING_A2_LICENSE') return 'MANUFACTURING_A2_LICENSE';
            if (subCategory === 'WHOLESALE_STATE') return 'WHOLESALE_STATE';
            if (subCategory === 'WHOLESALE_DISTRICT') return 'WHOLESALE_DISTRICT';
            if (subCategory === 'WHOLESALE_DIVISIONAL') return 'WHOLESALE_DIVISIONAL';
        }

        // Manufacturing fallback logic
        if (formData.fLicenseSubCategories && formData.fLicenseSubCategories.length > 0) return 'MANUFACTURING_F_LICENSE';
        if (formData.fertilizerA2Type || (formData.a2LicenseSubCategories && formData.a2LicenseSubCategories.length > 0))
            return 'MANUFACTURING_A2_LICENSE';

        // Wholesale fallback logic
        if (formData.wholesaleLicenseType) {
            if (formData.wholesaleLicenseType === 'WHOLESALE_DIVISIONAL') return 'WHOLESALE_DIVISIONAL';
            if (formData.wholesaleLicenseType === 'WHOLESALE_STATE') return 'WHOLESALE_STATE';
            if (formData.wholesaleLicenseType === 'WHOLESALE_DISTRICT') return 'WHOLESALE_DISTRICT';
            if (String(formData.wholesaleLicenseType).includes('DISTRICT')) return 'WHOLESALE_DISTRICT';
        }

        // Retail fallback logic
        // Check 1: Direct retailLicenseType (matches whatsapp api logic & observed data)
        const retailType = formData.retailLicenseType || formData.businessDetails?.retailType;

        if (retailType) {
            const typeUpper = String(retailType).trim().toUpperCase();

            if (
                typeUpper.includes('CO_OPERATIVE') ||
                typeUpper.includes('CO-OPERATIVE') ||
                typeUpper.includes('COOPERATIVE') ||
                typeUpper.includes('PACS')
            ) {
                return 'RETAIL_COOP';
            }
            if (typeUpper.includes('FPO')) {
                return 'RETAIL_FPO';
            }
            if (typeUpper.includes('RSK')) {
                return 'RETAIL_RSK';
            }
            if (typeUpper.includes('PRIVATE') || typeUpper.includes('PRIVATE_RETAIL')) {
                return 'RETAIL_PRIVATE';
            }

            return `RETAIL_${retailType}`;
        }

        // Fallback based on Form Name
        const formName = app.applicationForm?.name?.toUpperCase() || '';
        if (formName.includes('RETAIL') || (subCategory && subCategory.includes('RETAIL'))) {
            return 'RETAIL_PRIVATE'; // Default assumption
        }

        if (formName.includes('WHOLESALE') && formName.includes('DISTRICT')) return 'WHOLESALE_DISTRICT';

        return 'UNKNOWN';
    }
}
