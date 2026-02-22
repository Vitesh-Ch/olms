'use client';

import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { FaCheck, FaTimes } from 'react-icons/fa';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { SeedsApplicationType, SeedsStateFormDataType, SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { Address, PremisesStatus, PremiseHistoryItem } from '@/sharedinterfaces/address/address.interface';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { FormProvider, useForm } from 'react-hook-form';
import AddressComponents from '@/components/addressFields';
import { Level } from '@/sharedutilities/enum/level';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SourceCertificate } from '@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface';
import { seedsPdfSnapshot } from '@/actions/pdf-forms/genericSnapShot/seedsSnapShot';
import { seedsDistrictPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/district/seedsDistrictSnapshot';
import { seedsNotifiedPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/notified/stateNotifiedSnapshot';
import { seedsNonNotifiedPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/non-notified/stateNonNotifiedSnapshot';
import { seedsBothPdfSnapshot } from '@/actions/pdf-forms/seed/form-A/state/both/stateBothSnapshot';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { updateApplication, updateVerificationData } from '@/actions/application/application';
import { ApplicationStatus } from '@/shared/interfaces/applicationStatus/applicationStatus.interface';
import { getStaffProfileById } from '@/actions/staff/staff';

import { AddressInspectionReport, SeedsInspectionReport } from '@/shared/interfaces/seeds/reports/seedsInspectionReport.interface';
import { Action } from '@/shared/interfaces/applicationForm/applicationForm.interface';
import { Type } from '@/sharedutilities/enum/type';
import { StateAmendmentType, DistrictAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { findLicenseByID } from '@/actions/license/license';


import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
interface SeedsVerificationData {
    saleInspectionDetails?: {
        siteAddress: Address;
    };
    storageInspectionDetails?: Array<{
        siteAddress: Address;
    }>;
    processingInspectionDetails?: Array<{
        siteAddress: Address;
    }>;
    sameSaleStorageProcessingDetails?: {
        siteAddress: Address;
    };
}

interface CropItem {
    id: string;
    name: string;
    status: PremisesStatus;
    type: 'nonNotified' | 'notified' | 'sourceCertificate';
    details?: {
        firmName?: string;
        firmAddress?: string;
        licenseNumber?: string;
        expiryDate?: Date | null;
        universityDetails?: string;
        dateOfPurchase?: Date | null;
        permittedForSaleUpTo?: Date | null;
        suitability?: string[];
        responseToPest?: string;
        expectedYield?: string;
        quantity?: number | undefined;
        billNo?: string;
        tagNo?: string;
        billDate?: Date | null;
        averageYield?: string;
        classOfSeed?: string;
        howManyTrials?: string;
        locationTrials?: string;
        seasonAndYear?: string;
    };
    history?: PremiseHistoryItem[];
    isActionable?: boolean;
    isNew?: boolean;
}

interface ExtendedAddress extends Address {
    id: string;
    address: string;
    type: 'sale' | 'storage' | 'processing';
    isActionable?: boolean;
    isReadOnly?: boolean;
    originalIndex?: number;
    // dataSource field removed as we are now strictly index-based
}

const formatAddress = (addr?: Address): string => {
    if (!addr) return 'Unknown Address';
    const { doorNo, location, vtc, mmc, district, state, pinCode } = addr;
    return [doorNo, location, vtc, mmc, `District ${district}`, state, `PIN ${pinCode}`].filter(Boolean).join(', ');
};

const formatCropName = (item: NonNotifiedVarieties | Kind | SourceCertificate): string => {
    if ('NameOfCrop' in item && item.NameOfCrop) {
        return `${item.NameOfCrop} (${item.nameOfVariety})`.replace(/_/g, ' ');
    } else if ('crop' in item && item.crop) {
        return `${item.crop} (${item.variety})`.replace(/_/g, ' ');
    } else if ('cropKind' in item && item.cropKind) {
        return item.cropKind.map((crop: string) => crop.replace(/_/g, ' ')).join(', ');
    }
    return 'Unknown Crop';
};

const normalizeAddress = (addr?: Address): string => {
    if (!addr) return '';
    return `${addr.doorNo || ''}-${addr.location || ''}-${addr.vtc || ''}-${addr.mmc || ''}-${addr.district || ''}-${addr.subDivision || ''}-${addr.pinCode || ''}-${addr.state || ''}-${addr.coordinates ||''}`.toLowerCase().replace(/\s/g, '');
};

const formatDate = (date?: Date | null): string => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
};

const formatDesignation = (designation?: string | string[]): string => {
    if (!designation) return '';
    const parts = Array.isArray(designation) ? designation : designation.split(',');
    const uniqueParts = [...new Set(parts.map(p => p.trim()).filter(Boolean))];
    return uniqueParts.join(', ');
};

export default function IndividualApprovingTab({ onUpdate }: { onUpdate?: () => void }) {
    const { id } = useParams();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const [openAccordion, setOpenAccordion] = useState<string>('');
    const [addresses, setAddresses] = useState<ExtendedAddress[]>([]);
    const [crops, setCrops] = useState<CropItem[]>([]);
    const [applicationData, setApplicationData] = useState<SeedsApplicationType>({} as SeedsApplicationType);
    const [applicationStatusData, setApplicationStatusData] = useState<ApplicationStatus>({} as ApplicationStatus);
    const { data: session } = useSession();
    const token = session?.accessToken ?? '';
    const [staffProfile, setStaffProfile] = useState<any>(null);
    const [isSaleInspector, setIsSaleInspector] = useState<boolean>(false);

    const methods = useForm<{ addresses: Record<string, Address> }>({
        defaultValues: { addresses: {} },
    });
    const { control, handleSubmit, reset } = methods;

    useEffect(() => {
        const fetchApplication = async () => {
            showLoading();
            try {
                // Fetch staff profile for jurisdiction filtering
                let currentStaffProfile = staffProfile;
                if (!currentStaffProfile && session?.user?.id) {
                    currentStaffProfile = await getStaffProfileById(session.user.id, token);
                    setStaffProfile(currentStaffProfile);
                }

                const applicationStatus = await findApplicationStatusById(id as string, token);
                setApplicationData(applicationStatus.application as SeedsApplicationType);
                setApplicationStatusData(applicationStatus);

                // Fetch license data if amendment to show existing details
                let licenseData: SeedsFormDataType | null = null;
                if (applicationStatus.application?.applicationForm?.type === Type.AMMENDMENT && 
                    applicationStatus.application.existingLicenseId) {
                    try {
                        const license = await findLicenseByID(applicationStatus.application.existingLicenseId);
                        licenseData = license?.licenseData as unknown as SeedsFormDataType;
                    } catch (e) {
                        handleApiError(e);
                    }
                }
                
                const actions = applicationStatus.actionTaken?.actions || [];
                const isInspector = actions.includes(Action.INSPECT) || actions.includes(Action.CHILD_INSPECT);
                
                // Get user jurisdiction
                const userDistrictCode = currentStaffProfile?.staffDesignations?.[0]?.jurisdiction?.districtCode;
                const userMandalCode = currentStaffProfile?.staffDesignations?.[0]?.jurisdiction?.mandalCode;

                let extractedAddresses: ExtendedAddress[] = [];
                const verificationData = applicationStatus.verificationData as unknown as SeedsInspectionReport | undefined;
                const formData = applicationStatus.application?.formData as SeedsFormDataType | undefined;
                const stateFormData = applicationStatus.application?.formData as unknown as SeedsStateFormDataType;
                const renewalData = applicationStatus.application?.renewalData as unknown as SeedsRenewalApplication;

                const getFreshStatus = (status: any, history: any[] | undefined) => {
                    if (!status) return undefined;
                    if (history && history.length > 0) {
                        const lastItem = history[history.length - 1];
                        const stepTime = new Date(applicationStatus.createdTimeStamp || 0).getTime();
                        const actionTime = new Date(lastItem.date).getTime();
                        
                        if (actionTime < stepTime) {
                            return undefined;
                        }
                    }
                    return status;
                };

                const findVerificationMatch = (
                    type: 'sale' | 'storage' | 'processing',
                    originalIndex: number,
                    addr: Address
                ) => {
                    if (!verificationData) return null;

                    let targetArray: any[] | undefined;

                    if (type === 'sale') {
                        // Sale is single object
                        const vAddr = verificationData.saleInspectionDetails?.siteAddress;
                        if (vAddr) {
                            // Ensure we are matching the *same* address, not just returning the old one
                            // This fixes the issue where "Change of Sale Address" shows old history
                            if (normalizeAddress(vAddr) === normalizeAddress(addr)) {
                                return vAddr;
                            }
                        }
                        return null;
                    } else if (type === 'storage') {
                        targetArray = verificationData.storageInspectionDetails;
                    } else if (type === 'processing') {
                        targetArray = verificationData.processingInspectionDetails;
                    }

                    if (targetArray && targetArray.length > 0) {
                        // Priority 1: Check index match
                        // Use strict index matching to ensure "respective places" receive updates
                        const candidate = targetArray[originalIndex];
                        if (candidate?.siteAddress && normalizeAddress(candidate.siteAddress) === normalizeAddress(addr)) {
                            return candidate.siteAddress;
                        }
                    }
                    return null;
                };

                const isAmendment = applicationStatus.application?.applicationForm?.type === Type.AMMENDMENT;
                const amendmentData = isAmendment ? (applicationStatus.application as Application)?.amendmentData as StateAmendmentType | DistrictAmendmentType : undefined;

                if (isAmendment && amendmentData) {
                    console.log('Amendment Flow Detected', { isAmendment, amendmentDataKeys: Object.keys(amendmentData || {}) });
                    console.log('Form Data Keys:', Object.keys(formData || {})); 
                    // 1. Amendment Sale Address
                    if (amendmentData.changeOfFirmSaleAddress?.address) {
                        const addr = amendmentData.changeOfFirmSaleAddress.address;
                        const verificationMatch = findVerificationMatch('sale', 0, addr);
                        extractedAddresses.push({
                            ...addr,
                            ...addr,
                            status: getFreshStatus(verificationMatch?.status ?? addr.status, verificationMatch?.history ?? addr.history),
                            history: verificationMatch?.history ?? addr.history ?? [],
                            id: `sale-0`,
                            address: formatAddress(addr),
                            type: 'sale',
                            isActionable: !isInspector,
                            originalIndex: 0,
                        });
                    }
                    
                    // 1b. Existing Sale Address from License (Read Only)
                    const existingSaleAddress = licenseData?.saleAddress || formData?.saleAddress;
                    if (existingSaleAddress) {
                        if (!extractedAddresses.some(a => normalizeAddress(a) === normalizeAddress(existingSaleAddress))) {
                            extractedAddresses.push({
                                ...existingSaleAddress,
                                status: existingSaleAddress.status ?? undefined,
                                history: existingSaleAddress.history ?? [],
                                id: `existing-sale-0`,
                                address: formatAddress(existingSaleAddress),
                                type: 'sale',
                                isActionable: false, 
                                isReadOnly: true,
                                originalIndex: 0,
                            });
                        }
                    }

                    // 2. Amendment Storage Addresses
                    if (amendmentData.inclusionOfStorageUnit?.storageAddresses) {
                        amendmentData.inclusionOfStorageUnit.storageAddresses.forEach((addr, idx) => {
                             const verificationMatch = findVerificationMatch('storage', idx, addr);
                             extractedAddresses.push({
                                 ...addr,
                                 ...addr,
                                 status: getFreshStatus(verificationMatch?.status ?? addr.status, verificationMatch?.history ?? addr.history),
                                 history: verificationMatch?.history ?? addr.history ?? [],
                                 id: `storage-${idx}`,
                                 address: formatAddress(addr),
                                 type: 'storage',
                                 isActionable: !isInspector,
                                 originalIndex: idx,
                             });
                        });
                    }
                    
                    // 2b. Existing Storage Addresses from License (Read Only)
                    const existingStorageAddresses = licenseData?.storageAddresses || formData?.storageAddresses;
                    if (existingStorageAddresses) {
                        existingStorageAddresses.forEach((addr: any, idx: number) => {
                             if (extractedAddresses.some(a => a.type === 'storage' && normalizeAddress(a) === normalizeAddress(addr))) return;
                             extractedAddresses.push({
                                 ...addr,
                                 status: addr.status ?? undefined,
                                 history: addr.history ?? [],
                                 id: `existing-storage-${idx}`,
                                 address: formatAddress(addr),
                                 type: 'storage',
                                 isActionable: false,
                                 isReadOnly: true,
                                 originalIndex: idx,
                             });
                        });
                    }

                    // 3. Amendment Processing Addresses (State Only)
                    const stateAmendment = amendmentData as StateAmendmentType;
                    if (stateAmendment?.inclusionOfProcessingUnit?.addresses) {
                        stateAmendment.inclusionOfProcessingUnit.addresses.forEach((item, idx) => {
                             const addr = item.address || item as unknown as Address;
                             const verificationMatch = findVerificationMatch('processing', idx, addr);
                             extractedAddresses.push({
                                 ...addr,
                                 ...addr,
                                 status: getFreshStatus(verificationMatch?.status ?? addr.status, verificationMatch?.history ?? addr.history),
                                 history: verificationMatch?.history ?? addr.history ?? [],
                                 id: `processing-${idx}`,
                                 address: formatAddress(addr),
                                 type: 'processing',
                                 isActionable: !isInspector,
                                 originalIndex: idx,
                             });
                        });
                    }
                    
                    // 3b. Existing Processing Addresses from License (Read Only)
                     let processingSource: ProcessingAddressDetails[] = [];
                     if ((licenseData as SeedsStateFormDataType)?.processingAddresses?.length > 0) {
                         processingSource = (licenseData as unknown as SeedsStateFormDataType).processingAddresses;
                     } else if (stateFormData?.processingAddresses?.length > 0) {
                         processingSource = stateFormData.processingAddresses;
                     } else if ((renewalData?.formData as SeedsStateFormDataType)?.processingAddresses?.length > 0) {
                         processingSource = (renewalData.formData as SeedsStateFormDataType).processingAddresses;
                     }
     
                     if (processingSource.length > 0) {
                         processingSource.forEach((item: ProcessingAddressDetails, idx: number) => {
                             const addr = item.address || item;
                             if (extractedAddresses.some(a => a.type === 'processing' && normalizeAddress(a) === normalizeAddress(addr))) return;
                             extractedAddresses.push({
                                 ...addr,
                                 status: addr.status ?? undefined,
                                 history: addr.history ?? [],
                                 id: `existing-processing-${idx}`,
                                 address: formatAddress(addr),
                                 type: 'processing',
                                 isActionable: false,
                                 isReadOnly: true,
                                 originalIndex: idx,
                             });
                         });
                     }

                } else {
                    // Original Logic for New/Renewal
                    // 1. Process Sale Address (Always Index 0)
                    if (formData?.saleAddress) {
                        const verificationMatch = findVerificationMatch('sale', 0, formData.saleAddress);
                        extractedAddresses.push({
                            ...formData.saleAddress,
                            ...formData.saleAddress,
                            status: getFreshStatus(verificationMatch?.status ?? formData.saleAddress.status, verificationMatch?.history ?? formData.saleAddress.history),
                            history: verificationMatch?.history ?? formData.saleAddress.history ?? [],
                            id: `sale-0`,
                            address: formatAddress(formData.saleAddress),
                            type: 'sale',
                            isActionable: !isInspector, // Default validation
                            originalIndex: 0,
                        });
                    }
    
                    // 2. Process Storage Addresses
                    if (formData?.storageAddresses) {
                        formData.storageAddresses.forEach((addr: Address, idx: number) => {
                            const verificationMatch = findVerificationMatch('storage', idx, addr);
                            extractedAddresses.push({
                                ...addr,
                                ...addr,
                                status: getFreshStatus(verificationMatch?.status ?? addr.status, verificationMatch?.history ?? addr.history),
                                history: verificationMatch?.history ?? addr.history ?? [],
                                id: `storage-${idx}`,
                                "address": formatAddress(addr),
                                type: 'storage',
                                isActionable: !isInspector,
                                originalIndex: idx,
                            });
                        });
                    }
    
                    // 3. Process Processing Addresses
                     let processingSource: ProcessingAddressDetails[] = [];
                    if (stateFormData?.processingAddresses?.length > 0) {
                        processingSource = stateFormData.processingAddresses;
                    } else if ((renewalData?.formData as SeedsStateFormDataType)?.processingAddresses?.length > 0) {
                        processingSource = (renewalData.formData as SeedsStateFormDataType).processingAddresses;
                    }
    
                    if (processingSource.length > 0) {
                        processingSource.forEach((item: ProcessingAddressDetails, idx: number) => {
                            const addr = item.address || item;
                            const verificationMatch = findVerificationMatch('processing', idx, addr);
                            extractedAddresses.push({
                                ...addr,
                                ...addr,
                                status: getFreshStatus(verificationMatch?.status ?? addr.status, verificationMatch?.history ?? addr.history),
                                history: verificationMatch?.history ?? addr.history ?? [],
                                id: `processing-${idx}`,
                                address: formatAddress(addr),
                                type: 'processing',
                                isActionable: !isInspector,
                                originalIndex: idx,
                            });
                        });
                    }
                }

                 // Match jurisdiction
                let saleInspectorFound = false;
                
                const hasApprovePremises = actions.includes(Action.APPROVE_PREMISES);
                const hasApproveVarieties = actions.includes(Action.APPROVE_VARIETIES);

                extractedAddresses.forEach(addr => {
                    const matchesMandal = userMandalCode && String(addr.mmc).trim() === String(userMandalCode).trim();
                    const matchesDistrict = !userMandalCode && userDistrictCode && String(addr.district).trim() === String(userDistrictCode).trim();
                    
                    if (userMandalCode || userDistrictCode) {
                        // Enforce jurisdiction if the user has a specific jurisdiction code (MAO, DAO, etc.)
                        // If user is NOT MAO (no mandal code) and has APPROVE permissions, allow actions on all
                        if (!userMandalCode && (hasApprovePremises || hasApproveVarieties)) {
                             addr.isActionable = !addr.isReadOnly;
                        } else {
                             addr.isActionable = !addr.isReadOnly && !!(matchesMandal || matchesDistrict);
                        }
                    } else {
                        // State-level users or those without strict boundary codes can act on all non-readonly items
                        addr.isActionable = !addr.isReadOnly; 
                    }

                    if (addr.isActionable && addr.type === 'sale') {
                        saleInspectorFound = true;
                    }
                });
                setIsSaleInspector(!isInspector || saleInspectorFound);

                const addressFormValues: Record<string, Address> = {};
                extractedAddresses.forEach((addr) => {
                    addressFormValues[addr.id] = {
                        doorNo: addr.doorNo,
                        location: addr.location,
                        vtc: addr.vtc,
                        mmc: addr.mmc,
                        subDivision: addr.subDivision,
                        district: addr.district,
                        state: addr.state,
                        pinCode: addr.pinCode,
                        coordinates: addr.coordinates,
                        status: addr.status,
                        isOutsideAp: addr.isOutsideAp,
                        processingType: addr.processingType,
                        dateOfProcessing: addr.dateOfProcessing,
                    };
                });
                reset({ addresses: addressFormValues });
                setAddresses(extractedAddresses);

                // Initialize verificationData if it was empty or incomplete, to ensure "Forward" button logic works
                // This backfills verificationData structure from extracted addresses (which come from formData)
                 if ((!verificationData || 
                     (!verificationData.saleInspectionDetails && 
                      (!verificationData.storageInspectionDetails || verificationData.storageInspectionDetails.length === 0) &&
                      (!verificationData.processingInspectionDetails || verificationData.processingInspectionDetails.length === 0))) && 
                    extractedAddresses.length > 0) {
                    
                    applicationStatus.verificationData = {
                        saleInspectionDetails: extractedAddresses.find(a => a.type === 'sale') ? { siteAddress: { ...extractedAddresses.find(a => a.type === 'sale')!, history: extractedAddresses.find(a => a.type === 'sale')!.history || [] } } : undefined,
                        storageInspectionDetails: extractedAddresses.filter(a => a.type === 'storage').map(a => ({ siteAddress: { ...a, history: a.history || [] } })),
                        processingInspectionDetails: extractedAddresses.filter(a => a.type === 'processing').map(a => ({ siteAddress: { ...a, history: a.history || [] } })),
                    } as unknown as SeedsInspectionReport;
                }

                let extractedCrops: CropItem[] = [];
                const applicationType = applicationStatus.application?.applicationForm?.level;
                const subCategory = applicationStatus.application?.applicationForm?.subCategory;
                
                // ... remaining code ...
                
                if (applicationType === Level.STATE) {
                   const addCrops = (items: Kind[] | NonNotifiedVarieties[], type: 'notified' | 'nonNotified', sourcePath: string, actionable: boolean = true, isNew: boolean = false) => {
                       if (!items || !Array.isArray(items)) return;
                       
                       const newCrops = items.map((crop: any, idx: number) => ({
                               id: `${sourcePath}::${idx}::${Math.random().toString(36).substr(2, 9)}`,
                               name: formatCropName(crop),
                               status: actionable ? (getFreshStatus(crop.status, crop.history) as PremisesStatus) : (crop.status as PremisesStatus),
                               type: type as any,
                               history: crop.history ?? [],
                               isActionable: actionable,
                               details: type === 'notified' ? {
                                   universityDetails: crop.universityDetails,
                                   permittedForSaleUpTo: crop.permittedForSaleUpTo,
                                   billNo: crop.billNo,
                                   billDate: crop.billDate,
                                   tagNo: crop.tagNo,
                                   classOfSeed: crop.classOfSeed,
                                   quantity: crop.quantity,
                               } : {
                                   suitability: crop.suitability,
                                   responseToPest: crop.responseToPest,
                                   expectedYield: crop.expectedYeild,
                                   averageYield: crop.averageYield,
                                   howManyTrials: crop.howManyTrails,
                                   locationTrials: crop.locationTrails,
                                   seasonAndYear: crop.seasonAndYear,
                               },
                               isNew: isNew,
                           }));

                       newCrops.forEach(newCrop => {
                           const existingIndex = extractedCrops.findIndex(existing => existing.name === newCrop.name);
                           if (existingIndex !== -1) {
                               // Merge details if crop already exists
                               extractedCrops[existingIndex] = {
                                   ...extractedCrops[existingIndex],
                                   ...newCrop, // Overwrite with new data (likely more recent/relevant)
                                   history: newCrop.history && newCrop.history.length > 0 ? newCrop.history : extractedCrops[existingIndex].history,
                                   status: newCrop.status || (actionable ? (getFreshStatus(extractedCrops[existingIndex].status, extractedCrops[existingIndex].history) as PremisesStatus) : extractedCrops[existingIndex].status),
                                   isActionable: actionable || extractedCrops[existingIndex].isActionable // Keep actionable if either source says so
                               };
                           } else {
                               extractedCrops.push(newCrop);
                           }
                       });
                   };

                   if (isAmendment && amendmentData) {
                       const stateAmm = amendmentData as StateAmendmentType;
                        
                       // Existing Crops from formData (Read Only)
                       const notifyd = (licenseData as unknown as SeedsStateNotifiedFormData)?.notifiedKinds || (formData as SeedsStateNotifiedFormData)?.notifiedKinds;
                       if (notifyd && Array.isArray(notifyd)) {
                           addCrops(notifyd, 'notified', 'formData.notifiedKinds', false, false);
                       }
                       
                       const nonNotifyd = (licenseData as unknown as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties || (formData as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties;
                       if (nonNotifyd && Array.isArray(nonNotifyd)) {
                           addCrops(nonNotifyd, 'nonNotified', 'formData.nonNotifiedVarieties', false, false);
                       }

                       // New Crops from Amendment
                       if (stateAmm.inclusionOfNotifiedVarietiesForSale?.notifiedKinds && Array.isArray(stateAmm.inclusionOfNotifiedVarietiesForSale.notifiedKinds)) {
                           addCrops(stateAmm.inclusionOfNotifiedVarietiesForSale.notifiedKinds, 'notified', 'amendmentData.inclusionOfNotifiedVarietiesForSale.notifiedKinds', true, true);
                       }
                       if (stateAmm.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties && Array.isArray(stateAmm.inclusionOfNonNotifiedVarietiesForSale.nonNotifiedVarieties)) {
                           addCrops(stateAmm.inclusionOfNonNotifiedVarietiesForSale.nonNotifiedVarieties, 'nonNotified', 'amendmentData.inclusionOfNonNotifiedVarietiesForSale.nonNotifiedVarieties', true, true);
                       }
                       if (stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties?.notifiedKinds && Array.isArray(stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds)) {
                           addCrops(stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds, 'notified', 'amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds', true, true);
                       }
                       if (stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties && Array.isArray(stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties)) {
                           addCrops(stateAmm.inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties, 'nonNotified', 'amendmentData.inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties', true, true);
                       }
                       if (stateAmm.inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties && Array.isArray(stateAmm.inclusionOfNewlyImportedVarieties.nonNotifiedVarieties)) {
                           addCrops(stateAmm.inclusionOfNewlyImportedVarieties.nonNotifiedVarieties, 'nonNotified', 'amendmentData.inclusionOfNewlyImportedVarieties.nonNotifiedVarieties', true, true);
                       }
                       
                   } else {
                       // Original Logic
                       const isRenew = !!(renewalData?.formData as SeedsFormDataType);
                    if (subCategory === 'NOTIFIED') {
                        const notifiedKinds =
                            (renewalData?.formData as unknown as SeedsStateNotifiedFormData)?.notifiedKinds ||
                            (formData as SeedsStateNotifiedFormData)?.notifiedKinds;
                        if (notifiedKinds) {
                            addCrops(notifiedKinds, 'notified', isRenew ? 'renewalData.formData.notifiedKinds' : 'formData.notifiedKinds', true);
                        }
                    } else if (subCategory === 'NON_NOTIFIED') {
                        const nonNotifiedVarieties =
                            (renewalData?.formData as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties ||
                            (formData as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties;
                        if (nonNotifiedVarieties) {
                            addCrops(nonNotifiedVarieties, 'nonNotified', isRenew ? 'renewalData.formData.nonNotifiedVarieties' : 'formData.nonNotifiedVarieties', true);
                        }
                    } else if (subCategory === 'BOTH') {
                        const notifiedKinds =
                            (renewalData?.formData as unknown as SeedsStateNotifiedFormData)?.notifiedKinds ||
                            (formData as SeedsStateNotifiedFormData)?.notifiedKinds;
                        const nonNotifiedVarieties =
                            (renewalData?.formData as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties ||
                            (formData as SeedsStateNonNotifiedFormData)?.nonNotifiedVarieties;
                        if (notifiedKinds) {
                            addCrops(notifiedKinds, 'notified', isRenew ? 'renewalData.formData.notifiedKinds' : 'formData.notifiedKinds', true);
                        }
                        if (nonNotifiedVarieties) {
                            addCrops(nonNotifiedVarieties, 'nonNotified', isRenew ? 'renewalData.formData.nonNotifiedVarieties' : 'formData.nonNotifiedVarieties', true);
                        }
                    }
                  }
                } else if (applicationType === Level.DISTRICT) {
                    const districtData = formData as SeedsDistrictFormData;
                    const districtLicenseData = licenseData as unknown as SeedsDistrictFormData;
                    const sourceDetails = districtLicenseData?.sourceCertificateDetails || districtData?.sourceCertificateDetails;

                    if (sourceDetails) {
                         extractedCrops = [
                             ...extractedCrops,
                             ...sourceDetails.map((crop: any, idx: number) => ({
                                 id: `formData.sourceCertificateDetails::${idx}::${Math.random().toString(36).substr(2, 9)}`,
                                 name: formatCropName(crop),
                                 status: getFreshStatus(crop.status, crop.history) as PremisesStatus,
                                 type: 'sourceCertificate' as const,
                                 history: crop.history ?? [],
                                 isActionable: isAmendment ? !crop.status : true,
                             }))
                         ];
                    }
                }

                setCrops(extractedCrops);
                setApplicationStatusData(applicationStatus);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };
        if (id && token) {
            fetchApplication();
        }
    }, [id]);

    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean;
        action: PremisesStatus | null;
        type: 'address' | 'crop';
        id?: string;
        warningMessage?: string;
    }>({ isOpen: false, action: null, type: 'address' });

    const executeAction = async () => {
        const { action, type, id: addressId } = confirmDialog;
        if (!action) return;

        const historyItem: PremiseHistoryItem = {
            action: action,
            status: action,
            date: new Date(),
            staffId: session?.user?.id || '',
            staffName: session?.user?.name || '',
            designation: Array.isArray(session?.user?.designation) ? session?.user?.designation.join(', ') : (session?.user?.designation || '')
        };

        showLoading();
        try {
            // Fetch absolute latest to avoid overwriting updates from other tabs
            const latestStatus = await findApplicationStatusById(id as string, token);
            const latestApp = latestStatus.application as SeedsApplicationType;
            setApplicationStatusData(latestStatus);
            setApplicationData(latestApp);

            const isAmendment = latestApp.applicationForm?.type === Type.AMMENDMENT;
            const ammData = (latestApp as Application).amendmentData as StateAmendmentType | DistrictAmendmentType;

            if (type === 'address' && addressId) {
                const address = addresses.find((addr) => addr.id === addressId);
                if (!address) throw new Error('Address not found');
                const originalAddress = address;

                const newStatus = action;

                const updateAddressObj = (addr: Address) => {
                  if (!addr) return;
                  addr.status = newStatus;
                  if (!addr.history) {
                      addr.history = [];
                  }
                  // Prevent duplicate entries for the same action in a single turn/session
                  const alreadyActed = addr.history.some(h => 
                    h.staffId === historyItem.staffId && 
                    h.status === historyItem.status && 
                    Math.abs(new Date(h.date).getTime() - historyItem.date.getTime()) < 5000
                  );
                  if (!alreadyActed) {
                    addr.history.push(historyItem);
                  }
                };

                // Deep clone verificationData to ensure we don't lose data or deal with partial references
                let vData: SeedsInspectionReport = latestStatus.verificationData 
                    ? JSON.parse(JSON.stringify(latestStatus.verificationData))
                    : { saleInspectionDetails: undefined, storageInspectionDetails: [], processingInspectionDetails: [] };

                // Ensure arrays exist and are arrays
                if (!Array.isArray(vData.storageInspectionDetails)) vData.storageInspectionDetails = [];
                if (!Array.isArray(vData.processingInspectionDetails)) vData.processingInspectionDetails = [];
                // Ensure sameSaleStorageProcessingDetails is preserved if exists
                if (!vData.sameSaleStorageProcessingDetails) vData.sameSaleStorageProcessingDetails = undefined;

                if (originalAddress.type === 'sale') {
                    if (!vData.saleInspectionDetails || !vData.saleInspectionDetails.siteAddress) {
                         // Fallback to formData or amendmentData if missing in verification
                         let sourceAddr = latestApp.formData?.saleAddress;
                         if (isAmendment && ammData?.changeOfFirmSaleAddress?.address) {
                             sourceAddr = ammData.changeOfFirmSaleAddress.address;
                         }

                         if (sourceAddr) {
                             vData.saleInspectionDetails = {
                                 siteAddress: { ...sourceAddr, status: undefined, history: [] }
                             } as unknown as  AddressInspectionReport | undefined;
                         }
                    }
                    if (vData.saleInspectionDetails) {
                        updateAddressObj(vData.saleInspectionDetails.siteAddress);
                    }
                    // Update formData.saleAddress or amendmentData
                    if (isAmendment && ammData?.changeOfFirmSaleAddress?.address) {
                        updateAddressObj(ammData.changeOfFirmSaleAddress.address);
                    } else if (latestApp.formData?.saleAddress) {
                        updateAddressObj(latestApp.formData.saleAddress);
                    }
                } else if (originalAddress.type === 'storage' && originalAddress.originalIndex !== undefined) {
                    const idx = originalAddress.originalIndex as number;
                    
                    // Try to find existing entry in verificationData
                    // We stick strictly to the index to ensure "respective places" updates.
                    let foundInVData = false;

                    // Check if valid object exists at original index
                    if (vData.storageInspectionDetails[idx]) {
                        foundInVData = true;
                    }

                    if (!foundInVData) {
                         let sourceAddr = latestApp.formData.storageAddresses?.[originalAddress.originalIndex!];
                         if (isAmendment && ammData && 'inclusionOfStorageUnit' in ammData && (ammData as StateAmendmentType).inclusionOfStorageUnit?.storageAddresses?.[originalAddress.originalIndex!]) {
                             sourceAddr = (ammData as StateAmendmentType).inclusionOfStorageUnit.storageAddresses[originalAddress.originalIndex!];
                         }

                         if (sourceAddr) {
                             vData.storageInspectionDetails[idx] = { 
                                 siteAddress: { ...sourceAddr, status: undefined, history: [] } 
                             } as unknown as AddressInspectionReport;
                         }
                    }
                    
                    if (vData.storageInspectionDetails[idx]) {
                         updateAddressObj(vData.storageInspectionDetails[idx].siteAddress);
                    }
                    
                    // Update formData.storageAddresses or amendmentData
                    if (isAmendment && ammData && 'inclusionOfStorageUnit' in ammData && (ammData as StateAmendmentType).inclusionOfStorageUnit?.storageAddresses?.[originalAddress.originalIndex!]) {
                        updateAddressObj((ammData as StateAmendmentType).inclusionOfStorageUnit.storageAddresses[originalAddress.originalIndex!]);
                    } else if (latestApp.formData?.storageAddresses?.[originalAddress.originalIndex!]) {
                        updateAddressObj(latestApp.formData.storageAddresses[originalAddress.originalIndex!]);
                    }

                } else if (originalAddress.type === 'processing' && originalAddress.originalIndex !== undefined) {
                    const idx = originalAddress.originalIndex as number;
                    
                    let foundInVData = false;
                    
                    if (vData.processingInspectionDetails[idx]) {
                        foundInVData = true;
                    }

                    if (!foundInVData) {
                        // Find source address in formData
                        const stateData = latestApp.formData as SeedsStateFormDataType;
                        const rData = latestApp.renewalData as unknown as SeedsRenewalApplication;
                        let processingSrc: ProcessingAddressDetails[] = [];
                        
                        if (isAmendment && ammData && 'inclusionOfProcessingUnit' in ammData && (ammData as StateAmendmentType).inclusionOfProcessingUnit?.addresses?.length > 0) {
                            processingSrc = (ammData as StateAmendmentType).inclusionOfProcessingUnit.addresses;
                        } else if (stateData?.processingAddresses?.length > 0) {
                             processingSrc = stateData.processingAddresses;
                        } else if ((rData?.formData as SeedsStateFormDataType)?.processingAddresses?.length > 0) {
                             processingSrc = (rData.formData as SeedsStateFormDataType).processingAddresses;
                        }

                        if (processingSrc[idx]) {
                            const addr = processingSrc[idx].address || processingSrc[idx];
                            vData.processingInspectionDetails[idx] = {
                                siteAddress: { ...addr, status: undefined, history: [] }
                            } as unknown as AddressInspectionReport;
                        }
                    }
                    
                    if (vData.processingInspectionDetails[idx]) {
                        updateAddressObj(vData.processingInspectionDetails[idx].siteAddress);
                    }
                    
                    
                    // Update formData for Processing Address
                    const stateData = latestApp.formData as SeedsStateFormDataType;
                    const rData = latestApp.renewalData as unknown as SeedsRenewalApplication;
                    let processingSrc: ProcessingAddressDetails[] = [];

                    if (isAmendment && ammData && 'inclusionOfProcessingUnit' in ammData && (ammData as StateAmendmentType).inclusionOfProcessingUnit?.addresses?.length > 0) {
                        processingSrc = (ammData as StateAmendmentType).inclusionOfProcessingUnit.addresses;
                    } else if (stateData?.processingAddresses?.length > 0) {
                            processingSrc = stateData.processingAddresses;
                    } else if ((rData?.formData as SeedsStateFormDataType)?.processingAddresses?.length > 0) {
                            processingSrc = (rData.formData as SeedsStateFormDataType).processingAddresses;
                    }
                    
                    if (processingSrc[idx]) {
                         const addr = processingSrc[idx].address || processingSrc[idx];
                         updateAddressObj(addr);
                    }
                }
                
                setAddresses((prev) => prev.map((addr) => (addr.id === addressId ? { 
                    ...addr, 
                    status: newStatus,
                    history: [...(addr.history || []), historyItem]
                } : addr)));

                // Also update the verificationData locally to reflect changes instantly if re-rendered
                // This is crucial for tabs switching or immediate interactions
                setApplicationStatusData({ ...latestStatus });
            } else if (type === 'crop') {
                if (latestApp?.applicationForm?.level === Level.DISTRICT) {
                    const newStatusForCrop = action;
                    const parts = confirmDialog.id?.split('::');
                    
                    if (parts && parts.length >= 2) {
                        const idx = parseInt(parts[1]);
                        const details = (latestApp.formData as SeedsDistrictFormData).sourceCertificateDetails;
                        
                        if (details && details[idx]) {
                            const x = details[idx];
                            x.status = newStatusForCrop;
                            if (!x.history) x.history = [];
                            const alreadyActed = x.history.some(h => 
                                h.staffId === historyItem.staffId && 
                                h.status === historyItem.status && 
                                Math.abs(new Date(h.date).getTime() - historyItem.date.getTime()) < 5000
                            );
                            if (!alreadyActed) {
                                x.history.push(historyItem);
                            }

                            // Update local crops state
                            setCrops((prev) =>
                                prev.map((crop) => {
                                    if (crop.id === confirmDialog.id) {
                                        return {
                                            ...crop,
                                            status: newStatusForCrop as PremisesStatus,
                                            history: [...(crop.history || []), historyItem]
                                        };
                                    }
                                    return crop;
                                })
                            );
                        }
                    }
                } else if (latestApp?.applicationForm?.level === Level.STATE) {
                     const parts = confirmDialog.id?.split('::');
                     if (parts && parts.length >= 2) {
                         const sourcePath = parts[0];
                         const idx = parseInt(parts[1]);

                         const getNested = (obj: any, path: string) => {
                            if (!path) return undefined;
                            return path.split('.').reduce((acc, part) => acc && acc[part], obj);
                         };

                         const targetArray = getNested(latestApp, sourcePath);

                         if (targetArray && targetArray[idx]) {
                             const updateCrop = (crop: CropItem) => {
                                 if (!crop) return;
                                 crop.status = action;
                                 if (!crop.history) crop.history = [];
                                 const alreadyActed = crop.history.some((h: PremiseHistoryItem) => 
                                     h.staffId === historyItem.staffId && 
                                     h.status === historyItem.status && 
                                     Math.abs(new Date(h.date).getTime() - historyItem.date.getTime()) < 5000
                                 );
                                 if (!alreadyActed) {
                                     crop.history.push(historyItem);
                                 }
                             };

                             updateCrop(targetArray[idx]);
                             
                             // Update local state
                             setCrops(prev => prev.map(c => c.id === confirmDialog.id ? { 
                                 ...c, 
                                 status: action as PremisesStatus,
                                 history: [...(c.history || []), historyItem]
                                } : c));
                         }
                     }
                }
            }

            setApplicationData({ ...latestApp });
            setApplicationStatusData({ ...latestStatus });

            if (latestApp.id) {
                 await updateApplication(latestApp.id, latestApp as any);
            }
            
            if (type === 'address' || type === 'crop') {
                await updateVerificationData(
                    id as string,
                    latestStatus as any,
                );

                const level = latestApp?.applicationForm?.level;
                const subCategory = latestApp?.applicationForm?.subCategory;

                const isStatusFinal = (status: string | null | undefined) => 
                    status === PremisesStatus.APPROVED || status === PremisesStatus.REJECTED;

                const isCurrentActionFinal = isStatusFinal(confirmDialog.action);

                const allAddressesDone = addresses.every(addr => {
                    if (!addr.isActionable) return true;
                    if (addr.id === confirmDialog.id) return true; // Current action is final
                    return isStatusFinal(addr.status);
                });

                const allCropsDone = crops.every(crop => {
                    if (!crop.isActionable) return true;
                    if (crop.id === confirmDialog.id) return true; // Current action is final
                    return isStatusFinal(crop.status);
                });

                const actions = applicationStatusData.actionTaken?.actions || [];
                const hasApprovePremises = actions.includes(Action.APPROVE_PREMISES);
                const hasApproveVarieties = actions.includes(Action.APPROVE_VARIETIES);

                let shouldTriggerSnapshot = false;

                if (hasApprovePremises && hasApproveVarieties) {
                    shouldTriggerSnapshot = allAddressesDone && allCropsDone;
                } else if (hasApprovePremises) {
                    if (type === 'address') {
                        shouldTriggerSnapshot = allAddressesDone;
                    }
                } else if (hasApproveVarieties) {
                     if (type === 'crop') {
                         shouldTriggerSnapshot = allCropsDone;
                     }
                }
                
                if (!hasApprovePremises && !hasApproveVarieties && allAddressesDone && allCropsDone) {
                     shouldTriggerSnapshot = true;
                }

                if (isCurrentActionFinal && shouldTriggerSnapshot && latestApp.id) {
                    if (latestApp.applicationForm?.type === Type.AMMENDMENT) {
                        await seedsPdfSnapshot(latestApp.id, token);
                    } else if (level === Level.DISTRICT) {
                        await seedsDistrictPdfSnapshot(latestApp.id, token);
                    } else if (level === Level.STATE) {
                        if (subCategory === 'NOTIFIED') {
                            await seedsNotifiedPdfSnapshot(latestApp.id, token);
                        } else if (subCategory === 'NON_NOTIFIED') {
                            await seedsNonNotifiedPdfSnapshot(latestApp.id, token);
                        } else if (subCategory === 'BOTH') {
                            await seedsBothPdfSnapshot(latestApp.id, token);
                        }
                    }
                }
            }
            if (onUpdate) onUpdate();
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
            setConfirmDialog({ ...confirmDialog, isOpen: false });
        }
    };

    const handleAction = (
        action: PremisesStatus,
        type: 'address' | 'crop',
        addressId?: string,
        event?: React.MouseEvent<HTMLButtonElement>
    ) => {
        event?.preventDefault();
        
        let warningMessage: string | undefined;

        if (action === PremisesStatus.REJECTED && type === 'address' && addressId) {
            const addr = addresses.find(a => a.id === addressId);
            if (addr) {
                if (addr.type === 'sale') {
                     warningMessage = "We have only one sale address. Do you need to reject this one?";
                } else if (addr.type === 'storage') {
                     const totalStorage = addresses.filter(a => a.type === 'storage').length;
                     if (totalStorage === 1) {
                         warningMessage = "We have only one storage address. Do you need to reject this one?";
                     }
                } else if (addr.type === 'processing') {
                     const totalProcessing = addresses.filter(a => a.type === 'processing').length;
                     if (totalProcessing === 1) {
                         warningMessage = "We have only one processing address. Do you need to reject this one?";
                     }
                }
            }
        }

        setConfirmDialog({
            isOpen: true,
            action,
            type,
            id: addressId,
            warningMessage
        });
    };

    const getStatusIcon = (status: PremisesStatus | 'APPROVED' | 'REJECTED' | 'RECOMMENDED' | 'NOT_RECOMMENDED' | null) => {
        if (status === PremisesStatus.APPROVED) {
            return (
                <div className="rounded-full bg-gradient-to-b from-[#4BBA5C] to-[#008F83] text-white w-8 h-8 flex items-center justify-center">
                    <FaCheck />
                </div>
            );
        } else if (status === PremisesStatus.REJECTED) {
            return (
                <div className="rounded-full bg-gradient-to-b from-[#D10707] to-[#D10707] text-white w-8 h-8 flex items-center justify-center">
                    <FaTimes />
                </div>
            );
        } else if (status === PremisesStatus.RECOMMENDED) {
             return (
                <div className="rounded-full bg-blue-500 text-white w-8 h-8 flex items-center justify-center">
                    <FaCheck />
                </div>
            );
        } else if (status === PremisesStatus.NOT_RECOMMENDED) {
             return (
                <div className="rounded-full bg-orange-500 text-white w-8 h-8 flex items-center justify-center">
                    <FaTimes />
                </div>
            );
        } else {
            return <div className="rounded-full bg-[#E3E3E3] w-8 h-8 flex items-center justify-center border border-[#C9C9C9]" />;
        }
    };

    const getAddressLabel = (type: ExtendedAddress['type']) => {
        switch (type) {
            case 'sale':
                return 'Sale Address';
            case 'storage':
                return 'Storage Address';
            case 'processing':
                return 'Processing Address';
            default:
                return 'Address';
        }
    };

    const getCropLabel = (type: CropItem['type']) => {
        switch (type) {
            case 'nonNotified':
                return 'Non-Notified Variety';
            case 'notified':
                return 'Notified Kind';
            case 'sourceCertificate':
                return 'Source Certificate Crop';
            default:
                return 'Crop';
        }
    };
    
    const renderCropActionButtons = (crop: CropItem) => {
        const actions = applicationStatusData.actionTaken?.actions || [];
        const hasPermission = actions.includes(Action.APPROVE_VARIETIES) || actions.includes(Action.REJECT_VARIETIES);
        const isRenewal = applicationStatusData.application?.applicationForm?.type === Type.RENEWAL;

        if (isRenewal) {
             return (
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-700">Status: </span>
                    {getStatusIcon(crop.status)}
                    <span className="text-sm font-medium">{crop.status?.replace(/_/g, ' ') ?? 'Pending'}</span>
                </div>
            );
        }

        if (!hasPermission || !isSaleInspector || crop.isActionable === false) {
             if (crop.status) {
                return (
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-gray-700">Status: </span>
                        {getStatusIcon(crop.status)}
                        <span className="text-sm font-medium">{crop.status?.replace(/_/g, ' ')}</span>
                    </div>
                );
             }
             return <Text className="text-xs text-gray-400 italic">View Only</Text>;
        }

        const currentUserId = session?.user?.id;
        const stepCreationDate = applicationStatusData?.createdTimeStamp ? new Date(applicationStatusData.createdTimeStamp) : new Date(0);
        
        const hasActed = crop.history?.some(h => 
            h.staffId === currentUserId && 
            new Date(h.date).getTime() > stepCreationDate.getTime()
        );
        
        if (hasActed) {
             return (
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-700">Status: </span>
                    {getStatusIcon(crop.status)}
                    <span className="text-sm font-medium">{crop.status?.replace(/_/g, ' ')}</span>
                </div>
            );
        }

        let canApprove = false;
        let canRecommend = false;

        if (actions.includes(Action.APPROVE)) {
            canApprove = true;
        } else {
             canRecommend = true;
        }


        if (canRecommend) {
             return (
                <>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-orange-400 text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.NOT_RECOMMENDED, 'crop', crop.id, e)}
                    >
                        Not Recommend
                    </Button>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-blue-500 text-white text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.RECOMMENDED, 'crop', crop.id, e)}
                    >
                        Recommend
                    </Button>
                </>
            );
        } else {
             return (
                <>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-red-400 text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.REJECTED, 'crop', crop.id, e)}
                    >
                        Reject
                    </Button>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-gradient-to-r from-[#4BBA5C] to-[#008F83] text-white text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.APPROVED, 'crop', crop.id, e)}
                    >
                        Approve
                    </Button>
                </>
            );
        }
    };

    const renderActionButtons = (address: ExtendedAddress) => {
        const actions = applicationStatusData.actionTaken?.actions || [];
        const hasPermission = actions.includes(Action.APPROVE_PREMISES) || actions.includes(Action.REJECT_PREMISES);
        const isRenewal = applicationStatusData.application?.applicationForm?.type === Type.RENEWAL;

        if (isRenewal) {
             return (
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-700">Status: </span>
                    {getStatusIcon(address.status ?? null)}
                    <span className="text-sm font-medium">{address.status?.replace(/_/g, ' ') ?? 'Pending'}</span>
                </div>
            );
        }

        if (!hasPermission || !address.isActionable) {
             if (address.status) {
                return (
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-semibold text-gray-700">Status: </span>
                        {getStatusIcon(address.status)}
                        <span className="text-sm font-medium">{address.status?.replace(/_/g, ' ')}</span>
                    </div>
                );
             }
             return <Text className="text-xs text-gray-400 italic">View Only</Text>;
        }

        const currentUserId = session?.user?.id;
        const stepCreationDate = applicationStatusData?.createdTimeStamp ? new Date(applicationStatusData.createdTimeStamp) : new Date(0);

        const hasActed = address.history?.some(h => 
            h.staffId === currentUserId && 
            new Date(h.date).getTime() > stepCreationDate.getTime()
        );

        // Remove reliance on isFinalStatus if we want to force action in new cycle
        // Only show status view if we have acted in THIS cycle
        if (hasActed) {
             return (
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-700">Status: </span>
                    {getStatusIcon(address.status ?? null)}
                    <span className="text-sm font-medium">{address.status?.replace(/_/g, ' ')}</span>
                </div>
            );
        }

        let canApprove = false;
        let canRecommend = false;

        if (actions.includes(Action.APPROVE)) {
            canApprove = true;
        } else {
             canRecommend = true;
        }


        if (canRecommend) {
             return (
                <>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-orange-400 text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.NOT_RECOMMENDED, 'address', address.id, e)}
                    >
                        Not Recommend
                    </Button>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-blue-500 text-white text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.RECOMMENDED, 'address', address.id, e)}
                    >
                        Recommend
                    </Button>
                </>
            );
        } else {
             return (
                <>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-red-400 text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.REJECTED, 'address', address.id, e)}
                    >
                        Reject
                    </Button>
                    <Button
                        type="button"
                        className="w-32 h-8 bg-gradient-to-r from-[#4BBA5C] to-[#008F83] text-white text-xs rounded-md hover:opacity-90"
                        onClick={(e) => handleAction(PremisesStatus.APPROVED, 'address', address.id, e)}
                    >
                        Approve
                    </Button>
                </>
            );
        }

    };

    const renderAddressGroup = (group: ExtendedAddress[], title: string, value: string, isExisting: boolean = false) => {
        const filteredGroup = isExisting ? group.filter(a => a.status !== PremisesStatus.REJECTED) : group;
        if (filteredGroup.length === 0) return null;

        return (
            <Accordion
                key={value}
                type="single"
                collapsible
                className="w-full bg-white shadow-md rounded-lg"
                value={openAccordion === value ? value : ''}
                onValueChange={(val) => setOpenAccordion(val)}
            >
                <AccordionItem value={value}>
                    <AccordionTrigger className="px-4 py-2">
                        <div className="flex w-full items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Text className="text-sm font-medium">{title}</Text>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full border">
                                    {filteredGroup.length}
                                </span>
                            </div>
                            <div className="flex -space-x-1">
                                {filteredGroup.map((a) => (
                                    <div key={a.id} className="scale-75">
                                        {getStatusIcon(a.status ?? null)}
                                    </div>
                                )).slice(0, 5)}
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 py-2">
                        <div className="space-y-8">
                            {filteredGroup.map((address, idx) => (
                                <div key={address.id} className={`relative ${idx !== filteredGroup.length - 1 ? 'border-b border-gray-200 pb-8' : ''}`}>
                                    {/* Header for individual address in list */}
                                    <div className="flex items-center justify-between mb-4 bg-gray-50 p-2 rounded-md border border-gray-100">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-bold text-gray-700">
                                                {address.type === 'sale' ? 'Sale Premise' :
                                                 address.type === 'storage' ? `Storage Premise ${idx + 1}` :
                                                 address.type === 'processing' ? `Processing Premise ${idx + 1}` :
                                                 `Premise ${idx + 1}`}
                                            </span>
                                            {!address.isActionable && (
                                                <span className="bg-amber-100 text-amber-800 text-[10px] font-medium px-2 py-0.5 rounded border border-amber-200">
                                                    View Only
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-xs text-gray-500 font-medium">Status:</span>
                                            {getStatusIcon(address.status ?? null)}
                                        </div>
                                    </div>

                                    <div className="space-y-4 px-2">
                                        {!isExisting && (
                                        <div className="">
                                            <Text className="text-xs font-semibold uppercase text-gray-500 mb-2">History</Text>
                                            {address.history && address.history.length > 0 ? (
                                                <div className="space-y-2 border rounded-md p-3 bg-gray-50">
                                                    {address.history.map((hist, idx) => (
                                                        <div key={idx} className="flex flex-col text-xs border-b border-gray-200 last:border-0 pb-2 last:pb-0">
                                                            <div className="flex justify-between font-medium text-gray-700">
                                                                <span>{hist.action?.replace(/_/g, ' ')}</span>
                                                                <span className="text-gray-500 text-[10px]">{new Date(hist.date).toLocaleString()}</span>
                                                            </div>
                                                            <div className="text-gray-500 mt-1">
                                                                By: <span className="font-medium">{hist.staffName}</span> ({formatDesignation(hist.designation as string)})
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-3 border border-dashed rounded-md bg-gray-50 text-center">
                                                    <Text className="text-xs text-gray-400 italic">No history available</Text>
                                                </div>
                                            )}
                                        </div>
                                        )}

                                        <div className="mt-4">
                                            <Text className="text-xs font-semibold uppercase text-gray-500 mb-2">Details</Text>
                                            <AddressComponents
                                                namePrefix={`addresses.${address.id}`}
                                                control={control}
                                                isState={false}
                                                isTextFields={false}
                                                isGeolocation={true}
                                                disable={true}
                                            />
                                        </div>
                                        
                                        <div className="flex justify-end pt-4 border-t border-gray-100 mt-4">
                                            <div className="flex space-x-3">
                                                {renderActionButtons(address)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        );
    };

    const renderCropsList = (cropList: CropItem[], prefix: string, isExisting: boolean = false) => {
        const filteredList = isExisting ? cropList.filter(c => c.status !== PremisesStatus.REJECTED) : cropList;
        return (
            filteredList.map((crop) => (
                <Accordion
                    key={`${prefix}-${crop.id}`}
                    type="single"
                    collapsible
                    className="w-full bg-white shadow-md rounded-lg"
                    value={openAccordion === `${prefix}-${crop.id}` ? `${prefix}-${crop.id}` : ''}
                    onValueChange={(val) => setOpenAccordion(val)}
                >
                    <AccordionItem value={`${prefix}-${crop.id}`}>
                        <AccordionTrigger className="px-4 py-2">
                            <div className="flex w-full items-center justify-between">
                                <Text className="text-sm font-medium">
                                    {getCropLabel(crop.type)}: {crop.name}
                                </Text>
                                {getStatusIcon(crop.status)}
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 py-2">
                            <div className="space-y-4">
                                {!isExisting && (
                                <div className="mt-4">
                                    <Text className="text-sm font-semibold mb-2">History</Text>
                                    {crop.history && crop.history.length > 0 ? (
                                        <div className="space-y-2 border rounded-md p-2 bg-gray-50">
                                            {crop.history.map((hist, idx) => (
                                                <div key={idx} className="flex flex-col text-xs border-b last:border-b-0 pb-2 last:pb-0">
                                                    <div className="flex justify-between font-medium">
                                                        <span>{hist.action?.replace(/_/g, ' ')}</span>
                                                        <span className="text-gray-500">{new Date(hist.date).toLocaleString()}</span>
                                                    </div>
                                                    <div className="text-gray-600">
                                                        By: {hist.staffName} ({formatDesignation(hist.designation as string)})
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <Text className="text-xs text-gray-400 italic">No history available</Text>
                                    )}
                                </div>
                                )}

                                {crop.type === 'notified' && crop.details && (
                                    <>
                                        <Text className="text-sm">
                                            <strong>University Details:</strong>{' '}
                                            {crop.details.universityDetails || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Permitted for Sale Up To:</strong>{' '}
                                            {formatDate(crop.details.permittedForSaleUpTo) || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Class of Seed:</strong>{' '}
                                            {crop.details.classOfSeed || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Number of Generations:</strong>{' '}
                                            {crop.details.quantity || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Bill No:</strong>{' '}
                                            {crop.details.billNo || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Date of Purchase:</strong>{' '}
                                            {formatDate(crop.details.billDate) || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Tag No:</strong>{' '}
                                            {crop.details.tagNo || 'N/A'}
                                        </Text>
    
                                    </>
                                )}
                                {crop.type === 'nonNotified' && crop.details && (
                                    <>
                                        <Text className="text-sm">
                                            <strong>Suitability:</strong>{' '}
                                            {crop.details.suitability?.join(', ') || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Response to Pest:</strong> {crop.details.responseToPest || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Expected Yield:</strong> {crop.details.expectedYield || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Average Yield:</strong> {crop.details.averageYield || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Number of Trials:</strong> {crop.details.howManyTrials || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Location of Trials:</strong>{' '}
                                            {crop.details.locationTrials || 'N/A'}
                                        </Text>
                                        <Text className="text-sm">
                                            <strong>Season and Year:</strong> {crop.details.seasonAndYear || 'N/A'}
                                        </Text>
                                    </>
                                )}
                                <div className="flex justify-end space-x-3">
                                    <div className="flex justify-end space-x-3">
                                        {renderCropActionButtons(crop)}
                                    </div>
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            ))
        );
    };

    return (
        <FormProvider {...methods}>
            <div className="min-h-screen py-4 px-4 bg-gray-50/50">
             {applicationStatusData?.actionTaken?.actions?.includes(Action.APPROVE_PREMISES) && <div>
                <Text className="text-[#0B5F72] font-bold opacity-[100%] mb-4 text-lg">Seeds Premises Addresses</Text>

                <div className="space-y-4">
                    {addresses.length === 0 ? (
                        <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-lg bg-white">
                            <Text className="text-gray-500">No address information found for this application.</Text>
                        </div>
                    ) : (
                        <>
                             {(() => {
                                const isAmendment = applicationData?.applicationForm?.type === Type.AMMENDMENT;
                                const isApproved = applicationData?.status === 'APPROVED';

                                if (isAmendment) {
                                    const newItems = isApproved ? [] : addresses.filter(a => !a.isReadOnly);
                                    const existingItems = isApproved ? addresses : addresses.filter(a => a.isReadOnly);

                                    return (
                                        <>
                                            {newItems.length > 0 && (
                                                <div className="mb-6">
                                                    <Text className="text-md font-bold text-[#0B5F72] mb-2">New Premises</Text>
                                                    {renderAddressGroup(newItems.filter(a => a.type === 'sale'), 'Sale Address', 'new-sale')}
                                                    {renderAddressGroup(newItems.filter(a => a.type === 'storage'), 'Storage Addresses', 'new-storage')}
                                                    {renderAddressGroup(newItems.filter(a => a.type === 'processing'), 'Processing Addresses', 'new-processing')}
                                                </div>
                                            )}
                                            {existingItems.length > 0 && (
                                                <div className="mb-6">
                                                    <Text className="text-md font-bold text-[#0B5F72] mb-2">Existing Premises</Text>
                                                    {renderAddressGroup(existingItems.filter(a => a.type === 'sale'), 'Sale Address', 'existing-sale', true)}
                                                    {renderAddressGroup(existingItems.filter(a => a.type === 'storage'), 'Storage Addresses', 'existing-storage', true)}
                                                    {renderAddressGroup(existingItems.filter(a => a.type === 'processing'), 'Processing Addresses', 'existing-processing', true)}
                                                </div>
                                            )}
                                        </>
                                    );
                                }

                                return (
                                    <>
                                        {renderAddressGroup(addresses.filter(a => a.type === 'sale'), 'Sale Address', 'sale')}
                                        {renderAddressGroup(addresses.filter(a => a.type === 'storage'), 'Storage Addresses', 'storage')}
                                        {renderAddressGroup(addresses.filter(a => a.type === 'processing'), 'Processing Addresses', 'processing')}
                                    </>
                                );
                            })()}
                        </>
                    )}
                </div>
                </div>
                }

                {(applicationStatusData?.actionTaken?.actions?.includes(Action.APPROVE_VARIETIES)) && <Text className="text-[#0B5F72] font-bold opacity-[100%] mt-8 mb-4">Details of Crops and Varieties</Text>}

                 {(applicationStatusData?.actionTaken?.actions?.includes(Action.APPROVE_VARIETIES)) &&<div className="space-y-4">
                    {crops.length === 0 ? (
                        <Text className="text-gray-500">No crop information found for this application.</Text>
                    ) : (
                        (() => {
                            const isAmendment = applicationData?.applicationForm?.type === Type.AMMENDMENT;
                            const isApproved = applicationData?.status === 'APPROVED';

                            if (isAmendment) {
                                const newItems = isApproved ? [] : crops.filter(c => c.isNew);
                                const existingItems = isApproved ? crops : crops.filter(c => !c.isNew);

                                return (
                                    <>
                                        {newItems.length > 0 && (
                                            <div className="mb-6">
                                                <Text className="text-md font-bold text-[#0B5F72] mb-2">New Varieties</Text>
                                                {renderCropsList(newItems, 'new-crop')}
                                            </div>
                                        )}
                                        {existingItems.length > 0 && (
                                            <div className="mb-6">
                                                <Text className="text-md font-bold text-[#0B5F72] mb-2">Existing Varieties</Text>
                                                {renderCropsList(existingItems, 'existing-crop', true)}
                                            </div>
                                        )}
                                    </>
                                );
                            }

                            return renderCropsList(crops, 'crop');
                        })()
                    )}
                </div>}

                <AlertDialog open={confirmDialog.isOpen} onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, isOpen: open }))}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                {confirmDialog.warningMessage 
                                    ? confirmDialog.warningMessage 
                                    : `Do you want to continue to ${confirmDialog.action?.toLowerCase().replace('_', ' ')}? This action cannot be undone.`}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={executeAction}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </FormProvider>
    );
}
