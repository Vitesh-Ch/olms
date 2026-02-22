'use server';

import { processAmendmentSubmission } from '@/actions/amendment/submitAmendment';
import { handlerRegistry } from '@/actions/fertilizers/amendment/handlers.registery';
import { FertilizersApplication } from '@/sharedinterfaces/application/application.types';

export const submitFertilizersAmendment = async (application: FertilizersApplication, isApproval: boolean = false) => {
    return await processAmendmentSubmission(application, handlerRegistry, true, isApproval);
};
