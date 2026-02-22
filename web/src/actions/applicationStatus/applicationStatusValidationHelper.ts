import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Department } from '@/sharedutilities/enum/department';
import { Type } from '@/sharedutilities/enum/type';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { SeedsInspectionReport } from '@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface';
import { PremisesStatus } from '@/sharedinterfaces/address/address.interface';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { StateAmendmentType, DistrictAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';

import { Level } from '@/sharedutilities/enum/level';
import { Action } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { SeedsFormDataType, AmendmentType } from '@/sharedinterfaces/seeds/seedsTypes';
import { SeedsRenewalApplication } from '../../../../mobile/shared/interfaces/seeds/renewal/renewalAmendment';

export const validateAmendmentApproval = (statusData: ApplicationStatus): { allowed: boolean; reason?: string } => {
    if (statusData.application?.applicationForm?.type !== Type.AMMENDMENT) return { allowed: true };
    
    const ammData = (statusData.application as Application).amendmentData as StateAmendmentType | DistrictAmendmentType;
    if (!ammData) return { allowed: true };

    const verificationData = statusData.verificationData as SeedsInspectionReport;
    
    const isRejected = (status?: string | null) => status === PremisesStatus.REJECTED;
    const isApproved = (status?: string | null) => status === PremisesStatus.APPROVED;

    if ('changeOfFirmSaleAddress' in ammData && (ammData as StateAmendmentType | DistrictAmendmentType).changeOfFirmSaleAddress?.address) {
        const addr = (ammData as StateAmendmentType | DistrictAmendmentType).changeOfFirmSaleAddress.address;
        const newAddrStatus = verificationData?.saleInspectionDetails?.siteAddress?.status || addr.status;
        
        if (isRejected(newAddrStatus)) {
            return { allowed: false, reason: "The requested Change of Sale Address has been REJECTED. You cannot approve this application." };
        }
    }

    let inclusionRequested = false;
    let allInclusionsRejected = true;

    if ('inclusionOfStorageUnit' in ammData && (ammData as StateAmendmentType).inclusionOfStorageUnit?.storageAddresses?.length > 0) {
        inclusionRequested = true;
        const storageAddrs = (ammData as StateAmendmentType).inclusionOfStorageUnit.storageAddresses;
        const hasApproved = storageAddrs.some((addr, idx) => {
            const vStatus = verificationData?.storageInspectionDetails?.[idx]?.siteAddress?.status || addr.status;
            return isApproved(vStatus);
        });
        if (hasApproved) allInclusionsRejected = false;
    }

    if ('inclusionOfProcessingUnit' in ammData && (ammData as StateAmendmentType).inclusionOfProcessingUnit?.addresses?.length > 0) {
        inclusionRequested = true;
        const pAddrs = (ammData as StateAmendmentType).inclusionOfProcessingUnit.addresses;
        const hasApproved = pAddrs.some((item, idx) => {
            const addr = item.address || item;
            const vStatus = verificationData?.processingInspectionDetails?.[idx]?.siteAddress?.status || addr.status;
            return isApproved(vStatus);
        });
        if (hasApproved) allInclusionsRejected = false;
    }

    if (statusData.application.applicationForm.level === Level.STATE) {
        const sAmm = ammData as StateAmendmentType;
        const newCrops = [
            ...(sAmm.inclusionOfNotifiedVarietiesForSale?.notifiedKinds || []),
            ...(sAmm.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties || []),
            ...(sAmm.inclusionOfBothNotifiedNonNotifiedVarieties?.notifiedKinds || []),
            ...(sAmm.inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties || []),
            ...(sAmm.inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties || [])
        ];
        
        if (newCrops.length > 0) {
             inclusionRequested = true;
             const hasApproved = newCrops.some((c: any) => isApproved(c.status));
             if (hasApproved) allInclusionsRejected = false;
        }
    }
    
    if (inclusionRequested && allInclusionsRejected) {
         if ('changeOfFirmSaleAddress' in ammData && (ammData as StateAmendmentType | DistrictAmendmentType).changeOfFirmSaleAddress?.address) {
             const addr = (ammData as StateAmendmentType | DistrictAmendmentType).changeOfFirmSaleAddress.address;
             const newAddrStatus = verificationData?.saleInspectionDetails?.siteAddress?.status || addr.status;
             if (isApproved(newAddrStatus)) return { allowed: true };
         }
         return { allowed: false, reason: "All requested inclusions have been REJECTED. You cannot approve this application." };
    }

    return { allowed: true };
};

export const validateSeedsRequirements = (statusData: ApplicationStatus): { allowed: boolean; reason?: string } => {
    if (statusData.application?.applicationForm?.department !== Department.SEEDS) return { allowed: true };
    if (statusData.application?.applicationForm?.type === Type.AMMENDMENT) return { allowed: true };

    const formData = statusData.application.formData as SeedsDistrictFormData;
    if (!formData) return { allowed: true };

    if (formData.saleAddress && formData.saleAddress.status === PremisesStatus.REJECTED) {
        return { allowed: false, reason: 'The Sale Address has been Rejected. A valid Sale Address is required for approval.' };
    }

    const storageList = formData.storageAddresses || [];
    if (Array.isArray(storageList) && storageList.length > 0) {
        const validStorage = storageList.filter(addr => addr.status !== PremisesStatus.REJECTED);
        if (validStorage.length === 0) {
             return { allowed: false, reason: 'All Storage Addresses have been Rejected. At least one valid Storage Address is required for approval.' };
        }
    }

    const processingList = (formData as unknown as SeedsStateFormDataType).processingAddresses || [];
    if (Array.isArray(processingList) && processingList.length > 0) {
        const validProcessing = processingList.filter(addr => addr.address.status !== PremisesStatus.REJECTED);
        if (validProcessing.length === 0) {
             return { allowed: false, reason: 'All Processing Addresses have been Rejected. At least one valid Processing Address is required for approval.' };
        }
    }
    
    
    return { allowed: true };
};

export const validateSeedsPremiseAction = (statusData: ApplicationStatus): { allowed: boolean; reason?: string } => {
    const actions = statusData.actionTaken?.actions || [];
    const hasPremiseAction = actions.includes(Action.APPROVE_PREMISES) || actions.includes(Action.REJECT_PREMISES);

    if (!hasPremiseAction) return { allowed: true };

    const application = statusData.application;
    if (!application) return { allowed: true };
    const applicationForm = application.applicationForm;
    if (!applicationForm) return { allowed: true };

    const addresses: Address[] = [];
    
    if (applicationForm.type === Type.AMMENDMENT) {
        const ammData = application.amendmentData as unknown as AmendmentType;
        if (ammData) {
            if (ammData.changeOfFirmSaleAddress?.address) {
                addresses.push(ammData.changeOfFirmSaleAddress.address);
            }
            if (ammData.inclusionOfStorageUnit?.storageAddresses) {
                const sAddrs = ammData.inclusionOfStorageUnit.storageAddresses;
                if (Array.isArray(sAddrs)) addresses.push(...sAddrs);
            }
            if ((ammData as StateAmendmentType)?.inclusionOfProcessingUnit?.addresses) {
                const pAddrs = (ammData as StateAmendmentType)?.inclusionOfProcessingUnit?.addresses;
                    if (Array.isArray(pAddrs)) {
                    pAddrs.forEach((p: ProcessingAddressDetails) => addresses.push(p.address || p));
                }
            }
        }
    } else {
        let formDataCheck;
        if (applicationForm.type === Type.RENEWAL && (application.formData as unknown as SeedsFormDataType).legacyId != null) {
            formDataCheck = (application.renewalData as unknown as SeedsRenewalApplication).formData;
        } else {
            formDataCheck = application.formData as unknown as SeedsFormDataType;
        }

        if (formDataCheck) {
            if (formDataCheck.saleAddress) addresses.push(formDataCheck.saleAddress);
            if (Array.isArray(formDataCheck.storageAddresses)) addresses.push(...formDataCheck.storageAddresses);
            
            if ((formDataCheck as SeedsStateFormDataType).processingAddresses) {
                const pAddrs = typeof (formDataCheck as SeedsStateFormDataType)?.processingAddresses === 'object' && !Array.isArray((formDataCheck as SeedsStateFormDataType)?.processingAddresses) 
                    ? Object.values((formDataCheck as SeedsStateFormDataType)?.processingAddresses) 
                    : (formDataCheck as SeedsStateFormDataType)?.processingAddresses;
                if (Array.isArray(pAddrs)) {
                    pAddrs.forEach((p: ProcessingAddressDetails) => addresses.push(p.address || p));
                }
            }
        }
    }

    const hasPending = addresses.some(addr => 
        addr && addr.status !== 'APPROVED' && addr.status !== 'REJECTED'
    );
    
    if (hasPending) {
        return { allowed: false, reason: 'All premises must be Approved or Rejected before final approval.' };
    }
    
    const allRejected = addresses.length > 0 && addresses.every(addr => addr && addr.status === 'REJECTED');
    if (allRejected) {
            return { allowed: false, reason: 'All premises have been REJECTED. You cannot approve this application.' };
    }

    return { allowed: true };
};

export const validateSeedsVarietyAction = (statusData: ApplicationStatus): { allowed: boolean; reason?: string } => {
    const actions = statusData.actionTaken?.actions || [];
    const hasVarietyAction = actions.includes(Action.APPROVE_VARIETIES) || actions.includes(Action.REJECT_VARIETIES);

    if (!hasVarietyAction) return { allowed: true };

    const application = statusData.application;
     if (!application) return { allowed: true };
     const applicationForm = application.applicationForm;
     if (!applicationForm) return { allowed: true };

    const varieties: any[] = [];
    let formDataCheck: any;

    if (applicationForm.type === Type.RENEWAL && (application.formData as any)?.legacyId != null) {
        formDataCheck = (application.renewalData as any)?.formData;
    } else {
        formDataCheck = application.formData;
    }

    if (formDataCheck) {
        if (applicationForm.type !== Type.AMMENDMENT) {
            if (formDataCheck.notifiedKinds) varieties.push(...formDataCheck.notifiedKinds);
            if (formDataCheck.nonNotifiedVarieties) varieties.push(...formDataCheck.nonNotifiedVarieties);
            if (formDataCheck.seedsVarities) varieties.push(...formDataCheck.seedsVarities);
        }
    }

    const hasPending = varieties.some(v => 
        v && v.status !== 'APPROVED' && v.status !== 'REJECTED'
    );
    
    if (hasPending) {
         return { allowed: false, reason: 'All varieties must be Approved or Rejected before final approval.' };
    }

    const allRejected = varieties.length > 0 && varieties.every(v => v && v.status === 'REJECTED');
    if (allRejected) {
            return { allowed: false, reason: 'All varieties have been REJECTED. You cannot approve this application.' };
    }
    
    return { allowed: true };
};