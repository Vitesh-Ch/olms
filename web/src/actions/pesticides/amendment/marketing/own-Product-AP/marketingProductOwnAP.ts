'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../lib/prisma";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { mapApplicationToPesticideFormulationsApplication, mapApplicationToPesticidesMarketingOwnAP } from "@/actions/pesticides/pesticideApplicationMapper";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";


export const updateOwnProductAP = async (id: string, data: ApPesticideMarketingOwnProductsApplication, token: string) => {
    await preAuthorizeApplicant(token);
    const updatedAmendment = await prisma.application.update({
        where: { id: id },
        data: {
            applicantId: data.applicantId,
            jurisdictionId: data.jurisdictionId,
            formData: JSON.parse(JSON.stringify(data.formData)),
            department: data.department,
            status: data.status,
            referenceNo: data.referenceNo,
            amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
            updatedTimeStamp: new Date(),
            isDeleted: data.isDeleted ?? false
        }
    });
    return mapApplicationToPesticidesMarketingOwnAP(updatedAmendment);
};