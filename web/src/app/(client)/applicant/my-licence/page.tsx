'use client';
import { Heading, Text } from '@/components/ui/typography';
import { SearchBar } from '@/components/ui/searchbar';
import { Card, CardHeader, CardFooter, CardContent } from '@/components/ui/card';
import { AlignJustify } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';
import { deleteApplicationByID, findLatestRenewalApplicationByLicenseId } from '@/actions/application/application';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { redirect } from 'next/navigation';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { useRouter } from 'next/navigation';
import { findAllForms } from '@/actions/applicant/myLicense';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createAmendment, createAmendmentForLegacy, findAllInProgressAmendment } from '@/actions/amendment/amendment';
import OlmsFormBPreviewModal from '@/components/olmsFormBPreview';
import Image from 'next/image';
import { Category } from '@/sharedutilities/enum/category';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import LegacyLicenseSearchModal from './fertilizer-legacy-mapping/LegacyLicenseSearchModal';
import { useShowErrorToast } from '@/components/shared/toasts';
import OlmsRemarksModal from '@/components/utils/olmsRemarks';
import { findApplicationByID } from '@/actions/application/application';
import { FiAlertTriangle } from 'react-icons/fi';
import { FertilizersWholesaleFormData, WholeSaleLicenseType } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { useLoading } from '@/hooks/use-loading';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { FertilizersRetailFormData, UnifiedLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { createRenewal, findLastUpdatedAmendment, findLastUpdatedRenewal } from '@/actions/renewal/seeds/seedsRenewal';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { findLicenseByID } from '@/actions/license/license';


const cardHeaderClass = 'flex justify-between w-full relative';
const cardTextClass = 'font-bold text-12px leading-[24px] text-black opacity-100';
const cardFooterButtonClass = 'flex items-center gap-2 font-medium';
const buttonGreenClass = 'border border-[#4BBA5C] text-[#4BBA5C] rounded-md';
const buttonRedClass = 'border border-[#FF4B4B] text-[#FF4B4B] rounded-md';
const buttonGradientClass = 'bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white rounded-[5px] ml-auto';
const cardContentTextClass = 'grid grid-cols-2';
const popoverButtonClass =
    'absolute top-[-10px] right-[-10px] w-8 h-8 mt-0 text-gray-500 shadow-none hover:text-gray-700 font-bold';
const baseButtonClass = 'px-4 py-2 text-left hover:bg-gray-100 shadow-none';

export default function MyLicence() {
    const [searchQuery, setSearchQuery] = useState('');
    const [forms, setForms] = useState<Form[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedForm, setSelectedForm] = useState<Form | null>(null);
    const { data: session } = useSession();
    const accessToken = session?.accessToken as string;
    const router = useRouter();
    const handleApiError = useApiErrorHandler();
    const [showDialog, setShowDialog] = useState(false);
    const [nextAction, setNextAction] = useState(false);
    const [pendingSearchParams, setPendingSearchParams] = useState<ApplicationFormSearchParams | null>(null);
    const [pendingForm, setPendingForm] = useState<Form | null>(null);
    const [licenseNumber, setLicenseNumber] = useState<string | null>(null);
    const [isFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);
    const { showErrorToast } = useShowErrorToast();
    const [selectedRemark, setSelectedRemark] = useState<{ remarks: string; status: string } | null>(null);
    const [isRemarksOpen, setIsRemarksOpen] = useState(false);
    const { showLoading, hideLoading } = useLoading();
    const [activeTab, setActiveTab] = useState<Department | 'ALL'>('ALL');
    const [draft, setDraft] = useState(false);
    const [draftData, setDraftData] = useState<Application[]>([]);
    const [selectedFirmType, setSelectedFirmType] = useState<string | null>(null);
    const [currentForm, setCurrentForm] = useState<Form | null>(null);
    const [formCAvailability, setFormCAvailability] = useState<{ [key: string]: boolean }>({});

    const [renewalDraft, setRenewalDraft] = useState(false);
    const [amendmentDraft, setAmendmentDraft] = useState(false);
    const [amendmentRenewalDraftData, setAmendmentRenewalDraftData] = useState<Application>();

    // Extract unique firm types from draft data
    // This function processes the response1 array from findAllInProgressAmendment
    // and extracts all unique firmType values from the amendmentData
    const getUniqueFirmTypes = (draftData: Application[]): string[] => {
        const firmTypes = new Set<string>();
        draftData.forEach((draft) => {
            if (draft.amendmentData && typeof draft.amendmentData === 'object') {
                const amendmentData = draft.amendmentData as any;
                if (amendmentData.firmType) {
                    // Handle both array and single string firmType values
                    if (Array.isArray(amendmentData.firmType)) {
                        amendmentData.firmType.forEach((type: string) => firmTypes.add(type));
                    } else {
                        firmTypes.add(amendmentData.firmType);
                    }
                }
            }
        });
        return Array.from(firmTypes);
    };

    // Handle firm type selection (single selection)
    const handleFirmTypeSelection = (firmType: string) => {
        setSelectedFirmType(firmType);
    };

    // Handle Create New button click
    const handleCreateNew = async () => {
        if (!currentForm || !session?.accessToken) {
            console.error('Missing form data or access token');
            return;
        }

        try {
            showLoading();

            const formString = encodeURIComponent(JSON.stringify(currentForm));
            const applicationFormSearchParams = {
                department: currentForm.department,
                level: currentForm.level,
                category: currentForm.category,
                subCategory: currentForm.subCategory,
                type: Type.AMMENDMENT,
                applicantId: session.user.id,
                licenseId: currentForm.id,
            };

            let response;
            if (currentForm.isLegacy) {
                response = await createAmendmentForLegacy(applicationFormSearchParams, accessToken);
            } else {
                response = await createAmendment(applicationFormSearchParams, accessToken);
            }

            // Navigate based on department
            if (currentForm.department == Department.SEEDS) {
                router.push(`/applicant/seeds/applicant-form/amendment?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`);
            }
            if (currentForm.department === Department.PESTICIDES) {
                if (currentForm.category === Category.MARKETING) {
                    router.push(
                        `/applicant/pesticides/applicant-form/amendment/marketing?applicationId=${response.id}&form=${formString}`
                    );
                } else {
                    router.push(`/applicant/pesticides/applicant-form/amendment?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`);
                }
            }
            if (currentForm.department === Department.FERTILIZERS) {
                router.push(`/applicant/fertilizers/amendments?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`);
            }

            setDraft(false);
            setSelectedFirmType(null);
            setCurrentForm(null);
        } catch (error) {
            console.error('Error creating new amendment:', error);
            showErrorToast('Failed to create new amendment');
        } finally {
            hideLoading();
        }
    };

    // Handle Continue button click
    const handleContinue = () => {
        console.log('Continue button clicked with selected firm type:', selectedFirmType);

        if (!selectedFirmType || !currentForm) {
            console.error('No firm type selected or form data missing');
            return;
        }

        // Find the selected amendment based on the selected firm type
        const selectedAmendment = draftData.find((draft) => {
            if (draft.amendmentData && typeof draft.amendmentData === 'object') {
                const amendmentData = draft.amendmentData as any;
                if (amendmentData.firmType) {
                    if (Array.isArray(amendmentData.firmType)) {
                        return amendmentData.firmType.includes(selectedFirmType);
                    } else {
                        return amendmentData.firmType === selectedFirmType;
                    }
                }
            }
            return false;
        });

        if (!selectedAmendment) {
            console.error('Selected amendment not found');
            showErrorToast('Selected amendment not found');
            return;
        }

        // Store the selected amendment data in sessionStorage to avoid URL length issues
        if (currentForm.department !== Department.SEEDS) {
            const storageKey = `selectedAmendment_${selectedAmendment.id}`;
            sessionStorage.setItem(storageKey, JSON.stringify(selectedAmendment));

            // Store a flag to indicate this is from selected amendment
            sessionStorage.setItem('isFromSelectedAmendment', 'true');
            sessionStorage.setItem('selectedAmendmentId', selectedAmendment.id || '');
        }
        const formString = encodeURIComponent(JSON.stringify(currentForm));

        // Navigate based on department and category
        if (currentForm.department === Department.PESTICIDES) {
            if (currentForm.category === Category.MARKETING) {
                router.push(
                    `/applicant/pesticides/applicant-form/amendment/marketing?applicationId=${selectedAmendment.id}&form=${formString}`
                );
            } else {
                router.push(
                    `/applicant/pesticides/applicant-form/amendment?applicationId=${selectedAmendment.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`
                );
            }
        } else if (currentForm.department === Department.SEEDS) {
            router.push(`/applicant/seeds/applicant-form/amendment?applicationId=${selectedAmendment.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`);
        } else if (currentForm.department === Department.FERTILIZERS) {
            router.push(`/applicant/fertilizers/amendments?applicationId=${selectedAmendment.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(currentForm).isCancellationOnly}`);
        }

        setDraft(false);
        setSelectedFirmType(null);
        setCurrentForm(null);
    };

    const handleDelete = (form: Form) => {
        setSelectedForm(form);
        setIsDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (selectedForm && session?.accessToken) {
            await deleteApplicationByID(selectedForm.id, session.accessToken);
            setForms((prevForms) => prevForms.filter((form) => form.id !== selectedForm.id));
        }
        setIsDialogOpen(false);
    };
    const cancelDelete = () => {
        setIsDialogOpen(false);
        setSelectedForm(null);
    };

    const confirmOk = () => {
        setNextAction(true);
        setShowDialog(false);
    };

    const cancelRenewalDialoge = () => {
        setShowDialog(false);
    };
    useEffect(() => {
        const handleNext = async () => {
            try {
                showLoading();
                if (nextAction && pendingSearchParams && pendingForm) {
                    let response;
                    if (pendingSearchParams.department === Department.FERTILIZERS && pendingSearchParams.isLegacy) {
                        response = await createAmendmentForLegacy(pendingSearchParams, accessToken);
                    } else {
                        response = await createAmendment(pendingSearchParams, accessToken);
                    }
                    if (response.department === Department.FERTILIZERS) {
                        if (pendingSearchParams.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                            router.push(
                                `/applicant/fertilizers/renewals/manufacturingFRenewal/${response.id}?isLegacy=${pendingSearchParams.isLegacy}`
                            );
                        } else if (pendingSearchParams.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                            router.push(`/applicant/fertilizers/renewals/manufacturingA2Renewal/${response.id}`);
                        } else if (pendingSearchParams.category === Category.RETAIL) {
                            router.push(`/applicant/fertilizers/renewals/retail/${response.id}`);
                        } else if (pendingSearchParams.category === Category.WHOLESALE) {
                            router.push(`/applicant/fertilizers/renewals/wholesale/${response.id}`);
                        }
                    } else {
                        router.push(
                            `/applicant/pesticides/applicant-form/renewal?id=${response.id}&licenseId=${pendingForm.id}&level=${pendingForm.level}&category=${pendingForm.category}&subCategory=${pendingForm.subCategory}`
                        );
                    }
                }
            } catch (error: Error | any) {
                showErrorToast(error.message);
            } finally {
                hideLoading();
            }
        };
        handleNext();
    }, [nextAction]);

    const handleResume = (form: Form) => {
        if (form.department === Department.SEEDS) {
            if (form.level === Level.DISTRICT) {
                redirect(`/applicant/seeds/applicant-form/district/${form.id}`);
            } else if (form.level === Level.STATE) {
                if (form.subCategory === SubCategory.NOTIFIED) {
                    redirect(`/applicant/seeds/applicant-form/state/notified/${form.id}`);
                } else if (form.subCategory === SubCategory.NON_NOTIFIED) {
                    redirect(`/applicant/seeds/applicant-form/state/non-notified/${form.id}`);
                } else {
                    redirect(`/applicant/seeds/applicant-form/state/both/${form.id}`);
                }
            }
        } else if (form.department === Department.PESTICIDES) {
            if (form.type === FormType.LEGACY) {
                redirect(
                    `/applicant/legacy/pesticides/${form.id}?completed=${(form.status as FormStatus) === FormStatus.COMPLETED ? true : false}`
                );
            } else if (form.level === Level.STATE) {
                if (form.type === FormType.APPLICATION) {
                    if (form.subCategory === SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS) {
                        redirect(`/applicant/pesticides/applicant-form/manufacturing/formulations/${form.id}`);
                    } else if (form.subCategory === SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS) {
                        redirect(`/applicant/pesticides/applicant-form/manufacturing/technicals/${form.id}`);
                    } else if (form.subCategory === SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS) {
                        redirect(`/applicant/pesticides/applicant-form/manufacturing/formulations-and-technicals/${form.id}`);
                    } else if (form.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
                        redirect(`/applicant/pesticides/applicant-form/marketing/own-products-ap/${form.id}`);
                    } else if (form.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
                        redirect(`/applicant/pesticides/applicant-form/marketing/own-products-other/${form.id}`);
                    } else if (form.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
                        redirect(`/applicant/pesticides/applicant-form/marketing/own-and-comarketing/${form.id}`);
                    } else if (form.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
                        redirect(`/applicant/pesticides/applicant-form/marketing/own-products-marketing-by-others/${form.id}`);
                    } else if (form.subCategory === SubCategory.LEAVE_LICENSE) {
                        redirect(`/applicant/pesticides/applicant-form/manufacturing/leave-license/${form.id}`);
                    } else if (form.subCategory === SubCategory.NOC_FORM_B) {
                        redirect(`/applicant/pesticides/applicant-form/manufacturing/noc/${form.id}`);
                    } else if (form.category === Category.BIO_PESTICIDES) {
                        redirect(`/applicant/pesticides/applicant-form/bioPesticides/${form.id}`);
                    } else if (form.category === Category.PCO) {
                        redirect(`/applicant/pesticides/applicant-form/pco/${form.id}`);
                    }
                }
            } else {
                if (form.category === Category.INSECTICIDE_LICENSE) {
                    redirect(`/applicant/pesticides/applicant-form/insecticide-license/${form.id}`);
                } else if (form.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                    redirect(`/applicant/pesticides/applicant-form/commercial-pco-non-fumigation-license/${form.id}`);
                }
            }
        } else if (form.department === Department.FERTILIZERS) {
            {
                if (form.category === Category.MANUFACTURING) {
                    if (form.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                        if (form.type === FormType.LEGACY) {
                            router.push(`/applicant/fertilizers/legacy-mapping/manufacturing/manufacturing-F/${form.id}`);
                        } else {
                            router.push(`/applicant/fertilizers/applicant-form/manufacturing/F-License/${form.id}`);
                        }
                    } else {
                        if (form.type === FormType.LEGACY) {
                            router.push(`/applicant/fertilizers/legacy-mapping/manufacturing/Manufacturing-A2/${form.id}`);
                        } else {
                            router.push(`/applicant/fertilizers/applicant-form/manufacturing/A2-License/${form.id}`);
                        }
                    }
                } else {
                    if (form.category === Category.WHOLESALE) {
                        if (form.type === FormType.LEGACY) {
                            router.push(`/applicant/fertilizers/legacy-mapping/wholesale/${form.id}`);
                        } else {
                            router.push(`/applicant/fertilizers/applicant-form/wholesaleMarketing/${form.id}`);
                        }
                    } else if (form.category === Category.RETAIL) {
                        if (form.type === FormType.LEGACY) {
                            router.push(`/applicant/fertilizers/legacy-mapping/retail/${form.id}`);
                        } else {
                            router.push(`/applicant/fertilizers/applicant-form/retail-marketing/${form.id}`);
                        }
                    }
                }
            }
        }
    };

    const handleAmendment = async (form: Form) => {
        const formString = encodeURIComponent(JSON.stringify(form));
        if (!session) {
            return;
        }
        console.log(':Form', form);
        const applicationFormSearchParams = {
            department: form.department,
            level: form.level,
            category: form.category,
            subCategory: form.category !== Category.RETAIL ? form.subCategory : undefined,
            type: Type.AMMENDMENT,
            applicantId: session.user.id,
            licenseId: form.id,
        };

        if (form.department === Department.PESTICIDES || form.department === Department.SEEDS) {
            try {
                showLoading();
                let response;
                const allAmendments = await findAllInProgressAmendment(applicationFormSearchParams.licenseId);
                // Filter to only include items that have amendment data (not null/undefined)
                const response1 = allAmendments.filter((item: any) => item.amendmentData != null);

                if (response1.length === 0) {
                    if (form.isLegacy) {
                        response = await createAmendmentForLegacy(applicationFormSearchParams, accessToken);
                    } else {
                        response = await createAmendment(applicationFormSearchParams, accessToken);
                    }

                    if (form.department === Department.SEEDS) {
                        router.push(`/applicant/seeds/applicant-form/amendment?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(form).isCancellationOnly}`);
                    } else if (form.department === Department.PESTICIDES) {
                        if (form.status !== FormStatus.IN_PROGRESS) {
                            if (form.category === Category.MARKETING) {
                                router.push(
                                    `/applicant/pesticides/applicant-form/amendment/marketing?applicationId=${response.id}&form=${formString}`
                                );
                            } else {
                                router.push(
                                    `/applicant/pesticides/applicant-form/amendment?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(form).isCancellationOnly}`
                                );
                            }
                        } else {
                            if (form.category === Category.MARKETING) {
                                router.push(
                                    `/applicant/pesticides/applicant-form/amendment/marketing?applicationId=${form.id}&form=${formString}`
                                );
                            } else {
                                router.push(
                                    `/applicant/pesticides/applicant-form/amendment?applicationId=${form.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(form).isCancellationOnly}`
                                );
                            }
                        }
                    }
                } else {
                    setDraftData(response1 as unknown as Application[]);
                    setCurrentForm(form);
                    setDraft(true);
                }
            } catch (error) {
                console.error('Amendment error:', error);
                showErrorToast('Failed to process amendment');
            } finally {
                hideLoading();
            }
        } else if (form.department === Department.FERTILIZERS) {
            try {
                showLoading();
                let response;
                response = await findLastUpdatedAmendment(applicationFormSearchParams.licenseId);
                if (response) {
                    setAmendmentRenewalDraftData(response as unknown as Application);
                    setPendingSearchParams(applicationFormSearchParams);
                    setPendingForm(form);
                    setAmendmentDraft(true);
                } else {
                    if (form.isLegacy) {
                        response = await createAmendmentForLegacy(applicationFormSearchParams, accessToken);
                    } else {
                        response = await createAmendment(applicationFormSearchParams, accessToken);
                    }
                    router.push(`/applicant/fertilizers/amendments?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(form).isCancellationOnly}`);
                }
            } catch (error) {
                showErrorToast('Failed to create amendment');
            } finally {
                hideLoading();
            }
        }
    };

    const handleRenewal = async (form: Form) => {
        if (!session) {
            return;
        }
        console.log('applicationFormSearchParams', form);
        const applicationFormSearchParams = {
            department: form.department,
            level: form.level,
            category: form.category,
            subCategory: form.category === 'RETAIL' ? undefined : form.subCategory,
            type: Type.RENEWAL,
            applicantId: session.user.id,
            licenseId: form.id,
            isLegacy: form.isLegacy,
        };
        try {
            showLoading();
            let response;
            if (form.department == Department.SEEDS) {
                response = await createRenewal(applicationFormSearchParams, accessToken);
                router.push(
                    `/applicant/seeds/applicant-form/renewal?id=${response.id}&licenseId=${form.id}&level=${form.level}&isLegacy=${form.isLegacy}`
                );
            }
            if (form.department === Department.PESTICIDES) {
                response = await findLastUpdatedRenewal(applicationFormSearchParams.licenseId);
                if (response) {
                    router.push(
                        `/applicant/pesticides/applicant-form/renewal?id=${response.id}&licenseId=${response.id}&level=${form.level}&category=${form.category}&subCategory=${form.subCategory}`
                    );
                } else {
                    setPendingSearchParams(applicationFormSearchParams);
                    setPendingForm(form);
                    setShowDialog(true);
                    setLicenseNumber(form.id);
                }
            }
            if (form.department === Department.FERTILIZERS) {
                response = await findLastUpdatedRenewal(applicationFormSearchParams.licenseId);
                if (response) {
                    console.log('response*****', response);
                    setAmendmentRenewalDraftData(response as unknown as Application);
                    setRenewalDraft(true);
                    setPendingSearchParams(applicationFormSearchParams);
                    setPendingForm(form);
                    setLicenseNumber(form.number);
                    // if (form.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                    //     router.push(
                    //         `/applicant/fertilizers/renewals/manufacturingFRenewal/${response.id}?isLegacy=${form.isLegacy}`
                    //     );
                    // } else if (form.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                    //     router.push(`/applicant/fertilizers/renewals/manufacturingA2Renewal/${response.id}`);
                    // } else if (form.category === Category.RETAIL) {
                    //     router.push(`/applicant/fertilizers/renewals/retail/${response.id}`);
                    // } else if (form.category === Category.WHOLESALE) {
                    //     router.push(`/applicant/fertilizers/renewals/wholesale/${response.id}`);
                    // }
                } else {
                    setPendingSearchParams(applicationFormSearchParams);
                    setPendingForm(form);
                    setLicenseNumber(form.number);
                    confirmOk();
                }
            }
        } catch (error) {
            console.error('Amendment error:', error);
            // optionally show a toast or alert
        } finally {
            hideLoading();
        }
    };

    const handleRenewalDelete = async (application: Application) => {
        try {
            showLoading();
            const deleteApp = await deleteApplicationByID(application.id ?? '', accessToken);
            if (deleteApp?.isDeleted) {
                confirmOk();
            }
        } catch (error: unknown) {
            console.log('error', error);
        } finally {
            hideLoading();
        }
    };
    const handleAmendmentDelete = async (application: Application) => {
        try {
            showLoading();
            const deleteApp = await deleteApplicationByID(application.id ?? '', accessToken);
            if (deleteApp?.isDeleted) {
                if (!pendingForm || !pendingSearchParams) return;
                const formString = encodeURIComponent(JSON.stringify(pendingForm));
                let response;
                if (pendingForm.isLegacy) {
                    response = await createAmendmentForLegacy(pendingSearchParams, accessToken);
                } else {
                    response = await createAmendment(pendingSearchParams, accessToken);
                }
                router.push(`/applicant/fertilizers/amendments?applicationId=${response.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(pendingForm).isCancellationOnly}`);
            }
        } catch (error: unknown) {
            console.log('error', error);
        } finally {
            hideLoading();
        }
    };

    const handleRenewalContinue = (application: Application) => {
        if (!pendingForm) return;
        if (pendingForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            router.push(
                `/applicant/fertilizers/renewals/manufacturingFRenewal/${application.id}?isLegacy=${pendingForm.isLegacy}`
            );
        } else if (pendingForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            router.push(`/applicant/fertilizers/renewals/manufacturingA2Renewal/${application.id}`);
        } else if (pendingForm.category === Category.RETAIL) {
            router.push(`/applicant/fertilizers/renewals/retail/${application.id}`);
        } else if (pendingForm.category === Category.WHOLESALE) {
            router.push(`/applicant/fertilizers/renewals/wholesale/${application.id}`);
        }
    };

    const handleAmendmentContinue = (application: Application) => {
        if (!pendingForm) return;
        const formString = encodeURIComponent(JSON.stringify(pendingForm));
        router.push(`/applicant/fertilizers/amendments?applicationId=${application.id}&form=${formString}&isCancellationOnly=${getLicenseActionState(pendingForm).isCancellationOnly}`);
    };

    // useEffect(() => {
    //     if (!accessToken) return;

    //     getApplications();
    // }, []);

    // const getApplications = async () => {
    //     if (!accessToken || !session?.user?.id) return;
    //     try {
    //         showLoading();
    //         const forms: Form[] = await findAllForms(session.user.id, accessToken);
    //         console.log('forms', forms);
    //         setForms(forms);
    //     } catch (error) {
    //         handleApiError(error);
    //     } finally {
    //         hideLoading();
    //     }
    // };

    const SUB_CATEGORY_MAPPING: { [key: string]: string } = {
        DISTRICT: 'DISTRICT',
        NOTIFIED: 'NOTIFIED',
        NON_NOTIFIED: 'NON-NOTIFIED',
        BOTH: 'BOTH',
        OWN_PRODUCTS_WITH_IN_AP: 'WITHIN AP',
        OWN_PRODUCTS_OTHER_THAN_AP: 'OTHER THAN AP',
        OWN_PRODUCTS_AND_CO_MARKETING: 'OWN AND CO-MARKETING PRODUCTS',
        OWN_PRODUCTS_MARKETING_BY_OTHERS: 'OWN PRODUCTS AND OTHER MARKETERS',
        COMMERCIAL_PCO_FUMIGATION: 'COMMERCIAL PCO FUMIGATION',
        BIO_PESTICIDES: 'BIO-PESTICIDES',
        MANUFACTURING_PESTICIDE_FORMULATIONS: 'FORMULATIONS',
        MANUFACTURING_PESTICIDE_TECHNICALS: 'TECHNICALS',
        BOTH_FORMULATIONS_AND_TECHNICALS: 'BOTH FORMULATIONS AND TECHNICALS',
        LEAVE_LICENSE: 'LEAVE LICENSE',
        NOC_FORM_B: 'NOC FORM B',
        MANUFACTURING_F_LICENSE: 'MANUFACTURING F LICENSE',
        MANUFACTURING_A2_LICENSE: 'MANUFACTURING A2 LICENSE',
        COMMERCIAL_PCO_NON_FUMIGATION: 'COMMERCIAL PCO NON FUMIGATION',
        INSECTICIDE_LICENSE: 'INSECTICIDE LICENSE',
    };

    const STATUS_MAPPING: { [key: string]: string } = {
        ACCEPTED: 'ACCEPTED',
        PENDING: 'PENDING',
        APPROVED: 'APPROVED',
        REJECTED: 'REJECTED',
        SUBMITTED: 'SUBMITTED',
        IN_PROGRESS: 'IN PROGRESS',
        COMPLETED: 'COMPLETED',
        RETURNED: 'RETURNED',
    };

    const filteredLicenses = forms
        ?.filter((form: Form) => {
            const lowerSearch = searchQuery?.toLowerCase();
            const companyName = form.companyName ?? '';
            const lastUpdate = form.lastUpdatedDate ? new Date(form.lastUpdatedDate).toLocaleDateString() : '';
            const category =
                form.department === 'SEEDS'
                    ? `${form.department} (${form.level})`
                    : form.department === 'FERTILIZERS'
                        ? `${form.department} ${form.category?.replaceAll('_', ' ')}`
                        : `${form.department} ${form.category?.replaceAll('_', ' ')} (${form.level})`;
            const subCategory = form.subCategory
                ? SUB_CATEGORY_MAPPING[form.subCategory] ||
                (form.category === Category.WHOLESALE || form.category === Category.RETAIL
                    ? form.subCategory.includes(WholeSaleLicenseType.DISTRICT_LEVEL) ||
                        form.subCategory.includes(WholeSaleLicenseType.DIVISION_LEVEL) ||
                        form.subCategory.includes(WholeSaleLicenseType.WHOLESALE_DISTRICT) ||
                        form.subCategory.includes(WholeSaleLicenseType.STATE_LEVEL)
                        ? form.subCategory
                        : 'Unknown Category'
                    : 'Unknown Category')
                : 'N/A';
            const status = form.isCancellationOfLicense
                ? 'Cancelled'
                : form.status
                    ? STATUS_MAPPING[form.status] || 'Unknown Category'
                    : 'N/A';
            const rawStatus = form.status || '';

            return (
                (activeTab === 'ALL' || form.department === activeTab) &&
                (form.number?.toLowerCase().includes(lowerSearch) ||
                    form.department?.toLowerCase().includes(lowerSearch) ||
                    rawStatus.toLowerCase().includes(lowerSearch) ||
                    status.toLowerCase().includes(lowerSearch) ||
                    companyName.toLowerCase().includes(lowerSearch) ||
                    lastUpdate.toLowerCase().includes(lowerSearch) ||
                    category.toLowerCase().includes(lowerSearch) ||
                    subCategory.toLowerCase().includes(lowerSearch))
            );
        }).filter((form) => {
            if (!form.category || form.category.trim() === '') {
                return false;
            }
            return true;
        })
        .sort((a, b) => {
            const dateA = a.lastUpdatedDate ? new Date(a.lastUpdatedDate).getTime() : 0;
            const dateB = b.lastUpdatedDate ? new Date(b.lastUpdatedDate).getTime() : 0;
            return dateB - dateA;
        });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedLicenseId, setSelectedLicenseId] = useState<string | null>(null);
    const [isFormCModalOpen, setIsFormCModalOpen] = useState(false);
    const [selectedFormCLicenseId, setSelectedFormCLicenseId] = useState<string | null>(null);

    const handleFormBPreview = async (id: string, type: FormType): Promise<void> => {
        if (type === FormType.LICENSE || type === FormType.APPLICATION) {
            setSelectedLicenseId(id);
            setIsModalOpen(true);
        }
    };

    const handleFormCPreview = async (id: string, type: FormType): Promise<void> => {
        if (type === FormType.LICENSE || type === FormType.APPLICATION) {
            setSelectedFormCLicenseId(id);
            setIsFormCModalOpen(true);
        }
    };
    const isFormCAvailable = async (id: string): Promise<boolean> => {
        try {
            const application = await findLatestRenewalApplicationByLicenseId(id);
            const renewalData = application?.renewalData as unknown as SeedsRenewalApplication;

            // if (!renewalData) {
            //     return false;
            // }

            const renewalUrl = renewalData?.snapShot?.url;
            if (renewalUrl) {
                return true;
            }
            const license = await findLicenseByID(id);
            const licenseData = JSON.parse(JSON.stringify(license?.licenseData));

            const licenseUrl = licenseData?.snapShot?.url;
            if (licenseUrl && (licenseUrl.toLowerCase().includes('formc') || licenseData?.snapShot?.name === 'signed_formC_document')) {
                return true;
            }

            return false;
        } catch (error) {
            showErrorToast('Failed to check Form-C availability.');
            return false;
        }
    };
    useEffect(() => {
        if (!accessToken || !session?.user?.id) return;

        const fetchApplicationsAndFormCAvailability = async () => {
            try {
                showLoading();
                const forms: Form[] = await findAllForms(session.user.id, accessToken);
                setForms(forms);
                console.log('forms', forms);

                // Pre-fetch Form-C availability only for eligible Seeds forms (APPROVED status)
                const eligibleForms = forms.filter(
                    (form) => form.department === Department.SEEDS && form.status === FormStatus.APPROVED
                );
                const availability: { [key: string]: boolean } = { ...formCAvailability };
                await Promise.all(
                    eligibleForms.map(async (form) => {
                        availability[form.id] = await isFormCAvailable(form.id);
                    })
                );
                setFormCAvailability(availability);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };

        fetchApplicationsAndFormCAvailability();
    }, [accessToken, session?.user?.id]);

    const handleDisabled = (form: Form): boolean => {
        const currentDate = new Date();

        // If validity date doesn't exist, form is enabled (not disabled)
        if (!form.validity) {
            return false;
        }

        // Calculate the difference in years between current date and validity date
        const yearsDiff = currentDate.getFullYear() - form.validity.getFullYear();

        // Requirement 3: Enable if current date is more than 5 years after validity date
        if (yearsDiff > 5) {
            return false;
        }

        // Requirement 1 & 2: Disable if status is SUBMITTED or APPROVED and
        // either validity exists or years difference is exactly 5 years
        if ((form.status === 'SUBMITTED' || form.status === 'APPROVED') && (yearsDiff === 5 || form.validity)) {
            return true;
        }

        // Default case: enable the form
        return false;
    };

    const getStatusColor = (
        status?: string,
        isCancellationOfLicense?: boolean
    ): string => {
    
        // If cancellation of license → always red
        if (isCancellationOfLicense) {
            return '#F44336'; // Red
        }
    
        switch (status) {
            case 'APPROVED':
                return '#4CAF50'; // Green - Success
    
            case 'REJECTED':
            case 'RETURNED':
                return '#F44336'; // Red - Negative
    
            case 'SUBMITTED':
                return '#000000'; // Black - In process
    
            case 'IN_PROGRESS':
                return '#FFC107'; // Orange - Ongoing
    
            default:
                return '#000000'; // Black - Default
        }
    };
    

    const handleRemarks = async (form: Form) => {
        if (!(form.status === 'REJECTED' || form.status === 'RETURNED')) {
            console.log('status is not rejected or returned', form.status);
            return;
        }
        try {
            showLoading();
            const application = await findApplicationByID(form.id, accessToken);
            const formData = JSON.parse(JSON.stringify(application.formData));
            const status = JSON.parse(JSON.stringify(application.status));
            const remarks = formData.remarks;
            setSelectedRemark({ remarks: remarks, status: status });
            setIsRemarksOpen(true);
        } catch (error) {
            console.error('Error checking payment status:', error);
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleTracker = (form: Form) => {
        router.push(`/applicant/my-licence/tracker?applicationId=${form.id}&&licenseNo=${form.number}`);
    };

    const disallowedCategories = [
        Category.MANUFACTURING,
        Category.MARKETING,
        Category.WHOLESALE,
        Category.BIO_PESTICIDES,
        Category.INSECTICIDE_LICENSE,
        Category.PESTICIDE_HOUSEHOLD,
        Category.RETAIL,
    ];

    const getSubCategoryName = (amendmentRenewalDraftData: Application) => {
        if (amendmentRenewalDraftData.applicationForm?.category === Category.MANUFACTURING) {
            return amendmentRenewalDraftData.applicationForm?.subCategory.replaceAll('_', ' ') || null;
        }
        if (amendmentRenewalDraftData.applicationForm?.category === Category.RETAIL) {
            return (amendmentRenewalDraftData.formData as FertilizersRetailFormData)?.retailLicenseType || null;
        }
        if (amendmentRenewalDraftData.applicationForm?.category === Category.WHOLESALE) {
            return (amendmentRenewalDraftData.formData as FertilizersWholesaleFormData)?.wholesaleLicenseType || null;
        }
        return null;
    };

    const getLicenseActionState = (form: Form) => {
        // Special handling for Pesticides: Allow amendment even if validity is missing
        // If validity is missing for Pesticides, it is considered a PERMANENT LICENSE.
        // Permanent Licenses do not expire (Renewal Disabled) but allow Amendments (Amendment Enabled).
        if (form.department === Department.PESTICIDES && (!form.validity || isNaN(new Date(form.validity).getTime()))) {
            return { renewalEnabled: false, amendmentEnabled: true, isCancellationOnly: false };
        }

        if (!form.validity) {
            return { renewalEnabled: false, amendmentEnabled: false, isCancellationOnly: false };
        }

        const expiryDate = new Date(form.validity);
        if (isNaN(expiryDate.getTime())) {
            return { renewalEnabled: false, amendmentEnabled: false, isCancellationOnly: false };
        }

        const today = new Date();
        // Reset time parts for accurate date comparison
        const currentCheck = new Date(today);
        // We generally compare dates. For strict "day after expiry", we need to be careful with time.
        // Let's rely on standard comparison:
        // Expiry Date (e.g., March 12) includes the full day of March 12.
        // So > Expiry means March 13 onwards.

        switch (form.department) {
            case Department.SEEDS:
                return getSeedsActionState(expiryDate, currentCheck);
            case Department.FERTILIZERS:
                return getFertilizersActionState(expiryDate, currentCheck);
            case Department.PESTICIDES:
                return getPesticidesActionState(expiryDate, currentCheck);
            default:
                return { renewalEnabled: false, amendmentEnabled: false, isCancellationOnly: false };
        }
    };

    const getSeedsActionState = (expiryDate: Date, currentCheck: Date) => {
        // Seeds Rules:
        // Renewal:
        // - Enabled exactly 2 months before expiry.
        // - Enabled during 1 month grace period after expiry.
        // - Disabled after 1 month grace period.

        // Amendment:
        // - Active or within grace period: Enabled.
        // - After grace period: Enabled (Cancellation Only).

        const renewalStart = new Date(expiryDate);
        renewalStart.setMonth(renewalStart.getMonth() - 2);
        renewalStart.setHours(0, 0, 0, 0);

        const gracePeriodEnd = new Date(expiryDate);
        gracePeriodEnd.setMonth(gracePeriodEnd.getMonth() + 1);
        gracePeriodEnd.setHours(23, 59, 59, 999);

        // Renewal Logic
        // Enabled from -2 months up to +1 month (grace end)
        const renewalEnabled = currentCheck >= renewalStart && currentCheck <= gracePeriodEnd;

        // Amendment Logic
        let amendmentEnabled = false;
        let isCancellationOnly = false;

        if (currentCheck <= gracePeriodEnd) {
            // Active or Grace Period
            amendmentEnabled = true;
            isCancellationOnly = false;
        } else {
            // Post Grace Period (Lapsed)
            amendmentEnabled = true;
            isCancellationOnly = true;
        }

        return { renewalEnabled, amendmentEnabled, isCancellationOnly };
    };

    const getFertilizersActionState = (expiryDate: Date, currentCheck: Date) => {
        // Fertilizers Rules:
        // Renewal:
        // - Enabled 1 month before expiry.
        // - Enabled during 1 month grace period after expiry.
        // - Disabled after grace period.

        // Amendment:
        // - Before Expiry: Enabled.
        // - During Grace Period (Expiry + 1 day to Expiry + 1 month): DISABLED.
        // - After Grace Period: Enabled (Cancellation Only).

        const renewalStart = new Date(expiryDate);
        renewalStart.setMonth(renewalStart.getMonth() - 1);
        renewalStart.setHours(0, 0, 0, 0);

        const gracePeriodEnd = new Date(expiryDate);
        gracePeriodEnd.setMonth(gracePeriodEnd.getMonth() + 1);
        gracePeriodEnd.setHours(23, 59, 59, 999);

        // Renewal Logic
        const renewalEnabled = currentCheck >= renewalStart && currentCheck <= gracePeriodEnd;

        // Amendment Logic
        let amendmentEnabled = false;
        let isCancellationOnly = false;

        // Normalize expiry to end of day for comparison
        const expiryEndOfDay = new Date(expiryDate);
        expiryEndOfDay.setHours(23, 59, 59, 999);

        if (currentCheck <= expiryEndOfDay) {
            // Before Expiry
            amendmentEnabled = true;
            isCancellationOnly = false;
        } else if (currentCheck > expiryEndOfDay && currentCheck <= gracePeriodEnd) {
            // Grace Period (Day after expiry to 1 month after)
            // DISABLED
            amendmentEnabled = false;
            isCancellationOnly = false;
        } else {
            // Post Grace Period (Lapsed)
            amendmentEnabled = true;
            isCancellationOnly = true;
        }

        return { renewalEnabled, amendmentEnabled, isCancellationOnly };
    };

    const getPesticidesActionState = (expiryDate: Date, currentCheck: Date) => {
        // Pesticides Rules:
        // Ex: Expiry 12/03/2025

        // Renewal:
        // - Grace Period Before Expiry: Enabled 1 month before expiry (e.g., 11/02/2025).
        // - Grace Period After Expiry: Enabled up to 1 month after expiry (e.g., 13/03/2025 to 11/04/2025).
        // - Disabled after grace period (12/04/2025 onwards).

        // Amendment:
        // - Before Expiry: Enabled.
        // - During Grace Period (After Expiry): Enabled.
        // - After Grace Period: Enabled (Cancellation Only).

        const renewalStart = new Date(expiryDate);
        renewalStart.setMonth(renewalStart.getMonth() - 1);
        renewalStart.setDate(renewalStart.getDate() - 1); // Start 1 day before the exact -1 month date (e.g. 11/02 for 12/03)
        renewalStart.setHours(0, 0, 0, 0);

        const gracePeriodEnd = new Date(expiryDate);
        gracePeriodEnd.setMonth(gracePeriodEnd.getMonth() + 1);
        gracePeriodEnd.setDate(gracePeriodEnd.getDate() - 1); // End 1 day before the exact +1 month date (e.g. 11/04 for 12/03)
        gracePeriodEnd.setHours(23, 59, 59, 999);

        // Renewal Logic
        const renewalEnabled = currentCheck >= renewalStart && currentCheck <= gracePeriodEnd;

        // Amendment Logic
        // Always enabled, but restricted to Cancellation Only after grace period
        let amendmentEnabled = true;
        let isCancellationOnly = false;

        if (currentCheck <= gracePeriodEnd) {
            // Active or Grace Period
            isCancellationOnly = false;
        } else {
            // Post Grace Period
            isCancellationOnly = true;
        }

        return { renewalEnabled, amendmentEnabled, isCancellationOnly };
    };



    return (
        <div className="container my-10">
            <div className="min-h-screen flex-col">
                <div className="mt-10 flex items-center justify-between">
                    <Heading className="text-left text-[26px] font-semibold leading-[20px] tracking-[0px] text-[#008F83]">
                        My Licence
                    </Heading>
                    <div>
                        <Button
                            className="bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white rounded-[5px] ml-auto"
                            onClick={() => {
                                setIsFertilizerModelOpen(true);
                            }}
                        >
                            Add existing fertilizer license
                        </Button>

                        <div>
                            <LegacyLicenseSearchModal
                                isOpen={isFertilizerModelOpen ?? false}
                                onContinue={() => setIsFertilizerModelOpen?.(false)}
                                onClose={() => setIsFertilizerModelOpen?.(false)}
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 justify-between">
                    <Tabs
                        defaultValue="ALL"
                        value={activeTab}
                        onValueChange={(value) => setActiveTab(value as Department | 'ALL')}
                        className="w-full sm:w-auto"
                    >
                        <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto sm:h-10 rounded-[10px] bg-gray-200 w-full">
                            <TabsTrigger
                                value="ALL"
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                All
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.SEEDS}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Seeds
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.PESTICIDES}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Pesticides
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.FERTILIZERS}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Fertilizers
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <div className="w-full sm:w-96 mt-2 sm:mt-0">
                        <SearchBar
                            placeholder="Search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            iconPosition="right"
                            className="w-full sm:mr-[-10px]"
                            iconClassName="absolute right-3 top-1/2 -translate-y-1/2 w-[26px] h-[26px]"
                        />
                    </div>
                </div>
                <div className="ml-[-20px] grid grid-cols-2 gap-6 p-5 pr-0">
                    {filteredLicenses?.length > 0 ? (
                        filteredLicenses
                            .sort((a, b) => new Date(b.lastUpdatedDate).getTime() - new Date(a.lastUpdatedDate).getTime())
                            .map((form, index) => (
                                <Card
                                    key={index}
                                    className={`border shadow-md  ${form.isCancellationOfLicense
                                        ? 'bg-gray-100 border border-red-600'
                                        : 'bg-olms-primary-white'
                                        }`}
                                >
                                    <CardHeader className={cardHeaderClass}>
                                        <div className="flex w-full items-center justify-between">
                                            <div className="flex items-center gap-5">
                                                <Text className="text-l font-bold text-[#0B5F72]">
                                                    {form.type === FormType.LICENSE || form.type === FormType.LEGACY
                                                        ? 'Licence No: '
                                                        : 'Application Id: '}
                                                    <span className="font-bold text-[#4BBA5C]">{form.number}</span>
                                                </Text>

                                                {form.status === FormStatus.REJECTED ||
                                                    form.status === FormStatus.RETURNED ||
                                                    (form.isApplicationReturned && (
                                                        <FiAlertTriangle style={{ width: '20px', height: '20px' }} color="red" />
                                                    ))}
                                            </div>
                                            <Popover.Root>
                                                <Popover.Trigger asChild>
                                                    <Button className={popoverButtonClass}>
                                                        <AlignJustify
                                                            style={{ width: '25px', height: '25px', marginTop: '10px' }}
                                                        />
                                                    </Button>
                                                </Popover.Trigger>
                                                <Popover.Portal>
                                                    <Popover.Content
                                                        align="end"
                                                        side="bottom"
                                                        className="flex w-32 flex-col rounded-md border bg-white text-sm font-medium shadow-md"
                                                    >
                                                        {form.status !== FormStatus.IN_PROGRESS && (
                                                            <Button
                                                                className={`${baseButtonClass}`}
                                                                onClick={() => handleFormBPreview(form.id, form.type)}
                                                                disabled={form.status !== FormStatus.APPROVED && form.department === Department.FERTILIZERS}
                                                            >
                                                                License
                                                            </Button>
                                                        )}
                                                        {form.department === Department.SEEDS && formCAvailability[form.id] && (
                                                            <Button
                                                                className={`${baseButtonClass}`}
                                                                onClick={() => handleFormCPreview(form.id, form.type)}
                                                                disabled={form.status === FormStatus.IN_PROGRESS}
                                                            >
                                                                Form-C
                                                            </Button>
                                                        )}
                                                        {isFormCModalOpen && selectedFormCLicenseId && (
                                                            <OlmsFormBPreviewModal
                                                                id={selectedFormCLicenseId}
                                                                token={accessToken}
                                                                isOpen={isFormCModalOpen}
                                                                department={form.department || ''}
                                                                type={form.type}
                                                                level={form.level ?? ''}
                                                                subCategory={form.subCategory?.toString() ?? ''}
                                                                category={form.category?.toString() ?? ''}
                                                                status={form.status?.toString() ?? ''}
                                                                isFormC={true}
                                                                onClose={() => setIsFormCModalOpen(false)}
                                                            />
                                                        )}
                                                        {isModalOpen && selectedLicenseId && (
                                                            <OlmsFormBPreviewModal
                                                                id={selectedLicenseId}
                                                                token={accessToken}
                                                                isOpen={isModalOpen}
                                                                department={form.department || ''}
                                                                type={form.type}
                                                                level={form.level ?? ''}
                                                                subCategory={form.subCategory?.toString() ?? ''}
                                                                category={form.category?.toString() ?? ''}
                                                                status={form.status?.toString() ?? ''}
                                                                isFormC={false}
                                                                onClose={() => setIsModalOpen(false)}
                                                            />
                                                        )}
                                                        <Button
                                                            className={`${baseButtonClass}`}
                                                            onClick={() =>
                                                                router.push(
                                                                    `/applicant/licenseHistory?id=${form.id}&licenseNo=${form.number}`
                                                                )
                                                            }
                                                        // disabled={form.type === FormType.APPLICATION}
                                                        >
                                                            History
                                                        </Button>
                                                        <Button
                                                            // disabled={form.type === FormType.APPLICATION}
                                                            className={`${baseButtonClass}`}
                                                            onClick={() =>
                                                                form.department === Department.PESTICIDES
                                                                    ? router.push(`/applicant/reports/pesticides?id=${form.id}`)
                                                                    : router.push(
                                                                        `/applicant/reports?id=${form.id}&department=${form.department}&level=${form.level}&category=${form.category}&subCategory=${form.subCategory}`
                                                                    )
                                                            }
                                                            disabled={!(form.status === FormStatus.APPROVED)}
                                                        >
                                                            Reports
                                                        </Button>
                                                        {(form.status === FormStatus.RETURNED ||
                                                            form.status === FormStatus.REJECTED) && (
                                                                <Button
                                                                    className={`${baseButtonClass}`}
                                                                    onClick={() => handleRemarks(form)}
                                                                >
                                                                    Remarks
                                                                </Button>
                                                            )}
                                                        {isRemarksOpen && (
                                                            <OlmsRemarksModal
                                                                isOpen={isRemarksOpen}
                                                                onClose={() => setIsRemarksOpen(false)}
                                                                remarks={selectedRemark}
                                                            />
                                                        )}
                                                        {form.type === FormType.APPLICATION && form.status !== FormStatus.IN_PROGRESS && (
                                                            <Button
                                                                className={baseButtonClass}
                                                                onClick={() => handleTracker(form)}
                                                            >
                                                                Tracker
                                                            </Button>
                                                        )}
                                                    </Popover.Content>
                                                </Popover.Portal>
                                            </Popover.Root>
                                        </div>
                                        <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] opacity-100">
                                            Last update:{' '}
                                            {form.lastUpdatedDate ? new Date(form.lastUpdatedDate).toLocaleDateString() : ''}
                                        </Text>
                                    </CardHeader>
                                    <CardContent className="pb-4">
                                        <Text className={cardContentTextClass}>
                                            <span className={cardTextClass}>Company Name:</span>{' '}
                                            <span style={{ color: '#0B5F72', fontWeight: 500 }}>{form.companyName || 'N/A'}</span>
                                        </Text>

                                        {form.department === 'SEEDS' && (
                                            <Text className={cardContentTextClass}>
                                                <span className={cardTextClass}>Category:</span> {form.department} ({form.level})
                                            </Text>
                                        )}
                                        {form.department === 'FERTILIZERS' && (
                                            <Text className={cardContentTextClass}>
                                                <span className={cardTextClass}>Category:</span> {form.department}{' '}
                                                {form.category?.replaceAll('_', ' ')}
                                            </Text>
                                        )}
                                        {form.department !== 'SEEDS' && form.department !== 'FERTILIZERS' && (
                                            <Text className={cardContentTextClass}>
                                                <span className={cardTextClass}>Category:</span> {form.department}{' '}
                                                {form.category?.replaceAll('_', ' ')} ({form.level})
                                            </Text>
                                        )}
                                        <Text className={cardContentTextClass}>
                                            <span className={cardTextClass}>Sub Category:</span>
                                            {(form.subCategory
                                                ? SUB_CATEGORY_MAPPING[form.subCategory] ||
                                                (form.category === Category.WHOLESALE || form.category === Category.RETAIL
                                                    ? form.subCategory.includes(UnifiedLicenseType.DISTRICT_LEVEL) ||
                                                        form.subCategory.includes(UnifiedLicenseType.DIVISION_LEVEL) ||
                                                        form.subCategory.includes(UnifiedLicenseType.WHOLESALE_DISTRICT) ||
                                                        form.subCategory.includes(UnifiedLicenseType.WHOLESALE_DIVISIONAL) ||
                                                        form.subCategory.includes(UnifiedLicenseType.WHOLESALE_STATE) ||
                                                        form.subCategory.includes(UnifiedLicenseType.CO_OPERATIVE_SOCIETY) ||
                                                        form.subCategory.includes(
                                                            UnifiedLicenseType.FARMER_PRODUCER_ORGANIZATIONS
                                                        ) ||
                                                        form.subCategory.includes(UnifiedLicenseType.PRIVATE_RETAIL) ||
                                                        form.subCategory.includes(UnifiedLicenseType.RSK) ||
                                                        form.subCategory.includes(UnifiedLicenseType.STATE_LEVEL)
                                                        ? form.subCategory
                                                        : 'Unknown Category1'
                                                    : 'Unknown Category2')
                                                : 'N/A').replaceAll('_', ' ')}
                                        </Text>

                                        <Text className={cardContentTextClass}>
                                            <span className={cardTextClass}>Status:</span>{' '}
                                            <span style={{ color: getStatusColor(form.status, form.isCancellationOfLicense), fontWeight: '600' }}>
                                                {form.isLegacyLicense
                                                    ? 'LEGACY APPROVED'
                                                    : form.isCancellationOfLicense
                                                        ? 'CANCELLED'
                                                        : form.status
                                                            ? STATUS_MAPPING[form.status] || 'Unknown Category'
                                                            : 'N/A'}
                                            </span>
                                        </Text>

                                        {form.type === FormType.LEGACY && form.department === Department.FERTILIZERS && form.status !== FormStatus.COMPLETED && (
                                            <Text className="text-red-500">Please complete all the details to apply for an Amendment or Renewal.</Text>
                                        )}
                                    </CardContent>
                                    <CardFooter className="flex gap-4">
                                        {form.status === FormStatus.IN_PROGRESS ? (
                                            <>
                                                <Button
                                                    className={`${cardFooterButtonClass} ${buttonRedClass}`}
                                                    onClick={() => handleDelete(form)}
                                                >
                                                    Delete
                                                </Button>
                                                <Button
                                                    className={`${cardFooterButtonClass} ${buttonGradientClass}`}
                                                    onClick={() => handleResume(form)}
                                                >
                                                    Continue
                                                </Button>
                                            </>
                                        ) : form.type === FormType.LEGACY || form.status === FormStatus.RETURNED ? (
                                            <>
                                                {(form.status as FormStatus) === FormStatus.COMPLETED && (
                                                    <Button
                                                        className={`${cardFooterButtonClass} ${buttonGreenClass}`}
                                                        onClick={() => handleAmendment(form)}
                                                    >
                                                        Amendment
                                                    </Button>
                                                )}
                                                {form.status !== FormStatus.COMPLETED && (
                                                    <Button
                                                        className={`${cardFooterButtonClass} ${buttonGradientClass}`}
                                                        onClick={() => handleResume(form)}
                                                    >
                                                        Edit
                                                    </Button>
                                                )}
                                            </>
                                        ) : (
                                            <>
                                                {form.status === FormStatus.APPROVED && (
                                                    <>
                                                        <Button
                                                            className={`${cardFooterButtonClass} ${buttonGreenClass}`}
                                                            onClick={() => handleAmendment(form)}
                                                            disabled={!getLicenseActionState(form).amendmentEnabled}
                                                        >
                                                            Amendment
                                                        </Button>
                                                        {!(
                                                            disallowedCategories.includes(form?.category) &&
                                                            form?.department === Department.PESTICIDES
                                                        ) && (
                                                                <Button
                                                                    className={`${cardFooterButtonClass} ${buttonGradientClass}`}
                                                                    onClick={() => handleRenewal(form)}
                                                                    disabled={!getLicenseActionState(form).renewalEnabled}
                                                                >
                                                                    <Image
                                                                        src="/api/image?name=renewal.png"
                                                                        alt="Download"
                                                                        width={21}
                                                                        height={32}
                                                                        priority
                                                                    />
                                                                    Renewal
                                                                </Button>
                                                            )}
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </CardFooter>
                                </Card>
                            ))
                    ) : (
                        <Text className="w-full text-center text-gray-500">No matching licenses/Applications found.</Text>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete application ${selectedForm?.number}?`}
            />
            <ConfirmDialog
                open={showDialog}
                onOpenChange={setShowDialog}
                onConfirm={confirmOk}
                onCancel={cancelRenewalDialoge}
                message={`Your License: ${licenseNumber} still valid till ${pendingForm?.validity?.toDateString()}`}
                confirmText="OK"
                cancelText="Cancel"
            />

            <Dialog
                open={draft}
                onOpenChange={() => {
                    setDraft(false);
                    setSelectedFirmType(null);
                    setCurrentForm(null);
                }}
            >
                <DialogContent className="w-[70vw] max-w-[500px] h-[50vh] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-center">Existing Draft Amendments</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        {/* Firm Type Selection */}
                        <div className="space-y-3">
                            <Text className="font-bold text-14px leading-[20px] text-black">Select Amendment Firm Type:</Text>
                            <div className="space-y-2">
                                {getUniqueFirmTypes(draftData).map((firmType) => (
                                    <div key={firmType} className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            id={`firmType-${firmType}`}
                                            name="firmType"
                                            value={firmType}
                                            checked={selectedFirmType === firmType}
                                            onChange={() => handleFirmTypeSelection(firmType)}
                                            className="w-4 h-4 text-[#008F83] border-gray-300 focus:ring-[#008F83] focus:ring-2"
                                        />
                                        <label
                                            htmlFor={`firmType-${firmType}`}
                                            className="text-sm font-medium text-gray-700 cursor-pointer"
                                        >
                                            {firmType.replace(/_/g, ' ')}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Footer with buttons */}
                    <div className="flex justify-between pt-4 border-t border-gray-200">
                        <Button
                            variant="outline"
                            className="text-red-500 border-red-500 hover:bg-red-50"
                            onClick={handleCreateNew}
                        >
                            Create New
                        </Button>
                        <Button
                            className="bg-green-500 hover:bg-green-600 text-white"
                            onClick={handleContinue}
                            disabled={!selectedFirmType}
                        >
                            Continue with inprogress
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={renewalDraft} onOpenChange={() => setRenewalDraft(false)}>
                <DialogContent className="w-[80vw] max-w-[600px] h-[50vh] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-center">Existing Renewal Draft Application</DialogTitle>
                        <DialogDescription className="text-center mt-4">
                            You have existing draft for this renewal license type. Please choose to continue or delete it.
                        </DialogDescription>
                    </DialogHeader>

                    <div>
                        {amendmentRenewalDraftData && (
                            <Card className="shadow-sm border border-gray-200">
                                <CardHeader className="pb-2">
                                    <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] mb-2">
                                        Last update:{' '}
                                        {amendmentRenewalDraftData?.updatedTimeStamp ? new Date(amendmentRenewalDraftData.updatedTimeStamp).toLocaleDateString() : ''}
                                    </Text>
                                </CardHeader>

                                <CardContent className="pb-4 space-y-2">
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-12px leading-[24px] text-black opacity-100">Category:</span>
                                        <span className="text-gray-700">{amendmentRenewalDraftData?.applicationForm?.category?.replaceAll('_', ' ')}</span>
                                    </Text>

                                    {getSubCategoryName(amendmentRenewalDraftData) && (
                                        <Text className="grid grid-cols-2">
                                            <span className="font-bold text-12px leading-[24px] text-black opacity-100">SubCategory:</span>
                                            <span className="text-gray-700">{getSubCategoryName(amendmentRenewalDraftData)}</span>
                                        </Text>
                                    )}
                                </CardContent>
                                <CardFooter className="flex justify-between pt-4">
                                    <Button
                                        variant="outline"
                                        className="text-red-500 border-red-500 hover:bg-red-50"
                                        onClick={() => handleRenewalDelete(amendmentRenewalDraftData)}
                                    >
                                        Delete & Start New
                                    </Button>
                                    <Button
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={() => handleRenewalContinue(amendmentRenewalDraftData)}
                                    >
                                        Okay and Continue
                                    </Button>
                                </CardFooter>
                            </Card>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog open={amendmentDraft} onOpenChange={() => setAmendmentDraft(false)}>
                <DialogContent className="max-w-[650px] max-h-[150vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-center">Existing Amendment Draft Application</DialogTitle>
                        <DialogDescription className="text-center mt-4">
                            You have existing draft for this amendment license type. Please choose to continue or delete it.
                        </DialogDescription>
                    </DialogHeader>

                    <div>
                        {amendmentRenewalDraftData && (
                            <Card className="shadow-sm border border-gray-200">
                                <CardHeader className="pb-2">
                                    <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] mb-2">
                                        Last update:{' '}
                                        {amendmentRenewalDraftData?.updatedTimeStamp ? new Date(amendmentRenewalDraftData.updatedTimeStamp).toLocaleDateString() : ''}
                                    </Text>
                                </CardHeader>

                                <CardContent className="pb-4 space-y-2">
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-12px leading-[24px] text-black opacity-100">Category:</span>
                                        <span className="text-gray-700">{amendmentRenewalDraftData?.applicationForm?.category?.replaceAll('_', ' ')}</span>
                                    </Text>

                                    {getSubCategoryName(amendmentRenewalDraftData) && (
                                        <Text className="grid grid-cols-2">
                                            <span className="font-bold text-12px leading-[24px] text-black opacity-100">SubCategory:</span>
                                            <span className="text-gray-700">{getSubCategoryName(amendmentRenewalDraftData)}</span>
                                        </Text>
                                    )}

                                    {(amendmentRenewalDraftData?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType && (
                                        <Text className="grid grid-cols-2">
                                            <span className="font-bold text-12px leading-[24px] text-black opacity-100">FirmTypes:</span>
                                            <span className="text-gray-700">{((amendmentRenewalDraftData?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType as string[]).join(', ')}</span>
                                        </Text>
                                    )}
                                </CardContent>
                                <CardFooter className="flex justify-between pt-4">
                                    <Button
                                        variant="outline"
                                        className="text-red-500 border-red-500 hover:bg-red-50"
                                        onClick={() => handleAmendmentDelete(amendmentRenewalDraftData)}
                                    >
                                        Delete & Start New
                                    </Button>
                                    <Button
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={() => handleAmendmentContinue(amendmentRenewalDraftData)}
                                    >
                                        Okay and Continue
                                    </Button>
                                </CardFooter>
                            </Card>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}