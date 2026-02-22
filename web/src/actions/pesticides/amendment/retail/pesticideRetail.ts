'use server'
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { prisma } from "../../../../../../web/lib/prisma";
import { PesticidesFormulationsApplication } from "@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { mapApplicationToPesticideFormulationsApplication, mapApplicationToPesticideFumigation, mapApplicationToPesticidesMarketingCoMarketing, mapApplicationToPesticidesMarketingOthers, mapApplicationToPesticidesMarketingOwnAP, mapApplicationToInsecticide } from "@/actions/pesticides/pesticideApplicationMapper";
import { ApPesticideMarketingOwnProductsApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { PesticideCoMarketingApplication } from "@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { PesticideMarketingByOthersApplication } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { PesticidesFumigationApplication } from "@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { InsecticideApplication } from "@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface";


export const updatePesticidesRetail = async (id: string, data: InsecticideApplication, token: string) => {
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
    return mapApplicationToInsecticide(updatedAmendment);
};