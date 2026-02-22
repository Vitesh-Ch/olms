'use server';
import { Application, ApplicationStatus, FormStatus } from '@prisma/client';
import { ApplicationFormSearchParams } from '../../../../mobile/shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { getApplicantById } from '../applicant/applicant';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { prisma } from '../../../lib/prisma';
import { generateApplicationReferenceNumber } from '../utils/generateRefNumber';
import { sendError } from '../utils/error/sendError';
import { findApplicationForm, findApplicationFormById } from '../applicationForm/applicationForm';
import { StateAmendment } from '@/sharedutilities/enum/amendments';
import {
    SeedsApplicationType,
    SeedsStateApplicationType,
    SeedsStateFormDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { Level } from '@/sharedutilities/enum/level';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { RandDPersonnalDetails } from '@/sharedinterfaces/additionalInterfaces/rdPersonalDetails.interface';
import { RandDPersonnalFacilities } from '@/sharedinterfaces/additionalInterfaces/rdPersonalFacilities.interface';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { RequiredDocumentsForBoth } from '@/sharedinterfaces/document/requiredDocuments.interface';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { findReturnedApplicationStatusForApplication, forwardApplicationToStaff } from '../applicationStatus/applicationStatus';
import { mapApplicationToStaffApplication } from './applicationMapper';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import { findLicenseByID } from '../license/license';
import { submitPesticidesAmendment } from '../pesticides/amendment/submitAmmendment';
import { FertilizersApplication, PesticidesApplication } from '@/sharedinterfaces/application/application.types';
import { submitFertilizersAmendment } from '@/actions/fertilizers/amendment/submitFertilizerAmendment';
import { genericPdfSnapshot } from '../pdf-forms/genericSnapShot/generaicSnapShot';
import { generateFertilizersSnapshotPdf } from '../pdf-forms/fertilisers/snapshots/f-licenseSnapshot';
import { FertilizerLicenseType } from '@/sharedutilities/enum/fertilizerLicense';
import { initializeSmsGateway, SmsSender } from '../utils/sms/smsSender';
import { processApplicationStatusSmsForApplicant } from '../utils/sms/smsTemplateDetails';
import { generateFertilizerRefernceNumber } from '../sign/signWithOtp';
import { preAuthorizeForDocUpload } from '../admin/authorizeAdmin';
import { Person, SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { seedsPdfSnapshot } from '../pdf-forms/genericSnapShot/seedsSnapShot';
import { StateAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { setSessionVariablesForSystem } from '../utils/rls/setSessionVariables';
import { pesticidesPdfSnapshot } from '../pdf-forms/genericSnapShot/pesticidesamendmentSnapshot';
import { generatePesticidesCoMarketingFinalPreview } from '../pdf-forms/pesticides/marketing/coMarketingFinalPreview';
import { generatePesticidesMarketingByOthersFinalPreview } from '../pdf-forms/pesticides/marketing/marketingbyothersFinalPreview';
import { generatePesticidesMarketingOtherThanApFinalPreview } from '../pdf-forms/pesticides/marketing/otherThanApFinalPreview';
import { generatePesticidesMarketingWithInApFinalPreview } from '../pdf-forms/pesticides/marketing/withInAPFinalPreview';

const smsGateWayType = process.env.SMS_GATEWAY_TYPE || 'smsGateway';
const smsGateWay: SmsSender = initializeSmsGateway(smsGateWayType as 'smsGateway');

export const createApplication = async (searchParams: ApplicationFormSearchParams, token: string) => {
    await preAuthorizeApplicant(token);
    if (
        !searchParams.department ||
        !searchParams.level ||
        !searchParams.category ||
        !searchParams.type ||
        !searchParams.applicantId
    ) {
        return sendError('Missing required search parameters', 400);
    }
    if (searchParams.subCategory === SubCategory.MANUFACTURING_F_LICENSE && !searchParams.fLicenseSubCategories) {
        return sendError('Missing required search parameters', 400);
    }
    if (searchParams.subCategory === SubCategory.MANUFACTURING_A2_LICENSE && !searchParams.a2LicenseSubCategories) {
        return sendError('Missing required search parameters', 400);
    }

    const applicationForm = await findApplicationForm(searchParams);
    const applicant = await getApplicantById(searchParams.applicantId);
    let refNo = '';
    if (searchParams.department !== Department.FERTILIZERS) {
        refNo = await generateApplicationReferenceNumber(searchParams);
    }
    const application = await prisma.application.create({
        data: {
            applicantId: searchParams.applicantId,
            formData: JSON.parse(
                JSON.stringify({
                    applicantDetails: applicant,
                    fLicenseSubCategories: searchParams?.fLicenseSubCategories || [],
                    a2LicenseSubCategories: searchParams?.a2LicenseSubCategories || [],
                })
            ),
            department: searchParams.department,
            status: FormStatus.IN_PROGRESS,
            applicationFormId: applicationForm.id,
            referenceNo: refNo,
            isDeleted: false,
        },
    });
    return application;
};

export const findApplicationByID = async (id: string, token?: string) => {
    if (token) {
        await preAuthorizeForDocUpload(token);
    }
    const application = await prisma.application.findUnique({
        where: { id, isDeleted: false },
        include: { applicationForm: true },
    });
    if (!application) {
        throw new Error('Application not found');
    }
    return application;
};

export const findStaffApplicationByID = async (id: string, token: string) => {
    await preAuthorizeStaff(token);
    const application = await prisma.application.findUnique({
        where: { id, isDeleted: false },
        include: { applicationForm: true },
    });
    if (!application) {
        throw new Error('Application not found');
    }
    return mapApplicationToStaffApplication(application, application.applicationForm);
};

export const getReferenceNo = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);
    const application = await findApplicationByID(id);
    return application.referenceNo;
};

export const deleteApplicationByID = async (id: string, token: string) => {
    await preAuthorizeApplicant(token);

    const application = await findApplicationByID(id);
    if (!application) {
        throw new Error('Application not found for Delete');
    }

    return await prisma.application.update({
        where: { id, isDeleted: false },
        data: { isDeleted: true },
    });
};

export const submitApplicantionById = async (application: Application, token: string, isAmendment?: boolean) => {
    const applicationForm = await findApplicationFormById(application.applicationFormId);
    let licenseType;
    if (applicationForm.subCategory == SubCategory.MANUFACTURING_F_LICENSE) {
        licenseType = FertilizerLicenseType.F;
    } else if (applicationForm.subCategory == SubCategory.MANUFACTURING_A2_LICENSE) {
        licenseType = FertilizerLicenseType.A2;
    } else if (applicationForm.category == Category.WHOLESALE) {
        licenseType = FertilizerLicenseType.WHOLESALE;
    } else if (applicationForm.category == Category.RETAIL) {
        licenseType = FertilizerLicenseType.RETAIL;
    }
    if (isAmendment) {
        console.log('application after amendment', application.id);
        console.log('application before amendment', JSON.parse(JSON.stringify(application.formData)));
        console.log('application refe number', JSON.parse(JSON.stringify(application.referenceNo)));
        await forwardAmendment(application);
        if (applicationForm.department === Department.SEEDS) {
            await seedsPdfSnapshot(application.id, token);
        } else if (applicationForm.department === Department.PESTICIDES) {
            await pesticidesPdfSnapshot(application.id, token);
            if (applicationForm.category === Category.MARKETING) {
                await handlePesticidesMarketingAmendmentPdfs(application.id, token, applicationForm);
            }
        }
        else {
            await genericPdfSnapshot(application.id, token);
        }
        const existingApplicationStatus = await findReturnedApplicationStatusForApplication(application.id);
        if (existingApplicationStatus) {
            await forwardApplicationToStaff(application.id, '1', existingApplicationStatus.sequenceNumber + 1);
        } else {
            await forwardApplicationToStaff(application.id, '1', 1);
        }
    } else {
        if (applicationForm.department === Department.FERTILIZERS) {
            await generateFertilizersSnapshotPdf(
                application.id,
                applicationForm.type,
                licenseType as FertilizerLicenseType,
                token
            );
            if (!application.referenceNo) {
                await generateFertilizerRefernceNumber(application);
            }
        }
        const applicationData = await prisma.application.update({
            where: { id: application.id, isDeleted: false },
            data: { status: FormStatus.SUBMITTED },
        });

        const existingApplicationStatus = await findReturnedApplicationStatusForApplication(application.id);
        if (existingApplicationStatus) {
            await forwardApplicationToStaff(application.id, '1', existingApplicationStatus.sequenceNumber + 1);
        } else {
            await forwardApplicationToStaff(application.id, '1', 1);
        }
        try {
            if (applicationForm.type === Type.RENEWAL) {
                const license = await findLicenseByID(application.existingLicenseId ?? '');
                await processApplicationStatusSmsForApplicant(applicationData, applicationForm, license?.licenseNumber);
            } else {
                console.log('sending sms for new application else');
                let result = await processApplicationStatusSmsForApplicant(applicationData, applicationForm);
                console.log('sms result', result);
            }
        } catch (e) {
            console.log('error in sending sms', e);
        }

    }
    // const level = applicationForm.level;
    // const license = await createLicenseTemporarly(applicationForm.level, application);
    // console.log('license', license);
};

export const handlePesticidesMarketingAmendmentPdfs = async (id: string, token: string, applicationForm: ApplicationForm) => {
    if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
        let res = await generatePesticidesCoMarketingFinalPreview(id, token)

    } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
        let res = await generatePesticidesMarketingWithInApFinalPreview(id, token)
    } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
        let res = await generatePesticidesMarketingOtherThanApFinalPreview
    } else if (applicationForm.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
        let res = await generatePesticidesMarketingByOthersFinalPreview(id, token)
    }
}

export const forwardAmendment = async (application: Application, isApproval: boolean = false) => {
    switch (application.department) {
        case Department.SEEDS:
            await submitSeedsAmendment(application as unknown as SeedsApplicationType, isApproval);
            break;
        case Department.PESTICIDES:
            await submitPesticidesAmendment(application as unknown as PesticidesApplication, isApproval);
            break;
        case Department.FERTILIZERS:
            await submitFertilizersAmendment(application as unknown as FertilizersApplication, isApproval);
            break;
        default:
            //await submitFertilizersAmendment(application as unknown as FertilizerApplicationType);
            break;
    }
};

export const updateApplicationStatus = async (id: string) => {
    await prisma.application.update({
        where: { id: id },
        data: { status: FormStatus.APPROVED },
    });
};

// Helper function for common search params
const getSearchParams = (applicantId: string, amendmentType?: string) => ({
    department: Department.SEEDS,
    level: Level.STATE,
    category: Category.MARKETING,
    type: Type.AMMENDMENT,
    amendmentType: amendmentType,
    applicantId,
});

const handleNotifiedVarieties = async (
    data: SeedsApplicationType,
    applicationForm: ApplicationForm
): Promise<{ data: SeedsApplicationType; applicationForm: any }> => {
    if (data.amendmentData && 'inclusionOfNotifiedVarietiesForSale' in data.amendmentData) {
        if (applicationForm.subCategory === SubCategory.NON_NOTIFIED) {
            (data.formData as SeedsStateBothFormData).notifiedKinds =
                data.amendmentData.inclusionOfNotifiedVarietiesForSale.notifiedKinds;
        } else {
            (data.formData as SeedsStateBothFormData | SeedsStateNotifiedFormData).notifiedKinds = [
                ...((data.formData as SeedsStateBothFormData | SeedsStateNotifiedFormData).notifiedKinds || []),
                ...(data.amendmentData.inclusionOfNotifiedVarietiesForSale.notifiedKinds || []),
            ];
        }
        applicationForm = await findApplicationForm(getSearchParams(data.applicantId, 'INCLUSION_OF_VARIETIES'));
    }
    return { data, applicationForm };
};

const handleNonNotifiedVarieties = async (
    data: SeedsApplicationType,
    applicationForm: ApplicationForm
): Promise<{ data: SeedsApplicationType; applicationForm: any }> => {
    if (data.amendmentData && 'inclusionOfNonNotifiedVarietiesForSale' in data.amendmentData) {
        const inclusionData = data.amendmentData.inclusionOfNonNotifiedVarietiesForSale;

        if (applicationForm.subCategory === SubCategory.NOTIFIED && 'notifiedKinds' in data.formData) {
            const updatedFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                // rdSeedMultiplicationFarm: inclusionData?.rdSeedMultiplicationFarm || [],
                // growOutTestingFarmDetails: inclusionData?.growOutTestingFarmDetails || [],
                rAndDFarm: inclusionData?.rAndDFarm || [],
                // researchFarm: inclusionData?.researchFarm || [],
                // seedProcessingRegistration: inclusionData?.seedProcessingRegistration || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories,
                nonNotifiedVarieties: inclusionData?.nonNotifiedVarieties,
                requiredDocumenetsForBoth: (data.formData as SeedsStateNotifiedFormData)
                    .notifiedRequiredDocuments as RequiredDocumentsForBoth,
            };
            data.formData = updatedFormData;
        } else {
            const existingVarieties =
                (data.formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData)?.nonNotifiedVarieties || [];
            const newVarieties = inclusionData?.nonNotifiedVarieties || [];

            const updatedFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                // rdSeedMultiplicationFarm: inclusionData?.rdSeedMultiplicationFarm || [],
                // growOutTestingFarmDetails: inclusionData?.growOutTestingFarmDetails || [],
                // researchFarm: inclusionData?.researchFarm || [],
                // seedProcessingRegistration: inclusionData?.seedProcessingRegistration || [],
                rAndDFarm: inclusionData?.rAndDFarm || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories,
                nonNotifiedVarieties: [...existingVarieties, ...newVarieties],
            };
            data.formData = updatedFormData;
        }
        applicationForm = await findApplicationForm(getSearchParams(data.applicantId, 'INCLUSION_OF_VARIETIES'));
    }

    return { data, applicationForm };
};

const handleBothNotifiedAndNonNotifiedVarieties = async (
    data: SeedsApplicationType,
    applicationForm: ApplicationForm
): Promise<{ data: SeedsApplicationType; applicationForm: any }> => {
    if (data.amendmentData && 'inclusionOfBothNotifiedNonNotifiedVarieties' in data.amendmentData) {
        const inclusionData = data.amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties;

        // Handle different subcategory scenarios
        if (applicationForm.subCategory === SubCategory.NOTIFIED) {
            // Current form is NOTIFIED only, need to convert to BOTH
            const updatedFormData: SeedsStateBothFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                rAndDFarm: inclusionData?.rAndDFarm || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories || false,
                detailedRDFacilitiesDoc: inclusionData?.detailedRDFacilitiesDoc || { name: '', url: '' },
                breederDetails: inclusionData?.breederDetails || [],
                processingAddresses: (data.formData as SeedsStateBothFormData).processingAddresses || [],
                // Preserve existing notified varieties and add new ones
                notifiedKinds: [
                    ...((data.formData as SeedsStateNotifiedFormData).notifiedKinds || []),
                    ...(inclusionData?.notifiedKinds || [])
                ],
                // Add new non-notified varieties
                nonNotifiedVarieties: inclusionData?.nonNotifiedVarieties || [],
                // Convert required documents to BOTH format
                requiredDocumenetsForBoth: (inclusionData?.requiredDocumenetsForBoth as unknown as RequiredDocumentsForBoth) || ({} as RequiredDocumentsForBoth),
            };
            data.formData = updatedFormData;

        } else if (applicationForm.subCategory === SubCategory.NON_NOTIFIED) {
            // Current form is NON_NOTIFIED only, need to convert to BOTH
            const updatedFormData: SeedsStateBothFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                rAndDFarm: inclusionData?.rAndDFarm || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories || false,
                detailedRDFacilitiesDoc: inclusionData?.detailedRDFacilitiesDoc || { name: '', url: '' },
                breederDetails: inclusionData?.breederDetails || [],
                processingAddresses: (data.formData as SeedsStateBothFormData).processingAddresses || [],
                // Add new notified varieties
                notifiedKinds: inclusionData?.notifiedKinds || [],
                // Preserve existing non-notified varieties and add new ones
                nonNotifiedVarieties: [
                    ...((data.formData as SeedsStateNonNotifiedFormData).nonNotifiedVarieties || []),
                    ...(inclusionData?.nonNotifiedVarieties || [])
                ],
                // Convert required documents to BOTH format
                requiredDocumenetsForBoth: (inclusionData?.requiredDocumenetsForBoth as unknown as RequiredDocumentsForBoth) || ({} as RequiredDocumentsForBoth),
            };
            data.formData = updatedFormData;

        } else {
            // Current form is already BOTH, just add new varieties to existing ones
            const existingNotifiedVarieties = (data.formData as SeedsStateBothFormData)?.notifiedKinds || [];
            const existingNonNotifiedVarieties = (data.formData as SeedsStateBothFormData)?.nonNotifiedVarieties || [];
            const newNotifiedVarieties = inclusionData?.notifiedKinds || [];
            const newNonNotifiedVarieties = inclusionData?.nonNotifiedVarieties || [];

            const updatedFormData: SeedsStateBothFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || (data.formData as SeedsStateBothFormData).rdPersonalDetails,
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || (data.formData as SeedsStateBothFormData).rdPersonalFacilities,
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || (data.formData as SeedsStateBothFormData).rdGermplasmDetails,
                rAndDFarm: inclusionData?.rAndDFarm || (data.formData as SeedsStateBothFormData).rAndDFarm,
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories !== undefined ? inclusionData.seedTestingLaboratories : (data.formData as SeedsStateBothFormData).seedTestingLaboratories,
                detailedRDFacilitiesDoc: inclusionData?.detailedRDFacilitiesDoc || (data.formData as SeedsStateBothFormData).detailedRDFacilitiesDoc,
                breederDetails: inclusionData?.breederDetails || (data.formData as SeedsStateBothFormData).breederDetails,
                processingAddresses: (data.formData as SeedsStateBothFormData).processingAddresses || [],
                // Combine existing and new varieties
                notifiedKinds: [...existingNotifiedVarieties, ...newNotifiedVarieties],
                nonNotifiedVarieties: [...existingNonNotifiedVarieties, ...newNonNotifiedVarieties],
                // Use new required documents if provided, otherwise preserve existing
                requiredDocumenetsForBoth: (inclusionData?.requiredDocumenetsForBoth as unknown as RequiredDocumentsForBoth) || (data.formData as SeedsStateBothFormData).requiredDocumenetsForBoth,
            };
            data.formData = updatedFormData;
        }

        // Update application form to BOTH category since we're now handling both types
        applicationForm = await findApplicationForm(getSearchParams(data.applicantId, 'INCLUSION_OF_VARIETIES'));
    }

    return { data, applicationForm };
};

const handleImportedVarieties = async (
    data: SeedsApplicationType,
    applicationForm: ApplicationForm
): Promise<{ data: SeedsApplicationType; applicationForm: any }> => {
    if (data.amendmentData && 'inclusionOfNewlyImportedVarieties' in data.amendmentData) {
        const inclusionData = data.amendmentData.inclusionOfNewlyImportedVarieties;

        if (applicationForm.subCategory === SubCategory.NOTIFIED && 'notifiedKinds' in data.formData) {
            const updatedFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                // rdSeedMultiplicationFarm: inclusionData?.rdSeedMultiplicationFarm || [],
                // growOutTestingFarmDetails: inclusionData?.growOutTestingFarmDetails || [],
                // researchFarm: inclusionData?.researchFarm || [],
                // seedProcessingRegistration: inclusionData?.seedProcessingRegistration || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories || undefined,
                rAndDFarm: inclusionData?.rAndDFarm || [],
                nonNotifiedVarieties: inclusionData?.nonNotifiedVarieties,
                requiredDocumenetsForBoth: (data.formData as SeedsStateNotifiedFormData)
                    .notifiedRequiredDocuments as RequiredDocumentsForBoth,
            };
            data.formData = updatedFormData;
        } else {
            const existingVarieties =
                (data.formData as SeedsStateNonNotifiedFormData | SeedsStateBothFormData)?.nonNotifiedVarieties || [];
            const newVarieties = inclusionData?.nonNotifiedVarieties || [];

            const updatedFormData = {
                ...data.formData,
                rdPersonalDetails: inclusionData?.rdPersonalDetails || ({} as RandDPersonnalDetails),
                rdPersonalFacilities: inclusionData?.rdPersonalFacilities || ({} as RandDPersonnalFacilities),
                rdGermplasmDetails: inclusionData?.rdGermplasmDetails || [],
                // rdSeedMultiplicationFarm: inclusionData?.rdSeedMultiplicationFarm || [],
                // growOutTestingFarmDetails: inclusionData?.growOutTestingFarmDetails || [],
                // researchFarm: inclusionData?.researchFarm || [],
                // seedProcessingRegistration: inclusionData?.seedProcessingRegistration || [],
                rAndDFarm: inclusionData?.rAndDFarm || [],
                seedTestingLaboratories: inclusionData?.seedTestingLaboratories,
                nonNotifiedVarieties: [...existingVarieties, ...newVarieties],
            };
            data.formData = updatedFormData;
        }
        applicationForm = await findApplicationForm(getSearchParams(data.applicantId, 'INCLUSION_OF_VARIETIES'));
    }
    return { data, applicationForm };
};

// Main function with conditional handler calls
export const submitSeedsAmendment = async (data: SeedsApplicationType, isApproval: boolean = false) => {
    if (!data.applicationFormId) {
        return;
    }

    let applicationForm = await findApplicationFormById(data.applicationFormId);
    if (data.amendmentData?.firmType === StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE) {
        let newData: SeedsStateApplicationType = JSON.parse(JSON.stringify(data));
        if (newData && newData.amendmentData) {
            newData.amendmentData.changeOfPersonResponsible.oldPerson = data.formData.responsiblePersons as Person[];
            newData.formData.responsiblePersons = newData.amendmentData.changeOfPersonResponsible.newPerson as SeedsPersonResponsible[];
            data = newData;
        }
    } else if (data.amendmentData?.firmType === StateAmendment.CHANGE_OF_FIRM_NAME) {
        data.amendmentData.changeOfFirmName.oldFirmName = data.formData.firmDetails.firmName;
        data.formData.firmDetails.firmName = data.amendmentData.changeOfFirmName.firmName;
    } else if (data.amendmentData?.firmType === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS) {
        data.amendmentData.changeOfFirmSaleAddress.oldAddress = data.formData.saleAddress;
        data.formData.saleAddress = data.amendmentData.changeOfFirmSaleAddress.address;
    }
    // else if ('sourceCertificateDetails' in data.formData && data.amendmentData?.firmType === StateAmendment.PURCHASE_OF_THE_FIRM) {
    //     data.amendmentData.purchaseOfTheFirm.oldPurchaseFirm = data.formData.sourceCertificateDetails;
    //     data.formData.sourceCertificateDetails = data.amendmentData.purchaseOfTheFirm.purchaseFirm;
    // }
    else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_STORAGE_UNIT) {
        data.amendmentData.inclusionOfStorageUnit.oldStorageAddresses = data.formData.storageAddresses;
        data.formData.storageAddresses = [
            ...data.formData.storageAddresses,
            ...data.amendmentData.inclusionOfStorageUnit.storageAddresses,
        ];
    } else if (data.amendmentData?.firmType === StateAmendment.DELETION_OF_STORAGE_UNIT) {
        data.formData.storageAddresses = data.amendmentData?.deletionOfStorageUnit?.addresses;
    } else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT) {
        (data.amendmentData as StateAmendmentType).inclusionOfProcessingUnit.oldProcessingAddresses = (
            data.formData as SeedsStateFormDataType
        ).processingAddresses;
        (data.formData as SeedsStateFormDataType).processingAddresses = [
            ...(data.formData as SeedsStateFormDataType).processingAddresses,
            ...(data.amendmentData as StateAmendmentType).inclusionOfProcessingUnit.addresses,
        ];
    } else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES) {
        (data.amendmentData as StateAmendmentType).inclusionOfNotifiedVarietiesForSale.oldNotifiedKinds = (
            data.formData as SeedsStateBothFormData
        ).notifiedKinds;
        const result = await handleNotifiedVarieties(data, applicationForm);
        data = result.data;
        applicationForm = result.applicationForm;
    } else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES) {
        (data.amendmentData as StateAmendmentType).inclusionOfNonNotifiedVarietiesForSale.oldNonNotifiedVarieties = (
            data.formData as SeedsStateBothFormData
        ).nonNotifiedVarieties;
        const result = await handleNonNotifiedVarieties(data, applicationForm);
        data = result.data;
        applicationForm = result.applicationForm;
    } else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE) {
        (data.amendmentData as StateAmendmentType).inclusionOfNewlyImportedVarieties.oldNonNotifiedVarieties = (
            data.formData as SeedsStateBothFormData
        ).nonNotifiedVarieties;
        const result = await handleImportedVarieties(data, applicationForm);
        data = result.data;
        applicationForm = result.applicationForm;
    } else if (data.amendmentData?.firmType === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES) {
        (data.amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties.oldNotifiedKinds = (
            data.formData as SeedsStateBothFormData
        ).notifiedKinds;
        (data.amendmentData as StateAmendmentType).inclusionOfBothNotifiedNonNotifiedVarieties.oldNonNotifiedVarieties = (
            data.formData as SeedsStateBothFormData
        ).nonNotifiedVarieties;
        const result = await handleBothNotifiedAndNonNotifiedVarieties(data, applicationForm);
        data = result.data;
        applicationForm = result.applicationForm;
    }

    const applicationData = await prisma.application.update({
        where: { id: data.id },
        data: {
            status: isApproval ? undefined : FormStatus.SUBMITTED,
            applicationFormId: applicationForm.id,
            formData: JSON.parse(JSON.stringify(data.formData)),
            amendmentData: JSON.parse(JSON.stringify(data.amendmentData)),
            updatedTimeStamp: new Date(),
        },
    });
    const license = await findLicenseByID(applicationData.existingLicenseId ?? '');
    if (!isApproval) {
        await processApplicationStatusSmsForApplicant(applicationData, applicationForm, license.licenseNumber);
    }
};

export const updateApplication = async (id: string, data: Application) => {
    try {
        await prisma.application.update({
            where: { id: id },
            data: {
                formData: data.formData ? JSON.parse(JSON.stringify(data.formData)) : undefined,
                amendmentData: data?.amendmentData ? JSON.parse(JSON.stringify(data.amendmentData)) : undefined,
                renewalData: data?.renewalData ? JSON.parse(JSON.stringify(data.renewalData)) : undefined,
            },
        });
    } catch (error) {
        console.log('error', error);
    }
};

export const updateVerificationData = async (id: string, data: Partial<ApplicationStatus>) => {
    try {
        await prisma.applicationStatus.update({
            where: { id: id },
            data: {
                verificationData: data.verificationData ? JSON.parse(JSON.stringify(data.verificationData)) : undefined,
            },
        });
    } catch (error) {
        throw new Error('Failed to update application');
    }
};

export const findApplicationByLicenseId = async (licenseId: string) => {
    const application = await prisma.application.findFirst({
        where: {
            existingLicenseId: licenseId,
        },
        include: {
            applicationForm: true,
        },
    });

    return application;
};

export const findLatestRenewalApplicationByLicenseId = async (licenseId: string) => {
    const application = await prisma.application.findFirst({
        where: {
            existingLicenseId: licenseId,
            applicationForm: {
                type: Type.RENEWAL,
            },
        },
        include: {
            applicationForm: true,
        },
        orderBy: {
            createdTimeStamp: 'desc',
        },
    });

    return application;
};

export const findApplicationsByIds = async (ids: string[]) => {
    const applications = await prisma.application.findMany({
        where: {
            id: {
                in: ids,
            },
        },
        include: {
            applicationForm: true,
        },
    });
    return applications;
};
export const findLicenseByLicenseNumber = async (licenseNumber: string, token: string) => {
    console.log('getAllLegacyLicenseDataForApplicant', licenseNumber);
    try {
        await setSessionVariablesForSystem();
        const legacyRecords = await prisma.legacyData.findMany({
            where: {
                OR: [{ licenseNumber: licenseNumber }, { oldLicenseNumber: licenseNumber }],
                department: 'FERTILIZERS',
                isDeleted: false,
            },
        });

        console.log('legacyRecords', JSON.stringify(legacyRecords).toString(), 'legacyRecords');

        const licenses = await prisma.license.findMany({
            where: {
                licenseNumber: licenseNumber,
                isDeleted: false,
            },
            include: {
                applications: {
                    include: {
                        applicationForm: true,
                    },
                },
            },
        });
        console.log('licenses', licenses);

        const processedLicenseNumbers = new Set<string>();
        const result: any[] = [];

        const legacyMap = new Map(
            legacyRecords.map((rec) => {
                const licenseData = typeof rec.licenseData === 'string' ? JSON.parse(rec.licenseData) : rec.licenseData;

                return [
                    rec.licenseNumber,
                    {
                        category: rec.category,
                        subCategory: rec.subCategory,
                        updatedTimeStamp: rec.dateOfLicenseIssue,
                        validity: rec.dateOfValidity,
                        saleAddress: licenseData?.fertilizersQualificationPremisesInfo?.applicantPremises ?? null,
                    },
                ];
            })
        );
        const enrichedLicenses = licenses.map((data) => {
            const mapped = mapSearchLicenseDetail(data);
            processedLicenseNumbers.add(data.licenseNumber);
            if (!mapped.category || !mapped.subCategory) {
                const legacy = legacyMap.get(data.licenseNumber);
                if (legacy) {
                    mapped.category = mapped.category ?? legacy.category;
                    mapped.subCategory = mapped.subCategory ?? legacy.subCategory;
                }
            }

            return mapped;
        });

        result.push(...enrichedLicenses);
        console.log(result, 'result');
        const legacyOnlyRecords = legacyRecords
            .filter((legacy) => legacy.licenseNumber !== null && !processedLicenseNumbers.has(legacy.licenseNumber))
            .map((legacy) => {
                const licenseData = legacy.licenseData;
                let saleAddress: string | null = null;
                let firmName: string | null = null;

                if (licenseData && typeof licenseData === 'object' && !Array.isArray(licenseData)) {
                    // handle applicantPremises
                    if ('fertilizersQualificationPremisesInfo' in licenseData) {
                        saleAddress = (licenseData as any).fertilizersQualificationPremisesInfo?.applicantPremises ?? null;
                    }

                    // handle firmDetails
                    if ('firmDetails' in licenseData) {
                        firmName = (licenseData as any).firmDetails?.firmName ?? null;
                    }
                }

                return {
                    licenseNumber: legacy.licenseNumber,
                    category: legacy.category,
                    subCategory: legacy.subCategory,
                    updatedTimeStamp: legacy.dateOfLicenseIssue,
                    validity: legacy.dateOfValidity,
                    saleAddress,
                    firmName,
                    id: legacy.id,
                    licenseData: legacy.licenseData,
                };
            });

        result.push(...legacyOnlyRecords);
        console.log(JSON.stringify(result, null, 2), 'result');
        return result;
    } catch (e) {
        console.log('failed to fetch all licenses', e);
        throw e; // Optionally rethrow to handle errors upstream
    }
};

/**
 * Fetches license records for multiple license numbers
 * @param licenseNumbers Array of license numbers to search for
 * @param token Authentication token
 * @returns Combined results from all license numbers
 */
export const findAllLicensesByLicenseNumbers = async (licenseNumbers: string[], token: string) => {
    console.log("findLicensesByLicenseNumbers", licenseNumbers);
    try {
        await setSessionVariablesForSystem();

        // Fetch legacy records for all license numbers
        const legacyRecords = await prisma.legacyData.findMany({
            where: {
                OR: licenseNumbers.map(licenseNumber => [
                    { licenseNumber: licenseNumber },
                    { oldLicenseNumber: licenseNumber },
                ]).flat(),
                department: "FERTILIZERS",
                isDeleted: false,
            },
        });

        console.log("legacyRecords", JSON.stringify(legacyRecords).toString());

        // Fetch licenses for all license numbers
        const licenses = await prisma.license.findMany({
            where: {
                licenseNumber: {
                    in: licenseNumbers
                },
                isDeleted: false,
            },
            include: {
                applications: {
                    include: {
                        applicationForm: true,
                    },
                },
            },
        });
        console.log("licenses", licenses);

        const processedLicenseNumbers = new Set<string>();
        const result: any[] = [];

        // Create legacy map for all records
        const legacyMap = new Map(
            legacyRecords.map((rec) => {
                const licenseData = typeof rec.licenseData === 'string'
                    ? JSON.parse(rec.licenseData)
                    : rec.licenseData;

                return [
                    rec.licenseNumber,
                    {
                        category: rec.category,
                        subCategory: rec.subCategory,
                        updatedTimeStamp: rec.dateOfLicenseIssue,
                        validity: rec.dateOfValidity,
                        saleAddress: licenseData?.fertilizersQualificationPremisesInfo?.applicantPremises ?? null,
                    },
                ];
            }),
        );

        // Process licenses
        const enrichedLicenses = licenses.map((data) => {
            const mapped = mapSearchLicenseDetail(data);
            processedLicenseNumbers.add(data.licenseNumber);

            if (!mapped.category || !mapped.subCategory) {
                const legacy = legacyMap.get(data.licenseNumber);
                if (legacy) {
                    mapped.category = mapped.category ?? legacy.category;
                    mapped.subCategory = mapped.subCategory ?? legacy.subCategory;
                }
            }

            return mapped;
        });

        result.push(...enrichedLicenses);

        // Process legacy-only records
        const legacyOnlyRecords = legacyRecords
            .filter(
                (legacy) =>
                    legacy.licenseNumber !== null &&
                    !processedLicenseNumbers.has(legacy.licenseNumber)
            )
            .map((legacy) => {
                const licenseData = legacy.licenseData;
                let saleAddress: string | null = null;
                let firmName: string | null = null;

                if (
                    licenseData &&
                    typeof licenseData === "object" &&
                    !Array.isArray(licenseData)
                ) {
                    // handle applicantPremises
                    if ("fertilizersQualificationPremisesInfo" in licenseData) {
                        saleAddress =
                            (licenseData as any).fertilizersQualificationPremisesInfo
                                ?.applicantPremises ?? null;
                    }

                    // handle firmDetails
                    if ("firmDetails" in licenseData) {
                        firmName = (licenseData as any).firmDetails?.firmName ?? null;
                    }
                }

                return {
                    licenseNumber: legacy.licenseNumber,
                    category: legacy.category,
                    subCategory: legacy.subCategory,
                    updatedTimeStamp: legacy.dateOfLicenseIssue,
                    validity: legacy.dateOfValidity,
                    saleAddress,
                    firmName,
                    licenseData: legacy.licenseData,
                };
            });

        result.push(...legacyOnlyRecords);

        return result;
    } catch (e) {
        console.log("failed to fetch licenses for multiple license numbers", e);
        throw e; // Optionally rethrow to handle errors upstream
    }
};

const mapSearchLicenseDetail = (data: any) => {
    console.log('mapSearchLicenseDetail data', data); // Debug log
    return {
        ...data,
        category: data.category ?? data?.applications?.[0]?.applicationForm?.category ?? data?.licenseData?.category ?? null,
        subCategory:
            data.subCategory ?? data?.applications?.[0]?.applicationForm?.subCategory ?? data?.licenseData?.retailLicenseType ?? null,
    };
};

export const getApprovedAmendmentApplicationsCountByLicenseId = async (licenseId: string, token: string): Promise<number> => {
    await preAuthorizeStaff(token);
    const applicationCount = await prisma.application.count({
        where: {
            existingLicenseId: licenseId,
            status: 'APPROVED',
            applicationForm: {
                type: 'AMENDMENT',
            },
            isDeleted: false
        },
    });
    return applicationCount || 0;

}