import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Text } from '@/components/ui/typography';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FaCheck, FaDownload } from 'react-icons/fa';
import { IoMdClose } from 'react-icons/io';
import { Button } from '@/components/ui/button';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import RemarksModal from './RemarksModal';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Action } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { Address, PremiseHistoryItem, PremisesStatus } from '@/sharedinterfaces/address/address.interface';
import {
    approveApplication,
    findApplicationStatusById,
    findInspectionsForApplication,
    forwardApplication,
    getLicenseUrl,
    licensePreviewBeforeApproval,
    rejectApplication,
    returnApplication,
    returnToApplicantApplication,
    returnToMaoApplication,
    updateApplicationStatusById,
    updateChildApplicationStatusById,
} from '@/actions/applicationStatus/applicationStatus';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { ApplicationStageStatus } from '@/sharedutilities/enum/applicationStageStatus';
import { Department } from '@/sharedutilities/enum/department';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import { InspectionReportType, SeedsFormDataType, SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import LicenseDoc from './LicenseDoc';
import { Type } from '@/sharedutilities/enum/type';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { signReportsDigitally } from '@/actions/pdf-forms/fertilisers/reports/digitalSignReports/signReportsDigitally';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { useShowErrorToast } from "@/components/shared/toasts";
import { SeedsInspectionReport } from '@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface';
import { Level } from '@/sharedutilities/enum/level';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import OlmsBeforePreviewBytes from '@/components/utils/olmsBeforePreviewBytes';
import { clearDraftRemark } from '@/redux/slices/stepSlice';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { getStaffProfileById } from '../../../../../actions/staff/staff';
import { getMandal, getDistrictName, getSubDivisionName } from '../../../../../components/utils/helpers';

import { decodeRemarks } from '@/utils/remarksEncoder';
import { Staff } from '@/sharedinterfaces/staff/staff.interface';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';

import { StateAmendmentType, DistrictAmendmentType } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { Application } from '@/sharedinterfaces/application/Application.interface';

export function DocumentsToVerify({
    applicationStatus,
    onUpdate,
    onUpdateApplicationStatus,
}: {
    applicationStatus: ApplicationStatus;
    onUpdate: (data: ApplicationStatus) => void;
    onUpdateApplicationStatus: () => void;
}) {
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isPreviewModalOpen, setPreviewModalOpen] = useState<boolean>(false);
    const [isOtpModalOpen, setOtpModalOpen] = useState<boolean>(false);
    const [inspecId, setInspecId] = useState<string>('');
    const [isChild, setIsChild] = useState<boolean>(false);
    const [licenseDocModal, setLicenceDocModal] = useState<boolean>(false);
    const [pdfUrls, setPdfUrls] = useState<Record<string, string[]>>({});
    // const [fertilizersInspectionsUrls, setFertilizersInspectionsUrls] = useState<Record<string, string[]>>({});
    const [updateDocument, setUpdateDocument] = useState<Document | undefined>(undefined);
    const [updateRemarks, setRemarks] = useState<string | undefined>(undefined);
    const [action, setAction] = useState<Action | null>(null);
    const [status, setStatus] = useState<StepStatus | null>(null);
    const [actions, setActions] = useState<Action[]>([]);
    const [inspectionUrl, setInspectionUrl] = useState<string>('');
    const [openAccordion, setOpenAccordion] = useState<string>(''); // State to track open accordion
    const [fileBytes, setFileBytes] = useState<Uint8Array | ArrayBuffer | null>(null);

    const [childApplications, setChildAppliacations] = useState<ApplicationStatus[]>([]); //
    const [childInspectionReports, setChildInspectionReports] = useState<Record<string, { doc: Document[]; date: string }>>({});
    const [childPdfUrls, setChildPdfUrls] = useState<Record<string, string[]>>({});

    // const [fertilizersInspections, setFertilizersInspections] = useState<ApplicationStatus[]>([]); //
    const [fertilizersInspectionsReports, setFertilizersInspectionsReports] = useState<Record<string, Document[]>>({});
    const [fertInspecPdfUrls, setFertInspecPdfUrls] = useState<Record<string, string[]>>({});

    const [previewUrl, setPreviewUrl] = useState<string | null>();
    const eSignWindowRef = useRef<Window | null>(null);
    const eSignWindowRefInspection = useRef<Window | null>(null);
    const [isInspectionRemarks, setIsInspectionRemarks] = useState(false);
    const [staffProfile, setStaffProfile] = useState<Staff>({} as Staff);

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const useSuccessToast = useApiSuccessHandler();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const userId = session?.user?.id ?? '';

    const { showErrorToast } = useShowErrorToast();

    const [loadingCount, setLoadingCount] = useState(0);

    const incrementLoading = () => setLoadingCount((prev) => prev + 1);
    const decrementLoading = () => setLoadingCount((prev) => Math.max(prev - 1, 0));
    const dispatch = useDispatch();
    const router = useRouter();
    const level = applicationStatus?.application?.applicationForm?.level;
    const department = applicationStatus.application?.applicationForm?.department;

    useEffect(() => {
        if (loadingCount > 0) {
            showLoading();
        } else {
            hideLoading();
        }
    }, [loadingCount]);

    useEffect(() => {
        const fetchStaff = async () => {
            if (userId && accessToken) {
                try {
                    const profile = await getStaffProfileById(userId, accessToken);
                    if (profile) setStaffProfile(profile);
                } catch (error) {
                    console.error('Error fetching staff profile:', error);
                }
            }
        };
        fetchStaff();
    }, [userId, accessToken]);

    const groupedDocs = useMemo(() => {
        return applicationStatus.actionTaken?.documents.reduce((acc: Record<string, Document[]>, doc) => {
            if (!doc.label) return acc;
            if (!acc[doc.label]) acc[doc.label] = [];
            acc[doc.label].push(doc);
            return acc;
        }, {}) || {};
    }, [applicationStatus.actionTaken?.documents]);

    const fetchingRef = useRef<Set<string>>(new Set());

    const getApprovalsValidation = (statusData: ApplicationStatus, profile?: Staff) => {
        if (!statusData?.application?.applicationForm) return { isComplete: true };
        if (statusData.application.applicationForm.department !== Department.SEEDS) return { isComplete: true };
        if (statusData.application.applicationForm.type === Type.RENEWAL) return { isComplete: true };

        const currentActions = statusData.actionTaken?.actions || [];
        const hasPremisePermission = currentActions.includes(Action.APPROVE_PREMISES) || currentActions.includes(Action.REJECT_PREMISES);
        const hasCropPermission = currentActions.includes(Action.APPROVE_VARIETIES) || currentActions.includes(Action.REJECT_VARIETIES);

        if (!hasPremisePermission && !hasCropPermission) return { isComplete: true };

        const currentProfile = profile || staffProfile;
        // If profile is not yet loaded, we assume not complete to avoid bypassing checks
        if (!currentProfile || !currentProfile.id) return { isComplete: false, loading: true };

        const currentUserId = currentProfile.id;

        const stepCreationDate = statusData.createdTimeStamp ? new Date(statusData.createdTimeStamp) : new Date(0);

        const hasActed = (item: Address) => {
            if (!item) return false;
            // Check if current user has an entry in history created AFTER the current step creation time
            return item.history?.some((h: PremiseHistoryItem) => 
                h.staffId === currentUserId && 
                new Date(h.date).getTime() > stepCreationDate.getTime()
            );
        };

        const mandalCode = currentProfile.staffDesignations?.[0]?.jurisdiction?.mandalCode;
        const districtCode = currentProfile.staffDesignations?.[0]?.jurisdiction?.districtCode;
        const isInspector = currentActions.includes(Action.INSPECT) || currentActions.includes(Action.CHILD_INSPECT);

        const isInJurisdiction = (addr?: Address) => {
            if (!addr) return false;

            if (mandalCode || districtCode) {
                // If user is NOT restricted to a Mandal (e.g. ADA) and has APPROVE permissions, allow them to verify all addresses
                const hasApprovePremises = currentActions.includes(Action.APPROVE_PREMISES);
                const hasApproveVarieties = currentActions.includes(Action.APPROVE_VARIETIES);

                if (!mandalCode && (hasApprovePremises || hasApproveVarieties)) {
                    return true;
                }

                const addrMandal = addr.mmc;
                const addrDistrict = addr.district;
                const matchesMandal = mandalCode && addrMandal && String(addrMandal).trim() === String(mandalCode).trim();
                const matchesDistrict = !mandalCode && districtCode && addrDistrict && String(addrDistrict).trim() === String(districtCode).trim();
                return !!(matchesMandal || matchesDistrict);
            }

            // Fallback for State Users or those without specific jurisdiction codes
            return true;
        };

        const verificationData = statusData.verificationData as SeedsInspectionReport;
        const formData = statusData.application.formData as SeedsFormDataType;
        const isStateLevel = statusData.application.applicationForm.level === Level.STATE;
        // Logic fix: formData addr is preferred for checking jurisdiction, but verificationData is preferred for status/history
        const saleAddr = formData?.saleAddress || verificationData?.saleInspectionDetails?.siteAddress;

        const normalizeAddress = (addr?: Address): string => {
            if (!addr) return '';
            return `${addr.doorNo || ''}-${addr.location || ''}-${addr.vtc || ''}-${addr.mmc || ''}-${addr.district || ''}`.toLowerCase().replace(/\s/g, '');
        };

        const hasActedOnAddress = (addr: Address, type: 'sale' | 'storage' | 'processing') => {
            // 1. Check direct history on the object passed
            if (hasActed(addr)) return true;

            // 2. If object passed is from formData, try to find matching verification entry
            const normalizedAddr = normalizeAddress(addr);
            if (type === 'sale') {
                const vSale = verificationData?.saleInspectionDetails?.siteAddress;
                if (vSale && normalizeAddress(vSale) === normalizedAddr) {
                    return hasActed(vSale);
                }
            } else if (type === 'storage') {
                const vStorage = verificationData?.storageInspectionDetails?.find(v => v?.siteAddress && normalizeAddress(v.siteAddress) === normalizedAddr);
                if (vStorage) return hasActed(vStorage.siteAddress);
            } else if (type === 'processing') {
                const vProcessing = verificationData?.processingInspectionDetails?.find(v => v?.siteAddress && normalizeAddress(v.siteAddress) === normalizedAddr);
                if (vProcessing) return hasActed(vProcessing.siteAddress);
            }
            return false;
        };

        let hasUnverifiedAddress = false;
        let hasUnverifiedCrop = false;

        const ammData = (statusData.application as any).amendmentData as StateAmendmentType | DistrictAmendmentType;
        const isAmendment = statusData.application.applicationForm.type === Type.AMMENDMENT;

        let currentSaleAddr = saleAddr;
        if (isAmendment && ammData && 'changeOfFirmSaleAddress' in ammData && (ammData as any).changeOfFirmSaleAddress?.address) {
            currentSaleAddr = (ammData as any).changeOfFirmSaleAddress.address;
        }

        if (isAmendment && ammData) {
            if (hasPremisePermission) {
                // Check Sale
                if ('changeOfFirmSaleAddress' in ammData && (ammData as any).changeOfFirmSaleAddress?.address) {
                    const addr = (ammData as any).changeOfFirmSaleAddress.address;
                    if (isInJurisdiction(addr) && !hasActedOnAddress(addr, 'sale')) hasUnverifiedAddress = true;
                }

                // Check Storage
                if (!hasUnverifiedAddress && 'inclusionOfStorageUnit' in ammData && (ammData as StateAmendmentType).inclusionOfStorageUnit?.storageAddresses) {
                    const storageAddrs = (ammData as StateAmendmentType).inclusionOfStorageUnit.storageAddresses;
                    if (Array.isArray(storageAddrs) && storageAddrs.some((addr: Address) => addr && isInJurisdiction(addr) && !hasActedOnAddress(addr, 'storage'))) hasUnverifiedAddress = true;
                }

                // Check Processing
                if (!hasUnverifiedAddress && 'inclusionOfProcessingUnit' in ammData && (ammData as StateAmendmentType).inclusionOfProcessingUnit?.addresses) {
                    const pAddrs = (ammData as StateAmendmentType).inclusionOfProcessingUnit.addresses;
                    if (Array.isArray(pAddrs)) {
                        const normalizedPAddrs = pAddrs.map((p: any) => p.address || p);
                        if (normalizedPAddrs.some((addr: Address) => addr && isInJurisdiction(addr) && !hasActedOnAddress(addr, 'processing'))) hasUnverifiedAddress = true;
                    }
                }
            }

            if (hasCropPermission) {
                // Amendment Crops
                if (isInJurisdiction(currentSaleAddr)) {
                    if (isStateLevel) {
                        const sAmm = ammData as StateAmendmentType;
                        const hasUnverifiedItems = (items?: any[]) => {
                            if (!items || !Array.isArray(items) || items.length === 0) return false;
                            return items.some((c: any) => c && !hasActed(c));
                        };

                        if (hasUnverifiedItems(sAmm.inclusionOfNotifiedVarietiesForSale?.notifiedKinds)) hasUnverifiedCrop = true;
                        if (!hasUnverifiedCrop && hasUnverifiedItems(sAmm.inclusionOfNonNotifiedVarietiesForSale?.nonNotifiedVarieties)) hasUnverifiedCrop = true;
                        if ('inclusionOfBothNotifiedNonNotifiedVarieties' in sAmm && sAmm.inclusionOfBothNotifiedNonNotifiedVarieties) {
                            if (!hasUnverifiedCrop && hasUnverifiedItems(sAmm.inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds)) hasUnverifiedCrop = true;
                            if (!hasUnverifiedCrop && hasUnverifiedItems(sAmm.inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties)) hasUnverifiedCrop = true;
                        }
                        if (!hasUnverifiedCrop && hasUnverifiedItems(sAmm.inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties)) hasUnverifiedCrop = true;
                    }
                }
            }
        } else {
            if (hasPremisePermission) {
                if (isInJurisdiction(saleAddr) && !hasActedOnAddress(saleAddr, 'sale')) hasUnverifiedAddress = true;

                if (!hasUnverifiedAddress) {
                    const storageAddrs = formData?.storageAddresses ||
                        verificationData?.storageInspectionDetails?.map(item => item.siteAddress) || [];
                    if (storageAddrs && storageAddrs.some((addr: Address) => isInJurisdiction(addr) && !hasActedOnAddress(addr, 'storage'))) hasUnverifiedAddress = true;
                }

                if (!hasUnverifiedAddress && isStateLevel) {
                    const processingAddrs = (formData as SeedsStateFormDataType)?.processingAddresses?.map((item: any) => item.address || item) ||
                        verificationData?.processingInspectionDetails?.map(item => item.siteAddress) || [];

                    if (processingAddrs && processingAddrs.some((addr: Address) => isInJurisdiction(addr) && !hasActedOnAddress(addr, 'processing'))) hasUnverifiedAddress = true;
                }
            }

            if (hasCropPermission) {
                if (isInJurisdiction(saleAddr)) {
                    if (statusData.application.applicationForm.level === Level.DISTRICT) {
                        const crops = (formData as SeedsDistrictFormData)?.sourceCertificateDetails;
                        if (crops && crops.some((c: any) => !hasActed(c))) hasUnverifiedCrop = true;
                    } else if (isStateLevel) {
                        const subCategory = statusData.application.applicationForm.subCategory;
                        const renewalData = statusData.application.renewalData as any;
                        const notifiedKinds = renewalData?.formData?.notifiedKinds || formData?.notifiedKinds;
                        const nonNotifiedVarieties = renewalData?.formData?.nonNotifiedVarieties || formData?.nonNotifiedVarieties;
                        if ((subCategory === 'NOTIFIED' || subCategory === 'BOTH') && notifiedKinds?.some((c: any) => !hasActed(c))) hasUnverifiedCrop = true;
                        if (!hasUnverifiedCrop && (subCategory === 'NON_NOTIFIED' || subCategory === 'BOTH') && nonNotifiedVarieties?.some((c: any) => !hasActed(c))) hasUnverifiedCrop = true;
                    }
                }
            }
        }

        return {
            isComplete: !hasUnverifiedAddress && !hasUnverifiedCrop,
            hasUnverifiedAddress,
            hasUnverifiedCrop,
            shouldBlockApproval: false,
            blockReason: ''
        };
    };

    useEffect(() => {
        const handleMessage = async (event: MessageEvent) => {
            if (event.data?.type === 'ESIGN_SUCCESS') {
                if (eSignWindowRef.current) {
                    eSignWindowRef.current.close();
                }
                if (eSignWindowRefInspection.current) {
                    eSignWindowRefInspection.current.close();
                }
                onUpdateApplicationStatus();
            } else if (event.data?.type === 'ESIGN_ERROR') {
                showErrorToast(event.data.message || 'eSign failed');
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);



    const fetchGroupedPdfs = async (label: string, docs: Document[]) => {
        if (!accessToken) return;

        try {
            incrementLoading();
            const urls: string[] = [];

            for (const doc of docs) {
                if (!doc.url) continue;

                try {
                    const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(doc.url)}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            'Content-Type': 'application/json',
                        },
                    });
                    if (!response.ok) {
                        console.warn(`Failed to fetch document: ${doc.label}`);
                        continue;
                    }

                    const blob = await response.blob();
                    const fileUrl = window.URL.createObjectURL(blob);
                    urls.push(fileUrl);
                } catch (err) {
                    console.error(`Error fetching document: ${doc.label}`, err);
                }
            }

            setPdfUrls((prev) => ({ ...prev, [label]: urls }));
        } catch (error) {
            handleApiError('Error loading PDFs');
        } finally {
            decrementLoading();
        }
    };

    const fetchChildPdfs = async (items: Document[], key: string) => {
        if (!accessToken) return;

        try {
            incrementLoading();
            const urls: string[] = [];

            for (const doc of items ?? []) {
                if (doc.url) {
                    const response = await fetch(`/api/files/fileByUrl/${doc.url}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            'Content-Type': 'application/json',
                        },
                    });
                    if (!response.ok) {
                        throw new Error('Unauthorized or failed to fetch PDF');
                    }
                    const blob = await response.blob();
                    const fileUrl = window.URL.createObjectURL(blob);
                    urls.push(fileUrl);
                }
            }

            setChildPdfUrls((prev) => ({ ...prev, [key]: urls }));
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    const downloadFile = async (fileUrl: string, fileName: string) => {
        try {
            if (fileUrl.startsWith('data:')) {
                const byteString = atob(fileUrl.split(',')[1]);
                const mimeString = fileUrl.split(',')[0].split(':')[1].split(';')[0];
                const ab = new ArrayBuffer(byteString.length);
                const ia = new Uint8Array(ab);
                for (let i = 0; i < byteString.length; i++) {
                    ia[i] = byteString.charCodeAt(i);
                }
                const blob = new Blob([ab], { type: mimeString });
                saveAs(blob, fileName);
            } else {
                // const response = await fetch(fileUrl);
                // if (!response.ok) {
                //     throw new Error(`Failed to fetch file: ${response.statusText}`);
                // }
                // const blob = await response.blob();
                const link = document.createElement('a');
                link.href = fileUrl;
                link.setAttribute('download', 'Approved License');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                // saveAs(blob, fileName);
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    const getPdfBlob = async (doc: Document, cachedUrl?: string): Promise<Blob | null> => {
        try {
            if (cachedUrl) {
                if (cachedUrl.startsWith('data:')) {
                    const byteString = atob(cachedUrl.split(',')[1]);
                    const mimeString = cachedUrl.split(',')[0].split(':')[1].split(';')[0];
                    const ab = new ArrayBuffer(byteString.length);
                    const ia = new Uint8Array(ab);
                    for (let i = 0; i < byteString.length; i++) {
                        ia[i] = byteString.charCodeAt(i);
                    }
                    return new Blob([ab], { type: mimeString });
                } else {
                    const response = await fetch(cachedUrl);
                    if (!response.ok) throw new Error('Failed to fetch from cache');
                    return await response.blob();
                }
            } else if (doc.url) {
                const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(doc.url)}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) throw new Error('Failed to fetch from API');
                return await response.blob();
            }
        } catch (error) {
            console.error('Error fetching PDF blob', error);
        }
        return null;
    };

    const downloadAllFiles = async () => {
        const zip = new JSZip();

        try {
            incrementLoading();

            if (groupedDocs) {
                for (const [label, docs] of Object.entries(groupedDocs)) {
                    for (let i = 0; i < docs.length; i++) {
                        const doc = docs[i];
                        const cachedUrl = pdfUrls[label]?.[i];
                        const blob = await getPdfBlob(doc, cachedUrl);
                        if (blob) {
                            zip.file(`${label}_${i + 1}.pdf`, blob);
                        }
                    }
                }
            }

            if (childInspectionReports) {
                for (const [key, item] of Object.entries(childInspectionReports)) {
                    const docs = item.doc;
                    for (let i = 0; i < docs.length; i++) {
                        const doc = docs[i];
                        const cachedUrl = childPdfUrls[key]?.[i];
                        const blob = await getPdfBlob(doc, cachedUrl);
                        if (blob) {
                            zip.file(`Inspection_${doc.name || 'Report'}_${i + 1}.pdf`, blob);
                        }
                    }
                }
            }

            if (fertilizersInspectionsReports) {
                for (const [label, docs] of Object.entries(fertilizersInspectionsReports)) {
                    for (let i = 0; i < docs.length; i++) {
                        const doc = docs[i];
                        const cachedUrl = fertInspecPdfUrls[label]?.[i];
                        const blob = await getPdfBlob(doc, cachedUrl);
                        if (blob) {
                            zip.file(`Inspection_${label}_${i + 1}.pdf`, blob);
                        }
                    }
                }
            }

            const content = await zip.generateAsync({ type: 'blob' });
            saveAs(content, 'AllUploadedDocuments.zip');
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    useEffect(() => {
        console.log('applicationStatus', applicationStatus);
        const loadInitialData = async () => {
            try {
                incrementLoading();
                // Clear previous URLs to ensure fresh data and valid state for lazy loading
                setPdfUrls({});
                setChildPdfUrls({});
                setFertInspecPdfUrls({});

                // await fetchUrls(); // Disabled eager fetching
                if (applicationStatus.actionTaken?.actions && applicationStatus.actionTaken?.actions.length > 0) {
                    const actions = applicationStatus.actionTaken?.actions;
                    setActions(actions);
                }
                if (applicationStatus.verificationData?.inspectionReportDoc && actions && actions.includes(Action.INSPECT)) {
                    await getInspectionReportUrl(applicationStatus.verificationData?.inspectionReportDoc?.url);
                }
                await getStorageAndProcessingInspetionReports();
                await getFertilizersInspectionUrls();

                // Moved Preview Logic here
                const isEligibleForPreview =
                    applicationStatus.status === ApplicationStageStatus.COMPLETED &&
                    applicationStatus.application?.status === FormStatus.APPROVED &&
                    [StepStatus.APPROVED, StepStatus.FORWARDED].includes(applicationStatus?.actionTaken?.status as StepStatus);

                if (isEligibleForPreview) {
                    const isSeedsRenewal =
                        applicationStatus.application?.applicationForm?.type === Type.RENEWAL &&
                        applicationStatus.application?.applicationForm?.department === Department.SEEDS;

                    const applicationId = applicationStatus.application?.id;
                    if (applicationId) {
                        const previewUrl = await getLicenseUrl(applicationId, accessToken, isSeedsRenewal);
                        setPreviewUrl(previewUrl);
                    }
                }
            } catch (error) {
                handleApiError(error);
            } finally {
                decrementLoading();
            }
        };
        loadInitialData();
    }, [applicationStatus, accessToken]);

    // Lazy load PDFs based on open accordion
    useEffect(() => {
        if (!openAccordion) return;

        const checkAndFetch = async () => {
            // Grouped Docs (Indices are strings "0", "1", etc.)
            if (!isNaN(Number(openAccordion))) {
                const index = Number(openAccordion);
                if (groupedDocs) {
                    const entries = Object.entries(groupedDocs);
                    if (entries[index]) {
                        const [label, docs] = entries[index];
                        // Unique key for tracking this request
                        const fetchKey = `grouped-${label}`;

                        if (!pdfUrls[label] && !fetchingRef.current.has(fetchKey)) {
                            fetchingRef.current.add(fetchKey);
                            try {
                                await fetchGroupedPdfs(label, docs);
                            } finally {
                                fetchingRef.current.delete(fetchKey);
                            }
                        }
                    }
                }
            }
            // Child Inspection Reports
            else if (openAccordion.startsWith('child-')) {
                const index = Number(openAccordion.split('-')[1]);
                const entries = Object.entries(childInspectionReports);
                if (entries[index]) {
                    const [key, item] = entries[index];
                    const fetchKey = `child-${key}`;

                    // childPdfUrls is keyed by the inspection ID/Index (key)
                    if (item.doc.length > 0 && !childPdfUrls[key] && !fetchingRef.current.has(fetchKey)) {
                        fetchingRef.current.add(fetchKey);
                        try {
                            await fetchChildPdfs(item.doc, key);
                        } finally {
                            fetchingRef.current.delete(fetchKey);
                        }
                    }
                }
            }
            // Fertilizer Inspection Reports
            else if (openAccordion.startsWith('inspect-')) {
                const index = Number(openAccordion.split('-')[1]);
                const entries = Object.entries(fertilizersInspectionsReports);
                if (entries[index]) {
                    const [label, docs] = entries[index];
                    const fetchKey = `fert-${label}`;
                    if (!fertInspecPdfUrls[label] && !fetchingRef.current.has(fetchKey)) {
                        fetchingRef.current.add(fetchKey);
                        try {
                            await fetchFertInspectionsPdfs(label, docs);
                        } finally {
                            fetchingRef.current.delete(fetchKey);
                        }
                    }
                }
            }
        };

        checkAndFetch();
    }, [openAccordion, groupedDocs, childInspectionReports, fertilizersInspectionsReports, pdfUrls, childPdfUrls, fertInspecPdfUrls]);

    const [currentModalKey, setCurrentModalKey] = useState<string>('');
    const generateRemarksKey = (document?: Document, inspectionId?: string, fallbackAction?: Action | StepStatus) => {
        const appId = applicationStatus?.id || 'unknown';
        const userId = session?.user?.id || 'unknown';

        let key = `remarks_${appId}_${userId}`;

        if (document?.label) {
            const safeLabel = document.label.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
            key += `_${safeLabel}`;
        } else if (inspectionId) {
            key += `_inspection_${inspectionId}`;
        } else if (fallbackAction) {
            key += `_${fallbackAction}`;
        } else {
            key += `_general`;
        }

        return key;
    };

    const handleRemarks = (action: Action, document?: Document, id?: string, isChildApp: boolean = false) => {
        const key = generateRemarksKey(document, id, action);
        setCurrentModalKey(key);
        setIsChild(isChildApp);
        if (action === Action.FORWARD) {
            setAction(action);
            setIsInspectionRemarks(false); // Not inspection
            setIsModalOpen(true);
        } else {
            if (id) {
                setInspecId(id);
                setIsInspectionRemarks(true); // Inspection case
            } else {
                setIsInspectionRemarks(false); // Regular doc verify/reject
            }
            if (document) {
                setUpdateDocument(document);
            }
            setAction(action);
            setIsModalOpen(true);
        }
    };

    const handleVerify = (status: StepStatus) => {
        setStatus(status);
        setIsInspectionRemarks(false);
        const key = generateRemarksKey(undefined, undefined, status);
        setCurrentModalKey(key);
        setIsModalOpen(true);
    };
    const handlePreview = async () => {
        try {
            const result = await licensePreviewBeforeApproval(
                applicationStatus?.application?.id ?? '',
                applicationStatus,
                accessToken
            );
            // console.log('preview bytes', result);
            if (result) {
                setPreviewModalOpen(true);
                setFileBytes(result);
            } else {
                console.error('No preview bytes returned');
            }
        } catch (error) {
            console.error('Error during preview:', error);
        }
    };

    const handleSubmit = (status: StepStatus, action: Action) => {
        setStatus(status);
        setAction(action);
        setUpdateDocument(undefined);
        setIsInspectionRemarks(false);
        const key = generateRemarksKey(undefined, undefined, action);
        setCurrentModalKey(key);
        setIsModalOpen(true);
    };

    const buildRemarksObject = async (remarks: string, level?: Level, department?: Department) => {
        const staffDetails = await getStaffProfileById(userId, accessToken);
        const designation: string = staffDetails?.staffDesignations?.[0]?.designation?.designation || '';
        const mandalCode = staffDetails?.staffDesignations?.[0]?.jurisdiction?.mandalCode;
        const districtCode = staffDetails?.staffDesignations?.[0]?.jurisdiction?.districtCode;
        const divisionalCode = staffDetails?.staffDesignations?.[0]?.jurisdiction?.divisionCode;
        const name = staffDetails?.name || '';

        if (level === Level.DISTRICT) {
            return {
                id: userId,
                staffName: name,
                desgination: designation,
                mandal: getMandal(districtCode || '', divisionalCode || '', mandalCode || '') || '',
                district: getDistrictName(districtCode) || '',
                division:
                    department === Department.FERTILIZERS
                        ? getSubDivisionName(districtCode || '', divisionalCode || '') || ''
                        : '',
                remarks,
            };
        }

        // STATE level
        return {
            id: userId,
            staffName: name,
            desgination: designation,
            mandal:
                department === Department.FERTILIZERS
                    ? getMandal(districtCode || '', divisionalCode || '', mandalCode || '') || ''
                    : '',
            district: department === Department.FERTILIZERS ? getDistrictName(districtCode) || '' : '',
            division:
                department === Department.FERTILIZERS ? getSubDivisionName(districtCode || '', divisionalCode || '') || '' : '',
            remarks,
        };
    };

    async function handleUpdate(remarks: string) {
        try {
            incrementLoading();

            // Fetch the absolute latest application status before updating to avoid race conditions
            const latestApplicationStatus = await findApplicationStatusById(applicationStatus.id ?? "", accessToken);
            if (!latestApplicationStatus) {
                showErrorToast('Failed to fetch latest application status. Please try again.');
                return;
            }

            const currentApplicationStatus = latestApplicationStatus as ApplicationStatus;

            let profile = staffProfile;
            if (!profile || !profile.id) {
                profile = await getStaffProfileById(userId, accessToken);
                if (profile) setStaffProfile(profile);
            }

            if (
                currentApplicationStatus.application?.applicationForm?.department === Department.SEEDS &&
                (status === StepStatus.FORWARDED || status === StepStatus.APPROVED)
            ) {
                const validation = getApprovalsValidation(currentApplicationStatus, profile);
                if (!validation.isComplete) {
                    showErrorToast(`Please verify all the ${validation.hasUnverifiedAddress ? 'premises' : ''}${validation.hasUnverifiedAddress && validation.hasUnverifiedCrop ? ' and ' : ''}${validation.hasUnverifiedCrop ? 'crops' : ''} in your jurisdiction before proceeding.`);
                    return;
                }
            }
            if (inspecId) {
                await handleFertInspectUpdate(remarks);
                return;
            }
            if (status) {
                await handleAction(status, remarks);
                return;
            }

            if (isChild) {
                await handleChildUpdate(remarks);
                setIsChild(false);
                return;
            }

            if (!updateDocument?.label || !currentApplicationStatus.actionTaken?.documents) return;

            const updatedDocs = await Promise.all(
                currentApplicationStatus.actionTaken.documents.map(async (doc) => {
                    if (doc.label === updateDocument.label) {
                        const newRemark = await buildRemarksObject(remarks, level, department);

                        return {
                            ...doc,
                            actions: action === Action.VERIFY ? Action.APPROVE : Action.REJECT,
                            remarks,
                            remarksList: [...(doc.remarksList || []), newRemark],
                        };
                    }

                    return doc;
                })
            );
            const updatedFertilizerDocs = currentApplicationStatus.actionTaken.inspectionDocs?.map((doc) => {
                if (doc.label === updateDocument.label) {
                    const updatedDoc = {
                        ...doc,
                        actions: action === Action.VERIFY ? Action.APPROVE : Action.REJECT,
                        remarks,
                    };
                    return updatedDoc;
                }
                return doc;
            });
            // const inspections = fertilizersInspections.flatMap((item) =>
            //     (item.verificationData as FertilizerFandA2InspectionReport)?.fertilizerInspectionDocs ?? []
            // ).filter(Boolean);

            // const updateFertilizerInspectionDocs = inspections?.map((doc) => {
            //     if (doc.label === updateDocument.label) {
            //         const updatedDoc = {
            //             ...doc,
            //             actions: action === Action.VERIFY ? Action.APPROVE : Action.REJECT,
            //             remarks,
            //         };
            //         return updatedDoc;
            //     }
            //     return doc;
            // })
            const currentVerificationData = currentApplicationStatus.verificationData as SeedsInspectionReport;
            let updatedVerificationData = currentVerificationData;

            if (
                updateDocument.id === currentVerificationData?.inspectionReportDoc?.id &&
                currentVerificationData?.inspectionReportDoc
            ) {
                updatedVerificationData = {
                    ...currentVerificationData,
                    inspectionReportDoc: {
                        ...currentVerificationData.inspectionReportDoc,
                        actions: action === Action.VERIFY ? Action.APPROVE : Action.REJECT,
                        remarks: remarks,
                    }
                };
            }

            const updatedApplication: ApplicationStatus = {
                ...currentApplicationStatus,
                actionTaken: {
                    ...currentApplicationStatus.actionTaken,
                    documents: updatedDocs,
                    inspectionDocs: updatedFertilizerDocs,
                },
                // verificationData: updatedVerificationData,
            };

            if (updatedApplication.id) {
                const result = await updateApplicationStatusById(updatedApplication.id, updatedApplication, accessToken);
                if ('error' in result && result.error) {
                    showErrorToast(result.error.message);
                } else {
                    if ('id' in result && result.id) {
                        onUpdate(result);
                        setIsModalOpen(false);
                        setAction(action);
                        setUpdateDocument(undefined);
                        // Collapse the accordion for the updated document's label
                        if (updateDocument?.label) {
                            setOpenAccordion(''); // Collapse all accordions
                        }
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    const handleOnSign = () => {
        setOtpModalOpen(true);
    };

    async function handleFertInspectUpdate(remarks: string) {
        if (action === Action.REJECT) return;
        try {
            if (!applicationStatus.id || !updateDocument) return;
            incrementLoading();
            // const adaRemarks = session.user.designation?.startsWith('SEEDS_ADA') ? remarks : undefined;
            // const daoRemarks = session.user.designation?.startsWith('DAO') ? remarks : undefined;
            const result = await signReportsDigitally(applicationStatus.id, updateDocument, remarks, accessToken);
            if (result?.updated) {
                //TODO: need to modify the on update
                // onUpdate(result.updated as ApplicationStatus);
                onUpdateApplicationStatus();
            }
            if (result?.isSigned === true) {
                setIsModalOpen(false);
                setInspecId('');
                if (updateDocument?.label) {
                    setOpenAccordion('');
                }
                await getFertilizersInspectionUrls();
                setRemarks(remarks);
                handleOnSign();
            } else {
                setIsModalOpen(false);
                setUpdateDocument(undefined);
                setInspecId('');
                if (result?.response?.success === true) {
                    const { signedXml, aspTxnID, espUrl } = result.response;
                    localStorage.setItem('jwtToken', accessToken);
                    localStorage.setItem('signedXml', signedXml);
                    localStorage.setItem('aspTxnID', aspTxnID);
                    localStorage.setItem('espUrl', espUrl ?? '');
                    localStorage.setItem('applicationStatusId', applicationStatus.id ?? '');
                    setTimeout(() => {
                        eSignWindowRefInspection.current = window.open(
                            '/esign-redirect',
                            '_blank',
                            'width=800,height=600,toolbar=no,menubar=no,scrollbars=yes,resizable=yes'
                        );
                    }, 300);
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    async function handleChildUpdate(remarks: string) {
        try {
            incrementLoading();

            // Find which child application we're working on from local state FIRST to get its ID
            const localChildApp = childApplications.find(
                (item) => item.verificationData?.inspectionReportDoc?.id === updateDocument?.id
            );

            if (!localChildApp || !localChildApp.id) {
                showErrorToast('Could not find child application details.');
                return;
            }

            // Fetch absolute latest child status from server
            const latestChildStatusResult = await findApplicationStatusById(localChildApp.id, accessToken);
            if (!latestChildStatusResult) {
                showErrorToast('Failed to fetch latest child inspection data.');
                return;
            }

            const application = latestChildStatusResult as ApplicationStatus;

            if (application) {
                const updatedApplication: ApplicationStatus = {
                    ...application,
                    verificationData: {
                        ...application.verificationData,
                        inspectionReportDoc: {
                            ...application.verificationData?.inspectionReportDoc,
                            actions: action === Action.VERIFY ? Action.APPROVE : Action.REJECT,
                            remarks: remarks,
                            name: application.verificationData?.inspectionReportDoc?.name ?? '',
                            url: application.verificationData?.inspectionReportDoc?.url ?? '',
                        },
                    } as InspectionReportType,
                };
                if (updatedApplication.id) {
                    const result = await updateChildApplicationStatusById(updatedApplication.id, updatedApplication, accessToken);
                    if ('error' in result && result.error) {
                        showErrorToast(result.error.message);
                    } else {
                        if ('id' in result && result.id) {
                            onUpdate(result);
                            setIsModalOpen(false);
                            setIsChild(false);
                            setAction(null);
                            setUpdateDocument(undefined);
                            // Collapse the accordion for child inspection report
                            setOpenAccordion(''); // Collapse all accordions
                        }
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    const isDisabled = (item: Action) => {
        const canForward = applicationStatus.actionTaken?.documents
            ?.filter((item) => item.label)
            .every((doc) => {
                return doc.actions === Action.APPROVE || doc.actions === Action.REJECT;
            });

        if (
            applicationStatus.application?.applicationForm?.department === Department.FERTILIZERS &&
            (item === Action.FORWARD || item === Action.APPROVE) &&
            actions.includes(Action.VERIFY)
        ) {
            const canForward = applicationStatus.actionTaken.inspectionDocs
                ?.filter((item) => item.label)
                .every((doc) => {
                    return doc.actions === Action.APPROVE;
                });
            return !canForward;
        }

        if ((item === Action.FORWARD || item === Action.APPROVE) && actions.includes(Action.VERIFY)) {
            return !canForward;
        } else {
            return false;
        }
    };

    async function handleAction(item: StepStatus, remarks: string) {
        try {
            incrementLoading();

            // Fetch absolute latest to avoid overwriting address approvals made in the other tab
            const latestApplicationStatus = await findApplicationStatusById(applicationStatus.id ?? '', accessToken);
            if (!latestApplicationStatus || 'error' in latestApplicationStatus) {
                showErrorToast('Failed to fetch latest application status for forwarding.');
                return;
            }

            const currentApplicationStatus = latestApplicationStatus as ApplicationStatus;

            let profile = staffProfile;
            if (!profile || !profile.id) {
                profile = await getStaffProfileById(userId, accessToken);
                if (profile) setStaffProfile(profile);
            }

            if (
                currentApplicationStatus.application?.applicationForm?.department === Department.SEEDS &&
                (item === StepStatus.FORWARDED || item === StepStatus.APPROVED)
            ) {
                const validation = getApprovalsValidation(currentApplicationStatus, profile);
                if (!validation.isComplete) {
                    showErrorToast(`Please verify all the ${validation.hasUnverifiedAddress ? 'premises' : ''}${validation.hasUnverifiedAddress && validation.hasUnverifiedCrop ? ' and ' : ''}${validation.hasUnverifiedCrop ? 'crops' : ''} in your jurisdiction before proceeding.`);
                    return;
                }
            }

            if (currentApplicationStatus.id) {
                const updatedApplication: ApplicationStatus = {
                    ...currentApplicationStatus,
                    status: ApplicationStageStatus.COMPLETED,
                    actionTaken: {
                        ...currentApplicationStatus.actionTaken,
                        remarks: remarks,
                        status: item,
                    },
                };
                if (updatedApplication?.id) {
                    let result: ApplicationStatus | { success: boolean; error: { message: string } };
                    if (action === Action.CHILD_INSPECT) {
                        result = await updateChildApplicationStatusById(updatedApplication.id, updatedApplication, accessToken);
                        if (result && 'error' in result) {
                            showErrorToast(result.error.message);
                        }
                    } else if (item === StepStatus.FORWARDED) {
                        console.log('forwarding application', updatedApplication);
                        result = await forwardApplication(updatedApplication.id, updatedApplication, accessToken);
                        console.log('forwarded result', result);
                        if (result && 'error' in result) {
                            showErrorToast(result.error.message);
                        } else {
                            dispatch(clearDraftRemark(currentModalKey));
                            if (result.application?.applicationForm?.department === Department.SEEDS) {
                                router.push('/staff/license/seeds');
                            }
                        }
                    } else if (item === StepStatus.REJECTED) {
                        result = await rejectApplication(updatedApplication.id, updatedApplication, accessToken);
                    } else if (item === StepStatus.APPROVED) {
                        const approveResponse: any = await approveApplication(updatedApplication.id, updatedApplication, accessToken);
                         if (approveResponse && 'error' in approveResponse) {
                            throw new Error(approveResponse.error.message);
                        } 
                        console.log('approveResponse **********', approveResponse);
                        result = approveResponse.approvedStatus;

                        if (approveResponse?.response?.success === true) {
                            const { signedXml, aspTxnID, espUrl } = approveResponse.response;

                            // Store values safely
                            localStorage.setItem('jwtToken', accessToken ?? '');
                            localStorage.setItem('signedXml', signedXml ?? '');
                            localStorage.setItem('aspTxnID', aspTxnID ?? '');
                            localStorage.setItem('espUrl', espUrl ?? '');
                            localStorage.setItem('applicationStatusId', updatedApplication.id ?? '');

                            // Open eSign window after short delay
                            setTimeout(() => {
                                eSignWindowRef.current = window.open(
                                    '/esign-redirect',
                                    '_blank',
                                    'width=800,height=600,toolbar=no,menubar=no,scrollbars=yes,resizable=yes'
                                );
                            }, 300);
                        }
                    } else if (item === StepStatus.RETURN_TO_MAO) {
                        result = await returnToMaoApplication(updatedApplication.id, updatedApplication, accessToken);
                    } else if (item === StepStatus.RETURN_TO_APPLICANT) {
                        result = await returnToApplicantApplication(updatedApplication.id, updatedApplication, accessToken);
                        if (result?.id) {
                            useSuccessToast('Application returned to applicant for changes');
                        }
                    } else {
                        result = await returnApplication(updatedApplication.id, updatedApplication, accessToken);
                    }

                    if ('id' in result && result.id) {
                        setStatus(null);
                        onUpdate(result);
                    }
                }
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    }

    useEffect(() => {
        if (!eSignWindowRef.current) return;

        const interval = setInterval(async () => {
            if (eSignWindowRef.current?.closed) {
                try {
                    incrementLoading();
                    const previewUrl = await getLicenseUrl(applicationStatus.applicationId || '', accessToken);
                    if (previewUrl) {
                        onUpdateApplicationStatus();
                    }
                    setPreviewUrl(previewUrl);
                    dispatch(clearDraftRemark(currentModalKey));
                } catch (error) {
                    handleApiError(error);
                } finally {
                    decrementLoading();
                    clearInterval(interval);
                }
            }
        }, 500);

        return () => clearInterval(interval); // Cleanup on unmount
    }, [eSignWindowRef.current, applicationStatus.id, accessToken]);
    useEffect(() => {
        if (!eSignWindowRefInspection.current) return;

        const interval = setInterval(async () => {
            if (eSignWindowRefInspection.current?.closed) {
                onUpdateApplicationStatus();
                clearInterval(interval);
            }
        }, 500);

        return () => clearInterval(interval); // Cleanup on unmount
    }, [eSignWindowRefInspection.current]);
    const getInspectionReportUrl = async (url: string) => {
        if (url) {
            try {
                incrementLoading();
                const response = await fetch(`/api/files/fileByUrl/${url}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error('Unauthorized or failed to fetch PDF');
                }
                const blob = await response.blob();
                const fileUrl = window.URL.createObjectURL(blob);
                setInspectionUrl(fileUrl);
            } catch (error) {
                console.error('Error fetching PDF:', error);
            } finally {
                decrementLoading();
            }
        }
    };

    const getStorageAndProcessingInspetionReports = async () => {
        try {
            incrementLoading();
            if (!session?.user.id || !applicationStatus.id) return;
            const result = await findInspectionsForApplication(applicationStatus.applicationId, accessToken);
            if (result && result.length > 0) {
                setChildAppliacations(result);
                const labelMap: Record<string, { doc: Document[]; date: string }> = {};
                // const documents = result
                //     .map((item) => {
                //         if (item.verificationData?.inspectionReportDoc) {
                //             return item.verificationData?.inspectionReportDoc;
                //         }
                //     })
                //     .filter((item) => item !== undefined);

                result.forEach((item, index) => {
                    if (item.verificationData?.inspectionReportDoc && item.verificationData.dateOfInspection) {
                        const dateKey =
                            typeof item.verificationData.dateOfInspection === 'string'
                                ? item.verificationData.dateOfInspection
                                : new Date(item.verificationData.dateOfInspection).toISOString();

                        // Handle inspection reports
                        if (!labelMap[index]) {
                            labelMap[index] = { doc: [], date: dateKey };
                        }
                        labelMap[index].doc.push(item.verificationData.inspectionReportDoc);
                        labelMap[index].date = dateKey;
                    }
                });
                setChildInspectionReports(labelMap);
                // await fetchChildPdfUrls(documents); // Lazy load
            }
        } catch (error: unknown) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };
    const fetchFertInspectionsPdfs = async (label: string, items: Document[]) => {
        if (!accessToken) return;

        try {
            incrementLoading();
            const urls: string[] = [];

            for (const doc of items ?? []) {
                if (doc.url && doc.label) {
                    const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(doc.url)}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            'Content-Type': 'application/json',
                        },
                    });
                    if (!response.ok) {
                        throw new Error('Unauthorized or failed to fetch PDF');
                    }
                    const blob = await response.blob();
                    const fileUrl = window.URL.createObjectURL(blob);
                    urls.push(fileUrl);
                }
            }

            setFertInspecPdfUrls((prev) => ({ ...prev, [label]: urls }));
        } catch (error) {
            console.error('Error loading PDFs', error);
        } finally {
            decrementLoading();
        }
    };

    const getFertilizersInspectionUrls = async () => {
        try {
            incrementLoading();
            if (!session?.user.id || !applicationStatus.id) return;
            // const result = await findFertlizersInspectionsForApplication(applicationStatus.applicationId, accessToken);
            const result = applicationStatus.actionTaken.inspectionDocs;
            if (result && result.length > 0) {
                // result.forEach((item) => {
                //     if (item.label) {
                //         if (!labelMap[item.label]) {
                //             labelMap[item.label] = {} as Document;
                //         }
                //         labelMap[item.label] = item;
                //     }
                // });
                const groupedDocs = result.reduce((acc: Record<string, Document[]>, doc) => {
                    if (!doc.label) return acc;
                    if (!acc[doc.label]) acc[doc.label] = [];
                    acc[doc.label].push(doc);
                    return acc;
                }, {});

                setFertilizersInspectionsReports(groupedDocs);
                // await fetchFertInspecPdfUrls(result); // Lazy load
            }
        } catch (error: unknown) {
            handleApiError(error);
        } finally {
            decrementLoading();
        }
    };

    // const getFileName = () => {
    //     if (!application.application?.department) return;
    //     switch (application.application.department) {
    //         case Department.SEEDS:
    //             return (application.application.formData as SeedsFormDataType)?.licenseDoc?.name;
    //         case Department.FERTILIZERS:
    //             return (application.application.formData as FertilizerFormDataType)?.licenseDoc?.name;
    //         default:
    //             return;
    //     }
    // };

    const handleClose = () => {
        setOtpModalOpen(false);
        setRemarks('');
        setUpdateDocument(undefined);
        onUpdateApplicationStatus();
    };

    return (
        <>
            <div className="p-1 bg-gray-100 rounded-lg">
                {groupedDocs &&
                    Object.entries(groupedDocs).map(([label, docs], index) => (
                        <div
                            key={label}
                            className="w-full shadow-md bg-white pl-3 pr-3 opacity-100 border-b border-gray-200 last:border-b-0"
                        >
                            <Accordion
                                type="single"
                                collapsible
                                className="w-full p-3"
                                value={openAccordion}
                                onValueChange={setOpenAccordion}
                            >
                                <AccordionItem value={`${index}`}>
                                    <AccordionTrigger className="py-2">
                                        <div className="flex w-full items-center justify-between">
                                            <Text className="text-sm flex-1 pr-4">{label}</Text>
                                            {actions.includes(Action.VERIFY) &&
                                                applicationStatus.application?.applicationForm?.department !==
                                                Department.FERTILIZERS && (
                                                    <>
                                                        {docs && docs.every((doc) => doc.actions === Action.APPROVE) ? (
                                                            <div className="rounded-full bg-[linear-gradient(to_bottom,_#4BBA5C,_#008F83)] text-white w-8 h-8 flex items-center justify-center">
                                                                <FaCheck />
                                                            </div>
                                                        ) : docs.some((doc) => doc.actions === Action.REJECT) ? (
                                                            <div className="rounded-full bg-[linear-gradient(to_bottom,_#D10707,_#D10707)] text-white w-8 h-8 flex items-center justify-center">
                                                                <IoMdClose />
                                                            </div>
                                                        ) : (
                                                            <div className="rounded-full bg-[#E3E3E3] text-white w-8 h-8 flex items-center justify-center border border-[#C9C9C9]"></div>
                                                        )}
                                                    </>
                                                )}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="w-[100%] mt-4 flex flex-col items-center justify-center">
                                            {docs.map((doc, docIndex) => {
                                                if (!doc.label || !pdfUrls[doc.label]?.[docIndex]) return null;

                                                // Better & safer comparison (assuming user?.id is string)
                                                const hasCurrentStaffRemarked =
                                                    doc?.remarksList?.some(
                                                        (remark) => remark.id === userId // ← prefer staffId over id if available
                                                    ) ?? false;

                                                return (
                                                    <div key={docIndex} className="w-full mb-8">
                                                        <iframe
                                                            src={
                                                                pdfUrls[doc.label][docIndex] +
                                                                '#toolbar=0&navpanes=0&statusbar=0&scrollbar=0'
                                                            }
                                                            width="100%"
                                                            height="600px"
                                                            title={doc.name ?? 'Document'}
                                                            className="border border-gray-300 rounded"
                                                        />

                                                        {doc?.remarksList && doc.remarksList.length > 0 && (
                                                            <div className="mt-4 ml-4 text-[10px] leading-relaxed">
                                                                {doc.remarksList.map((remarkItem, index) => {
                                                                    const staffName = remarkItem.staffName || '';
                                                                    const designation = remarkItem.desgination || ''; // fixed typo: desgination → designation
                                                                    const district = remarkItem.district || '';
                                                                    const mandal = remarkItem.mandal || '';
                                                                    const encodedRemarks = remarkItem.remarks || '';
                                                                    const remarks = decodeRemarks(encodedRemarks);
                                                                    const division = remarkItem.division || '';

                                                                    return (
                                                                        <div key={remarkItem.id || index} className="mb-3">
                                                                            <span className="block font-semibold text-[#0B5F72] text-[14px]">
                                                                                {department !== Department.FERTILIZERS
                                                                                    ? level === Level.STATE
                                                                                        ? `Verified By: ${staffName}${designation ? `, ${designation}` : ''}`
                                                                                        : `Verified By: ${staffName}${designation ? `, ${designation}` : ''} (${mandal ? `${mandal}, ` : ''} ${district})`
                                                                                    : `Verified By: ${staffName}${designation ? `, ${designation}` : ''} (${mandal}, ${division}, ${district})`}
                                                                            </span>

                                                                            {remarks && (
                                                                                <span className="block text-slate-600 text-[12px] mt-1">
                                                                                    <span className="font-semibold">
                                                                                        Remarks:
                                                                                    </span>{' '}
                                                                                    {remarks}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}

                                                        {applicationStatus.status !== ApplicationStageStatus.COMPLETED &&
                                                            !hasCurrentStaffRemarked && (
                                                                <>
                                                                    {actions &&
                                                                        actions.length > 0 &&
                                                                        actions.includes(Action.VERIFY) &&
                                                                        !actions.includes(Action.CHILD_INSPECT) && (
                                                                            <div className="flex justify-end mb-2 items-center space-x-3">
                                                                                <Button
                                                                                    className="w-40 h-8 mr-5 mt-7 text-olms-primary-white bg-olms-secondary-red text-xs py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
                                                                                    onClick={() =>
                                                                                        handleRemarks(Action.REJECT, docs[0])
                                                                                    }
                                                                                >
                                                                                    <span className="flex-grow text-center">
                                                                                        Reject
                                                                                    </span>
                                                                                </Button>

                                                                                <Button
                                                                                    className="w-40 h-8 bg-olms-linear-gradient mt-7 text-white text-xs py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                                                                    onClick={() =>
                                                                                        handleRemarks(Action.VERIFY, docs[0])
                                                                                    }
                                                                                    style={{
                                                                                        background:
                                                                                            'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                                                                    }}
                                                                                >
                                                                                    <span className="flex-grow text-center">
                                                                                        Verified
                                                                                    </span>
                                                                                </Button>
                                                                                <Button
                                                                                    className="w-40 h-8 text-olms-primary-white bg-blue-500 text-xs mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
                                                                                    onClick={() =>
                                                                                        downloadFile(
                                                                                            pdfUrls[
                                                                                            docs[0].label as string
                                                                                            ]?.[0] || '',
                                                                                            `${docs[0].name}.pdf`
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    <FaDownload className="mr-2" />
                                                                                    <span className="flex-grow text-center">
                                                                                        Download
                                                                                    </span>
                                                                                </Button>
                                                                            </div>
                                                                        )}
                                                                </>
                                                            )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    ))}
                {(Object.entries(childInspectionReports).length > 0 ||
                    Object.entries(fertilizersInspectionsReports).length > 0) && (
                        <>
                            {applicationStatus.application?.applicationForm?.department === Department.FERTILIZERS &&
                                isDisabled(Action.FORWARD) ? (
                                <Text className="mt-6 mb-6 ml-4 font-semibold text-red-600">
                                    Please add Remarks to all the below inspection reports before forwarding the application
                                </Text>
                            ) : (
                                <Text className="mt-6 mb-6 ml-4 font-semibold">Inspection Report</Text>
                            )}
                        </>
                    )}

                {childInspectionReports ? (
                    Object.entries(childInspectionReports).map(([date, items], index) => (
                        <div
                            key={index}
                            className="w-full shadow-md bg-white pl-3 pr-3 opacity-100 border-b border-gray-200 last:border-b-0"
                        >
                            <Accordion
                                type="single"
                                collapsible
                                className="w-full p-3"
                                value={openAccordion}
                                onValueChange={setOpenAccordion}
                            >
                                <AccordionItem value={`child-${index}`}>
                                    <AccordionTrigger className="py-2">
                                        <div className="flex w-full justify-between mr-6 items-center">
                                            <Text className="text-sm">
                                                {items.doc.length > 0
                                                    ? `Inspection Report (${new Date(items.date).toLocaleDateString('en-US', {
                                                        month: 'long',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                    })})`
                                                    : 'unknown'}
                                            </Text>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-6 mt-4 flex flex-col items-center justify-center">
                                            <div className="w-full">
                                                <div className="flex justify-end mb-2 items-center space-x-3">
                                                    <Button
                                                        className="w-40 h-8 text-olms-primary-white bg-blue-500 text-xs py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
                                                        onClick={() =>
                                                            downloadFile(
                                                                childPdfUrls[date]?.[0] || '',
                                                                `${items.doc[0].name}.pdf`
                                                            )
                                                        }
                                                    >
                                                        <FaDownload className="mr-2" />
                                                        <span className="flex-grow text-center">Download</span>
                                                    </Button>
                                                </div>
                                                <iframe
                                                    key={index}
                                                    src={
                                                        (childPdfUrls[date]?.[0] || '') +
                                                        '#toolbar=0&navpanes=0&statusbar=0'
                                                    }
                                                    width="100%"
                                                    height="600px"
                                                    title={items?.doc[0]?.name}
                                                />
                                            </div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    ))
                ) : applicationStatus.application?.applicationForm?.department == Department.SEEDS ? (
                    <Text className="text-m text-center text-red-500">Inspection is Pending</Text>
                ) : (
                    ''
                )}
                {fertilizersInspectionsReports &&
                    Object.entries(fertilizersInspectionsReports).map(([label, docs], index) => (
                        <div
                            key={label}
                            className="w-full shadow-md bg-white pl-3 pr-3 opacity-100 border-b border-gray-200 last:border-b-0"
                        >
                            <Accordion
                                type="single"
                                collapsible
                                className="w-full p-3"
                                value={openAccordion}
                                onValueChange={setOpenAccordion}
                            >
                                <AccordionItem value={`inspect-${index}`}>
                                    <AccordionTrigger className="py-2">
                                        <div className="flex w-full items-center justify-between">
                                            <Text className="text-sm flex-1 pr-4">{label}</Text>
                                            {actions.includes(Action.VERIFY) && (
                                                <>
                                                    {docs && docs.every((doc) => doc.actions === Action.APPROVE) ? (
                                                        <div className="rounded-full bg-[linear-gradient(to_bottom,_#4BBA5C,_#008F83)] text-white w-8 h-8 flex items-center justify-center">
                                                            <FaCheck />
                                                        </div>
                                                    ) : docs.some((doc) => doc.actions === Action.REJECT) ? (
                                                        <div className="rounded-full bg-[linear-gradient(to_bottom,_#D10707,_#D10707)] text-white w-8 h-8 flex items-center justify-center">
                                                            <IoMdClose />
                                                        </div>
                                                    ) : (
                                                        <div className="rounded-full bg-[#E3E3E3] text-white w-8 h-8 flex items-center justify-center border border-[#C9C9C9]"></div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="w-[100%] mt-4 flex flex-col items-center justify-center">
                                            {docs.map((doc, docIndex) => {
                                                if (!doc.label || !fertInspecPdfUrls[doc.label]?.[docIndex]) return null;

                                                return (
                                                    <iframe
                                                        key={docIndex}
                                                        src={
                                                            fertInspecPdfUrls[doc.label]?.[docIndex] +
                                                            '#toolbar=0&navpanes=0&statusbar=0'
                                                        }
                                                        width="100%"
                                                        height="600px"
                                                        title={doc.name}
                                                    />
                                                );
                                            })}
                                        </div>

                                        {applicationStatus.status !== ApplicationStageStatus.COMPLETED && (
                                            <>
                                                {actions && actions.length > 0 && actions.includes(Action.VERIFY) && (
                                                    <div className="flex justify-end mb-2 items-center space-x-3">
                                                        {/* <Button
                                                            className="w-40 h-8 mr-5 mt-7 text-olms-primary-white bg-olms-secondary-red text-xs py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
                                                            onClick={() => handleRemarks(Action.REJECT, docs, docs.id)}
                                                        >
                                                            <span className="flex-grow text-center">Reject</span>
                                                        </Button> */}

                                                        <Button
                                                            className="w-40 h-8 bg-olms-linear-gradient mt-7 text-white text-xs py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                                            onClick={() => handleRemarks(Action.VERIFY, docs[0], docs[0].id)}
                                                            disabled={docs[0].actions === Action.APPROVE}
                                                            style={{
                                                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                                            }}
                                                        >
                                                            <span className="flex-grow text-center">Enter remarks</span>
                                                        </Button>
                                                        <Button
                                                            className="w-40 h-8 text-olms-primary-white bg-blue-500 text-xs mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center"
                                                            onClick={() =>
                                                                downloadFile(
                                                                    fertInspecPdfUrls[docs[0].label as string]?.[0] || '',
                                                                    `${docs[0].name}.pdf`
                                                                )
                                                            }
                                                        >
                                                            <FaDownload className="mr-2" />
                                                            <span className="flex-grow text-center">Download</span>
                                                        </Button>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    ))}
            </div>

            {actions &&
                applicationStatus.status === ApplicationStageStatus.COMPLETED &&
                (applicationStatus.actionTaken.status === StepStatus.APPROVED ||
                    applicationStatus.actionTaken.status === StepStatus.FORWARDED) &&
                applicationStatus.application?.status === FormStatus.APPROVED &&
                applicationStatus.application?.applicationForm?.type !== Type.RENEWAL &&
                previewUrl && (
                    <div>
                        <PreviewModal label={`Approved License`} onPreview={() => setLicenceDocModal(true)} />
                    </div>
                )}
            {actions &&
                applicationStatus.status === ApplicationStageStatus.COMPLETED &&
                (applicationStatus.actionTaken.status === StepStatus.APPROVED ||
                    applicationStatus.actionTaken.status === StepStatus.FORWARDED) && // approved application should visible for below roles
                applicationStatus.application?.status === FormStatus.APPROVED &&
                applicationStatus.application?.applicationForm?.type === Type.RENEWAL &&
                previewUrl && (
                    <div>
                        <PreviewModal
                            label={
                                applicationStatus.application.applicationForm.department === Department.SEEDS
                                    ? `Approved Form-C`
                                    : applicationStatus.application.applicationForm.department === Department.PESTICIDES
                                        ? `Approved Form-3`
                                        : `Approved Form`
                            }
                            onPreview={() => setLicenceDocModal(true)}
                        />
                    </div>
                )}

            {applicationStatus.application?.applicationForm?.department === Department.SEEDS &&
                (actions.includes(Action.FORWARD) || actions.includes(Action.APPROVE)) && (
                    (() => {
                        const val = getApprovalsValidation(applicationStatus);
                        if (val.isComplete) return null;
                        return (
                            <Text className="mt-6 mb-2 font-semibold text-red-600 italic">
                                * Please verify all the {val.hasUnverifiedAddress ? 'premises' : ''}
                                {val.hasUnverifiedAddress && val.hasUnverifiedCrop ? ' and ' : ''}
                                {val.hasUnverifiedCrop ? 'crops' : ''} in your jurisdiction in the "Approve(Premises/Varieties)" tab before forwarding/approving.
                            </Text>
                        );
                    })()
                )}

            {!(applicationStatus.status === ApplicationStageStatus.COMPLETED) && (
                <div className="flex justify-start mb-2 items-center w-full space-x-3">
                    {actions && actions.length > 0 && (
                        <>
                            {actions.includes(Action.CHILD_INSPECT) ? (
                                <Button
                                    type="button"
                                    onClick={() => handleSubmit(StepStatus.FORWARDED, Action.CHILD_INSPECT)}
                                    disabled={isDisabled(Action.FORWARD)}
                                    className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                    style={{
                                        background: `${'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)'}`,
                                    }}
                                >
                                    <span className="flex-grow text-center">Forward</span>
                                </Button>
                            ) : (
                                <>
                                    {actions.includes(Action.FORWARD) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.FORWARD)}
                                            onClick={() => handleVerify(StepStatus.FORWARDED)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.FORWARD}</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.RETURN) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.RETURN)}
                                            onClick={() => handleVerify(StepStatus.RETURNED)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #2F4859 0%, #2F4859 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.RETURN}</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.APPROVE) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.APPROVE)}
                                            onClick={() => handleVerify(StepStatus.APPROVED)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.APPROVE}</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.PREVIEW) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.PREVIEW)}
                                            onClick={() => handlePreview()}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">Preview</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.REJECT) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.REJECT)}
                                            onClick={() => handleVerify(StepStatus.REJECTED)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #D10707 0%, #D10707 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.REJECT}</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.RETURN_TO_MAO) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.RETURN_TO_MAO)}
                                            onClick={() => handleVerify(StepStatus.RETURN_TO_MAO)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #2F4859 0%, #2F4859 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.RETURN_TO_MAO}</span>
                                        </Button>
                                    )}
                                    {actions.includes(Action.RETURN_TO_APPLICANT) && (
                                        <Button
                                            type="button"
                                            disabled={isDisabled(Action.RETURN_TO_APPLICANT)}
                                            onClick={() => handleVerify(StepStatus.RETURN_TO_APPLICANT)}
                                            className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                            style={{
                                                background: `${'linear-gradient(207deg, #2F4859 0%, #2F4859 100%)'}`,
                                            }}
                                        >
                                            <span className="flex-grow text-center">{Action.RETURN_TO_APPLICANT}</span>
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        onClick={downloadAllFiles}
                                        className={`w-40 h-10 text-olms-primary-white bg-blue-500 text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none flex justify-between items-center`}
                                    >
                                        <FaDownload className="mr-2" />
                                        <span className="flex-grow text-center">Download All</span>
                                    </Button>
                                </>
                            )}
                        </>
                    )}
                </div>
            )}

            <RemarksModal
                modalKey={currentModalKey}
                department={applicationStatus.application?.applicationForm?.department}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setIsInspectionRemarks(false);
                    // Other resets...
                }}
                onSubmit={handleUpdate}
                isFertilizerInspection={isInspectionRemarks}
            />

            <StaffConfirmOptModal
                isOpen={isOtpModalOpen}
                onClose={handleClose}
                mobileNumber={session?.user.phoneNumber}
                applicationId={applicationStatus.id}
                accessToken={accessToken}
                stopRoute={true}
                document={updateDocument}
                remarks={updateRemarks}
                onSafeClose={() => setOtpModalOpen(false)}
            />

            {licenseDocModal && (
                <LicenseDoc
                    isOpen={licenseDocModal}
                    onClose={() => setLicenceDocModal(false)}
                    fileName={previewUrl || ''}
                />
            )}
            {isPreviewModalOpen && (
                <OlmsBeforePreviewBytes
                    isOpen={isPreviewModalOpen}
                    onClose={() => setPreviewModalOpen(false)}
                    pdfBytes={fileBytes}
                />
            )}
        </>
    );
}
