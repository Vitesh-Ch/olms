'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { findApplicationByID } from "@/actions/application/application";
import { mapApplicationToPesticideNocFormBApplication} from "@/actions/pesticides/pesticideApplicationMapper";

export const getpesticideNocFormDataById = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id)
    return mapApplicationToPesticideNocFormBApplication(application);

};