import { DesignationName } from '@/shared/interfaces/staff/staff.interface';
import { SLAConfig, SLAHandler } from './types';

/**
 * SLA for Seeds (State Level)
 * Placeholder values - to be updated by user
 */
export const SEEDS_STATE_SLA: SLAConfig = {
    [DesignationName.MAO]: 3,
    [DesignationName.ADA_R]: 1,
    [DesignationName.DAO]: [1, 2],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.AO_TECHNICAL]: 2,
    [DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_SEEDS]: 1,
    [DesignationName.SENIOR_OFFICE_ASSISTANT]: 2,
    [DesignationName.SUPERINTENDENT]: 1,
    [DesignationName.AGRICULTURAL_OFFICER_SRC_I]: 5,
    [DesignationName.AGRICULTURAL_OFFICER_SRC_II]: 2,
    [DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_SRC]: 2,
    [DesignationName.DEPUTY_DIRECTOR_OF_AGRICULTURE_SEEDS]: 2,
    [DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE]: 4,
};

/**
 * SLA for Seeds (District Level)
 * Placeholder values - to be updated by user
 */
export const SEEDS_DISTRICT_SLA: SLAConfig = {
    [DesignationName.MAO]: 4,
    [DesignationName.ADA_R]: [1, 2],
    [DesignationName.SENIOR_OFFICE_ASSISTANT_ADA]: 2,
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA]: 2,
    [DesignationName.DAO]: [1, 3],
    [DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.SENIOR_OFFICE_ASSISTANT_DAO]: 2,
    [DesignationName.AO_TECHNICAL]: 4,
    [DesignationName.ADA]: 2,
    [DesignationName.DDA]: 2,
};

export class SeedsSLAHandler implements SLAHandler {
    getSLALimit(designation: string, category: string, stepNumber?: number): number | null {
        let table: SLAConfig | undefined;

        if (category === 'STATE') {
            table = SEEDS_STATE_SLA;
        } else if (category === 'DISTRICT') {
            table = SEEDS_DISTRICT_SLA;
        }

        if (!table) return null;

        const configValue = table[designation as DesignationName];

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
        // Priority: Application Level (as per user request)
        const level = app.applicationForm?.level;

        if (level) {
            const levelUpper = String(level).trim().toUpperCase();
            if (levelUpper === 'STATE') return 'STATE';
            if (levelUpper === 'DISTRICT') return 'DISTRICT';
        }

        // Fallback to existing logic if level is missing (though user implies level is key)
        const subCategory = app.applicationForm?.subCategory;

        if (subCategory) {
            if (subCategory === 'NON_NOTIFIED') return 'NON_NOTIFIED';
            if (subCategory === 'NOTIFIED') return 'NOTIFIED';
            if (subCategory === 'BOTH') return 'BOTH';
        }

        return 'UNKNOWN';
    }
}
