'use server';

import { loadMappings } from './loadJson';
import { ApplicationForm } from '../../../../mobile/shared/interfaces/applicationForm/applicationForm.interface';
import { Application } from '../../../../mobile/shared/interfaces/application/Application.interface';
import { setSessionVariablesForSystem } from '../utils/rls/setSessionVariables';
import { prisma } from '@/prismaprisma';
import { Department } from '@/shared/utilities/enum/department';
import { Type } from '@/shared/utilities/enum/type';
import { Category } from '@/shared/utilities/enum/category';

type Output = { service_code: string; ddo: string; amount: string; fine_fee?: string } | { error: string };

export async function getMapping(applicationForm: ApplicationForm, licenseId?: string): Promise<Output> {
    const { id, department, type, category, subCategory } = applicationForm;

    // Validate required fields
    if (!department || !type || !category) {
        return { error: 'Missing required fields: department, type, category' };
    }

    // Load mappings
    const mappings = loadMappings();
    if (!mappings || !Array.isArray(mappings)) {
        return { error: 'Failed to load mappings' };
    }
    // Find matching mapping
    const result = mappings.find(
        (entry) =>
            entry.section === department &&
            entry.type === type &&
            entry.category === category &&
            (entry.sub_category === subCategory || (!entry.sub_category && !subCategory))
    );

    if (!result) {
        return { error: 'Mapping not found' };
    }

    // Initialize output
    let output: Output = {
        service_code: result.service_code,
        ddo: result.ddo,
        amount: result.amount,
    };

    // Set session variables
    await setSessionVariablesForSystem();

    console.log('licenseId=', licenseId);
    // Only fetch license if licenseId is provided
    if (licenseId) {
        try {
            const license = await prisma.license.findUnique({
                where: { id: licenseId, isDeleted: false },
                include: { applications: { include: { applicationForm: true } } },
            });
            if (!license) {
                return { error: 'License not found' };
            }

            // Handle SEEDS and FERTILIZERS department renewal logic
            if (
                (department === 'SEEDS' && String(type) === 'RENEWAL') ||
                (department === Department.FERTILIZERS && type === Type.RENEWAL)
            ) {
                if (!license.validity) {
                    return { error: 'License validity date is missing' };
                }
                const validityDate = new Date(license.validity);
                if (isNaN(validityDate.getTime())) {
                    return { error: 'Invalid license validity date' };
                }
                // Normalize validity date to UTC date-only (00:00:00)
                const validityUTC = Date.UTC(
                    validityDate.getUTCFullYear(),
                    validityDate.getUTCMonth(),
                    validityDate.getUTCDate()
                );

                // Current date in UTC (date-only)
                const now = new Date();
                const currentUTC = Date.UTC(
                    now.getUTCFullYear(),
                    now.getUTCMonth(),
                    now.getUTCDate()
                );

                const GRACE_PERIOD_DAYS = 30;
                const GRACE_PERIOD_MS = GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000;
                const gracePeriodEndUTC = validityUTC + GRACE_PERIOD_MS;
                if (currentUTC > validityUTC && currentUTC <= gracePeriodEndUTC) {
                    console.log("into if loop")
                    const baseAmount = parseFloat(result.amount);
                    const fineAmount =
                        department === Department.FERTILIZERS ? (category === Category.RETAIL ? 1000 : 2000) : 500;

                    const totalAmount = (baseAmount + fineAmount).toFixed(2); // keep amount as string
                    output = { ...output, amount: totalAmount };
                } else if (currentUTC > gracePeriodEndUTC) {
                    const existingRenewalApplication = license.applications?.find(
                        (app) =>
                            app.status === 'RETURNED' &&
                            app.applicationForm?.type === Type.RENEWAL &&
                            app.isDeleted === false
                    );
                    console.log(existingRenewalApplication,"existingRenewalApplication")
                    if (!existingRenewalApplication) {
                        // No renewal was ever applied
                        return { error: 'License is past the grace period' };
                    }

                    // If renewal exists (even returned), allow it
                    console.log("Renewal already initiated earlier. Allowing resubmission.");
                }
            }
        } catch (error) {
            console.error('Error fetching license:', error);
            return { error: 'Failed to process license information' };
        }
    }
    console.log('Final output:', output);
    return output;
}
