'use server';

import { processAmendmentSubmission } from '@/actions/amendment/submitAmendment';
import { handlerRegistry } from '@/actions/pesticides/amendment/amendmentHandlers.registery';
import { PesticidesApplication } from '@/sharedinterfaces/application/application.types';

export const submitPesticidesAmendment = async (application: PesticidesApplication, isApproval: boolean = false) => {
    return await processAmendmentSubmission(application, handlerRegistry, true, isApproval);
};
