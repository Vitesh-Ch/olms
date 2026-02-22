'use server';
import { ActionsTaken, ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { prisma } from '../../../lib/prisma';
import { Application, ApplicationStageStatus, Department, Designation, FormStatus, Jurisdiction, Level } from '@prisma/client';
import { Action, ApplicationForm, Step, WorkFlow } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { getDesignationAndStaffByJurisdictionId, getDesignationById, getDesignationByName, matchDesignation } from '../staff/designation';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { findApplicationFormById } from '../applicationForm/applicationForm';
import { findApplicationByID, forwardAmendment } from '../application/application';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import { mapApplicationStatusToStaffApplication } from './applicationStatusMapper';
import { getStaffByStaffId } from '../staff/staff';
import {
    AmendmentApplicationType,
    AmendmentType,
    FertilizerFormDataType,
    FertilizerRenewalType,
    FertilizersRenewalDataType,
    InspectionReportType,
    LegacyDataType,
    PesticidesAmendmentTypes,
    PesticidesFormDataType,
    PesticidesFormDataTypeWithManufacturingAddress,
    PesticidesWithMarketingFormDataType,
    SeedsAndFertilizersFormDataType,
    SeedsFormDataType,
    SeedsStateFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import {
    getDivisionJurisdiction,
    getJurisdictions,
    getMandalJurisdiction,
    getStaffByDesignationAndJurisdiction,
} from '../staff/staffDesignation';
import { Address } from '@/sharedinterfaces/address/address.interface';
import {
    createFertilizerLicense,
    createLicense,
    findLicenseByApplicationId,
    findLicenseByID,
    updateExistingNewLicense,
    updateLicense,
    updateLicensebyLicenseId,
} from '../license/license';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { InspectionType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { generateDistrictFormB } from '../pdf-forms/seed/form-B/district/districtFormB';
import { generateStateNotifiedFormB } from '../pdf-forms/seed/form-B/state/stateNotifiedFormB';
import { generateStateNonNotifiedFormB } from '../pdf-forms/seed/form-B/state/stateNonNotifiedFormB';
import { generateStateBothFormB } from '../pdf-forms/seed/form-B/state/stateBothFormB';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { Category } from '@/sharedutilities/enum/category';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { generateFLicense } from '../pdf-forms/fertilisers/license/F-License';
import { generateA2License } from '../pdf-forms/fertilisers/license/A2-License';
import { BioPesticidesFormData } from '@/sharedinterfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { DesignationName } from '@/sharedinterfaces/staff/staff.interface';
import { generatePesticidesFormulationsFormIIIPreview } from '../pdf-forms/pesticides/manufacturing/formulationForm-III';
import { generateNonFormulationsFormIIIPreview } from '../pdf-forms/pesticides/district/nonFumigationform-III';
import { generateRetailFormulationsFormIIIPreview } from '../pdf-forms/pesticides/retail/form-III';
import { generatePesticidePCOFormIIIPreview } from '../pdf-forms/pesticides/commercialPco/pcoform-III';
import { generateFormIIIForPesticidesMarketingLicense } from '../pdf-forms/pesticides/marketing/FormIIIForMarketing';
import { PesticidesNocFormBFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { processApplicationStatusSmsForApplicant } from '../utils/sms/smsTemplateDetails';
import {
    FertilizerManufacturingFLicenseRenewalApplication,
    FertilizersFlicenseRenewalData,
} from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersRenewalData, FertilizersWholesaleRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { ApplicationFilter } from '@/sharedutilities/enum/formStatus';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import {
    FertilizersManufacturingA2Amendments,
    FertilizersManufacturingFAmendments,
    FertilizersManufacturingWholeSaleAmendments,
    Pesticides_BIO_PESTICIDESAmendments,
    StateAmendment,
    NonFumigation,
} from '@/sharedutilities/enum/amendments';
import { InspectionDocumentRemarks } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { generateApprovedNocFormB } from '../pdf-forms/pesticides/manufacturing/approvedNocForm-B';
import { generateApprovedFormC } from '../pdf-forms/seed/form-C/approvedFormC';
import {
    SeedsRenewalApplication,
    SeedsRenewalFormData,
} from '../../../../mobile/shared/interfaces/seeds/renewal/renewalAmendment';
import { DistrictAmendmentType, StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { ERROR_MESSAGES } from '../utils/error/errorConstants';
import { SeedsInspectionReport } from '@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface';
import { preAuthorizeForAdminOrStaff } from '../admin/authorizeAdmin';
import { setSessionVariablesForSystem, setSystemRole } from '../utils/rls/setSessionVariables';
import { DISTRICT_FOR_SR_ASST_I, DISTRICT_FOR_SR_ASST_II, MANDAL_AND_LOCATION_CODES } from '../utils/mandalCodesForADA(R)';
import { generateWholeSaleLicense } from '../pdf-forms/fertilisers/license/Wholesale';
import { generateReatilLicense } from '../pdf-forms/fertilisers/license/Retail';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { findAndUpdateParentInspectionByCompletedChilds, updatePendingParentInspectionForStaff } from './applicationStatusHelper';
import { validateAmendmentApproval, validateSeedsRequirements, validateSeedsPremiseAction, validateSeedsVarietyAction } from './applicationStatusValidationHelper';
import { chemistAmendmentList, daytoDayAmendmentList, inclusionOfProductListWithinAp, NewMarketingOwnAPDocList, salePointAmendmentList, signedPCAuthorityAmendmentList, marketersAmendmentList } from '@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOwnAPList';
import { NewMarketingOtherThanAPDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/newMarketingOtherThanAPList';
import { CoMarketingDocList, inclusionOfProductListCoMarketing } from '@/sharedinterfaces/checkList/pestcides/marketing/coMarketingList';
import { ManufactureLicenseSeqList } from '@/sharedinterfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { RequiredDocsForPesticidesFumigationList } from '@/sharedinterfaces/checkList/pestcides/commercialPCOFumigation/pcoList';
import { insecticideRequiredDocsList } from '@/sharedinterfaces/checkList/pestcides/insecticide/InsecticideRequiredDocs';
import { NonFumigationDocumentsOrder } from '@/sharedinterfaces/checkList/pestcides/nonFumigation/NonFumigationLicenseChecklist';
import { BioPesticidesCheckList } from '@/sharedinterfaces/checkList/pestcides/bioPesticides/BioPesticidesCheckList';
import { generateFLicenseAmendtments } from '../pdf-forms/fertilisers/amendments/F-licenseAmendments';
import { leaveLicenseCheckList } from '@/sharedinterfaces/checkList/pestcides/manufacture/leaveLicenseCheckList';
import { StateNewLicenseBothChecklist, StateNewLicenseNonNotifiedChecklist, StateNewNotifiedChecklist } from '@/sharedinterfaces/checkList/seeds/state/stateNewLicense';
import { DistrictNewLicenseChecklist } from '@/sharedinterfaces/checkList/seeds/district/districtNewLicense';
import { StateRenewalLicense } from '@/sharedinterfaces/checkList/seeds/state/stateRenewalLicense';
import { DistrictRenewalDocuments } from '@/sharedinterfaces/checkList/seeds/district/districtRenewalLicense';
import {
    changeOfFirmName,
    changeOfFirmSaleAddress,
    deletionOfStorageUnit,
    inclusionOfBothVarities,
    inclusionOfNewlyImportedVarities,
    inclusionOfNonnotifiedVarities,
    inclusionOfNotifiedVarities,
    inclusionOfProcessingUnit,
    inclusionOfStorageUnit,
    requestCancellationOfLicense

} from '@/sharedinterfaces/checkList/seeds/amendments'
import { AmendmentLicense } from '@/sharedinterfaces/checkList/seeds/state/amendmentLicense';
import { FertilizersRetailRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { PesticidesManufacturingAmendments } from '@/sharedutilities/enum/amendments';
import { removeMatchedItems } from '../../components/utils/helpers';
import { PesticidesTechnicalFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesBothFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesFormulationsFormData } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { updateA2LicenseWithRenewalData, updateLicenseWithRenewalData, updateRetailLicenseWithRenewalData, updateWholesaleLicenseWithRenewalData } from '@/lib/fertilizerRenewalSync';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideAmandment } from '@/sharedutilities/enum/amendments';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesAendments } from '@/sharedutilities/enum/amendments';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { PcoAmendment } from '@/sharedutilities/enum/amendments';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticidesMarketingAmendments } from '@/sharedutilities/enum/amendments';
import { findLegacyDataById } from '../applicant/myLicense';
import { generateCancelledLicense } from '../pdf-forms/cancelLicense/cancelLicense';
import { Category as CategoryInterface } from '../dashboard/types';
import { NonFumigationAmendmentType } from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { update } from 'lodash';

export const createApplicationStatus = async (data: ApplicationStatus) => {
    // console.log('Creating ApplicationStatus with data:', data);
    return await prisma.applicationStatus.create({
        data: {
            applicationId: data.applicationId,
            status: ApplicationStageStatus.PENDING,
            sequenceNumber: data.sequenceNumber,
            stepNumber: data.stepNumber.toString(),
            actionTaken: JSON.parse(JSON.stringify(data.actionTaken)),
            designationId: data.designationId,
            verificationData: data.verificationData ? JSON.parse(JSON.stringify(data.verificationData)) : null,
            parentStepNumber: data.parentStepNumber ? data.parentStepNumber : null,
            processedById: data.processedById,
            createdTimeStamp: new Date(),
        },
    });
};

function reArrangeDocuments(documents: Document[], requiredDocsOrder: string[]): Document[] {
    const documentMap = new Map<string, Document[]>();
    const unmatchedDocumentMap = new Map<string, Document[]>();
    const noKeyDocuments: Document[] = [];

    requiredDocsOrder.forEach((docType) => documentMap.set(docType, []));

    documents.forEach((doc) => {
        if (doc.key && documentMap.has(doc.key)) {
            documentMap.get(doc.key)!.push(doc);
        } else if (doc.key) {
            if (!unmatchedDocumentMap.has(doc.key)) {
                unmatchedDocumentMap.set(doc.key, []);
            }
            unmatchedDocumentMap.get(doc.key)!.push(doc);
        } else {
            noKeyDocuments.push(doc);
        }
    });

    const orderedDocuments: Document[] = [];
    requiredDocsOrder.forEach((docType) => {
        const docs = documentMap.get(docType);
        if (docs && docs.length > 0) {
            orderedDocuments.push(...docs);
        }
    });

    unmatchedDocumentMap.forEach((docs) => {
        if (docs.length > 0) {
            orderedDocuments.push(...docs);
        }
    });

    orderedDocuments.push(...noKeyDocuments);

    return orderedDocuments;
}

const reorderDocuments = (applicationStatus: ApplicationStatus): ApplicationStatus => {
    const documents = applicationStatus.actionTaken.documents;
    const applicationForm = applicationStatus.application?.applicationForm;
    const amendmentDataForm = applicationStatus?.application?.amendmentData as PesticidesAmendmentTypes;

    if (applicationForm && applicationForm.department === Department.PESTICIDES) {
        if (applicationForm.type === Type.NEW) {
            if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                const order = NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
                const order = NewMarketingOtherThanAPDocList[0].otherthanAPItems.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                const ownOrder = CoMarketingDocList[0].items.map((doc) => doc.key);
                const coOrder = CoMarketingDocList[1].items.map((doc) => doc.key);
                const otherOrder = CoMarketingDocList[1].items.map((doc) => doc.key);
                const order = [...ownOrder, ...coOrder, ...otherOrder];
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                const ownOrder = CoMarketingDocList[0].items.map((doc) => doc.key);
                const coOrder = CoMarketingDocList[1].items.map((doc) => doc.key);
                const order = [...ownOrder, ...coOrder];
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.category === Category.MANUFACTURING) {
                if (applicationForm.subCategory === SubCategory.LEAVE_LICENSE) {
                    const order = leaveLicenseCheckList[0].items.map((doc) => doc.key);
                    applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
                } else {
                    const order = ManufactureLicenseSeqList[0].newManufactureLicense.map((doc) => doc.key);
                    applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
                }
            } else if (applicationForm.category === Category.PCO) {
                const pcoOrder = RequiredDocsForPesticidesFumigationList[0].items.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, pcoOrder);
            } else if (applicationForm.category === Category.INSECTICIDE_LICENSE) {
                const order = insecticideRequiredDocsList[0].insecticidesDocsList.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                const order = NonFumigationDocumentsOrder[0].householdorderList.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.category === Category.BIO_PESTICIDES) {
                const order = BioPesticidesCheckList[0].bioPesticidesList.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            }
        }
        if (applicationForm.type === Type.AMMENDMENT) {
            if (amendmentDataForm.firmType === 'Inclusion of pesticides in principle certificate') {
                if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP || applicationForm.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
                    const order = inclusionOfProductListWithinAp.map((doc) => doc.key);
                    applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
                }
                if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                    const order = inclusionOfProductListCoMarketing.map((doc) => doc.key);
                    applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
                }
                if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                    const order = inclusionOfProductListCoMarketing.map((doc) => doc.key);
                    applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
                }
            } else if (amendmentDataForm.firmType === 'Change of Chemist/Quality Control') {
                const order = chemistAmendmentList.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)

            } else if (amendmentDataForm.firmType === 'Change of Responsible Person for Day-to-Day Administration') {
                const order = daytoDayAmendmentList.map((doc) => doc.key)
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)

            } else if (amendmentDataForm.firmType === 'Change of Authorized Personnel to sign on Principal Certificate') {
                const order = signedPCAuthorityAmendmentList.map((doc) => doc.key)
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)

            } else if (amendmentDataForm.firmType === 'Inclusion of Stock/Storage Points') {
                const order = salePointAmendmentList.map((doc) => doc.key)
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
            } else if (amendmentDataForm.firmType === 'Inclusion of New Manufacture Unit') {
                const order = NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (amendmentDataForm.firmType === 'Inclusion of  Marketers' || amendmentDataForm.firmType === 'Inclusion of Marketer in the License') {
                const order = marketersAmendmentList.map((doc) => doc.key)
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
            }
        }
    } else if (applicationForm && applicationForm.department === Department.SEEDS) {
        let order: string[];
        const mapAndReArrange = (docArray: { id: string, key: string }[]) => {
            order = docArray.map((doc) => doc.key);
            applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
        }
        if (applicationForm.type === Type.NEW) {
            if (applicationForm.level === Level.STATE) {
                switch (applicationForm.subCategory) {
                    case SubCategory.NOTIFIED:
                        order = StateNewNotifiedChecklist.map((doc) => doc.key);
                        applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
                        break;
                    case SubCategory.NON_NOTIFIED:
                        order = StateNewLicenseNonNotifiedChecklist.map((doc) => doc.key);
                        applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
                        break;
                    case SubCategory.BOTH:
                        order = StateNewLicenseBothChecklist.map((doc) => doc.key);
                        applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
                        break;
                }
            } else if (applicationForm.level === Level.DISTRICT) {
                const order = DistrictNewLicenseChecklist.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            }
        } else if (applicationForm.type === Type.RENEWAL) {
            if (applicationForm.level === Level.STATE) {
                //The documents for All the state sub-categories for renewal are same .
                order = StateRenewalLicense[0].renewalItems.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order);
            } else if (applicationForm.level === Level.DISTRICT) {
                order = DistrictRenewalDocuments.map((doc) => doc.key);
                applicationStatus.actionTaken.documents = reArrangeDocuments(documents, order)
            }
        } else if (applicationForm.type === Type.AMMENDMENT) {
            switch (amendmentDataForm?.firmType) {
                case StateAmendment.CHANGE_OF_FIRM_NAME:
                    mapAndReArrange(changeOfFirmName);
                    break;
                case StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS:
                    mapAndReArrange(changeOfFirmSaleAddress);
                    break;
                case StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE:
                    const changePersonResponsibleItem = AmendmentLicense.find((item) => item.title === 'Change of person responsible');
                    mapAndReArrange(changePersonResponsibleItem?.changePersonResponsible ?? []);
                    break;
                case StateAmendment.DELETION_OF_STORAGE_UNIT:
                    mapAndReArrange(deletionOfStorageUnit);
                    break;
                case StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES:
                    mapAndReArrange(inclusionOfBothVarities);
                    break;
                case StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE:
                    mapAndReArrange(inclusionOfNewlyImportedVarities);
                    break;
                case StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES:
                    mapAndReArrange(inclusionOfNonnotifiedVarities);
                    break;
                case StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES:
                    mapAndReArrange(inclusionOfNotifiedVarities);
                    break;
                case StateAmendment.INCLUSION_OF_PROCESSING_UNIT:
                    mapAndReArrange(inclusionOfProcessingUnit);
                    break;
                case StateAmendment.INCLUSION_OF_STORAGE_UNIT:
                    mapAndReArrange(inclusionOfStorageUnit);
                    break;
                case StateAmendment.REQUEST_CANCELLATION_OF_LICENSE:
                    mapAndReArrange(requestCancellationOfLicense);
                    break;
            }
        }
    }


    return applicationStatus;
};

export const findApplicationStatusById = async (id: string, token: string) => {
    const processedBy = await preAuthorizeStaff(token);

    const applicationStatus = await prisma.applicationStatus.findUnique({
        where: {
            id,
            isDeleted: false,
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                    applicant: true,
                },
            },
        },
    });

    console.log(
        'application status processedBy',
        applicationStatus?.processedById,
        'current user',
        processedBy.id
    );

    if (!applicationStatus || applicationStatus.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }

    const designation = await getDesignationById(applicationStatus.designationId);

    const staff = applicationStatus.processedById
        ? await getStaffByStaffId(applicationStatus.processedById, token)
        : undefined;


    const amendmentData =
        applicationStatus.application.amendmentData as Record<string, any>;

    const firmTypes: string[] = Array.isArray(amendmentData?.firmType)
        ? amendmentData.firmType
        : amendmentData?.firmType
            ? [amendmentData.firmType]
            : [];
    const applicationForm = applicationStatus.application.applicationForm;
    const hasChangeInSaleAddress = firmTypes?.includes(
        'Change in Addrsess of Sale Unit Detail'
    ) && [CategoryInterface.RETAIL, CategoryInterface.WHOLESALE].includes(applicationForm?.category as CategoryInterface)
    const hasChangeInManufacturingAddress = firmTypes?.includes(
        'Change in Address of Manufacturing Details'
    ) && [CategoryInterface.MANUFACTURING].includes(applicationForm?.category as CategoryInterface)
    //Change in Address of Manufacturing Details
    //Change in Address of Sale Unit Details
    const vData = applicationStatus.verificationData as Record<string, any>;

    if (
        applicationForm.department === Department.FERTILIZERS &&
        applicationForm.type === Type.AMMENDMENT &&
        !hasChangeInSaleAddress &&
        !hasChangeInManufacturingAddress &&
        vData?.address &&
        Array.isArray(vData?.godownInspectionDetails) &&
        vData.godownInspectionDetails.length > 0
    ) {
        const { district, mmc, subDivision } = vData.address;

        const isAddressMatchingAnyGodown =
            vData.godownInspectionDetails.some((godown: any) => {
                const gAddress = godown?.address;
                if (!gAddress) return false;

                return (
                    gAddress.district === district ||
                    gAddress.mmc === mmc ||
                    gAddress.subDivision === subDivision
                );
            });

        if (isAddressMatchingAnyGodown) {
            const updatedVerificationData = {
                ...vData,
                address: undefined,
            };

            // await prisma.applicationStatus.update({
            //     where: { id: applicationStatus.id },
            //     data: {
            //         verificationData: updatedVerificationData,
            //     },
            // });

            applicationStatus.verificationData = updatedVerificationData;
        }
    }


    const mappedApplicationStatus = mapApplicationStatusToStaffApplication(
        applicationStatus as unknown as ApplicationStatus,
        applicationStatus.application,
        applicationStatus.application.applicationForm,
        designation.designation,
        staff?.name
    );

    return reorderDocuments(mappedApplicationStatus);
};

export const findApplicationsForStaff = async (
    page: number,
    perPage: number,
    token: string,
    status: ApplicationFilter,
    staffId?: string,
    department?: Department
) => {
    await preAuthorizeStaff(token);
    const skip = (page - 1) * perPage;

    // Build dynamic where clause
    const whereClause: any = {
        isDeleted: false,
    };

    if (staffId) {
        whereClause.processedById = staffId;
    }

    if (department) {
        whereClause.application = {
            department: department,
        };
    }
    if (status !== ApplicationFilter.ALL) {
        if (status === ApplicationFilter.RETURNED) {
            whereClause.OR = [
                {
                    actionTaken: {
                        path: ['status'],
                        equals: 'Return to Applicant',
                    },
                },
                {
                    actionTaken: {
                        path: ['status'],
                        equals: 'RETURNED',
                    },
                },
            ];
        } else if (status === ApplicationFilter.RETURN_TO_MAO) {
            whereClause.actionTaken = {
                path: ['status'],
                equals: 'Return to MAO',
            };
        } else if (status === ApplicationFilter.PENDING) {
            whereClause.status = status;
        } else {
            whereClause.actionTaken = {
                path: ['status'],
                equals: status,
            };
        }
    }

    // Fetch all application statuses with necessary includes
    const distinctApplications = await prisma.applicationStatus.groupBy({
        by: ['applicationId'],
        where: whereClause,
        _max: {
            updatedTimeStamp: true
        },
        orderBy: {
            _max: {
                updatedTimeStamp: 'desc'
            }
        },
        skip,
        take: perPage,
    });

    const pageApplicationIds = distinctApplications.map((d) => d.applicationId);

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            ...whereClause,
            applicationId: { in: pageApplicationIds }
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
        orderBy: {
            updatedTimeStamp: 'desc', // Use the correct field name as per your Prisma schema
        },
    });


    // Deduplicate by applicationId, prioritizing parent records (missing parentStepNumber or null/undefined)
    const uniqueRecordsMap = new Map();
    console.log('Total Application Statuses Fetched:', applicationStatuses);
    applicationStatuses.forEach((as) => {
        const applicationId = as.applicationId;
        const existing = uniqueRecordsMap.get(applicationId);

        // Determine if current record is a parent (no parentStepNumber field or null/undefined/empty)
        const currentIsParent = as.parentStepNumber === undefined || as.parentStepNumber === null || as.parentStepNumber === '';

        if (!existing) {
            uniqueRecordsMap.set(applicationId, as);
            return;
        }

        // Determine if existing record is a parent
        const existingIsParent =
            existing.parentStepNumber === undefined || existing.parentStepNumber === null || existing.parentStepNumber === '';

        // Replace existing record if:
        // 1. Current record is parent and existing is child
        if (currentIsParent && !existingIsParent) {
            uniqueRecordsMap.set(applicationId, as);
        }
        // Keep existing if it's already a parent or both are children
    });
    // Sort the results to match the order of ids returned by groupBy (which was ordered by max updatedTimeStamp)
    const uniqueApplicationStatuses: any[] = [];
    pageApplicationIds.forEach((id) => {
        const record = uniqueRecordsMap.get(id);
        if (record) {
            uniqueApplicationStatuses.push(record);
        }
    });

    // Count total unique items for pagination
    const totalItems = await prisma.applicationStatus
        .groupBy({
            by: ['applicationId'],
            where: whereClause,
            _count: {
                applicationId: true,
            },
        })
        .then((result) => result.length);

    const allRecords = uniqueApplicationStatuses.map((as) => {
        return mapApplicationStatusToStaffApplication(as, as.application, as.application.applicationForm);
    });

    return {
        data: allRecords,
        totalItems,
        page,
        perPage,
        totalPages: Math.ceil(totalItems / perPage),
    };
};

export const findInspectionsForStaff = async (staffId: string, token: string) => {
    await preAuthorizeStaff(token);
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            processedById: staffId,
            isDeleted: false,
            OR: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.INSPECT,
                    },
                },
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
            ],
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    // console.log('applicationStatuses+++++++++', applicationStatuses);

    const allRecords = applicationStatuses.map((as) => {
        if (!as.application) {
            return null;
        }
        return mapApplicationStatusToStaffApplication(
            as as unknown as ApplicationStatus,
            as.application,
            as.application.applicationForm
        );
    });

    return allRecords.filter((record) => record !== null);
};

export const findInspectionsForApplication = async (
    applicationId: string,
    token: string,
    isPending?: boolean,
    department?: Department
) => {
    await preAuthorizeStaff(token);
    const whereClause: any = {
        applicationId,
        isDeleted: false,
    };

    if (department === Department.SEEDS) {
        whereClause.AND = [
            {
                OR: [
                    // Scenario A: INSPECT + INSPECTION_PENDING
                    {
                        AND: [
                            {
                                actionTaken: {
                                    path: ['actions'],
                                    array_contains: Action.INSPECT,
                                },
                            },
                            {
                                actionTaken: {
                                    path: ['status'],
                                    equals: StepStatus.INSPECTION_PENDING,
                                },
                            },
                        ],
                    },

                    // Scenario B: CHILD_INSPECT + (PENDING or INSPECTION_PENDING)
                    {
                        AND: [
                            {
                                actionTaken: {
                                    path: ['actions'],
                                    array_contains: Action.CHILD_INSPECT,
                                },
                            },
                            {
                                OR: [
                                    { status: ApplicationStageStatus.PENDING },
                                    {
                                        actionTaken: {
                                            path: ['status'],
                                            equals: StepStatus.INSPECTION_PENDING,
                                        },
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        ];
    }
    else if (department === Department.FERTILIZERS) {
        whereClause.OR = [
            {
                AND: [
                    {
                        status: ApplicationStageStatus.PENDING,
                    },
                    {
                        actionTaken: {
                            path: ['actions'],
                            array_contains: Action.CHILD_INSPECT,
                        },
                    },
                ],
            },
            {
                AND: [
                    {
                        actionTaken: {
                            path: ['status'],
                            equals: StepStatus.INSPECTION_PENDING,
                        },
                    },
                    {
                        actionTaken: {
                            path: ['actions'],
                            array_contains: Action.INSPECT,
                        },
                    },
                ],
            },
        ];
    }
    else {
        whereClause.OR = [
            {
                actionTaken: {
                    path: ['actions'],
                    array_contains: Action.INSPECT,
                },
            },
            {
                actionTaken: {
                    path: ['actions'],
                    array_contains: Action.CHILD_INSPECT,
                },
            },
        ];

        if (isPending) {
            whereClause.AND = [
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_PENDING,
                    },
                },
            ];
        }
    }

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: whereClause,
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    // Map and filter valid records
    const allRecords = applicationStatuses
        .map((as) => {
            if (!as.application) return null;
            return mapApplicationStatusToStaffApplication(
                as as unknown as ApplicationStatus,
                as.application,
                as.application.applicationForm
            );
        })
        .filter((record) => record !== null);

    return allRecords;
};

export const findInspectionsForFertilizersApplication = async (applicationId: string, token: string) => {
    await preAuthorizeStaff(token);
    const whereClause: any = {
        applicationId,
        isDeleted: false,
    };

    whereClause.AND = [
        {
            status: ApplicationStageStatus.PENDING,
            stepNumber: {
                startsWith: '1',
                endsWith: '-ADA',
            },
        },
    ];

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: whereClause,
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    // Map and filter valid records
    const allRecords = applicationStatuses
        .map((as) => {
            if (!as.application) return null;
            return mapApplicationStatusToStaffApplication(
                as as unknown as ApplicationStatus,
                as.application,
                as.application.applicationForm
            );
        })
        .filter((record) => record !== null);

    return allRecords;
};
export const findPendingInspectionForStaff = async (staffId: string, token: string, applicationId: string) => {
    await preAuthorizeStaff(token);

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId,
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_PENDING,
                    },
                },
            ],
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    const records = applicationStatuses.map((as) =>
        mapApplicationStatusToStaffApplication(as as unknown as ApplicationStatus, as.application, as.application.applicationForm)
    );

    return records.filter((record) => record !== null);
};

//For MAO
export const findChildInspectionsForStaff = async (applicationId: string, token: string) => {
    await preAuthorizeStaff(token);

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId: applicationId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
                {
                    OR: [
                        {
                            actionTaken: {
                                path: ['status'],
                                equals: StepStatus.INSPECTION_PENDING,
                            },
                        },
                        {
                            status: ApplicationStageStatus.PENDING,
                        },
                    ],
                },
            ],
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    const records = applicationStatuses.map((as) =>
        mapApplicationStatusToStaffApplication(as as unknown as ApplicationStatus, as.application, as.application.applicationForm)
    );

    return records.filter((record) => record !== null);
};

export const findFertlizersInspectionsForApplication = async (applicationId: string, token: string) => {
    await preAuthorizeStaff(token);

    const whereClause: any = {
        applicationId,
        isDeleted: false,
        verificationData: {
            path: ['fertilizerInspectionDocs'],
            not: null, // Ensures fertilizerInspectionDocs key is not null
        },
    };

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: whereClause,
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });
    const allRecords = applicationStatuses.map((as) => {
        if (!as.application) {
            return null;
        }
        // console.log('applicationStatuses in application status file', JSON.parse(JSON.stringify(as)));
        return mapApplicationStatusToStaffApplication(
            as as unknown as ApplicationStatus,
            as.application,
            as.application.applicationForm
        );
    });

    return allRecords.filter((record) => record !== null);
};

export const findReturnedApplicationStatusForApplication = async (applicationId: string) => {
    const applicationStatus = await prisma.applicationStatus.findFirst({
        where: {
            applicationId,
            isDeleted: false,
            status: ApplicationStageStatus.COMPLETED,
        },
        orderBy: {
            sequenceNumber: 'desc',
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    if (!applicationStatus) {
        return null;
    }
    if (
        applicationStatus &&
        (applicationStatus.actionTaken as unknown as ActionsTaken)?.status === StepStatus.RETURN_TO_APPLICANT
    ) {
        return mapApplicationStatusToStaffApplication(
            applicationStatus as unknown as ApplicationStatus,
            applicationStatus.application,
            applicationStatus.application.applicationForm
        );
    } else {
        return null;
    }
};

export const trackStaffApprovalHistory = async (applicationId: string, token: string) => {
    try {
        return await prisma.$transaction(async (tx) => {
            // Authorize staff
            await preAuthorizeForAdminOrStaff(token, tx);

            // Fetch application statuses with related data
            const applicationStatuses = await tx.applicationStatus.findMany({
                where: {
                    isDeleted: false,
                    applicationId,
                },
                include: {
                    application: {
                        include: {
                            applicationForm: true,
                        },
                    },
                },
            });
            console.log('Application Statuses:', applicationStatuses);
            const allRecords = await Promise.all(
                applicationStatuses.map(async (as) => {
                    const designation = await getDesignationById(as.designationId, tx);

                    let staff;
                    if (as.processedById) {
                        staff = await getStaffByStaffId(as.processedById, token, tx);
                    }

                    return mapApplicationStatusToStaffApplication(
                        as as unknown as ApplicationStatus,
                        as.application,
                        as.application?.applicationForm,
                        designation?.designation,
                        staff?.name,
                        staff?.username
                    );
                })
            );
            return allRecords;
        });
    } catch (error) {
        console.error('Error in trackStaffApprovalHistory:', error);
        throw new Error('Failed to track staff approval history');
    }
};

export const updateApplicationStatusById = async (
    id: string,
    applicationStatus: ApplicationStatus,
    token: string,
    isChildInspection?: boolean
) => {
    try {
        const processedBy = await preAuthorizeStaff(token);
        const existingApplicationStatus = await prisma.applicationStatus.findUnique({
            where: {
                id: id,
                isDeleted: false,
            },
        });

        if (!existingApplicationStatus || existingApplicationStatus?.processedById !== processedBy.id) {
            throw new Error('Application form not found');
        }
        const updatedApplicationStatus = await prisma.applicationStatus.update({
            where: {
                id: id,
            },
            data: {
                verificationData: applicationStatus.verificationData
                    ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                    : null,
                actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
                updatedTimeStamp: new Date(),
                status: applicationStatus.status,
            },
        });
        const application = await findApplicationByID(applicationStatus.applicationId);

        if (!application || !application.applicationFormId) {
            throw new Error('Application Form not found for forward');
        }

        const applicationForm = await findApplicationFormById(application.applicationFormId);

        if (!applicationForm) {
            throw new Error('Application Form not found for forward');
        }
        const designation = await getDesignationById(updatedApplicationStatus.designationId);
        let staff;
        if (updatedApplicationStatus.processedById) {
            staff = await getStaffByStaffId(updatedApplicationStatus.processedById, token);
        }
        return mapApplicationStatusToStaffApplication(
            updatedApplicationStatus as unknown as ApplicationStatus,
            application,
            JSON.parse(JSON.stringify(applicationForm)),
            designation?.designation,
            staff?.name
        );
    } catch (error) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') },
        };
    }
};

export const updateChildApplicationStatusById = async (
    id: string,
    applicationStatus: ApplicationStatus,
    token: string,
    isChildInspection?: boolean
) => {
    try {
        const processedBy = await preAuthorizeStaff(token);
        const existingApplicationStatus = await prisma.applicationStatus.findUnique({
            where: {
                id: id,
                isDeleted: false,
            },
        });

        if (!existingApplicationStatus || existingApplicationStatus?.processedById !== processedBy.id) {
            throw new Error('Application form not found');
        }
        const pendingInspections = await findPendingInspectionForStaff(
            applicationStatus.processedById ?? '',
            token,
            applicationStatus.applicationId
        );
        if (pendingInspections.length > 0) {
            return {
                success: false,
                error: { message: ERROR_MESSAGES.PENDING_INSPECTIONS },
            };
        }
        if (applicationStatus?.application?.department === Department.SEEDS) {
            const pendingParentInspections = await findPendingParentInspectionForStaff(
                applicationStatus.processedById ?? '',
                token,
                applicationStatus.applicationId
            );
            if (pendingParentInspections) {
                return {
                    success: false,
                    error: { message: ERROR_MESSAGES.PENDING_INSPECTIONS },
                };
            }
            await updatePendingParentInspectionForStaff(applicationStatus.processedById ?? '', token);
        }

        const updatedApplicationStatus = await prisma.applicationStatus.update({
            where: {
                id: id,
            },
            data: {
                verificationData: applicationStatus.verificationData
                    ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                    : null,
                actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
                updatedTimeStamp: new Date(),
                status: applicationStatus.status,
            },
        });

        const application = await findApplicationByID(applicationStatus.applicationId);

        if (!application || !application.applicationFormId) {
            throw new Error('Application Form not found for forward');
        }

        const applicationForm = await findApplicationFormById(application.applicationFormId);

        if (!applicationForm) {
            throw new Error('Application Form not found for forward');
        }
        const designation = await getDesignationById(updatedApplicationStatus.designationId);
        let staff;
        if (updatedApplicationStatus.processedById) {
            staff = await getStaffByStaffId(updatedApplicationStatus.processedById, token);
        }
        if (applicationStatus.application?.department === Department.SEEDS) {
            await updateStatusOfChildApplicationStatusesForStaff(applicationStatus?.processedById ?? '', token);
            await findAndUpdateParentInspectionByCompletedChilds(applicationStatus?.processedById ?? '');
        }
        if (
            applicationForm.department == Department.FERTILIZERS &&
            (designation?.designation == 'ADA' || designation?.designation == 'ADA (R)')
        ) {
            const parentApplicationStatus = await getParentApplicationStatus(
                applicationStatus.applicationId,
                updatedApplicationStatus.parentStepNumber as string
            );

            console.log('resnnnnnnnnnn', parentApplicationStatus);

            if (parentApplicationStatus && parentApplicationStatus.actionTaken) {
                const updatedDocs = JSON.parse(JSON.stringify((updatedApplicationStatus.actionTaken as any)?.inspectionDocs));

                console.log('updatedDocsssssssss', updatedDocs);

                // Ensure inspectionDocs is always an array
                const currentDocs = ((parentApplicationStatus.actionTaken as any).inspectionDocs as any[]) ?? [];

                console.log('currentDocssssssssss', currentDocs);

                // Create a Map to track unique documents by ID
                const docMap = new Map();

                // Add current docs to the map
                currentDocs.forEach((doc) => {
                    if (doc && doc.id) {
                        docMap.set(doc.id, doc);
                    }
                });

                // Add/update with new docs (this will overwrite duplicates)
                const newDocsArray = Array.isArray(updatedDocs) ? updatedDocs : [updatedDocs];
                newDocsArray.forEach((doc) => {
                    if (doc && doc.id) {
                        docMap.set(doc.id, doc);
                    }
                });

                // Convert map back to array - this ensures no duplicates
                (parentApplicationStatus.actionTaken as any).inspectionDocs = Array.from(docMap.values());

                const resUpdate = await prisma.applicationStatus.update({
                    where: {
                        id: parentApplicationStatus.id,
                    },
                    data: {
                        actionTaken: JSON.parse(JSON.stringify(parentApplicationStatus.actionTaken)),
                    },
                });

                console.log('resUpdateeeeeeeeeeeeeeeeee', JSON.parse(JSON.stringify(resUpdate.actionTaken)));
            }
        }
        if (applicationForm.department === Department.FERTILIZERS && designation.designation === 'MAO') {
            const currentSequenceNumber = updatedApplicationStatus.sequenceNumber + 0.1;
            const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
            let step: Step | undefined;
            step = flow?.steps?.find((step) => {
                let stepMatch;

                stepMatch = step.stepNumber.toString() === String(2);

                return stepMatch;
            }) as unknown as Step;
            const nextDesignation = await getDesignationByName(step.designation, applicationForm.department);
            const storageAddress: Address = (applicationStatus.verificationData as any).godownInspectionDetails[0].address;
            const divisionJurisdiction = await getDivisionJurisdiction(
                storageAddress.district as string,
                storageAddress.subDivision as string
            );
            if (!divisionJurisdiction) {
                throw new Error('Staff not found for Forward');
            }
            console.log('nextDesignation ***&&^%$##$^&', nextDesignation);
            const normalizedDesignation = Array.isArray(nextDesignation)
                ? nextDesignation[0] ?? null
                : nextDesignation;
            const processedStaff = await getStaffByDesignationAndJurisdiction(normalizedDesignation.id, divisionJurisdiction.id);
            let adaStaff = await getStaffByStaffId(processedStaff[0].staffId);
            if (!adaStaff) {
                throw new Error('Staff not found for Forward');
            }
            let stepNumberWithSuffix = `${applicationStatus.stepNumber}-ADA`;
            let updatedActionsTaken: ActionsTaken = { ...applicationStatus.actionTaken };
            updatedActionsTaken.actions = [Action.VERIFY, Action.CHILD_INSPECT];
            updatedActionsTaken.remarks = undefined;
            updatedActionsTaken.status = StepStatus.PENDING;
            updatedActionsTaken.inspectionDocs?.forEach((doc) => {
                doc.remarks = undefined;
                doc.actions = undefined;
            });
            console.log('currentSequenceNumber', currentSequenceNumber);
            console.log('stepNumberWithSuffix', stepNumberWithSuffix);
            console.log('updatedActionsTaken', updatedActionsTaken);
            console.log('nextDesignation', nextDesignation);
            let nextDesignationId = Array.isArray(nextDesignation)
                ? nextDesignation[0]
                : nextDesignation;
            console.log('nextDesignationId', nextDesignationId);
            console.log('adaStaff', adaStaff);
            console.log('applicationStatus.parentStepNumber', applicationStatus.parentStepNumber);
            const result = await createApplicationStatusForJurisdiction(
                application.id,
                currentSequenceNumber, // Same sequenceNumber for all staff in processedByList
                stepNumberWithSuffix,
                updatedActionsTaken,
                nextDesignationId.id,
                adaStaff.id,
                undefined as unknown as InspectionReportType,
                updatedApplicationStatus.parentStepNumber as string
            );
            console.log('added new application status', result);
        }
        return mapApplicationStatusToStaffApplication(
            updatedApplicationStatus as unknown as ApplicationStatus,
            application,
            JSON.parse(JSON.stringify(applicationForm)),
            designation?.designation,
            staff?.name
        );
    } catch (error) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.APPLICATION_UPDATE_FAILED(error instanceof Error ? error.message : '') },
        };
    }
};

export const updateFertilizersInspectionRemarksById = async (
    id: string,
    token: string,
    action: Action,
    adaRemarks?: string,
    daoRemarks?: string
) => {
    await preAuthorizeStaff(token);

    const applicationStatus = await prisma.applicationStatus.findFirst({
        where: {
            verificationData: {
                path: ['fertilizerInspectionDocs'],
                array_contains: [
                    {
                        id: id,
                    },
                ],
            },
        },
    });

    if (!applicationStatus) {
        throw new Error('Application status not found for the provided document ID');
    }

    // Update the remarks for the specific document ID in fertilizerInspectionDocs
    const updatedVerificationData = {
        ...(applicationStatus.verificationData as any),
        fertilizerInspectionDocs: (applicationStatus.verificationData as any).fertilizerInspectionDocs.map(
            (doc: InspectionDocumentRemarks) =>
                doc.id === id
                    ? {
                        ...doc,
                        ...(adaRemarks !== undefined && { adaRemarks }),
                        ...(daoRemarks !== undefined && { daoRemarks }),
                        document: {
                            ...doc.document,
                            actions: action,
                        },
                    }
                    : doc
        ),
    };

    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: applicationStatus.id,
        },
        data: {
            verificationData: updatedVerificationData ? JSON.parse(JSON.stringify(updatedVerificationData)) : null,
            updatedTimeStamp: new Date(),
        },
    });

    if (!updatedApplicationStatus) {
        throw new Error('Application form not found');
    }
    const application = await findApplicationByID(applicationStatus.applicationId);

    if (!application || !application.applicationFormId) {
        throw new Error('Application Form not found for forward');
    }

    const applicationForm = await findApplicationFormById(application.applicationFormId);

    if (!applicationForm) {
        throw new Error('Application Form not found for forward');
    }
    const designation = await getDesignationById(updatedApplicationStatus.designationId);
    let staff;
    if (updatedApplicationStatus.processedById) {
        staff = await getStaffByStaffId(updatedApplicationStatus.processedById, token);
    }
    return mapApplicationStatusToStaffApplication(
        updatedApplicationStatus as unknown as ApplicationStatus,
        application,
        JSON.parse(JSON.stringify(applicationForm)),
        designation?.designation,
        staff?.name
    );
};

export const forwardApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    // console.log('actions taken in forwardApplication', JSON.parse(JSON.stringify(applicationStatus.actionTaken.inspectionDocs)));
    const processedBy = await preAuthorizeStaff(token);
    if (applicationStatus.actionTaken.actions.includes(Action.APPROVE)) {
        throw new Error('The application cannot be forwarded from the approver');
    }
    if (applicationStatus?.application?.department === Department.SEEDS) {
        await updateStatusOfParentChildInspectionsForStaff(applicationStatus?.processedById ?? '', token);
    }
    const department = applicationStatus.application?.department;
    const level = applicationStatus.application?.applicationForm?.level;
    let isAOAndADAR = false;
    if (department === Department.PESTICIDES && level === Level.DISTRICT) {
        isAOAndADAR = await checkForAOAndADAR(applicationStatus.applicationId, applicationStatus);
    }
    const pendingInspections = await findInspectionsForApplication(applicationStatus.applicationId, token, true, department);
    if (!isAOAndADAR && pendingInspections.length > 0) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.PENDING_CHILD_INSPECTIONS },
        };
    }
    const res = await findInspectionsForFertilizersApplication(applicationStatus.applicationId, token);
    if (department === Department.FERTILIZERS && res.length > 0) {
        return {
            success: false,
            error: { message: ERROR_MESSAGES.PENDING_CHILD_INSPECTIONS },
        };
    }

    if (!applicationStatus || applicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
            status: applicationStatus.status,
            updatedTimeStamp: new Date(),
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    // Increment stepNumber as a string
    const currentStepNumber = parseInt(updatedApplicationStatus.stepNumber, 10);

    const nextStepNumber = (currentStepNumber + 1).toString();

    await forwardApplicationToStaff(
        updatedApplicationStatus.applicationId,
        nextStepNumber,
        updatedApplicationStatus.sequenceNumber + 1,
        false,
        false,
        applicationStatus,
        true
    );
    if (
        applicationStatus?.designation === 'MAO' &&
        applicationStatus?.application?.applicationForm?.department === Department.SEEDS
    ) {
        await processApplicationStatusSmsForApplicant(
            updatedApplicationStatus.application as unknown as Application,
            updatedApplicationStatus.application.applicationForm as unknown as ApplicationForm,
            '',
            InspectionType.INSPECTION_APPLICANT
        );
    }
    return updatedApplicationStatus as unknown as ApplicationStatus;
};

export const checkForAOAndADAR = async (applicationId: string, applicationStatus: ApplicationStatus) => {
    const application = await findApplicationByID(applicationId);
    const formData = application.formData as unknown as PesticidesFormDataType;
    const applicationForm = await findApplicationFormById(application.applicationFormId);
    const { saleAddress, storageAddresses } = mapAddresses(applicationForm, formData);
    const designation = await getDesignationById(applicationStatus.designationId);
    let appStatus = false;
    // Vizianagaram -  In some jurisdictions, there are AOs in urban areas, but inspections can also be done by ADA(R). That means either AO or ADA(R) can perform the inspection
    if (
        (saleAddress?.district === '521' || saleAddress?.district === '506') &&
        (designation.designation === DesignationName.ADA_R || designation.designation === DesignationName.MAO)
    ) {
        const appStatus = await findPendingChildInspectionsForMAOORADAR(
            applicationId,
            applicationStatus?.processedById ?? '',
            designation
        );
        return appStatus;
    }
    return appStatus;
};

export const returnApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    const processedBy = await preAuthorizeStaff(token);
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
            status: applicationStatus.status,
            updatedTimeStamp: new Date(),
        },
    });

    if (!updatedApplicationStatus || updatedApplicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }
    const currentStepNumber = parseInt(updatedApplicationStatus.stepNumber, 10);

    const nextStepNumber = (currentStepNumber - 1).toString();
    // Increment stepNumber as a string
    await forwardApplicationToStaff(
        updatedApplicationStatus.applicationId,
        nextStepNumber,
        updatedApplicationStatus.sequenceNumber + 1,
        true
    );

    return updatedApplicationStatus as unknown as ApplicationStatus;
};

export const returnToMaoApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    const processedBy = await preAuthorizeStaff(token);
    let actionsTaken: ActionsTaken = JSON.parse(JSON.stringify(applicationStatus.actionTaken));
    actionsTaken.status = StepStatus.RETURN_TO_MAO;
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: JSON.parse(JSON.stringify(actionsTaken)),
            status: applicationStatus.status,
            updatedTimeStamp: new Date(),
        },
    });

    if (!updatedApplicationStatus || updatedApplicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }
    // Increment stepNumber as a string
    await forwardApplicationToStaff(
        updatedApplicationStatus.applicationId,
        '0',
        updatedApplicationStatus.sequenceNumber + 1,
        true,
        true
    );

    return updatedApplicationStatus as unknown as ApplicationStatus;
};

export const returnToApplicantApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    const processedBy = await preAuthorizeStaff(token);
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
            status: applicationStatus.status,
            updatedTimeStamp: new Date(),
        },
    });

    if (!updatedApplicationStatus || updatedApplicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }

    if (applicationStatus.application?.formData) {
        applicationStatus.application.formData.remarks = applicationStatus?.actionTaken?.remarks || undefined;
    }

    const applicationData = await prisma.application.findUnique({
        where: {
            id: applicationStatus.application?.id
        },
        select: {
            formData: true,
            amendmentData: true
        }
    })
    let licenseData;
    if (applicationStatus.application?.existingLicenseId) {
        licenseData = await prisma.license.findUnique({
            where: {
                id: applicationStatus.application?.existingLicenseId
            },
            select: {
                licenseData: true,
            }
        })
    }

    const applicationForms = applicationStatus.application?.applicationForm;
    const amendmentData = applicationStatus.application?.amendmentData;
    let formData = applicationStatus.application?.formData;
    const updateField = <T>(
        form: any,
        key: keyof T,
        amendmentSection: any,
        amendmentKey: string
    ) => {
        console.log('key:+:+:+:', key);
        console.log('amendmentSection:+:+:+:+', amendmentSection);
        console.log('amendmentKey:+:+:++:+:', amendmentKey);
        const removeDuplicates = removeMatchedItems(
            form[key],
            amendmentSection?.[amendmentKey]
        );
        form[key] = removeDuplicates;
    };

    if (applicationForms?.department === Department.PESTICIDES) {
        switch (applicationForms?.level) {
            // -------------------- STATE LEVEL --------------------
            case Level.STATE: {
                switch (applicationForms?.category) {
                    // -------------------- MANUFACTURING --------------------
                    case Category.MANUFACTURING: {
                        const firmType = (amendmentData as ManufacturingAmendmentType)?.firmType;
                        const form = formData as
                            | PesticidesTechnicalFormData
                            | PesticidesFormulationsFormData
                            | PesticidesBothFormData;

                        switch (firmType) {
                            case PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION:
                            case PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS:
                                updateField(form, "cibrcDetails", (amendmentData as ManufacturingAmendmentType)?.inclusionOfPesticide, "proposedPesticideFormulation");
                                break;

                            case PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE:
                            case PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS:
                                updateField(form, "marketerForLicenseDetails", (amendmentData as ManufacturingAmendmentType)?.inclusionOfMarketerLicense, "proposedMarketerDetails");
                                break;

                            case PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST:
                                updateField(form, "chemistQualification", (amendmentData as ManufacturingAmendmentType)?.inclusionOfChemist, "chemistDetails");
                                break;

                            case PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT:
                                updateField(form, "additionalStockPointAddress", (amendmentData as ManufacturingAmendmentType)?.inclusionOfStorageStockPoint, "proposedStorageAddress");
                                break;

                            default:
                                break;
                        }
                        break;
                    }

                    // -------------------- BIO PESTICIDES --------------------
                    case Category.BIO_PESTICIDES: {
                        const firmType = (amendmentData as BioPesticideTypes)?.firmType;
                        const form = formData as BioPesticidesFormData;

                        switch (firmType) {
                            case BioPesticidesAendments.INCLUSION_OF_CHEMIST:
                                updateField(form, "chemistQualification", (amendmentData as BioPesticideTypes)?.inclusionOfChemist, "chemistDetails");
                                break;

                            case BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT:
                                updateField(form, "additionalStockPointAddress", (amendmentData as BioPesticideTypes)?.inclusionOfStorageStockPoint, "proposedStorageAddress");
                                break;

                            case BioPesticidesAendments.INCLUSION_OF_PESTICIDES:
                                updateField(form, "cibrcDetails", (amendmentData as BioPesticideTypes)?.inclusionOfPesticide, "proposedPesticideFormulation");
                                break;

                            case BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE:
                                updateField(form, "marketerForLicenseDetails", (amendmentData as BioPesticideTypes)?.inclusionOfMarketerLicense, "proposedMarketerDetails");
                                break;

                            default:
                                break;
                        }
                        break;
                    }

                    // -------------------- PCO --------------------
                    case Category.PCO: {
                        const firmType = (amendmentData as unknown as PcoAmendmentType)?.firmType;
                        const form = formData as PesticidesFumigationFormData;

                        if (firmType === PcoAmendment.INCLUSION_OF_OPERATOR) {
                            updateField(form, "operatorTrainingDetails", (amendmentData as unknown as PcoAmendmentType)?.inclusionOfOperator, "proposedOperator");
                        } else if (firmType === PcoAmendment.INCLUSION_OF_INSECTICIDES) {
                            formData = JSON.parse(JSON.stringify(licenseData?.licenseData));
                        }
                        break;
                    }

                    // -------------------- MARKETING --------------------
                    case Category.MARKETING: {
                        const firmType = (amendmentData as MarketingAmendmentType)?.firmType;
                        const form = formData as ApPesticideMarketingOwnProductsFormData | PesticideCoMarketingFormData | PesticideMarketingByOthersFormData | NonApPesticidesMarketingOwnProductsFormData;

                        switch (firmType) {
                            case PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE:
                                updateField(form, "responsibleAuthorizedPerson", (amendmentData as MarketingAmendmentType)?.inclusionOfAuthorizedPerson, "proposedPerson");
                                break;
                            case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION:
                                updateField(form, "responsibleDayToDayPerson", (amendmentData as MarketingAmendmentType)?.inclusionOfPersonResponsibleDayToDay, "proposedPersonResponsibleDayToDay");
                                break;
                            case PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS:
                                updateField(form, "marketerPesticidesDetails", (amendmentData as MarketingAmendmentType)?.inclusionOfMarketers, "proposedMarketers");
                                break;
                            case PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE:
                                updateField(form, "distributors", (amendmentData as MarketingAmendmentType)?.inclusionOfDistributorsPrincipalCertificate, "proposedDistributors");
                                break;
                            case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL:
                                updateField(form, "responsibleQualityPerson", (amendmentData as MarketingAmendmentType)?.inclusionOfPersonResponsibleForQualityControl, "proposedPerson");
                                break;
                            case PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT:
                                updateField(form, "saleAddress", (amendmentData as MarketingAmendmentType)?.inclusionOfSalePoint, "proposedSaleAddress");
                                break;
                        }
                    }

                    default:
                        break;
                }
                break;
            }

            // -------------------- DISTRICT LEVEL --------------------
            case Level.DISTRICT: {
                if (applicationForms?.category === Category.INSECTICIDE_LICENSE) {
                    const firmType = (amendmentData as RetailAmendmentType)?.firmType;
                    const form = formData as InsecticideFormData;

                    switch (firmType) {
                        case InsecticideAmandment.INCLUSION_OF_RESPONSIBLE_PERSON:
                            updateField(form, "insecticideResponsiblePerson", (amendmentData as RetailAmendmentType)?.inclusionOfResponsiblePerson, "proposedPerson");
                            break;

                        case InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE:
                            updateField(form, "godownAddress", (amendmentData as RetailAmendmentType)?.additionOfGodown, "godownAddress");
                            break;

                        case InsecticideAmandment.CHANGE_OF_GODOWN:
                            formData = JSON.parse(JSON.stringify(licenseData?.licenseData))
                            break;

                        default:
                            break;
                    }
                } else if(applicationForms?.category === Category.COMMERCIAL_PCO_NON_FUMIGATION){
                    const firmType = (amendmentData as NonFumigationAmendmentType)?.firmType;
                    const form = formData as NonFumigationFormData;
                    switch (firmType) {
                        case NonFumigation.INCLUSION_OF_TECHNICAL_PERSON:
                        case NonFumigation.CHANGE_OF_TECHNICAL_PERSON:
                            updateField(form, "nonFumigationoperatorTraningDetails", (amendmentData as NonFumigationAmendmentType)?.inclusionOfTechnicalPerson, "proposedOperatorDetails");
                            break;
                        
                        case NonFumigation.INCLUSION_OF_GODOWN:
                            updateField(form, "godownAddress", (amendmentData as NonFumigationAmendmentType)?.inclusionOfGodown, "godownDetails");
                            break;
                    }
                }
                break;
            }

            default:
                break;
        }
    }


    await prisma.application.update({
        where: { id: updatedApplicationStatus.applicationId },
        data: {
            status: FormStatus.RETURNED,
            formData: JSON.parse(JSON.stringify(formData)),
        },
    });
    const application = applicationStatus.application as unknown as Application;
    const applicationForm = await findApplicationFormById(application.applicationFormId);
    const finalApplicationStatus = await findApplicationByID(applicationStatus.applicationId);
    if (applicationForm.type === Type.RENEWAL || applicationForm.type === Type.AMMENDMENT) {
        const license = await findLicenseByID(application.existingLicenseId ?? '');
        await processApplicationStatusSmsForApplicant(finalApplicationStatus, applicationForm, license?.licenseNumber);
    } else {
        await processApplicationStatusSmsForApplicant(finalApplicationStatus, applicationForm);
    }
    return updatedApplicationStatus as unknown as ApplicationStatus;
};

export const approveApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    const processedBy = await preAuthorizeStaff(token);
    let application = await findApplicationByID(applicationStatus.applicationId);

    if (!application || !application.applicationFormId) {
        throw new Error('Application Form not found for forward');
    }

    const applicationForm = await findApplicationFormById(application.applicationFormId);

    if (!applicationForm) {
        throw new Error('Application Form not found for forward');
    }

    // Validate Premise Statuses for Seeds
    if (applicationForm.department === Department.SEEDS) {
        const validationStatusObj = {
            ...applicationStatus,
            application: {
                ...application,
                applicationForm: applicationForm
            }
        } as unknown as ApplicationStatus;

        const seedsValidation = validateSeedsRequirements(validationStatusObj);
        if (!seedsValidation.allowed) {
            return { error: { message: seedsValidation.reason || 'Validation failed' } };
        }

        const amendmentValidation = validateAmendmentApproval(validationStatusObj);
        if (!amendmentValidation.allowed) {
             return { error: { message: amendmentValidation.reason || "Application cannot be approved." } };
        }

        const premiseValidation = validateSeedsPremiseAction(validationStatusObj);
        if (!premiseValidation.allowed) {
            return { error: { message: premiseValidation.reason || 'Premises Validation failed' } };
        }

        const varietyValidation = validateSeedsVarietyAction(validationStatusObj);
        if (!varietyValidation.allowed) {
            return { error: { message: varietyValidation.reason || 'Variety Validation failed' } };
        }
    }

    // Extract subcategory using the helper function
    let existingLicense;
    if (applicationForm.type === Type.AMMENDMENT || applicationForm.type === Type.RENEWAL) {
        existingLicense = await findLicenseByApplicationId(application.id);
    }
    let newExistingLicense;
    if (applicationForm.type === Type.NEW) {
        try {
            newExistingLicense = await findLicenseByApplicationId(application.id);

        } catch (error) {
            console.log(error);
        }
    }
    let subCategory;
    if (applicationForm.department === Department.SEEDS && applicationForm.level !== Level.DISTRICT) {
        console.log('inside district level-seeds');
        subCategory = await extractSubCategory(applicationForm, existingLicense);
    }
    console.log(subCategory, 'subCategory - extractSubCategory');
    const isFertilizerFlicense =
        applicationForm.department == Department.FERTILIZERS &&
        applicationForm.subCategory == SubCategory.MANUFACTURING_F_LICENSE;
    if (
        !(applicationForm.department === Department.SEEDS && applicationForm.type === Type.RENEWAL) &&
        applicationStatus?.actionTaken
    ) {
        applicationStatus.actionTaken.status = StepStatus.PENDING;
    }
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
            isDeleted: false,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: applicationStatus.actionTaken ? JSON.parse(JSON.stringify(applicationStatus.actionTaken)) : null,
            status: 'PENDING',
            updatedTimeStamp: new Date(),
        },
    });
    let response;
    if (!updatedApplicationStatus || updatedApplicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }

    const amendmentData = JSON.parse(JSON.stringify(application.amendmentData))
    const isCancelled = await isCancellationAmendment(amendmentData)
    if (
        applicationForm.type === Type.AMMENDMENT &&
        amendmentData &&
        isCancelled
    ) {
        //"Cancellation of License"
        console.log('amendmentData in licensePreviewBeforeApproval', amendmentData);
        console.log('in cancellation of license');
        response = await generateCancelledLicense(application.existingLicenseId as string, application.id, token);
        return { approvedStatus: updatedApplicationStatus, response }
    }

    // Increment stepNumber as a string
    const level = application.applicationForm.level as string;
    let license;
    if (isFertilizerFlicense && !existingLicense) {
        license = await createFertilizerLicense(level, application, token);
    } else if (applicationForm.type == Type.NEW && !existingLicense) {
        license = await createLicense(level, application, token);
    } else if (applicationForm.type == Type.NEW && newExistingLicense) {
        license = await updateExistingNewLicense(application, newExistingLicense)
    } else if (applicationForm.type == Type.NEW && existingLicense) {
        license = await updateLicense(application, token);
    } else if (applicationForm.type == Type.AMMENDMENT) {
        if (applicationForm.department == Department.SEEDS || applicationForm.department == Department.PESTICIDES) {
            const amendmentLicense = await findLicenseByApplicationId(application.id);
            console.log('successfully fetched amendment license')
            application.formData = JSON.parse(JSON.stringify(amendmentLicense?.licenseData))
            await forwardAmendment(application, true);
            console.log('application forwarded to amendment')
            application = await findApplicationByID(application.id);
            console.log('successfully fetched amendment application', JSON.stringify(application.formData, null, 2))
        }
        license = await updateLicense(application, token, false, isFertilizerFlicense);
    } else {
        console.log('renewal license update', isFertilizerFlicense);
        license = await updateLicense(application, token, true, isFertilizerFlicense);
    }

    // Re-extract subcategory with the final license data
    // const finalSubCategory = extractSubCategory(applicationForm, license);
    if (applicationForm.department == Department.SEEDS) {
        console.log('inside seeds department - form b/c generation SEEDS ----------- 1');
        if (applicationForm.type == Type.RENEWAL) {
            console.log('inside seeds department - renewal form b/c generation SEEDS ----------- 2');
            let url = '';
            const renewalData: SeedsRenewalFormData = JSON.parse(JSON.stringify(application.renewalData)).formData;

            if (applicationForm.level == Level.DISTRICT && renewalData) {
                url = renewalData.requiredDocsForDistrict?.applicationInFormC?.[0]?.url ?? '';
            } else if (applicationForm.level == Level.STATE && renewalData) {
                url = renewalData.requiredDocsForState?.applicationInFormC?.[0]?.url ?? '';
            }
            response = await generateApprovedFormC(license.id, application.id, url, token, applicationForm.level);
            console.log('response after generateApprovedFormC', response);
        } else if (applicationForm.level == Level.DISTRICT) {
            response = await generateDistrictFormB(license.id, token, application.id);
        } else if (subCategory == SubCategory.NOTIFIED) {
            response = await generateStateNotifiedFormB(license.id, token, application.id);
        } else if (subCategory == SubCategory.NON_NOTIFIED) {
            response = await generateStateNonNotifiedFormB(license.id, token, application.id);
        } else if (subCategory == SubCategory.BOTH) {
            response = await generateStateBothFormB(license.id, token, application.id);
        }
    } else if (applicationForm.department == Department.FERTILIZERS) {
        if (applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            if (applicationForm.type === Type.AMMENDMENT) {
                response = await generateFLicenseAmendtments(license.id, application.id, token);
            } else {
                response = await generateFLicense(license.id, application.id, token, application.applicationForm.type as Type);
            }
        } else if (applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            if (applicationForm.type === Type.AMMENDMENT) {
                response = await generateFLicenseAmendtments(license.id, application.id, token);
            } else {
                response = await generateA2License(license.id, token, application.id, application.applicationForm.type as Type);
            }
        } else if (applicationForm.category == Category.WHOLESALE) {
            if (applicationForm.type === Type.AMMENDMENT) {
                response = await generateFLicenseAmendtments(license.id, application.id, token);
            } else {
                response = await generateWholeSaleLicense(license.id, token, application.id, application.applicationForm.type as Type);
            }
        } else if (applicationForm.category == Category.RETAIL) {
            if (applicationForm.type === Type.AMMENDMENT) {
                response = await generateFLicenseAmendtments(license.id, application.id, token);
            } else {
                response = await generateReatilLicense(license.id, token, application.id, application.applicationForm.type as Type);
            }
        }
    } else if (applicationForm.department == Department.PESTICIDES) {
        if (applicationForm.category == Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            response = await generateNonFormulationsFormIIIPreview(license.id, token, application.id); // household(Non-Fumigation)
        } else if (applicationForm.category == Category.INSECTICIDE_LICENSE) {
            response = await generateRetailFormulationsFormIIIPreview(license.id, token, application.id); //retail(Insecticide license)
        } else if (applicationForm.category == Category.PCO) {
            response = await generatePesticidePCOFormIIIPreview(license.id, token, application.id); // Commercial PCO-Fumigation
        } else if (
            applicationForm.category === Category.BIO_PESTICIDES ||
            [
                SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
                SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
                SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
                SubCategory.LEAVE_LICENSE,
            ].includes(applicationForm.subCategory)
        ) {
            // this is common for pesticides manufacturing formulations, technical, both and bio-pesticides aswell
            response = await generatePesticidesFormulationsFormIIIPreview(license.id, token, application.id);
        } else if (applicationForm.category === Category.MARKETING) {
            // this is common for all marketing categories
            let isAmendment = applicationForm.type === Type.AMMENDMENT;
            response = await generateFormIIIForPesticidesMarketingLicense(
                license.id,
                token,
                application.id,
                undefined,
                applicationForm.subCategory,
                isAmendment
            );
        } else if (applicationForm.subCategory === SubCategory.NOC_FORM_B) {
            const licenseData: PesticidesNocFormBFormData = JSON.parse(JSON.stringify(license.licenseData));
            licenseData.licenseDoc = licenseData.pdf;
            license.licenseData = JSON.parse(JSON.stringify(licenseData));
            await updateLicensebyLicenseId(license);
            response = await generateApprovedNocFormB(license.id, token, application.id);
        }
    }
    const designation = await getDesignationById(updatedApplicationStatus.designationId);
    let staff;
    if (updatedApplicationStatus.processedById) {
        staff = await getStaffByStaffId(updatedApplicationStatus.processedById, token);
    }
    // const finalApplicationStatus = await findApplicationByID(applicationStatus.applicationId);
    // if (applicationForm.department === Department.SEEDS && applicationForm.type === Type.RENEWAL) {
    //     await processApplicationStatusSmsForApplicant(finalApplicationStatus, applicationForm, license.licenseNumber);
    // }
    //return updatedApplicationStatus as unknown as ApplicationStatus
    const approvedStatus = mapApplicationStatusToStaffApplication(
        updatedApplicationStatus as unknown as ApplicationStatus,
        application,
        JSON.parse(JSON.stringify(applicationForm)),
        designation?.designation,
        staff?.name
    );
    console.log('response in approve application method', response);
    return { approvedStatus, response };
};
export const isCancellationAmendment = async (amendmentData: any): Promise<boolean> => {
    if (!amendmentData) return false;

    const hasCancellationFlag =
        amendmentData.cancellationOfLicense ||
        amendmentData.requestCancellationOfLicense ||
        amendmentData.cancellationAndSurrenderOfLicense;

    if (!hasCancellationFlag) return false;

    const firmType = amendmentData.firmType;

    if (!firmType) return false;

    const validTypes = new Set([
        'Cancellation of License',
        'Request Cancellation of the License',
        'Cancellation and Surrender of License'
    ]);

    const firmTypesArray =
        typeof firmType === 'string' ? [firmType] :
            Array.isArray(firmType) ? firmType :
                [];

    return firmTypesArray.some((type: string) => validTypes.has(type));
};

export const licensePreviewBeforeApproval = async (
    id: string,
    applicationStatus: ApplicationStatus,
    token: string
): Promise<Uint8Array | ArrayBuffer | null> => {
    const processedBy = await preAuthorizeStaff(token);
    console.log(processedBy, 'processedBy in licensePreviewBeforeApproval');
    let application = await findApplicationByID(applicationStatus.applicationId);

    console.log("application in licensePreviewBeforeApproval", application);

    if (!application || !application.applicationFormId) {
        throw new Error("Application Form not found for forward");
    }

    const applicationForm = await findApplicationFormById(application.applicationFormId);
    console.log("applicationForm in licensePreviewBeforeApproval", applicationForm);
    if (!applicationForm) {
        throw new Error("Application Form not found for forward");
    }


    let existingLicense;
    if ((applicationForm.type === Type.AMMENDMENT || applicationForm.type === Type.RENEWAL) && applicationForm.department === Department.SEEDS) {
        existingLicense = await findLicenseByApplicationId(application.id);
    }
    if (applicationForm.type === Type.AMMENDMENT &&
        (
            applicationForm.department === Department.PESTICIDES ||
            applicationForm.department === Department.SEEDS
        )
    ) {
        const amendmentLicense = await findLicenseByApplicationId(application.id);
        application.formData = JSON.parse(JSON.stringify(amendmentLicense.licenseData))
        await forwardAmendment(application, true);
        application = await findApplicationByID(application.id);
    }
    let subCategory;
    if (applicationForm.department === Department.SEEDS && applicationForm.level !== Level.DISTRICT) {
        subCategory = await extractSubCategory(applicationForm, existingLicense);
    }

    let response;
    console.log('out side of cancellation of license');
    const amendmentData = JSON.parse(JSON.stringify(application.amendmentData))
    const isCancellation = await isCancellationAmendment(amendmentData);
    if (applicationForm.type === Type.AMMENDMENT && amendmentData && isCancellation) {
        console.log('amendmentData in licensePreviewBeforeApproval', amendmentData);
        console.log('in cancellation of license');
        response = await generateCancelledLicense(application.existingLicenseId as string, application.id, token, true);
        //"Cancellation of License"

    } else if (applicationForm.department === Department.PESTICIDES) {
        if (applicationForm.category === Category.INSECTICIDE_LICENSE) {
            response = await generateRetailFormulationsFormIIIPreview(
                undefined, // id
                token, // token
                undefined, // appLicenseId
                undefined, // isLegacy
                true, // isPreview
                application.formData // formData
            );
        } else if (applicationForm.category == Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            response = await generateNonFormulationsFormIIIPreview(
                undefined, // id
                token, // token
                undefined, // appLicenseId
                undefined, // isLegacy
                true, // isPreview
                application.formData // formData
            );
        } else if (applicationForm.category == Category.PCO) {
            response = await generatePesticidePCOFormIIIPreview(
                // Commercial PCO-Fumigation
                undefined, // id
                token, // token
                undefined, // appLicenseId
                undefined, // isLegacy
                true, // isPreview
                application.formData // formData
            ); // Commercial PCO-Fumigation
        } else if (
            applicationForm.category === Category.BIO_PESTICIDES ||
            [
                SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
                SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
                SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
                SubCategory.LEAVE_LICENSE,
            ].includes(applicationForm.subCategory)
        ) {
            // this is common for pesticides manufacturing formulations, technical, both and bio-pesticides aswell
            response = await generatePesticidesFormulationsFormIIIPreview(
                undefined, // id
                token, // token
                undefined, // appLicenseId
                undefined, // isLegacy
                true, // isPreview
                application.formData // formData
            );
        } else if (applicationForm.category === Category.MARKETING) {
            // this is common for all marketing categories
            // let isAmendment = applicationForm.type === Type.AMMENDMENT;
            response = await generateFormIIIForPesticidesMarketingLicense(
                undefined,
                token,
                undefined,
                undefined,
                application.applicationForm.subCategory as SubCategory,
                undefined,
                true, // isPreview
                application.formData // formData
            );
        } else if (applicationForm.subCategory === SubCategory.NOC_FORM_B) {
            response = await generateApprovedNocFormB(undefined, token, application.id, true, application.formData);
        }
    } else if (applicationForm.department == Department.FERTILIZERS) {
        console.log('inside a2 license form data', applicationForm.type)
        if (applicationForm.type == Type.AMMENDMENT && application.existingLicenseId) {
            response = await generateFLicenseAmendtments(application.existingLicenseId, application.id, token, true);
        } else if (applicationForm.subCategory == SubCategory.MANUFACTURING_F_LICENSE) {
            let formData: FertilizersManufacturingFLicenseFormData = JSON.parse(JSON.stringify(application.formData))
            if (applicationForm.type === Type.RENEWAL) {
                formData = await updateLicenseWithRenewalData(formData, (application.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication).renewalFormData)
            }
            response = await generateFLicense(
                application.existingLicenseId || undefined, // id
                undefined, // appLicenseId
                token, // token
                applicationForm.type, // type
                formData, // formData
                true // isPreview
            );
        } else if (applicationForm.subCategory == SubCategory.MANUFACTURING_A2_LICENSE) {
            let formData: FertilizersManufacturingA2LicenseFormData = JSON.parse(JSON.stringify(application.formData))
            console.log('inside a2 license form data', applicationForm.type)
            if (applicationForm.type === Type.RENEWAL) {
                console.log('form data before renewal', JSON.stringify(formData, null, 2))
                formData = await updateA2LicenseWithRenewalData(formData, (application.renewalData as unknown as ManufacturingA2LicenseRenewalApplication).renewalFormData)
                console.log('form data after renewal', JSON.stringify(formData, null, 2))
            }
            response = await generateA2License(
                application.existingLicenseId || undefined, // id
                token, // token
                undefined, // appLicenseId
                applicationForm.type, // type
                formData, // formData
                true // isPreview
            );
        } else if (applicationForm.category == Category.WHOLESALE) {
            let formData: FertilizersWholesaleFormData = JSON.parse(JSON.stringify(application.formData))
            if (applicationForm.type === Type.RENEWAL) {
                const renewalFormData = (application.renewalData as unknown as FertilizersWholesaleRenewalApplication).renewalFormData
                formData = await updateWholesaleLicenseWithRenewalData(formData, renewalFormData)
            }
            response = await generateWholeSaleLicense(
                application.existingLicenseId || undefined, // id
                token, // token
                undefined, // appLicenseId
                applicationForm.type, // type
                formData, // formData
                true // isPreview
            );
        } else if (applicationForm.category == Category.RETAIL) {
            let formData: FertilizersRetailFormData = JSON.parse(JSON.stringify(application.formData))
            if (applicationForm.type === Type.RENEWAL) {
                const renewalFormData = (application.renewalData as unknown as FertilizersRetailRenewalApplication).renewalFormData
                formData = await updateRetailLicenseWithRenewalData(formData, renewalFormData)

            }
            response = await generateReatilLicense(
                application.existingLicenseId || undefined, // id
                token, // token
                undefined, // appLicenseId
                applicationForm.type, // type
                formData, // formData
                true // isPreview
            );
        }
    } else if (applicationForm.department == Department.SEEDS) {
        if (applicationForm.type !== Type.RENEWAL) {
            const existingLicenseId = existingLicense?.id || application.existingLicenseId || undefined;
            if (applicationForm.level == Level.DISTRICT) {
                response = await generateDistrictFormB(existingLicenseId, token, undefined, true, application.id);
            } else {
                if (subCategory === SubCategory.NOTIFIED) {
                    response = await generateStateNotifiedFormB(existingLicenseId, token, undefined, true, application.id);
                } else if (subCategory === SubCategory.NON_NOTIFIED) {
                    response = await generateStateNonNotifiedFormB(existingLicenseId, token, undefined, true, application.id);
                } else if (subCategory === SubCategory.BOTH) {
                    response = await generateStateBothFormB(existingLicenseId, token, undefined, true, application.id);
                }
            }
        } else {
            let url = '';
            const renewalData: SeedsRenewalFormData = JSON.parse(JSON.stringify(application.renewalData)).formData;
            if (applicationForm.level == Level.DISTRICT && renewalData) {
                url = renewalData.requiredDocsForDistrict?.applicationInFormC?.[0]?.url ?? '';
            } else if (applicationForm.level == Level.STATE && renewalData) {
                url = renewalData.requiredDocsForState?.applicationInFormC?.[0]?.url ?? '';
            }
            response = await generateApprovedFormC(undefined, application.id, url, token, applicationForm.level, true);
        }
    } else {
        response = {} as any;
    }
    if (
        response instanceof Uint8Array ||
        response instanceof ArrayBuffer ||
        response === null
    ) {
        return response;
    }
    return null;
};


export const getLicenseUrl = async (
    applicationId: string,
    token: string,
    isFormC = false
): Promise<string | null> => {
    await preAuthorizeStaff(token);
    const application = await findApplicationByID(applicationId, token);

    const isSeedsRenewal =
        application.department === Department.SEEDS &&
        application.applicationForm?.type === Type.RENEWAL;

    if (isFormC || isSeedsRenewal) {
        const renewalData = application.renewalData as unknown as SeedsRenewalApplication;
        const url = renewalData?.snapShot?.url;

        if (url) return url;

        const license = await findLicenseByApplicationId(applicationId, token);
        const licenseData: SeedsAndFertilizersFormDataType = JSON.parse(JSON.stringify(license?.licenseData));
        return licenseData?.snapShot?.url || null;
    }

    const license = await findLicenseByApplicationId(applicationId, token);
    const licenseData: SeedsAndFertilizersFormDataType = JSON.parse(JSON.stringify(license?.licenseData));

    return licenseData?.licenseDoc?.url || null;
};

export const rejectApplication = async (id: string, applicationStatus: ApplicationStatus, token: string) => {
    const processedBy = await preAuthorizeStaff(token);
    const updatedApplicationStatus = await prisma.applicationStatus.update({
        where: {
            id: id,
        },
        data: {
            verificationData: applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : null,
            actionTaken: JSON.parse(JSON.stringify(applicationStatus.actionTaken)),
            status: applicationStatus.status,
            updatedTimeStamp: new Date(),
        },
    });

    if (!updatedApplicationStatus || updatedApplicationStatus?.processedById !== processedBy.id) {
        throw new Error('Application form not found');
    }
    const application = await findApplicationByID(applicationStatus.applicationId);

    if (!application || !application.applicationFormId) {
        throw new Error('Application Form not found for forward');
    }

    if (applicationStatus.application?.formData) {
        applicationStatus.application.formData.remarks = applicationStatus?.actionTaken?.remarks || undefined;
    }

    // Increment stepNumber as a string
    await prisma.application.update({
        where: { id: application.id },
        data: {
            status: FormStatus.REJECTED,
            formData: applicationStatus.application?.formData
                ? JSON.parse(JSON.stringify(applicationStatus.application.formData))
                : {},
        },
    });
    const applicationForm = await findApplicationFormById(application.applicationFormId);
    const finalApplicationStatus = await findApplicationByID(applicationStatus.applicationId);
    if (applicationForm.type === Type.RENEWAL || applicationForm.type === Type.AMMENDMENT) {
        const license = await findLicenseByID(application.existingLicenseId ?? '');
        await processApplicationStatusSmsForApplicant(finalApplicationStatus, applicationForm, license?.licenseNumber);
    } else {
        await processApplicationStatusSmsForApplicant(finalApplicationStatus, applicationForm);
    }
    return updatedApplicationStatus as unknown as ApplicationStatus;
};

export const forwardApplicationToStaff = async (
    applicationId: string,
    stepNumber: string,
    sequenceNumber: number,
    isReturn?: boolean,
    isReturnToMao?: boolean,
    previousApplicationStatus?: ApplicationStatus,
    isForwardADA?: boolean
) => {
    const application = await findApplicationByID(applicationId);
    if (!application || !application.applicationFormId) {
        throw new Error('Application Form not found for forward');
    }
    const applicationForm = await findApplicationFormById(application.applicationFormId);

    if (!applicationForm) {
        throw new Error('Application Form not found for forward');
    }

    const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
    let step: Step | undefined;
    if (!isForwardADA && applicationForm.department === Department.PESTICIDES && applicationForm.level === Level.DISTRICT) {
        const formData = application.formData as unknown as PesticidesFormDataType;
        const { saleAddress, storageAddresses } = mapAddresses(applicationForm, formData);
        const mandalCode = saleAddress?.mmc;
        const village = saleAddress?.vtc;
        if (
            (mandalCode && MANDAL_AND_LOCATION_CODES.includes(mandalCode)) ||
            (village && MANDAL_AND_LOCATION_CODES.includes(village))
        ) {
            // Check if flow has ADA (R) designation and prioritize it
            const adaRStep = flow?.steps?.find((step) => step.designation === DesignationName.ADA_R);
            if (adaRStep) {
                // If ADA (R) exists in flow, set it as the first step regardless of step number
                step = adaRStep;
                // Update stepNumber to match ADA (R) step for consistency
                stepNumber = adaRStep.stepNumber;
            }
        }
    }
    // Only find step from flow if ADA (R) was not already set
    if (!step) {
        step = flow?.steps?.find((step) => {
            let stepMatch;
            if (isReturnToMao === true) {
                stepMatch = step.designation === ('MAO' as DesignationName);
            } else {
                stepMatch = step.stepNumber.toString() === String(stepNumber);
            }
            return stepMatch;
        }) as unknown as Step;
    }

    if (!step) {
        throw new Error('Step not found in workflow configuration');
    }
    console.log('step in forwardApplicationToStaff', step.designation, applicationForm.department);
    const designation = await getDesignationByName(step.designation, applicationForm.department);
    if (!designation) {
        throw new Error('Designation Not found to Forward');
    }
    console.log(designation, 'designation in forwardApplicationToStaff');
    console.log("previousApplicationStatus ==", previousApplicationStatus)

    const existingDocuments: Document[] = previousApplicationStatus ? previousApplicationStatus.actionTaken?.documents : [];

    const cleanedDocuments: Document[] = existingDocuments?.map((doc) => {
        if (doc.actions === Action.APPROVE || doc.actions === Action.REJECT) {
            const { actions, ...rest } = doc;
            return rest as Document;
        }
        return doc;
    });

    const fallDocu = step.documents.includes('ALL')
        ? extractObjectsWithKeys(
            applicationForm.type == Type.NEW
                ? application.formData
                : applicationForm.type == Type.AMMENDMENT
                    ? application.amendmentData
                    : application.renewalData
        )
        : extractObjectsWithKeys(
            applicationForm.type == Type.NEW
                ? application.formData
                : applicationForm.type == Type.AMMENDMENT
                    ? application.amendmentData
                    : application.renewalData
        ).filter((doc) => {
            return doc.label != null && step.documents.includes(doc.label);
        })
    let actionsTaken: ActionsTaken = {
        actions: step.actions,
        documents: cleanedDocuments?.length > 0 ? cleanedDocuments : fallDocu,
        status: step.actions.includes(Action.INSPECT) && !isReturn ? StepStatus.INSPECTION_PENDING : StepStatus.PENDING,
    };
    if (isReturnToMao) {
        actionsTaken.status = StepStatus.RETURN_TO_MAO
    }
    console.log('designation in forwardApplicationToStaff', designation);
    if (application.department == Department.SEEDS) {
        await forwardApplicationToSeedStaff(
            application,
            applicationForm,
            designation,
            actionsTaken,
            step,
            sequenceNumber,
            isReturn,
            isReturnToMao
        );
    } else if (application.department == Department.PESTICIDES) {
        await forwardApplicationToPesticidestaff(
            application,
            applicationForm,
            designation,
            actionsTaken,
            step,
            sequenceNumber,
            isReturn,
            previousApplicationStatus,
        );
    } else {
        await forwardApplicationToFertilizersStaff(
            application,
            applicationForm,
            designation,
            actionsTaken,
            step,
            sequenceNumber,
            isReturn,
            previousApplicationStatus,
            isReturnToMao
        );
    }
    // try {
    //     if (applicationForm.type === Type.RENEWAL) {
    //         const license = await findLicenseByID(application.existingLicenseId ?? '');
    //         await processApplicationStatusSmsForApplicant(application, applicationForm, license?.licenseNumber);
    //     } else {
    //         console.log('sending sms for new application else');
    //         let result = await processApplicationStatusSmsForApplicant(application, applicationForm);
    //         console.log('sms result', result);
    //     }

    // } catch (err) {
    //     console.log('error in sms sending', err);
    // }

};

export const forwardApplicationToSeedStaff = async (
    application: Application,
    applicationForm: ApplicationForm,
    designation: Designation[],
    actionsTaken: ActionsTaken,
    step: Step,
    sequenceNumber: number,
    isReturn?: boolean,
    isReturnToMao?: boolean
) => {
    let formData;
    if (applicationForm.type === Type.RENEWAL && (application.formData as unknown as SeedsFormDataType).legacyId != null) {
        formData = (application.renewalData as unknown as SeedsRenewalApplication).formData;
    } else {
        formData = application.formData as unknown as SeedsFormDataType;
    }
    const saleAddress = formData?.saleAddress;
    let storageAddresses: Address[] = [];
    let processingAddresses: Address[] = [];
    let saleJurisdiction;
    let storageJurisdictions: Jurisdiction[] = [];
    let processingJurisdictions: Jurisdiction[] = [];
    let oldSaleAddress: Address | null = null;
    let oldSaleJurisdiction: Jurisdiction | null = null;
    let currentStepNumber = sequenceNumber;

    const amendmentData = application?.amendmentData as unknown as DistrictAmendmentType;
    let firmType;
    if (amendmentData && amendmentData.firmType) {
        firmType = amendmentData?.firmType as string;
    }
    const isFirmSaleAddress = firmType === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS;
    if (saleAddress && saleAddress.district && saleAddress.subDivision && saleAddress.mmc) {
        saleJurisdiction = await getMandalJurisdiction(saleAddress.district, saleAddress.subDivision, saleAddress.mmc, saleAddress.vtc ? [saleAddress.vtc] : []);
    }

    if (!saleJurisdiction) {
        throw new Error('Sale Jurisdiction is required');
    }
    // console.log(saleJurisdiction, "saleJJJJJJ")

    // console.log('designation after matchDesignation in forwardApplicationToSeedStaff afterrrrrrr', designation);
    let license;
    if (application?.existingLicenseId) {
        license = await findLicenseByID(application?.existingLicenseId ?? '');
    }
    // console.log('designation in forwardApplicationToSeedStaff 11111', designation);
    if (isFirmSaleAddress && license && designation && designation.some((d: Designation) => d.designation === DesignationName.MAO)) {
        // console.log('Inside isFirmSaleAddress in forwardApplicationToSeedStaff', designation);
        oldSaleAddress = (license.licenseData as unknown as SeedsFormDataType)?.saleAddress;
        if (oldSaleAddress && oldSaleAddress.district && oldSaleAddress.subDivision && oldSaleAddress.mmc) {
            oldSaleJurisdiction = await getMandalJurisdiction(
                oldSaleAddress.district,
                oldSaleAddress.subDivision,
                oldSaleAddress.mmc,
                oldSaleAddress.vtc ? [oldSaleAddress.vtc] : []
            );
        }
        if (!oldSaleJurisdiction) {
            throw new Error('Sale Jurisdiction is required');
        }
    }

    let amendmentStorageAddress;
    let amendmentProcessingAddress;
    if (firmType === StateAmendment.INCLUSION_OF_STORAGE_UNIT) {
        amendmentStorageAddress = amendmentData?.inclusionOfStorageUnit.storageAddresses as Address[];
    }
    if (firmType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT) {
        const addresses = extractAddresses((amendmentData as StateAmendmentType).inclusionOfProcessingUnit.addresses);
        amendmentProcessingAddress = addresses as Address[];
    }
    const formDataProcessingAddresses = (formData as unknown as SeedsStateFormDataType)?.processingAddresses;
    const extractAddressFromProcessingAddresses = extractAddresses(formDataProcessingAddresses);

    const isNonInspectionAmendments = !firmType || !disallowedSeedsAmendments.includes(firmType as StateAmendment);
    const storageAddressesToProcess =
        applicationForm.type === Type.AMMENDMENT && amendmentStorageAddress
            ? amendmentStorageAddress || []
            : firmType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT
                ? []
                : formData.storageAddresses || [];
    const processingAddressesToProcess =
        applicationForm.type === Type.AMMENDMENT && amendmentProcessingAddress
            ? amendmentProcessingAddress || []
            : firmType === StateAmendment.INCLUSION_OF_STORAGE_UNIT
                ? []
                : extractAddressFromProcessingAddresses || [];

    if (!isFirmSaleAddress && step.actions.includes(Action.INSPECT) && !isReturn && isNonInspectionAmendments) {
        const storageResults = await Promise.all(
            storageAddressesToProcess.map(async (address) => {
                if (address?.district && address?.subDivision && address?.mmc) {
                    const jurisdiction = await getMandalJurisdiction(address.district, address.subDivision, address.mmc, address.vtc ? [address.vtc] : []);
                    return { address, jurisdiction };
                }
                return { address, jurisdiction: null };
            })
        );
        const validStorage = storageResults.filter((item) => item.jurisdiction !== null && item.jurisdiction !== undefined);
        storageAddresses = validStorage.map((item) => item.address);
        storageJurisdictions = validStorage.map((item) => item.jurisdiction!);

        if (!isFirmSaleAddress && applicationForm.level == Level.STATE) {
            const processingResults = await Promise.all(
                processingAddressesToProcess.map(async (address) => {
                    if (address?.district && address?.subDivision && address?.mmc) {
                        const jurisdiction = await getMandalJurisdiction(
                            address?.district,
                            address?.subDivision,
                            address?.mmc,
                            address.vtc ? [address.vtc] : []
                        );
                        return { address, jurisdiction };
                    }
                    return { address, jurisdiction: null };
                })
            );
            const validProcessing = processingResults.filter((item) => item.jurisdiction !== null && item.jurisdiction !== undefined);
            processingAddresses = validProcessing.map((item) => item.address);
            processingJurisdictions = validProcessing.map((item) => item.jurisdiction!);
        }
    }
    const isFirmSaleAddressMao = isFirmSaleAddress && designation.some((d: Designation) => d.designation === DesignationName.MAO);
    const groupedJurisdictions = await groupJurisdictions(
        isFirmSaleAddressMao ? oldSaleAddress : saleAddress,
        storageAddresses,
        processingAddresses,
        isFirmSaleAddressMao ? oldSaleJurisdiction : saleJurisdiction,
        storageJurisdictions,
        processingJurisdictions,
        isFirmSaleAddressMao ? saleAddress : null,
        isFirmSaleAddressMao ? saleJurisdiction : null,
        Department.SEEDS
    );
    // console.log(JSON.stringify(groupedJurisdictions, null, 2), 'groupedJurisdictions in forwardApplicationToSeedStaff');
    // Reorder groupedJurisdictions to place the group with saleAddress at the end
    const reorderedJurisdictions = [
        ...groupedJurisdictions.filter((group) => !group.saleAddress), // All groups without saleAddress
        ...groupedJurisdictions.filter((group) => group.saleAddress), // Group with saleAddress
    ];

    const baseStepNumber = step.stepNumber;
    let suffixIndex = 0;
    let sequenceNumberIndex = 0;
    const results: ApplicationStatus[] = [];
    // console.log('designation in forwardApplicationToSeedStaff', designation);

    for (const group of reorderedJurisdictions) {
        let parentStepNumber;
        let stepNumberWithSuffix: string;
        let updatedActionsTaken: ActionsTaken = { ...actionsTaken }; // Create a new copy to avoid mutating the input
        if (group.saleAddress) {
            // console.log('If in forwardApplicationToSeedStaff', updatedActionsTaken);
            stepNumberWithSuffix = baseStepNumber;
        } else {
            // console.log('Else in forwardApplicationToSeedStaff', updatedActionsTaken);
            const suffix = String.fromCharCode(97 + suffixIndex);
            stepNumberWithSuffix = `${baseStepNumber}${suffix}`;
            parentStepNumber = baseStepNumber;
            updatedActionsTaken.actions = [Action.CHILD_INSPECT];

            if (applicationForm.department === Department.SEEDS) {
                if (actionsTaken.actions.includes(Action.APPROVE_PREMISES)) {
                    updatedActionsTaken.actions.push(Action.APPROVE_PREMISES);
                }
                if (actionsTaken.actions.includes(Action.REJECT_PREMISES)) {
                    updatedActionsTaken.actions.push(Action.REJECT_PREMISES);
                }
                if (actionsTaken.actions.includes(Action.APPROVE_VARIETIES)) {
                    updatedActionsTaken.actions.push(Action.APPROVE_VARIETIES);
                }
                if (actionsTaken.actions.includes(Action.REJECT_VARIETIES)) {
                    updatedActionsTaken.actions.push(Action.REJECT_VARIETIES);
                }
            }
            suffixIndex++;
        }
        // console.log('updatedActionsTaken in forwardApplicationToSeedStaff', updatedActionsTaken.actions);
        const { districtJurisdiction, divisionJurisdiction, mandalJurisdiction, villageJurisdiction } = await getJurisdictions(
            group.district,
            group.subDivision,
            group.mmc,
            group.vtc ? [group.vtc] : []
        );
        // console.log('districtJurisdiction in forwardApplicationToSeedStaff', districtJurisdiction, divisionJurisdiction, mandalJurisdiction, villageJurisdiction);
        let processedByList: any[] = [];
        // console.log('designation before normalizedDesignation in forwardApplicationToSeedStaff', designation);
        // const normalizedDesignation = Array.isArray(designation)
        //     ? designation[0]
        //     : designation;
        const designationIds = Array.isArray(designation)
            ? designation
                .filter(d => d.department === 'SEEDS' || d.department === 'ALL')
                .map(d => d.id)
            : [];

        // console.log('designationId -1', designationIds);
        // console.log('designation before getDesignationAndStaffByJurisdictionId', designation);

        if (districtJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, districtJurisdiction.id);
            console.log('processedByList after districtJurisdiction in forwardApplicationToSeedStaff', processedByList);
        }
        if (processedByList.length === 0 && divisionJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, divisionJurisdiction.id);
            console.log('processedByList after divisionJurisdiction in forwardApplicationToSeedStaff', processedByList);
        }
        if (processedByList.length === 0 && mandalJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, mandalJurisdiction.id);
            console.log('processedByList after mandalJurisdiction in forwardApplicationToSeedStaff', processedByList);
        }
        if (processedByList.length === 0 && villageJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, villageJurisdiction.id);
            console.log('processedByList after villageJurisdiction in forwardApplicationToSeedStaff', processedByList);
        }

        if (processedByList.length === 0) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds);
            console.log('processedByList after getStaffByDesignationAndJurisdiction in forwardApplicationToSeedStaff', processedByList);
        }
        // console.log('processedByList in forwardApplicationToSeedStaff', processedByList);
        if (processedByList.length === 0) {
            const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
            const currentStepIndex = flow.steps.findIndex((s) => s.stepNumber.toString() === step.stepNumber.toString());

            const nextStep = flow.steps[currentStepIndex + 1];
            // console.log(nextStep, 'nextStep in forwardApplicationToSeedStaff - no staff found');
            if (!nextStep) {
                return results; // Return results if no next step
            }
            // console.log('nextStep.designation in forwardApplicationToSeedStaff', nextStep.designation, applicationForm.department);
            const newDesignation = await getDesignationByName(nextStep.designation, applicationForm.department);
            // console.log('grouped in forwardApplicationToSeedStaff', groupedJurisdictions);
            // console.log('newDesignation in forwardApplicationToSeedStaff', newDesignation);
            if (!newDesignation) {
                return results; // Return results if no designation
            }

            const newDoc = nextStep.documents.includes('ALL')
                ? extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                )
                : extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                ).filter((doc) => doc.label != null && nextStep.documents.includes(doc.label))


            const newActionsTaken: ActionsTaken = {
                actions: nextStep.actions,
                documents: actionsTaken?.documents?.length > 0 ? actionsTaken?.documents : newDoc,
                status:
                    nextStep.actions.includes(Action.INSPECT) && !isReturn ? StepStatus.INSPECTION_PENDING : StepStatus.PENDING,
            };
            // console.log(newActionsTaken, 'newActionsTaken in forwardApplicationToSeedStaff - no staff found');
            // Recursively call with incremented sequenceNumber for the next step
            const nextStepResults = await forwardApplicationToSeedStaff(
                application,
                applicationForm,
                newDesignation,
                newActionsTaken,
                nextStep,
                sequenceNumber, // Increment sequenceNumber for next step
                isReturn,
                isReturnToMao
            );
            // console.log(nextStepResults, 'nextStepResults in forwardApplicationToSeedStaff - no staff found');
            if (nextStepResults && nextStepResults.length > 0) {
                results.push(...nextStepResults);
            }
            continue; // Move to the next group
        }

        // Use the same sequenceNumber for all staff in processedByList
        const currentSequenceNumber = currentStepNumber + sequenceNumberIndex;

        for (const processedBy of processedByList) {
            let staff = null;
            if (processedBy) {
                staff = await getStaffByStaffId(processedBy.staffId);
            }

            if (!staff) {
                throw new Error('Staff not found for Forward');
            }

            let verificationData;
            if (actionsTaken.actions.includes(Action.INSPECT) && !isReturn && isNonInspectionAmendments) {
                verificationData = {
                    nameOfInspector: staff.name,
                    headQuarters: designation[0].designation,
                    dateOfInspection: undefined,
                    firmName: (application.formData as unknown as SeedsFormDataType)?.firmDetails?.firmName,
                    firmAddress: saleAddress,
                    applicationType: applicationForm.type,
                    ...(group.saleAddress && {
                        saleInspectionDetails: {
                            siteAddress: group.saleAddress,
                            sitePhoto: {} as Document,
                            nameBoard: '',
                            stockBoard: '',
                            usedForSale: '',
                            space: '',
                            ventilation: '',
                            ifProcessAndPacking: '',
                            processingMachinery: '',
                            apsscaRegNo: '',
                            apsscaValidity: undefined,
                            stockRegisters: '',
                            cashOrCredit: '',
                            packingPremises: '',
                            formD: '',
                            underSuspension: '',
                            anyCases: '',
                            history: '',
                            recommendation: '',
                            specificRecommendations: '',
                        },
                    }),
                    ...(group?.oldSaleAddress && {
                        saleInspectionDetails: {
                            siteAddress: group.oldSaleAddress,
                            sitePhoto: {} as Document,
                            nameBoard: '',
                            stockBoard: '',
                            usedForSale: '',
                            space: '',
                            ventilation: '',
                            ifProcessAndPacking: '',
                            processingMachinery: '',
                            apsscaRegNo: '',
                            apsscaValidity: undefined,
                            stockRegisters: '',
                            cashOrCredit: '',
                            packingPremises: '',
                            formD: '',
                            underSuspension: '',
                            anyCases: '',
                            history: '',
                            recommendation: '',
                            specificRecommendations: '',
                        },
                    }),
                    ...(group.storageAddresses?.length > 0 && {
                        storageInspectionDetails: group.storageAddresses.map((address) => ({
                            siteAddress: address,
                            sitePhoto: {} as Document,
                            nameBoard: '',
                            stockBoard: '',
                            usedForSale: '',
                            space: '',
                            ventilation: '',
                            ifProcessAndPacking: '',
                            processingMachinery: '',
                            apsscaRegNo: '',
                            apsscaValidity: undefined,
                            stockRegisters: '',
                            cashOrCredit: '',
                            packingPremises: '',
                            formD: '',
                            underSuspension: '',
                            anyCases: '',
                            history: '',
                            recommendation: '',
                            specificRecommendations: '',
                        })),
                    }),
                    ...(group.processingAddresses?.length > 0 && {
                        processingInspectionDetails: group.processingAddresses.map((address) => ({
                            siteAddress: address,
                            sitePhoto: {} as Document,
                            nameBoard: '',
                            stockBoard: '',
                            usedForSale: '',
                            space: '',
                            ventilation: '',
                            ifProcessAndPacking: '',
                            processingMachinery: '',
                            apsscaRegNo: '',
                            apsscaValidity: undefined,
                            stockRegisters: '',
                            cashOrCredit: '',
                            packingPremises: '',
                            formD: '',
                            underSuspension: '',
                            anyCases: '',
                            history: '',
                            recommendation: '',
                            specificRecommendations: '',
                        })),
                    }),
                };
            }
            const shouldRemoveInspectActions =
                (group.saleAddress &&
                    (firmType === StateAmendment.INCLUSION_OF_STORAGE_UNIT ||
                        firmType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT)) ||
                !isNonInspectionAmendments;
            if (
                shouldRemoveInspectActions &&
                (updatedActionsTaken.actions.includes(Action.INSPECT) ||
                    updatedActionsTaken.actions.includes(Action.CHILD_INSPECT))
            ) {
                updatedActionsTaken.actions = updatedActionsTaken.actions.filter(
                    (action) => action !== Action.INSPECT && action !== Action.CHILD_INSPECT
                );
                if (isReturnToMao) {
                    updatedActionsTaken.status = StepStatus.RETURN_TO_MAO;
                } else {
                    updatedActionsTaken.status = StepStatus.PENDING;
                }
            }
            if (license && verificationData) {
                (verificationData as SeedsInspectionReport).licenseNumber = license?.licenseNumber;
                (verificationData as SeedsInspectionReport).validity = license?.validity ?? undefined;
            }
            // console.log('Creating ApplicationStatus for staff:', staff.name, "designationdesignation", designation,);
            const designationObj = Array.isArray(designation)
                ? designation[0] ?? null
                : designation;
            const result = await createApplicationStatusForJurisdiction(
                application.id,
                currentSequenceNumber, // Use the same sequence number for all staff
                stepNumberWithSuffix,
                updatedActionsTaken,
                designationObj.id,
                staff.id,
                verificationData as unknown as InspectionReportType,
                parentStepNumber
            );
            results.push(result);
        }

        sequenceNumberIndex++; // Increment sequenceNumberIndex only after processing all staff in the group
    }
    return results;
};
function shouldSkipSeniorAssistantStep(
    stepDesignation: Designation[],
    districtCode: string,
    level: Level,
    category: Category
): boolean {
    if (!districtCode) return false;

    if (level !== Level.STATE) return false;

    const allowedCategories: Category[] = [
        Category.MARKETING,
    ];

    if (!allowedCategories.includes(category)) {
        return false;
    }

    if (
        stepDesignation.some(
            (d) => d.designation === DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA) &&
        districtCode.startsWith('7')
    ) {
        return true;
    }

    if (
        stepDesignation?.some((d) => d.designation === DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA) &&
        districtCode.startsWith('5')
    ) {
        return true;
    }

    return false;
}
function shouldSkipCurrentSeniorAssistantManufacturing(
    designation: Designation[],
    districtCode: string,
    category: Category
): boolean {
    // Apply this rule ONLY for Manufacturing,PCO and BIO_PESTICIDES
   const allowedCategories = [
  Category.MANUFACTURING,
  Category.PCO,
  Category.BIO_PESTICIDES,
];

if (!allowedCategories.includes(category)) {
  return false;
}
    const isSeniorAsstI = designation.some(
        d => d.designation === DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA
    );

    const isSeniorAsstII = designation.some(
        d => d.designation === DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA
    );

    // If designation is SA-I but district NOT allowed → skip
    if (isSeniorAsstI && !DISTRICT_FOR_SR_ASST_I.includes(districtCode)) {
        return true;
    }

    // If designation is SA-II but district NOT allowed → skip
    if (isSeniorAsstII && !DISTRICT_FOR_SR_ASST_II.includes(districtCode)) {
        return true;
    }

    return false;
}

// function getLastFlowStep(flow: WorkFlow): Step | null {
//     if (!flow?.steps?.length) return null;
//     return flow.steps[flow.steps.length - 1];
// }


export const forwardApplicationToPesticidestaff = async (
    application: Application,
    applicationForm: ApplicationForm,
    designation: Designation[],
    actionsTaken: ActionsTaken,
    step: Step,
    sequenceNumber: number,
    isReturn?: boolean,
    previousApplicationStatus?: ApplicationStatus
): Promise<ApplicationStatus[]> => {
    const formData = application.formData as unknown as PesticidesFormDataType;
    let storageJurisdictions: Jurisdiction[] = [];
    const { saleAddress, storageAddresses } = mapAddresses(applicationForm, formData);
    // console.log('saleAddress in forwardApplicationToPesticidestaff', saleAddress);
    if (!saleAddress) {
        throw new Error('Sale Address is Required');
    }
    if (!saleAddress || !saleAddress.district || !saleAddress.subDivision || !saleAddress.mmc) {
        throw new Error('Sale address is incomplete');
    }
    // check for previous inspections
    let isInspectionCompleted;
    const mandalCode = saleAddress.mmc;
    const locationCode = saleAddress.vtc ?? '';
    //Vizianagaram   139   - Either Ao will do or ADA will - Inspection optional for MAO
    // if (saleAddress.district === '521' && designation?.designation === DesignationName.MAO) {
    //     if (actionsTaken.actions.includes(Action.INSPECT) || actionsTaken.actions.includes(Action.CHILD_INSPECT)) {
    //         actionsTaken.actions = actionsTaken.actions.filter((action) => action != Action.INSPECT && action != Action.CHILD_INSPECT);
    //     }
    // }
    if (
        !(MANDAL_AND_LOCATION_CODES.includes(mandalCode) || MANDAL_AND_LOCATION_CODES.includes(locationCode)) &&
        designation.some((d: Designation) => d.designation === DesignationName.ADA_R)
    ) {
        const applicationStatuses = await findApplicationStatusesByApplicationId(application.id);
        if (applicationStatuses) {
            isInspectionCompleted = applicationStatuses?.some(
                (applicationStatus) =>
                    (applicationStatus.verificationData as InspectionReportType)?.inspectionStatus ===
                    ApplicationStageStatus.COMPLETED
            );
        }
        if (
            isInspectionCompleted &&
            (actionsTaken.actions.includes(Action.INSPECT) || actionsTaken.actions.includes(Action.CHILD_INSPECT))
        ) {
            actionsTaken.actions = actionsTaken.actions.filter(
                (action) => action != Action.INSPECT && action != Action.CHILD_INSPECT
            );
        }
    }

    if (!actionsTaken.inspectionDocs || actionsTaken.inspectionDocs.length === 0) {
        actionsTaken.inspectionDocs = [];
    }

    if (previousApplicationStatus && previousApplicationStatus?.actionTaken && previousApplicationStatus?.actionTaken?.inspectionDocs) {
        actionsTaken.inspectionDocs = previousApplicationStatus.actionTaken.inspectionDocs;
        console.log('inside previousApplicationStatus if action taken', JSON.parse(JSON.stringify(actionsTaken)));
    }
    // added this logic to skip the senior assistant step for state level pesticides.
    // SENIOR_OFFICE_ASSISTANT_I_C_AND_DA and SENIOR_OFFICE_ASSISTANT_II_C_AND_DA
    const shouldSkipSeniorAssistant = shouldSkipSeniorAssistantStep(
        designation,
        saleAddress.district,
        applicationForm.level,
        applicationForm.category
    );
    // console.log('shouldSkipSeniorAssistantshouldSkipSeniorAssistant', shouldSkipSeniorAssistant);
    const shouldSkipCurrentDesignation = shouldSkipCurrentSeniorAssistantManufacturing(
        designation,
        saleAddress.district,
        applicationForm.category
    );
    // console.log('shouldSkipCurrentDesignationshouldSkipCurrentDesignation', shouldSkipCurrentDesignation);
    if (shouldSkipCurrentDesignation || shouldSkipSeniorAssistant) {
        const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;

        const currentStepIndex = flow.steps.findIndex(
            (s) => s.stepNumber.toString() === step.stepNumber.toString()
        );

        const nextStep = flow.steps[currentStepIndex + 1];

        if (!nextStep) {
            return []; // nothing to forward
        }

        const nextDesignation = await getDesignationByName(
            nextStep.designation,
            applicationForm.department
        );

        if (!nextDesignation) {
            return [];
        }

        const existingDocuments: Document[] = Array.isArray(previousApplicationStatus)
            ? previousApplicationStatus.flatMap(
                (status) => status?.actionTaken?.documents ?? []
            )
            : [];

        const cleanedDocuments: Document[] = existingDocuments?.map((doc) => {
            if (doc.actions === Action.APPROVE || doc.actions === Action.REJECT) {
                const { actions, ...rest } = doc;
                return rest as Document;
            }
            return doc;
        });

        const newDoc = nextStep.documents.includes('ALL')
            ? extractObjectsWithKeys(
                applicationForm.type === Type.NEW
                    ? application.formData
                    : applicationForm.type === Type.AMMENDMENT
                        ? application.amendmentData
                        : application.renewalData
            )
            : extractObjectsWithKeys(
                applicationForm.type === Type.NEW
                    ? application.formData
                    : applicationForm.type === Type.AMMENDMENT
                        ? application.amendmentData
                        : application.renewalData
            ).filter(
                (doc) => doc.label && nextStep.documents.includes(doc.label)
            )

        const newActionsTaken: ActionsTaken = {
            actions: nextStep.actions,
            documents: cleanedDocuments?.length > 0 ? cleanedDocuments : newDoc,
            status:
                nextStep.actions.includes(Action.INSPECT) && !isReturn ? StepStatus.INSPECTION_PENDING : StepStatus.PENDING,
            inspectionDocs: previousApplicationStatus ? previousApplicationStatus?.actionTaken?.inspectionDocs : [],
        };
        console.log("newActionTeken where", newActionsTaken);
        return forwardApplicationToPesticidestaff(
            application,
            applicationForm,
            nextDesignation,
            newActionsTaken,
            nextStep,
            sequenceNumber,
            isReturn,
            previousApplicationStatus
        );

    }
    const amendmentData = application.amendmentData as unknown as ManufacturingAmendmentType;
    const isAmendment = applicationForm.type === Type.AMMENDMENT;
    const firmType = amendmentData?.firmType;

    let requiresInspection: boolean = true; // Default = YES (covers New License + Renewal)

    // Only for Amendments we check the list
    if (isAmendment) {
        if (!firmType) {
            requiresInspection = false; // No firmType → treat as non-inspection amendment
        } else {
            requiresInspection = requiredPesticidesAmendmentsInspection.includes(
                firmType as any // fix typing properly in your project
            );
        }
        // console.log('firmType:-*****^^', firmType);
        // if (
        //     firmType &&
        //     designation &&
        //     designation.some((d: Designation) => d.designation === DesignationName.DAO)
        // ) {
        //     console.log('firmType:-', firmType);
        //     const isSkipToApproval = disallowedPesticidesAmendments.includes(firmType as any)
        //     console.log('isSkipToApproval:-', isSkipToApproval);
        //     if (isSkipToApproval) {
        //         const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
        //         // Jump directly to LAST STEP
        //         const lastStep = getLastFlowStep(flow);

        //         if (!lastStep) {
        //             console.warn('No last step found in flow');
        //             return [];
        //         }
        //         const nextDesignation = await getDesignationByName(
        //             lastStep.designation,
        //             applicationForm.department
        //         );
        //         const newActionsTaken: ActionsTaken = {
        //             actions: lastStep.actions,
        //             documents: lastStep.documents.includes('ALL')
        //                 ? extractObjectsWithKeys(
        //                     applicationForm.type === Type.NEW
        //                         ? application.formData
        //                         : applicationForm.type === Type.AMMENDMENT
        //                             ? application.amendmentData
        //                             : application.renewalData
        //                 )
        //                 : extractObjectsWithKeys(
        //                     applicationForm.type === Type.NEW
        //                         ? application.formData
        //                         : applicationForm.type === Type.AMMENDMENT
        //                             ? application.amendmentData
        //                             : application.renewalData
        //                 ).filter(
        //                     (doc) => doc.label && lastStep.documents.includes(doc.label)
        //                 ),
        //             status:
        //                 lastStep.actions.includes(Action.INSPECT) && !isReturn
        //                     ? StepStatus.INSPECTION_PENDING
        //                     : StepStatus.PENDING,
        //         };
        //         return forwardApplicationToPesticidestaff(
        //             application,
        //             applicationForm,
        //             nextDesignation,
        //             newActionsTaken,
        //             lastStep,
        //             sequenceNumber,
        //             isReturn
        //         )
        //     }
        // }
    }

    // console.log(saleAddress, 'saleAddress');
    const saleJurisdiction = await getMandalJurisdiction(saleAddress.district, saleAddress.subDivision, saleAddress.mmc, saleAddress.vtc ? [saleAddress.vtc] : []);
    // console.log(saleJurisdiction, 'saleJurisdiction');
    if (!saleJurisdiction) {
        throw new Error('Sale Jurisdiction is required');
    }
    // console.log('designation after staffDesignationByJuris in forwardApplicationToPesticidestaff', designation);
    // Removed storage inspection for ticket- 1555
    let updatedStorageAddresses: Address[] = [];
    // if (step.actions.includes(Action.INSPECT) && !isReturn) {
    //     updatedStorageAddresses = await Promise.all(
    //         storageAddresses.map(async (address) => {
    //             if (address?.district && address?.subDivision && address?.mmc) {
    //                 const manadalJurisdiction = await getMandalJurisdiction(address.district, address.subDivision, address.mmc);
    //                 if (manadalJurisdiction) {
    //                     storageJurisdictions = [...storageJurisdictions, manadalJurisdiction];
    //                 }
    //             }
    //             return address;
    //         })
    //     );
    // }
    if (
        applicationForm.level === Level.DISTRICT &&
        applicationForm.department === Department.PESTICIDES &&
        (saleAddress.district === '521' || saleAddress.district === '506') &&
        designation?.some((d: Designation) => [DesignationName.MAO, DesignationName.ADA_R].includes(d.designation as DesignationName))
    ) {
        const applicationStatuses = await findChildInspectionsForMAOORADAR(application.id);
        if (applicationStatuses.length > 0) {
            updatedStorageAddresses = [];
            storageJurisdictions = [];
        }
    }
    const groupedJurisdictions = await groupJurisdictions(
        saleAddress,
        updatedStorageAddresses,
        [],
        saleJurisdiction,
        storageJurisdictions,
        [],
        null,
        null
    );

    // Reorder groupedJurisdictions to place the group with saleAddress at the end
    const reorderedJurisdictions = [
        ...groupedJurisdictions.filter((group) => !group.saleAddress), // All groups without saleAddress
        ...groupedJurisdictions.filter((group) => group.saleAddress), // Group with saleAddress
    ];

    const baseStepNumber = step.stepNumber;
    let suffixIndex = 0;
    let sequenceNumberIndex = 0;
    const results: ApplicationStatus[] = [];
    let currentStepNumber = sequenceNumber;
    for (const group of reorderedJurisdictions) {
        let parentStepNumber;
        let stepNumberWithSuffix: string;
        let updatedActionsTaken: ActionsTaken = { ...actionsTaken }; // Create a new copy to avoid mutating the input
        if (group.saleAddress) {
            stepNumberWithSuffix = baseStepNumber;
        } else {
            const suffix = String.fromCharCode(97 + suffixIndex);
            stepNumberWithSuffix = `${baseStepNumber}${suffix}`;
            parentStepNumber = baseStepNumber;
            updatedActionsTaken.actions = [Action.CHILD_INSPECT];
            suffixIndex++;
        }
        const { districtJurisdiction, divisionJurisdiction, mandalJurisdiction, villageJurisdiction } = await getJurisdictions(
            group.district,
            group.subDivision,
            group.mmc,
            group.vtc ? [group.vtc] : []
        );
        // console.log('designation in forwardApplicationToPesticidestaff', districtJurisdiction, divisionJurisdiction, mandalJurisdiction, villageJurisdiction);
        let processedByList: any[] = [];
        // console.log('************************** PESTICIDES', designation);
        const designationIds = Array.isArray(designation)
            ? designation
                .filter(d => d.department === 'PESTICIDES' || d.department === 'ALL')
                .map(d => d.id)
            : [];

        // console.log('designationId -1', designationIds);
        if (districtJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, districtJurisdiction.id);
            // console.log('processedByList after districtJurisdiction in forwardApplicationToPesticidestaff', processedByList);
        }
        if (processedByList.length === 0 && divisionJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, divisionJurisdiction.id);
            // console.log('processedByList after divisionJurisdiction in forwardApplicationToPesticidestaff', processedByList);
        }
        if (processedByList.length === 0 && mandalJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, mandalJurisdiction.id);
            // console.log('processedByList after mandalJurisdiction in forwardApplicationToPesticidestaff', processedByList);
        }
        if (processedByList.length === 0 && villageJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, villageJurisdiction.id);
            // console.log('processedByList after villageJurisdiction in forwardApplicationToPesticidestaff', processedByList);
        }

        if (processedByList.length === 0) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds);
            // console.log('processedByList after all jurisdiction in forwardApplicationToPesticidestaff', processedByList);
        }

        if (processedByList.length === 0) {
            const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
            const currentStepIndex = flow.steps.findIndex((s) => s.stepNumber.toString() === step.stepNumber.toString());

            const nextStep = flow.steps[currentStepIndex + 1];

            if (!nextStep) {
                return results; // Return results if no next step
            }
            // console.log(nextStep, applicationForm.department, 'nextStep in forwardApplicationToPesticidestaff - no staff found');
            const newDesignation = await getDesignationByName(nextStep.designation, applicationForm.department);
            // console.log('newDesignation in forwardApplicationToPesticidestaff', newDesignation);
            if (!newDesignation) {
                return results; // Return results if no designation
            }

            const existingDocuments: Document[] = Array.isArray(previousApplicationStatus)
                ? previousApplicationStatus.flatMap(
                    (status) => status?.actionTaken?.documents ?? []
                )
                : [];

            const cleanedDocuments: Document[] = existingDocuments?.map((doc) => {
                if (doc.actions === Action.APPROVE || doc.actions === Action.REJECT) {
                    const { actions, ...rest } = doc;
                    return rest as Document;
                }
                return doc;
            });

            const newDoc = nextStep.documents.includes('ALL')
                ? extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                )
                : extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                ).filter((doc) => doc.label != null && nextStep.documents.includes(doc.label))

            const newActionsTaken: ActionsTaken = {
                actions: nextStep.actions,
                documents: cleanedDocuments?.length > 0 ? cleanedDocuments : newDoc,
                status:
                    nextStep.actions.includes(Action.INSPECT) && !isReturn ? StepStatus.INSPECTION_PENDING : StepStatus.PENDING,
                inspectionDocs: previousApplicationStatus ? previousApplicationStatus?.actionTaken?.inspectionDocs : [],
            };
            console.log("newAction here", newActionsTaken)

            // Recursively call with incremented sequenceNumber for the next step
            const nextStepResults = await forwardApplicationToPesticidestaff(
                application,
                applicationForm,
                newDesignation,
                newActionsTaken,
                nextStep,
                sequenceNumber, // Increment sequenceNumber for next step
                isReturn,
                previousApplicationStatus
            );

            if (nextStepResults && nextStepResults.length > 0) {
                results.push(...nextStepResults);
            }
            continue; // Move to the next group
        }

        // Use the same sequenceNumber for all staff in processedByList
        const currentSequenceNumber = currentStepNumber + sequenceNumberIndex;
        // console.log('processedByListprocessedByList',processedByList)
        for (const processedBy of processedByList) {

            let staff = null;
            // console.log('processedBy in forwardApplicationToPesticidestaff', processedBy);
            if (processedBy) {
                staff = await getStaffByStaffId(processedBy.staffId);
                // console.log('staff in forwardApplicationToPesticidestaff', staff);
            }
            // console.log('staff before error check in forwardApplicationToPesticidestaff', staff, designation);
            if (!staff) {
                throw new Error('Staff not found for Forward');
            }

            // let verificationData;
            // if (actionsTaken.actions.includes(Action.INSPECT) && !isReturn && isNonInspectionAmendments) {
            //     verificationData = {
            //         ...(group.saleAddress && {
            //             saleInspectionDetails: {
            //                 siteAddress: group.saleAddress,
            //             },
            //         }),
            //         inspectionStatus: ApplicationStageStatus.PENDING,
            //         // ...(group.storageAddresses?.length > 0 && {
            //         //   storageInspectionDetails: group.storageAddresses.map((address) => ({
            //         //     siteAddress: address,
            //         //   })),
            //         // }),
            //     };
            // }

            const amendmentData = application.amendmentData as unknown as ManufacturingAmendmentType;
            const isAmendment = applicationForm.type === Type.AMMENDMENT;
            const firmType = amendmentData?.firmType;

            let requiresInspection: boolean = true; // Default = YES (covers New License + Renewal)

            // Only for Amendments we check the list
            if (isAmendment) {
                if (!firmType) {
                    requiresInspection = false; // No firmType → treat as non-inspection amendment
                } else {
                    requiresInspection = requiredPesticidesAmendmentsInspection.includes(
                        firmType as any // fix typing properly in your project
                    );
                }
            }
            let verificationData;

            if (
                (actionsTaken.actions.includes(Action.INSPECT) || actionsTaken.actions.includes(Action.CHILD_INSPECT)) &&
                !isReturn &&
                requiresInspection
            ) {
                verificationData = {
                    ...(group.saleAddress && {
                        saleInspectionDetails: {
                            siteAddress: group.saleAddress,
                        },
                    }),
                    inspectionStatus: ApplicationStageStatus.PENDING,
                };
            } verificationData

            if (
                actionsTaken.actions.includes(Action.INSPECT) ||
                actionsTaken.actions.includes(Action.CHILD_INSPECT)
            ) {
                if (!isReturn && requiresInspection) {
                    verificationData = {
                        ...(group.saleAddress && {
                            saleInspectionDetails: {
                                siteAddress: group.saleAddress,
                            },
                        }),
                        // inspectionStatus: ApplicationStageStatus.PENDING,
                    };
                } else {
                    // Remove inspection actions if not required
                    updatedActionsTaken.actions = updatedActionsTaken.actions.filter(
                        a => a !== Action.INSPECT && a !== Action.CHILD_INSPECT
                    );
                    updatedActionsTaken.status = StepStatus.PENDING
                }
            }
            // console.log('Creating ApplicationStatus for staff:', designation,);
            const designationObj = Array.isArray(designation)
                ? designation[0] ?? null
                : designation;

            const result = await createApplicationStatusForJurisdiction(
                application.id,
                currentSequenceNumber, // Use the same sequence number for all staff
                stepNumberWithSuffix,
                updatedActionsTaken,
                designationObj.id,
                staff.id,
                verificationData as InspectionReportType,
                parentStepNumber
            );
            results.push(result);
        }

        sequenceNumberIndex++;
    }

    return results;
};

const sameAddress = (a?: Address, b?: Address): boolean => {
    if (!a || !b) return false;

    // Helper to normalize strings
    const normalize = (val?: string) =>
        (val ?? "").trim().toLowerCase().replace(/\s+/g, " ");

    // Helper to normalize coordinates
    const normalizeCoordinates = (val?: string) =>
        (val ?? "").replace(/\s+/g, "").toLowerCase();

    const val =
        normalizeCoordinates(a.coordinates) === normalizeCoordinates(b.coordinates) &&
        normalize(a.district) === normalize(b.district) &&
        normalize(a.mmc) === normalize(b.mmc) &&
        normalize(a.pinCode) === normalize(b.pinCode) &&
        normalize(a.subDivision) === normalize(b.subDivision) &&
        normalize(a.vtc) === normalize(b.vtc) &&
        normalize(a.doorNo) === normalize(b.doorNo) &&
        normalize(a.state) === normalize(b.state) &&
        normalize(a.location) === normalize(b.location);

    return val;
};


export const forwardApplicationToFertilizersStaff = async (
    application: Application,
    applicationForm: ApplicationForm,
    designation: Designation[],
    actionsTaken: ActionsTaken,
    step: Step,
    sequenceNumber: number,
    isReturn?: boolean,
    previouspAplicationStatus?: ApplicationStatus,
    isReturnToMao?: boolean
) => {
    console.log('action taken in forwardApplicationToFertilizersStaff', actionsTaken);
    console.log('applicationForm', application);
    let formData;
    if (applicationForm.type === Type.RENEWAL) {
        const renewalFormData = application.renewalData as unknown as FertilizerRenewalType;
        console.log('renewalFormData in forwardApplicationToFertilizersStaff', renewalFormData);
        formData = (renewalFormData.renewalFormData as unknown as FertilizersRenewalDataType).praposedData;
        console.log('formData in renewal if forwardApplicationToFertilizersStaff', JSON.parse(JSON.stringify(formData)));
    } else {
        formData = application.formData as unknown as FertilizerFormDataType;
    }
    // console.log('application in forwardApplicationToFertilizersStaff', application);
    // console.log('formData in forwardApplicationToFertilizersStaff', JSON.parse(JSON.stringify(formData)));
    // adding the inspection report docs for the new application status
    // which is required to verify by the ADA and DAO (same documents which is verified by MAO)
    if (!actionsTaken.inspectionDocs || actionsTaken.inspectionDocs.length === 0) {
        actionsTaken.inspectionDocs = [];
    }

    if (step.actions.includes(Action.RETURN_TO_APPLICANT) && isReturn) {
        actionsTaken.inspectionDocs = previouspAplicationStatus?.actionTaken?.inspectionDocs;
    } else if (previouspAplicationStatus?.actionTaken && designation.some((d: Designation) => d.designation === DesignationName.DAO)) {
        console.log('inside DAO if');
        actionsTaken.inspectionDocs = previouspAplicationStatus.actionTaken.inspectionDocs;
        actionsTaken.inspectionDocs?.forEach((doc) => {
            if (!doc.label?.toUpperCase().includes('GODOWN INSPECTION REPORT')) {
                doc.remarks = undefined;
                doc.actions = undefined;
            }
        });

        console.log('inside DAO if action taken', JSON.parse(JSON.stringify(actionsTaken)));
    } else if (previouspAplicationStatus?.actionTaken) {
        console.log('inside else if other than DAO');
        actionsTaken.inspectionDocs = previouspAplicationStatus.actionTaken.inspectionDocs;
        if (actionsTaken.actions.includes(Action.VERIFY)) {
            actionsTaken.inspectionDocs?.forEach((doc) => {
                if (doc.name !== 'signed_inspection_document') {
                    doc.remarks = undefined;
                    doc.actions = undefined;
                }
            });
        }
        console.log('inside else if other than DAO action taken', JSON.parse(JSON.stringify(actionsTaken)));
    } else {
        actionsTaken.inspectionDocs = [];
    }

    const amendmentData = application.amendmentData as unknown as FertilizersManufacturingLicenseAmendments;
    const firmTypes = amendmentData?.firmType as string[];
    let isNonInspectionAmendments;
    if (!firmTypes) {
        isNonInspectionAmendments = true;
    } else {
        if (applicationForm.category !== Category.MANUFACTURING) {
            const disallowed = new Set([
                ...disallowedFertilizerAmendments,
                'Addition of Fertilizers'
            ]);
            isNonInspectionAmendments = firmTypes.some(type => !disallowed.has(type));
        } else {
            const disallowed = new Set(disallowedFertilizerAmendments);
            isNonInspectionAmendments = firmTypes.some(type => !disallowed.has(type as FertilizersManufacturingFAmendments | FertilizersManufacturingA2Amendments | FertilizersManufacturingWholeSaleAmendments));
        }
    }

    let saleAddress;
    if (applicationForm.subCategory == SubCategory.MANUFACTURING_F_LICENSE) {
        if (applicationForm.type === Type.RENEWAL) {
            if (application.renewalData) {
                let renewalData: FertilizerManufacturingFLicenseRenewalApplication = JSON.parse(
                    JSON.stringify(application.renewalData)
                );
                if (renewalData.renewalFormData.praposedData) {
                    console.log(
                        'renewalData in renewal if',
                        JSON.parse(JSON.stringify(renewalData.renewalFormData.praposedData))
                    );
                } else {
                    console.log('No praposedData found');
                }
                if (renewalData.renewalFormData.isPremisesAddressChange === true) {
                    console.log('true console');
                    const renewalFormData = application.renewalData as unknown as FertilizerRenewalType;
                    saleAddress = (renewalFormData?.renewalFormData?.praposedData as FertilizersFlicenseRenewalData)
                        ?.premisesAddress;
                } else {
                    console.log('else console');
                    const clonedFormData = JSON.parse(
                        JSON.stringify(application.formData)
                    ) as FertilizersManufacturingFLicenseFormData;
                    saleAddress = clonedFormData.premisesAddress;
                }
            }
            console.log('saleAddress in renewal if', saleAddress);
            // saleAddress = (formData as unknown as FertilizersFlicenseRenewalData).premisesAddress;
        } else {
            saleAddress = (formData as FertilizersManufacturingFLicenseFormData)?.premisesAddress;
        }
    } else if (applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
        saleAddress = applicationForm.type === Type.RENEWAL
            ? (formData as FertilizersRenewalData)?.isManfactureAddressChanged
                ? (formData as FertilizersRenewalData)?.addressOfManufacturingUnit
                : (application.formData as unknown as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit
            : (formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit;
    } else if (applicationForm.category === Category.RETAIL) {
        saleAddress = applicationForm.type === Type.RENEWAL
            ? (application.renewalData as unknown as FertilizersRetailRenewalApplication)?.renewalFormData?.praposedData?.isSaleAddressChanged
                ? (application.renewalData as unknown as FertilizersRetailRenewalApplication)?.renewalFormData?.praposedData?.saleAddress :
                (application.formData as unknown as FertilizersRetailFormData)?.saleAddress
            : (application.formData as unknown as FertilizersRetailFormData)?.saleAddress

    } else if (applicationForm.category === Category.WHOLESALE) {
        // console.log('else console FertilizersFormDataTypeForRetailAndWholesale', formData);
        // if (applicationForm.type === Type.RENEWAL) {
        //     console.log('inside renewal if *****************', formData);
        //     saleAddress = (formData as unknown as FertilizersRenewalData).saleAddress;
        //     console.log('saleAddress in renewal *****************', saleAddress);
        // } else {
        //     saleAddress = (formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress;
        // }

        saleAddress = applicationForm.type === Type.RENEWAL
            ? (application.renewalData as unknown as FertilizersWholesaleRenewalApplication)?.renewalFormData?.praposedData?.isSaleAddressChanged ?
                (application.renewalData as unknown as FertilizersWholesaleRenewalApplication)?.renewalFormData?.praposedData?.saleAddress :
                (application.formData as unknown as FertilizersWholesaleFormData)?.saleAddress
            : (application.formData as unknown as FertilizersWholesaleFormData)?.saleAddress
    }

    if (!saleAddress) {
        throw new Error('Sale Address is Required');
    }
    let storageAddresses: Address[] = [];
    let saleJurisdiction;
    let storageJurisdictions: Jurisdiction[] = [];
    if (saleAddress && saleAddress.district && saleAddress.subDivision && saleAddress.mmc) {
        saleJurisdiction = await getMandalJurisdiction(saleAddress.district, saleAddress.subDivision, saleAddress.mmc, saleAddress.vtc ? [saleAddress.vtc] : []);
    }
    console.log('saleaddress', saleAddress);
    // console.log('saleJurisdiction', saleJurisdiction);
    if (!saleJurisdiction) {
        throw new Error('Sale Jurisdiction is required');
    }

    console.log(designation, "designation *****")
    if (applicationForm.type === Type.RENEWAL) {
        const formData = (application.renewalData as unknown as FertilizerRenewalType)?.renewalFormData;

        const storageList = formData.praposedData?.storageAddress;
        console.log('step actions ', step.actions);
        console.log('storage list', storageList);
        if (step.actions.includes(Action.INSPECT) && !isReturn && storageList && isNonInspectionAmendments) {
            console.log('inside renewal if ');
            storageAddresses = await Promise.all(
                storageList.map(async (address) => {
                    if (address?.district && address?.subDivision && address?.mmc) {
                        const mandalJurisdiction = await getMandalJurisdiction(
                            address.district,
                            address.subDivision,
                            address.mmc,
                            [address.vtc as string]
                        );
                        if (mandalJurisdiction) {
                            storageJurisdictions = [...storageJurisdictions, mandalJurisdiction];
                        }
                    }
                    return address;
                })
            );
            // console.log('stoarge addresses ', storageAddresses);
        }
    } else if (applicationForm.type === Type.AMMENDMENT) {
        const amendmentData = application.amendmentData as unknown as FertilizersManufacturingLicenseAmendments;

        const storageList = amendmentData.additionOfStorageUnit?.storageAddress ?? [];
        if (step.actions.includes(Action.INSPECT) && !isReturn && storageList && isNonInspectionAmendments) {
            storageAddresses = await Promise.all(
                storageList.map(async (address) => {
                    if (address?.district && address?.subDivision && address?.mmc) {
                        const mandalJurisdiction = await getMandalJurisdiction(
                            address.district,
                            address.subDivision,
                            address.mmc,
                            [address.vtc as string]
                        );
                        if (mandalJurisdiction) {
                            storageJurisdictions = [...storageJurisdictions, mandalJurisdiction];
                        }
                    }
                    return address;
                })
            );
        }
    } else {
        const formData = application.formData as unknown as FertilizerFormDataType;

        const storageList = formData.storageAddress;
        if (step.actions.includes(Action.INSPECT) && !isReturn && storageList && isNonInspectionAmendments) {
            storageAddresses = await Promise.all(
                storageList.map(async (address) => {
                    if (address?.district && address?.subDivision && address?.mmc) {
                        const mandalJurisdiction = await getMandalJurisdiction(
                            address.district,
                            address.subDivision,
                            address.mmc,
                            [address.vtc as string]
                        );
                        if (mandalJurisdiction) {
                            storageJurisdictions = [...storageJurisdictions, mandalJurisdiction];
                        }
                    }
                    return address;
                })
            );
        }
    }

    console.log('storageJurisdictionsstorageJurisdictions', storageJurisdictions);
    console.log('saleJurisdictionstorageJurisdictions', saleJurisdiction);
    console.log('storageAddressesstorageAddresses', storageAddresses);
    const groupedJurisdictions = await groupJurisdictions(
        saleAddress,
        storageAddresses,
        [],
        saleJurisdiction,
        storageJurisdictions,
        [],
        null,
        null
    );

    // Reorder groupedJurisdictions to place the group with saleAddress at the end
    const reorderedJurisdictions = [
        ...groupedJurisdictions.filter((group) => !group.saleAddress), // All groups without saleAddress
        ...groupedJurisdictions.filter((group) => group.saleAddress), // Group with saleAddress
    ];
    console.log('reorderedJurisdictionsreorderedJurisdictions', JSON.stringify(reorderedJurisdictions, null, 2))

    const baseStepNumber = step.stepNumber;
    let suffixIndex = 0;
    let sequenceNumberIndex = 0;
    const results: ApplicationStatus[] = [];
    let currentStepNumber = sequenceNumber;
    for (const group of reorderedJurisdictions) {
        let parentStepNumber;
        let stepNumberWithSuffix: string;
        let updatedActionsTaken: ActionsTaken = { ...actionsTaken }; // Create a new copy to avoid mutating the input
        if (group.saleAddress) {
            stepNumberWithSuffix = baseStepNumber;
            const hasSameStorageAddress = amendmentData?.additionOfStorageUnit?.storageAddress?.some(
                (address) =>
                    address.district === group.district && address.subDivision === group.subDivision && address.mmc === group.mmc
            );

            //check firmtypes includes atleast isSaleRequiredFertilizersInspetions
            // const isInspectionRequiredForSale =
            //     firmTypes &&
            //     applicationForm.category === Category.MANUFACTURING &&
            //     firmTypes.some((type) =>
            //         isSaleRequiredFertilizersInspetions.includes(type as FertilizersManufacturingFAmendments | FertilizersManufacturingA2Amendments | FertilizersManufacturingWholeSaleAmendments)
            //     );
            let isInspectionRequiredForSale = false;
            if (firmTypes && applicationForm.category === Category.MANUFACTURING) {
                isInspectionRequiredForSale = firmTypes.some((type) =>
                    isSaleRequiredFertilizersInspetions.includes(type as FertilizersManufacturingFAmendments | FertilizersManufacturingA2Amendments)
                );
            }
            if (firmTypes && applicationForm.category !== Category.MANUFACTURING) {
                isInspectionRequiredForSale = firmTypes.some((type) =>
                    [FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT].includes(type as FertilizersManufacturingWholeSaleAmendments)
                );
                console.log('isInspectionRequiredForSale inside if', isInspectionRequiredForSale);
            }
            console.log('isInspectionRequiredForSale', isInspectionRequiredForSale);
            if (
                !hasSameStorageAddress &&
                applicationForm.type === Type.AMMENDMENT &&
                !isInspectionRequiredForSale &&
                amendmentData.firmType.includes(FertilizersManufacturingA2Amendments.ADDITION_OF_STORAGE_UNIT)
            ) {
                updatedActionsTaken.actions = actionsTaken.actions.filter((action) => action !== Action.INSPECT);
            }
        } else {
            const suffix = String.fromCharCode(97 + suffixIndex);
            stepNumberWithSuffix = `${baseStepNumber}${suffix}`;
            parentStepNumber = baseStepNumber;
            let hasVerify = actionsTaken.actions.includes(Action.VERIFY);
            updatedActionsTaken.actions = hasVerify ? [Action.VERIFY, Action.CHILD_INSPECT] : [Action.CHILD_INSPECT];
            suffixIndex++;
        }

        const { districtJurisdiction, divisionJurisdiction, mandalJurisdiction, villageJurisdiction } = await getJurisdictions(
            group.district,
            group.subDivision,
            group.mmc,
            group.vtc ? [group.vtc] : []
        );
        let processedByList: any[] = [];
        console.log('designation in forwardApplicationToFertilizersStaff', designation, "districtJurisdiction", districtJurisdiction, "divisionJurisdiction", divisionJurisdiction, "mandalJurisdiction", mandalJurisdiction);

        const designationIds = Array.isArray(designation)
            ? designation
                .filter(d => d.department === 'FERTILIZERS' || d.department === 'ALL')
                .map(d => d.id)
            : [];

        console.log('designationIds in forwardApplicationToPesticidestaff', designationIds);
        if (districtJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, districtJurisdiction.id);
            console.log('processedByList after districtJurisdiction in forwardApplicationToFertilizersStaff', processedByList);
        }
        if (processedByList.length == 0 && divisionJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, divisionJurisdiction.id);
            console.log('processedByList after divisionJurisdiction in forwardApplicationToFertilizersStaff', processedByList);
        }
        if (processedByList.length == 0 && mandalJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, mandalJurisdiction.id);
            console.log('processedByList after mandalJurisdiction in forwardApplicationToFertilizersStaff', processedByList);
        }
        if (processedByList.length == 0 && villageJurisdiction) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds, villageJurisdiction.id);
        }

        if (processedByList.length == 0) {
            processedByList = await getStaffByDesignationAndJurisdiction(designationIds);
            console.log('processedByList after all jurisdiction in forwardApplicationToFertilizersStaff', processedByList);
        }
        console.log('final processedByList in forwardApplicationToFertilizersStaff', processedByList);
        if (processedByList.length == 0) {
            const flow: WorkFlow = applicationForm.flowConfig as unknown as WorkFlow;
            const currentStepIndex = flow.steps.findIndex((s) => s.stepNumber.toString() === step.stepNumber.toString());

            const nextStep = flow.steps[currentStepIndex + 1];

            if (!nextStep) {
                return;
            }

            const newDesignation = await getDesignationByName(nextStep.designation, applicationForm.department);
            console.log('newDesignation in forwardApplicationToFertilizersStaff', newDesignation);
            if (!newDesignation) {
                return;
            }

            function isInspectionRequired(): boolean {
                if (nextStep.actions.includes(Action.INSPECT)) {
                    if (Type.NEW === applicationForm.type || Type.RENEWAL === applicationForm.type) {
                        return true;
                    } else if (
                        Type.AMMENDMENT === applicationForm.type &&
                        (application?.amendmentData as any)?.firmType.some((type: FertilizersManufacturingFAmendments | FertilizersManufacturingA2Amendments | FertilizersManufacturingWholeSaleAmendments) =>
                            requiredFertilizerAmendments.includes(type)
                        )
                    ) {
                        return true;
                    }
                    return false;
                }
                return false;
            }

            const existingDocuments: Document[] = Array.isArray(previouspAplicationStatus)
                ? previouspAplicationStatus.flatMap(
                    (status) => status?.actionTaken?.documents ?? []
                )
                : [];

            const cleanedDocuments: Document[] = existingDocuments?.map((doc) => {
                if (doc.actions === Action.APPROVE || doc.actions === Action.REJECT) {
                    const { actions, ...rest } = doc;
                    return rest as Document;
                }
                return doc;
            });

            const newDoc = nextStep.documents.includes('ALL')
                ? extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                )
                : extractObjectsWithKeys(
                    applicationForm.type == Type.NEW
                        ? application.formData
                        : applicationForm.type == Type.AMMENDMENT
                            ? application.amendmentData
                            : application.renewalData
                ).filter((doc) => {
                    return doc.label != null && nextStep.documents.includes(doc.label);
                })
            const newActionsTaken: ActionsTaken = {
                actions: nextStep.actions,
                documents: cleanedDocuments?.length > 0 ? cleanedDocuments : newDoc,
                inspectionDocs: previouspAplicationStatus?.actionTaken?.inspectionDocs ?? [],
                status:
                    isInspectionRequired() && !isReturn && isNonInspectionAmendments
                        ? StepStatus.INSPECTION_PENDING
                        : StepStatus.PENDING,
            };

            // Recursively call forwardApplicationToSeedStaff with the next step
            const nextStepResults = await forwardApplicationToFertilizersStaff(
                application,
                applicationForm,
                newDesignation,
                newActionsTaken,
                nextStep,
                sequenceNumber, // Increment sequence number for the next step
                isReturn,
                previouspAplicationStatus
            );

            // Add results from the next step to the current results
            if (nextStepResults && nextStepResults.length > 0) {
                results.push(...nextStepResults);
            }
            sequenceNumberIndex++;
            continue;
        }
        // Use the same sequenceNumber for all staff in processedByList
        const currentSequenceNumber = currentStepNumber + sequenceNumberIndex;
        // console.log('processedByListprocessedByListprocessedByList', processedByList);
        for (const processedBy of processedByList) {
            let staff = null;
            if (processedBy) {
                staff = await getStaffByStaffId(processedBy.staffId);
            }

            if (!staff) {
                throw new Error('Staff not found for Forward');
            }
            let verificationData;

            if (actionsTaken.actions.includes(Action.INSPECT) && !isReturn && isNonInspectionAmendments) {
                console.log('group console sale address', JSON.stringify(group.saleAddress, null, 2))
                console.log('group console godowns', JSON.stringify(group.storageAddresses, null, 2))
                let filteredStorageAddresses: any[] = [];
                if (group.saleAddress) {
                    filteredStorageAddresses = (group.storageAddresses || []).filter(
                        (address) => !sameAddress(address, group.saleAddress as Address)
                    );
                }
                else if (applicationForm.type === Type.NEW && group.storageAddresses && group.storageAddresses.length > 0) {
                    const storageAddress = (application.formData as unknown as FertilizerFormDataType).storageAddress;

                    filteredStorageAddresses = storageAddress?.filter(addr =>
                        addr.mmc === group.mmc &&
                        addr.district === group.district &&
                        addr.subDivision === group.subDivision
                    ) || [];
                } else {
                    filteredStorageAddresses = (group.storageAddresses || []).filter(
                        (address) => !sameAddress(address, group.saleAddress as Address)
                    );
                }

                verificationData = {
                    ...(group.saleAddress && {
                        address: group.saleAddress,
                    }),
                    ...(group.storageAddresses?.length > 0 && filteredStorageAddresses?.length > 0 && {
                        godownInspectionDetails: filteredStorageAddresses?.map((address) => ({
                            address: address,
                        })),
                    }),
                };
                console.log('after filtering the godowns verification data', JSON.stringify(verificationData, null, 2))
            }

            const hasChangeInSaleAddress = firmTypes?.includes(
                'Change in Addrsess of Sale Unit Detail'
            ) && [CategoryInterface.RETAIL, CategoryInterface.WHOLESALE].includes(applicationForm?.category as CategoryInterface)
            const hasChangeInManufacturingAddress = firmTypes?.includes(
                'Change in Address of Manufacturing Details'
            ) && [CategoryInterface.MANUFACTURING].includes(applicationForm?.category as CategoryInterface)
            console.log('hasChangeInSaleAddress', hasChangeInSaleAddress, 'hasChangeInManufacturingAddress', hasChangeInManufacturingAddress);
            if (
                verificationData &&
                verificationData.address &&
                verificationData.godownInspectionDetails &&
                verificationData.godownInspectionDetails.length > 0 &&
                !hasChangeInSaleAddress &&
                !hasChangeInManufacturingAddress &&
                applicationForm.type === Type.AMMENDMENT
            ) {
                verificationData.address = undefined;
            }
            if (
                !isNonInspectionAmendments &&
                (updatedActionsTaken.actions.includes(Action.INSPECT) ||
                    updatedActionsTaken.actions.includes(Action.CHILD_INSPECT))
            ) {
                updatedActionsTaken.actions = updatedActionsTaken.actions.filter(
                    (action) => action !== Action.INSPECT && action !== Action.CHILD_INSPECT
                );
                // changing the status to pending from inspection pending no need to inspect.
                if (isReturnToMao) {
                    updatedActionsTaken.status = StepStatus.RETURN_TO_MAO
                } else {
                    updatedActionsTaken.status = StepStatus.PENDING
                }
            }
            console.log('Creating ApplicationStatus for staff:', designation,);
            const normalizedDesignation = Array.isArray(designation)
                ? designation[0] ?? null
                : designation;
            const result = await createApplicationStatusForJurisdiction(
                application.id,
                currentSequenceNumber, // Same sequenceNumber for all staff in processedByList
                stepNumberWithSuffix,
                updatedActionsTaken,
                normalizedDesignation.id,
                staff.id,
                verificationData as unknown as InspectionReportType,
                parentStepNumber
            );
            console.log('result', result);
            results.push(result);
        }

        sequenceNumberIndex++; // Increment sequenceNumberIndex after processing all staff in the group
    }
    console.log('new application status results', results.length);
    return results;
};

export const getParentApplicationStatus = async (applicationId: string | undefined, parentStepNumber: string | undefined) => {
    if (!applicationId || !parentStepNumber) return null;
    let applicationStatus = await prisma.applicationStatus.findFirst({
        where: {
            applicationId: applicationId,
            stepNumber: parentStepNumber,
            isDeleted: false,
        },
    });

    return applicationStatus || null;
};

interface GroupedJurisdiction {
    district: string;
    subDivision: string;
    mmc: string;
    vtc: string | null;
    jurisdictionId: string;
    saleAddress: Address | null;
    storageAddresses: Address[];
    processingAddresses: Address[];
    oldSaleAddress: Address | null;
}

async function groupJurisdictions(
    saleAddress: Address | null,
    storageAddresses: Address[],
    processingAddresses: Address[],
    saleJurisdiction: Jurisdiction | null,
    storageJurisdictions: Jurisdiction[],
    processingJurisdictions: Jurisdiction[],
    amendmentSaleAddress: Address | null,
    amendmentSaleJusrisdiction: Jurisdiction | null,
    department?: Department
) {
    const jurisdictionGroups: { [key: string]: GroupedJurisdiction } = {};
    console.log('console in groupJurisdictions', JSON.stringify(saleAddress, null, 2), 'storage address', JSON.stringify(storageAddresses, null, 2))
    console.log('sale jusridition', JSON.stringify(saleJurisdiction, null, 2), 'storage jusridition', JSON.stringify(storageJurisdictions, null, 2))
    const getJurisdictionKey = (jurisdiction: Jurisdiction, address?: Address) => {
        if (department === Department.SEEDS && address) {
            const normalize = (val?: string) => (val ?? "").trim().toLowerCase().replace(/\s+/g, " ");
            return `${jurisdiction.districtCode}-${jurisdiction.divisionCode}-${jurisdiction.mandalCode}-${normalize(address.doorNo)}-${normalize(address.location)}-${normalize(address.vtc)}`;
        } else {
            return `${jurisdiction.districtCode}-${jurisdiction.divisionCode}-${jurisdiction.mandalCode}`;
        }
    };
    const getVtc = (addr: Address | null | undefined): string | null => addr?.vtc ?? null;
    // Handle Sale Jurisdiction
    if (saleJurisdiction) {
        const key = getJurisdictionKey(saleJurisdiction, saleAddress ?? undefined);

        if (
            !jurisdictionGroups[key] &&
            saleJurisdiction.districtCode &&
            saleJurisdiction.divisionCode &&
            saleJurisdiction.mandalCode
        ) {
            jurisdictionGroups[key] = {
                district: saleJurisdiction.districtCode,
                subDivision: saleJurisdiction.divisionCode,
                mmc: saleJurisdiction.mandalCode,
                vtc: getVtc(saleAddress),
                jurisdictionId: saleJurisdiction.id,
                saleAddress: null,
                storageAddresses: [],
                processingAddresses: [],
                oldSaleAddress: null,
            };
        }
        jurisdictionGroups[key].saleAddress = saleAddress;
    }

    // Handle Amendment Sale Jurisdiction
    if (amendmentSaleJusrisdiction && amendmentSaleAddress) {
        const key = getJurisdictionKey(amendmentSaleJusrisdiction, amendmentSaleAddress);

        if (
            !jurisdictionGroups[key] &&
            amendmentSaleJusrisdiction.districtCode &&
            amendmentSaleJusrisdiction.divisionCode &&
            amendmentSaleJusrisdiction.mandalCode
        ) {
            jurisdictionGroups[key] = {
                district: amendmentSaleJusrisdiction.districtCode,
                subDivision: amendmentSaleJusrisdiction.divisionCode,
                mmc: amendmentSaleJusrisdiction.mandalCode,
                vtc: getVtc(amendmentSaleAddress),
                jurisdictionId: amendmentSaleJusrisdiction.id,
                saleAddress: null,
                storageAddresses: [],
                processingAddresses: [],
                oldSaleAddress: null,
            };
        }

        jurisdictionGroups[key].oldSaleAddress = amendmentSaleAddress;
    }

    // Handle Storage Jurisdictions
    if (storageJurisdictions) {
        storageJurisdictions.forEach((jurisdiction, index) => {
            const address = storageAddresses[index]
            const key = getJurisdictionKey(jurisdiction, address);
            if (!jurisdictionGroups[key] && jurisdiction.districtCode && jurisdiction.divisionCode && jurisdiction.mandalCode) {
                jurisdictionGroups[key] = {
                    district: jurisdiction.districtCode,
                    subDivision: jurisdiction.divisionCode,
                    mmc: jurisdiction.mandalCode,
                    vtc: getVtc(address),
                    jurisdictionId: jurisdiction.id,
                    saleAddress: null,
                    storageAddresses: [],
                    processingAddresses: [],
                    oldSaleAddress: null,
                };
            }
        });

        // Now assign each storage address to the best matching jurisdiction
        (storageAddresses || []).forEach((address) => {
            // find match among storageJurisdictions by comparing district/division/mmc
            const matchedJur = storageJurisdictions.find((jur) =>
                jur.districtCode === address.district &&
                jur.divisionCode === address.subDivision &&
                jur.mandalCode === address.mmc
            );

            if (matchedJur) {
                const key = getJurisdictionKey(matchedJur, address);

                if (!jurisdictionGroups[key]) {
                    console.warn('Group NOT initialized for key:', key);
                }

                jurisdictionGroups[key]?.storageAddresses.push(address);

            }

        });
    }

    // Handle Processing Jurisdictions
    if (processingJurisdictions) {
        processingJurisdictions.forEach((jurisdiction, index) => {
            const address = processingAddresses[index];
            const key = getJurisdictionKey(jurisdiction, address);

            if (!jurisdictionGroups[key] && jurisdiction.districtCode && jurisdiction.divisionCode && jurisdiction.mandalCode) {
                jurisdictionGroups[key] = {
                    district: jurisdiction.districtCode,
                    subDivision: jurisdiction.divisionCode,
                    mmc: jurisdiction.mandalCode,
                    vtc: getVtc(address),
                    jurisdictionId: jurisdiction.id,
                    saleAddress: null,
                    storageAddresses: [],
                    processingAddresses: [],
                    oldSaleAddress: null,
                };
            }

            jurisdictionGroups[key].processingAddresses.push(address);
        });
    }
    console.log('jurisdictionGroupsjurisdictionGroups', JSON.stringify(jurisdictionGroups, null, 2))
    return Object.values(jurisdictionGroups);
}

export const createApplicationStatusForJurisdiction = async (
    applicationId: string,
    sequenceNumber: number,
    stepNumber: string,
    actionsTaken: ActionsTaken,
    designationId: string,
    processedById: string,
    verificationData?: InspectionReportType,
    parentStepNumber?: string
) => {
    const applicationStatus: ApplicationStatus = {
        applicationId,
        sequenceNumber,
        stepNumber,
        actionTaken: JSON.parse(JSON.stringify(actionsTaken)),
        designationId,
        verificationData,
        processedById: processedById,
        parentStepNumber,
        isDeleted: false,
    };
    return (await createApplicationStatus(applicationStatus)) as unknown as ApplicationStatus;
};
function extractObjectsWithKeys(json: any): Document[] {
    const requiredKeys = ['id', 'name', 'url', 'label'];
    const result: Document[] = [];
    const resultWithoutKey: Document[] = [];

    function traverse(obj: any) {
        if (!obj || typeof obj !== 'object') return;

        const hasRequired = requiredKeys.every((key) => key in obj);
        const hasKey = 'key' in obj;

        if (hasRequired && hasKey) {
            result.push({
                id: obj.id,
                name: obj.name,
                url: obj.url,
                label: obj.label,
                key: obj.key,
            });
        } else if (hasRequired) {
            // key missing but label exists → push to the end later
            resultWithoutKey.push({
                id: obj.id,
                name: obj.name,
                url: obj.url,
                label: obj.label,
                key: obj.key ?? null,
            });
        }

        for (const key in obj) {
            const val = obj[key];
            if (Array.isArray(val)) {
                val.forEach((item: any) => traverse(item));
            } else if (typeof val === 'object' && val !== null) {
                traverse(val);
            }
        }
    }

    traverse(json);
    return [...result, ...resultWithoutKey];
}

export const findApplicationStatusesByApplicationId = async (applicationId: string) => {
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId,
            isDeleted: false,
        },
        include: {
            application: {
                include: {
                    applicationForm: true,
                },
            },
        },
    });

    if (!applicationStatuses || applicationStatuses.length === 0) {
        return null;
    }
    return applicationStatuses;
};
export const findApplicationStatusesByApplicationIds = async (applicationIds: string[]) => {
    if (applicationIds.length === 0) {
        return null; // Return empty array instead of null for consistency? Type says ApplicationStatus[] | null
    }

    return setSystemRole(async (tx) => {
        const chunkSize = 1000;
        const results: ApplicationStatus[] = [];

        for (let i = 0; i < applicationIds.length; i += chunkSize) {
            const chunk = applicationIds.slice(i, i + chunkSize);
            const statuses = await tx.applicationStatus.findMany({
                where: {
                    applicationId: { in: chunk },
                    isDeleted: false,
                },
                select: {
                    id: true,
                    applicationId: true,
                    status: true,
                    createdTimeStamp: true,
                    updatedTimeStamp: true,
                    processedById: true,
                    parentStepNumber: true,
                    stepNumber: true,
                    sequenceNumber: true,
                },
            });
            results.push(...(statuses as unknown as ApplicationStatus[]));
        }

        if (results.length === 0) {
            return null;
        }

        return results;
    });
};

export const findLatestApplicationStatusByApplicationId = async (applicationId: string) => {
    const applicationStatuses = await findApplicationStatusesByApplicationId(applicationId);

    if (!applicationStatuses) {
        return null;
    }

    const latest = applicationStatuses
        .filter((status) => status.updatedTimeStamp && status.status !== ApplicationStageStatus.COMPLETED)
        .sort((a, b) => (b.updatedTimeStamp?.getTime() || 0) - (a.updatedTimeStamp?.getTime() || 0))[0];

    return latest || null;
};

export const findApplicationByIDInVerificationData = async (id: string) => {
    console.log('id in findApplicationByIDInVerificationData', id);

    const results = await prisma.$queryRaw<
        { id: string }[]
    >`
    SELECT "id"
    FROM "application_status"
    WHERE "is_deleted" = false
      AND (
        -- 1. saleInspectionDetails.id
        ("verification_data"->'saleInspectionDetails'->>'id') = ${id}

        OR

        -- 2. godownInspectionDetails[*].id
        jsonb_path_exists(
          "verification_data"->'godownInspectionDetails',
          '$[*] ? (@.id == $id)',
          json_build_object('id', ${id})::jsonb
        )

        OR

        -- 3. equipmentInspectionReport.*.id
        jsonb_path_exists(
          "verification_data"->'equipmentInspectionReport',
          '$.* ? (@.id == $id)',
          json_build_object('id', ${id})::jsonb
        )
      )
    LIMIT 1;
  `;

    if (results.length === 0) {
        return null;
    }

    return prisma.applicationStatus.findUnique({
        where: { id: results[0].id },
        include: { application: true },
    });
};
export const getFlowConfigByApplicationId = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await prisma.application.findUnique({
        where: { id, isDeleted: false },
        include: { applicationForm: true },
    });
    if (!application) {
        throw new Error('Application not found');
    }
    const applicationStatuses = await findApplicationStatusesByApplicationId(id);
    if (!applicationStatuses) {
        throw new Error('Application not found');
    }
    return {
        flowConfig: application.applicationForm.flowConfig as unknown as WorkFlow,
        applicationStatuses: applicationStatuses as unknown as ApplicationStatus[],
    };
};

export const updateStatusOfApplicationStatus = async (
    applicationStatusId: string,
    updatedVerificationData: InspectionReportType
) => {
    await prisma.applicationStatus.update({
        where: {
            id: applicationStatusId,
        },
        data: {
            verificationData: JSON.parse(JSON.stringify(updatedVerificationData)),
        },
    });
};

export const getReturnedApplicationRemarks = async (applicationId: string) => {
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId: applicationId,
            isDeleted: false,
            actionTaken: {
                path: ['status'],
                equals: StepStatus.RETURN_TO_APPLICANT,
            },
        },
    });

    if (!applicationStatuses || applicationStatuses.length === 0) {
        return '';
    }
    return (applicationStatuses[0] as unknown as ApplicationStatus).actionTaken.remarks;
};

export const updateStatusOfParentChildInspectionsForStaff = async (staffId: string, token: string) => {
    await preAuthorizeStaff(token);

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_COMPLETED,
                    },
                },
                { status: ApplicationStageStatus.PENDING },
            ],
        },
    });

    if (!applicationStatuses || applicationStatuses.length === 0) {
        return;
    }

    for (const record of applicationStatuses) {
        await prisma.applicationStatus.update({
            where: { id: record.id },
            data: {
                status: ApplicationStageStatus.COMPLETED,
                actionTaken: {
                    ...(record.actionTaken as Record<string, any>),
                    status: StepStatus.FORWARDED,
                },
            },
        });
    }
};

export const updateStatusOfChildApplicationStatusesForStaff = async (staffId: string, token: string) => {
    await preAuthorizeStaff(token);

    const forwardedParentApplicationStatus = await prisma.applicationStatus.findFirst({
        where: {
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.FORWARDED,
                    },
                },
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
                { status: ApplicationStageStatus.COMPLETED },
            ],
        },
    });

    if (!forwardedParentApplicationStatus) {
        return;
    }

    // fetch the pending child application statuses
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_COMPLETED,
                    },
                },
                { status: ApplicationStageStatus.PENDING },
            ],
        },
    });
    if (!applicationStatuses || applicationStatuses.length === 0) {
        return;
    }
    // make child pending inspection to forwarded
    for (const record of applicationStatuses) {
        await prisma.applicationStatus.update({
            where: { id: record.id },
            data: {
                status: ApplicationStageStatus.COMPLETED,
                actionTaken: {
                    ...(record.actionTaken as Record<string, any>),
                    status: StepStatus.FORWARDED,
                },
            },
        });
    }
};

export const findPendingParentInspectionForStaff = async (staffId: string, token: string, applicationId: string) => {
    await preAuthorizeStaff(token);
    //check for parent inspection
    const checkForParentInspection = await prisma.applicationStatus.findFirst({
        where: {
            processedById: staffId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.INSPECT,
                    },
                },
            ],
        },
    });

    let findParentRespectiveChilds: any;

    //check for outside staff child inspections
    if (checkForParentInspection) {
        findParentRespectiveChilds = await prisma.applicationStatus.findMany({
            where: {
                applicationId: applicationId,
                processedById: {
                    not: staffId,
                },
                isDeleted: false,
                actionTaken: {
                    path: ['actions'],
                    array_contains: Action.CHILD_INSPECT,
                },
                OR: [
                    {
                        actionTaken: {
                            path: ['status'],
                            equals: StepStatus.INSPECTION_PENDING,
                        },
                    },
                    {
                        status: ApplicationStageStatus.PENDING,
                    },
                ],
            },
        });
    }

    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            processedById: staffId,
            applicationId: applicationId,
            isDeleted: false,
            AND: [
                {
                    actionTaken: {
                        path: ['status'],
                        equals: StepStatus.INSPECTION_PENDING,
                    },
                },
                {
                    NOT: {
                        actionTaken: {
                            path: ['actions'],
                            array_contains: Action.CHILD_INSPECT,
                        },
                    },
                },
            ],
        },
    });

    if (findParentRespectiveChilds?.length > 0 || applicationStatuses.length > 0) {
        return true;
    }
};

const disallowedFertilizerAmendments = [
    FertilizersManufacturingFAmendments.CHANGE_IN_RESPONSIBLE_PERSON,
    FertilizersManufacturingFAmendments.CHANGE_IN_CHEMIST_DETAILS,
    FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT,
    FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME,
    FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS,
    FertilizersManufacturingFAmendments.DELETION_OF_STORAGE_UNIT,
    FertilizersManufacturingFAmendments.CANCELLATION_OF_LICENSE,
    FertilizersManufacturingA2Amendments.ADDITION_OF_FERTILIZERS_BASED_ON_FORMS,
];

const requiredFertilizerAmendments = [
    FertilizersManufacturingFAmendments.ADDITION_OF_STORAGE_UNIT,
    FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS,
    FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS,
    FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT,
    FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT,
    FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS,
];
const disallowedSeedsAmendments = [
    StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE,
    StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE,
    StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES,
    StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES,
    StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES,
    StateAmendment.REQUEST_CANCELLATION_OF_LICENSE,
    StateAmendment.PURCHASE_OF_THE_FIRM,
];
const isSaleRequiredFertilizersInspetions = [
    FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS,
    FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS,
    // FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT,
    FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS,
];

const requiredPesticidesAmendmentsInspection = [
    PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS,
    PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT,
    PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION,
    PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS,
    PesticidesMarketingAmendments.CHANGE_OF_FIRM_NAME,
    PesticidesMarketingAmendments.INCLUSION_OF_NEW_MANUFACTURING_UNIT,
    PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT,
    Pesticides_BIO_PESTICIDESAmendments.CHANGE_OF_FIRM_NAME_ADDRESS,
    Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_STORAGE_STOCK_POINT,
    Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_INSECTICIDE,
    PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES,
    PcoAmendment.INCLUSION_OF_INSECTICIDES,
    BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES,
    BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT,
    BioPesticidesAendments.INCLUSION_OF_PESTICIDES,
    InsecticideAmandment.CHANGE_OF_FIRM_NAME,
    InsecticideAmandment.CHANGE_OF_SALE_POINT,
    InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE,
    NonFumigation.INCLUSION_OF_GODOWN
]
// const disallowedPesticidesAmendments = [
//     PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT,
//     PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION,
//     PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST,
//     PesticidesManufacturingAmendments.DELETION_OF_CHEMIST,
//     PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE,
//     PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE,
//     PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
//     PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
//     PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION,
//     PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS,
//     PcoAmendment.DELETION_OF_INSECTICIDES,
//     PcoAmendment.INCLUSION_OF_OPERATOR,
//     PcoAmendment.DELETION_OF_OPERATOR,
//     PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY,
//     // BioPesticidesAendments
//     BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT,
//     BioPesticidesAendments.INCLUSION_OF_CHEMIST,
//     BioPesticidesAendments.DELETION_OF_CHEMIST,
//     BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE,
//     BioPesticidesAendments.DELETION_OF_MARKETER_LICENSE,
//     BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE,
//     BioPesticidesAendments.DELETION_OF_PERSON_RESPONSIBLE,
//     Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_STORAGE_STOCK_POINT,
//     Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_CHEMIST,
//     Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_CHEMIST,
//     Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_MARKETER_LICENSE,
//     Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY,
//     Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY,
// ]

/**
 * Helper function to extract subcategory from multiple sources
 * First tries applicationForm.subCategory, then falls back to license applications
 */
const extractSubCategory = async (applicationForm: any, license?: any): Promise<string | null> => {
    // First try to get subcategory from applicationForm
    if (applicationForm?.subCategory) {
        return applicationForm.subCategory;
    }

    // If not found in applicationForm, try to get from license applications
    if (license?.applications && Array.isArray(license.applications)) {
        for (const app of license.applications) {
            if (app?.applicationForm?.subCategory) {
                return app.applicationForm.subCategory;
            }
        }
    }

    if (license?.licenseData?.legacyId) {
        const legacyData = await findLegacyDataById(license.licenseData.legacyId);
        if (legacyData && 'subCategory' in legacyData) {
            return (legacyData as LegacyDataType).subCategory || null;
        }
    }
    console.warn('No subcategory found in applicationForm or license applications');
    return null;
};

function mapAddresses(
    applicationForm: { category: Category; subCategory: SubCategory },
    formData:
        | PesticidesFormDataTypeWithManufacturingAddress
        | BioPesticidesFormData
        | PesticidesWithMarketingFormDataType
        | InsecticideFormData
        | NonFumigationFormData
        | PesticidesFumigationFormData
): AddressMappingResult {
    let saleAddress: Address | undefined;
    let storageAddresses: Address[] = [];

    // ---- Sale Address----
    if (
        [
            SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
            SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
            SubCategory.LEAVE_LICENSE,
            SubCategory.NOC_FORM_B,
            SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
        ].includes(applicationForm.subCategory) ||
        Category.BIO_PESTICIDES == applicationForm.category
    ) {
        saleAddress = (formData as PesticidesFormDataTypeWithManufacturingAddress | BioPesticidesFormData)?.manufacturingAddress;
    } else if (
        [
            SubCategory.OWN_PRODUCTS_AND_CO_MARKETING,
            SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS,
            SubCategory.OWN_PRODUCTS_OTHER_THAN_AP,
            SubCategory.OWN_PRODUCTS_WITH_IN_AP,
        ].includes(applicationForm.subCategory)
    ) {
        saleAddress = (formData as PesticidesWithMarketingFormDataType)?.saleAddress?.[0];
    } else if (Category.INSECTICIDE_LICENSE === applicationForm.category) {
        saleAddress = (formData as InsecticideFormData)?.salePointAddress?.address;
    } else if (Category.COMMERCIAL_PCO_NON_FUMIGATION === applicationForm.category) {
        saleAddress = (formData as NonFumigationFormData)?.salePointAddress?.address;
    } else {
        saleAddress = (formData as PesticidesFumigationFormData)?.addressOfPremises;
    }

    // ---- Storage Address----
    if (
        [
            SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
            SubCategory.BIO_PESTICIDE,
            SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
            SubCategory.LEAVE_LICENSE,
            SubCategory.NOC_FORM_B,
            SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
        ].includes(applicationForm.subCategory)
    ) {
        storageAddresses.push(
            (formData as PesticidesFormDataTypeWithManufacturingAddress | BioPesticidesFormData)?.storageAddress ??
            ({} as Address)
        );
    } else if (Category.INSECTICIDE_LICENSE === applicationForm.category) {
        storageAddresses.push(...(formData as InsecticideFormData).godownAddress.map((godown) => godown.address));
    } else if (Category.COMMERCIAL_PCO_NON_FUMIGATION === applicationForm.category) {
        storageAddresses.push((formData as NonFumigationFormData)?.nonFumigationAddressOfPremises);
    } else if (SubCategory.PESTICIDE_COMMERCIAL_PCO_FUMIGATION === applicationForm.subCategory) {
        storageAddresses.push((formData as PesticidesFumigationFormData)?.premisesAddress);
    } else {
        storageAddresses = [];
    }

    return { saleAddress, storageAddresses };
}

interface AddressMappingResult {
    saleAddress?: Address;
    storageAddresses: Address[];
}

export const findChildInspectionsForMAOORADAR = async (applicationId: string) => {
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId: applicationId,
            isDeleted: false,
            actionTaken: {
                path: ['actions'],
                array_contains: Action.CHILD_INSPECT,
            },
        },
    });

    return applicationStatuses;
};

export const findPendingChildInspectionsForMAOORADAR = async (
    applicationId: string,
    processedById: string,
    designation: Designation
) => {
    const applicationStatuses = await prisma.applicationStatus.findMany({
        where: {
            applicationId: applicationId,
            processedById: {
                not: processedById,
            },
            isDeleted: false,
            AND: [
                {
                    OR: [
                        {
                            actionTaken: {
                                path: ['status'],
                                equals: StepStatus.INSPECTION_PENDING,
                            },
                        },
                        {
                            status: ApplicationStageStatus.PENDING,
                        },
                    ],
                },
                {
                    actionTaken: {
                        path: ['actions'],
                        array_contains: Action.CHILD_INSPECT,
                    },
                },
            ],
        },
    });
    if (applicationStatuses.length === 0) return true;
    const applicationDesignation = await getDesignationById(applicationStatuses[0]?.designationId ?? '');
    if (applicationDesignation?.designation !== designation?.designation) {
        return false;
    }
    return true;
};

function extractAddresses(processingAddresses: ProcessingAddressDetails[]): Address[] {
    return processingAddresses?.map((item) => {
        // Case 1: Already an Address object
        if (!('address' in item)) {
            return null as unknown as Address;
        }
        // Case 2: Wrapped inside ProcessingAddressDetails
        return item.address;
    });
}

export const trackStaffApprovalHistoryForApplicant = async (applicationId: string, token: string) => {
    try {
        // Authorize staff
        return await setSystemRole(async (tx) => {
            // Fetch application statuses with related data
            const applicationStatuses = await tx.applicationStatus.findMany({
                where: {
                    isDeleted: false,
                    applicationId,
                },
                include: {
                    application: {
                        include: {
                            applicationForm: true,
                        },
                    },
                },
            });
            console.log('Application Statuses:', applicationStatuses);
            const allRecords = await Promise.all(
                applicationStatuses.map(async (as) => {
                    const designation = await getDesignationById(as.designationId, tx);

                    let staff;
                    if (as.processedById) {
                        staff = await getStaffByStaffId(as.processedById, token, tx);
                    }

                    return mapApplicationStatusToStaffApplication(
                        as as unknown as ApplicationStatus,
                        as.application,
                        as.application?.applicationForm,
                        designation?.designation,
                        staff?.name,
                        staff?.username
                    );
                })
            );
            return allRecords;
        });
    } catch (error) {
        console.error('Error in trackStaffApprovalHistory:', error);
        throw new Error('Failed to track staff approval history');
    }
};
