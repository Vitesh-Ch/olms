'use client';
import { Heading, Text } from '@/components/ui/typography';
import { SearchBar } from '@/components/ui/searchbar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useRouter } from 'next/navigation';
import { findInspectionsForStaff } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Category } from '@/sharedutilities/enum/category';
import { HouseHoldInspection } from '@/sharedutilities/enum/houseHoldInspection';

import { Department } from '@prisma/client';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { DropdownItem } from '@/components/olmsDropdownSearch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectTrigger, SelectValue, SelectItem, SelectContent } from '@/components/ui/select';
import { useShowErrorToast } from "@/components/shared/toasts";
import { useLoading } from '@/hooks/use-loading';

const cardHeaderClass = 'flex justify-between w-full relative bg-[#E8F6FF] p-4 rounded-t-lg';
const cardTextClass = 'font-bold text-sm text-[#0B5F72]';
const cardContentTextClass = 'grid grid-cols-[100px_1fr] sm:grid-cols-[120px_1fr] gap-y-2 text-xs sm:text-sm text-[#0B5F72]';
const cardFooterButtonClass = 'flex items-center gap-2 font-medium text-xs sm:text-sm';
const buttonOutlineClass =
    'border border-[#0B5F72] text-[#0B5F72] rounded-[5px] px-3 py-1 sm:px-4 sm:py-2 hover:bg-[#0B5F72] hover:text-white transition-colors';
const buttonGradientClass =
    'bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white rounded-[5px] px-4 py-2 hover:from-[#3AA84B] hover:to-[#007A6F] transition-colors';

export default function MyInspections() {
    const [searchQuery, setSearchQuery] = useState('');
    const [forms, setForms] = useState<ApplicationStatus[]>([]);
    const { data: session } = useSession();
    const accessToken = session?.accessToken as string;
    const handleApiError = useApiErrorHandler();
    const router = useRouter();

    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedInspection, setSelectedInspection] = useState<HouseHoldInspection | null>(null);
    const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
    const { showLoading, hideLoading } = useLoading();
    const { showErrorToast } = useShowErrorToast();

    useEffect(() => {
        const getApplications = async () => {
            if (!session?.accessToken) {
                return;
            }
            try {
                showLoading()
                const forms: ApplicationStatus[] = await findInspectionsForStaff(session.user.id, accessToken);
                const sortedForms = forms.sort((a, b) => {
                    const timeA = a.updatedTimeStamp ? new Date(a.updatedTimeStamp).getTime() : 0;
                    const timeB = b.updatedTimeStamp ? new Date(b.updatedTimeStamp).getTime() : 0;
                    return timeB - timeA;
                });
                console.log('forms', sortedForms);
                setForms(sortedForms);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading()
            }
        };
        getApplications();
    }, [session?.accessToken]);

    const [activeTab, setActiveTab] = useState<string>('ALL');
    const [activeType, setActiveType] = useState<string>('ALL');

    const filteredInspections = forms?.filter((form: ApplicationStatus) => {
        if (activeTab !== 'ALL' && form.application?.applicationForm?.department !== activeTab) {
            return false;
        }

        if (activeType !== 'ALL' && form.application?.applicationForm?.type !== activeType) {
            return false;
        }

        const lowerSearch = searchQuery?.toLowerCase();
        if(!lowerSearch) return true;

        const app = form.application;
        const formDetails = app?.applicationForm;
        const applicant = form.applicant || app?.applicant;
        const verification = form.verificationData as any;
        const safeStr = (str?: string) => str?.toLowerCase() || '';
        const referenceNo = safeStr(app?.referenceNo);
        const licenseNo = safeStr(verification?.licenseNumber);
        const category = safeStr(formDetails?.category).replaceAll('_', ' ');
        const subCategory = safeStr(formDetails?.subCategory).replaceAll('_', ' ');
       
        const actionStatus = safeStr(form.actionTaken?.status);
        const actionStatusFormatted = actionStatus.replaceAll('_', ' ');
        const appStatus = safeStr(form.status);
        const appStatusFormatted = appStatus.replaceAll('_', ' ');
        const formStatus = safeStr(app?.status);
        const formStatusFormatted = formStatus.replaceAll('_', ' ');
 
        const applicantName = safeStr(applicant?.fullName);
        const companyName = safeStr(applicant?.companyName);

        return (
            referenceNo.includes(lowerSearch) ||
            licenseNo.includes(lowerSearch) ||
            category.includes(lowerSearch) ||
            subCategory.includes(lowerSearch) ||
            actionStatus.includes(lowerSearch) ||
            actionStatusFormatted.includes(lowerSearch) ||
            appStatus.includes(lowerSearch) ||
            appStatusFormatted.includes(lowerSearch) ||
            formStatus.includes(lowerSearch) ||
            formStatusFormatted.includes(lowerSearch) ||
            applicantName.includes(lowerSearch) ||
            companyName.includes(lowerSearch)
        );
    });
    const houseHoldInspectionDropdown: DropdownItem[] = [
        { value: HouseHoldInspection.STOCK_AND_USE, label: 'Stock & Use' },
        { value: HouseHoldInspection.SELL_STOCK, label: 'Sell,Stock/Exhibit for sale/Distribute' },
    ];

    const handleInspection = (form: ApplicationStatus) => {
        try{
            showLoading()
            if (form.application?.applicationForm?.department === Department.FERTILIZERS) {
                if (
                    form.application.applicationForm.subCategory === SubCategory.MANUFACTURING_A2_LICENSE ||
                    form.application.applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE
                ) {
                    router.push(`/inspection-reports/fertilizers/manufacturing/${form.id}`);
                } else if (form.application.applicationForm.category === Category.RETAIL) {
                    router.push(`/inspection-reports/fertilizers/retail/${form.id}`);
                } else if (form.application.applicationForm.category === Category.WHOLESALE) {
                    router.push(`/inspection-reports/fertilizers/wholesale/${form.id}`);
                }
            } else if (form.application?.applicationForm?.department === Department.PESTICIDES) {
                if (form.application.applicationForm.category === Category.INSECTICIDE_LICENSE) {
                    router.push(`/inspection-reports/pesticides/insecticide/${form.id}`);
                } else if (form.application.applicationForm.category === Category.BIO_PESTICIDES) {
                    router.push(`inspection-reports/pesticides/bio-pesticide/${form.id}`);
                } else if (form.application.applicationForm.category === Category.MANUFACTURING) {
                    router.push(`inspection-reports/pesticides/manufacturing/${form.id}`);
                } else if (form.application.applicationForm.category === Category.PESTICIDE_HOUSEHOLD) {
                    router.push(`inspection-reports/pesticides/houseHold/${form.id}`);
                } else if (form.application.applicationForm.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                    router.push(`inspection-reports/pesticides/houseHold/${form.id}`);
                } else if (form.application.applicationForm.category === Category.PCO) {
                    router.push(`/inspection-reports/pesticides/pco-fumigation/${form.id}`);
                }
    
                // router.push(`/inspection-reports/pesticides/${form.id}`);
            } else if (form.application?.applicationForm?.department === Department.SEEDS) {
                router.push(`/inspection-reports/seeds/${form.id}`);
            }
        } catch (error: Error | any) {
                showErrorToast(error.message);
        }finally {
            hideLoading();
        }
    };

    const onStartInspectionClick = (form: ApplicationStatus) => {
        console.log('start inspection')
        try{
            showLoading();
            if (form.application?.applicationForm?.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                setSelectedFormId(form?.id ?? '');
                setShowDropdown(true);
            } else {
                handleInspection(form);
            }
        } catch (error: Error | any) {
                showErrorToast(error.message);
        }finally {
            hideLoading()
        }
        
    };
    const [isDropdownOpen, setIsDropdownOpen] = useState(true);

    return (
        <div className="max-w-full">
            <Dialog open={showDropdown} onOpenChange={() => setShowDropdown(false)}>
                <DialogContent className="h-[40vh] ">
                    <DialogHeader>
                        <DialogTitle className="text-center font-semibold text-[24px] text-[#0B5F72]">
                            Select inspection report type
                        </DialogTitle>
                    </DialogHeader>

                    <div className="mb-4 px-12 flex flex-col items-center gap-6">
                        <Select
                            open={isDropdownOpen}
                            onOpenChange={(open) => setIsDropdownOpen(open)}
                            onValueChange={(val) => setSelectedInspection(val as HouseHoldInspection)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Choose inspection type" />
                            </SelectTrigger>
                            <SelectContent>
                                {houseHoldInspectionDropdown.map((item) => (
                                    <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {!isDropdownOpen && selectedInspection && (
                            <Button
                                onClick={() => {
                                    if (selectedInspection) {
                                        router.push(
                                            `/inspection-reports/pesticides/houseHold/${selectedFormId}?type=${selectedInspection}`
                                        );
                                        setShowDropdown(false);
                                        setSelectedFormId(null);
                                        setSelectedInspection(null);
                                    }
                                }}
                                disabled={!selectedInspection}
                                className="bg-green-600 text-white w-full"
                            >
                                Continue
                            </Button>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
                <Heading className="text-[#0B5F72] font-bold mb-4 text-lg sm:text-xl mt-2">My Inspections</Heading>
                
                <div className="mt-5 w-full">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6 max-w-[600px]">
                        <TabsList className="grid grid-cols-4 h-auto sm:h-10 rounded-[10px] bg-gray-200 w-full">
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
                                value={Department.FERTILIZERS}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Fertilizers
                            </TabsTrigger>
                            <TabsTrigger 
                                value={Department.PESTICIDES}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Pesticides
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
                         <div className="w-full sm:w-60">
                            <Select value={activeType} onValueChange={setActiveType}>
                                <SelectTrigger className="w-full sm:w-60 h-10">
                                    <SelectValue placeholder="Filter by Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Types</SelectItem>
                                    <SelectItem value={Type.NEW}>New</SelectItem>
                                    <SelectItem value={Type.RENEWAL}>Renewal</SelectItem>
                                    <SelectItem value={Type.AMMENDMENT}>Amendment</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="w-full sm:w-96">
                    <SearchBar
                        placeholder="Search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        iconPosition="right"
                        className="w-full bg-white"
                        iconClassName="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-3 sm:w-5 sm:h-4"
                    />
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-2 gap-4 sm:gap-6 mt-5">
                    {filteredInspections.length > 0 ? (
                        filteredInspections.map((form, index) => (
                            <Card key={index} className="border bg-white shadow-md rounded-lg overflow-hidden">
                                <CardHeader className={cardHeaderClass}>
                                    <div className="flex w-full items-center justify-between">
                                        <Text className="text-xs sm:text-sm font-bold text-[#0B5F72]">
                                            Application ID:{' '}
                                            <span className="font-bold text-[#4BBA5C]">{form.application?.referenceNo}</span>
                                        </Text>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <Text className={cardContentTextClass}>
                                        <span className={cardTextClass}>Category:</span>{' '}
                                        {`${form.application?.applicationForm?.department} (${form.application?.applicationForm?.subCategory ? form.application?.applicationForm?.subCategory.replaceAll('_', ' ') : form.application?.applicationForm?.category && form.application?.applicationForm?.department !== Department.SEEDS ? form.application?.applicationForm?.category.replaceAll('_', ' ') : form.application?.applicationForm?.level})` ||
                                            'N/A'}
                                    </Text>
                                    <Text className={cardContentTextClass}>
                                        <span className={cardTextClass}>Type:</span>{' '}
                                        {`${form.application?.applicationForm?.type}` || 'N/A'}
                                    </Text>
                                    <Text className={cardContentTextClass}>
                                        <span className={cardTextClass}>Status:</span>{' '}
                                        <span
                                            className={
                                                form.actionTaken.status === StepStatus.INSPECTION_PENDING
                                                    ? 'text-[#FF8C00]'
                                                    : 'text-[#4BBA5C]'
                                            }
                                        >
                                            {form.actionTaken.status?.replaceAll('_', ' ')}
                                        </span>
                                    </Text>
                                    {/* <Text className={cardContentTextClass}>
                    <span className={cardTextClass}>Responsible Person:</span>{" "}
                    {form.application?.applicationForm?.subCategory || "N/A"}
                  </Text> */}
                                </CardContent>
                                {form.actionTaken.status === StepStatus.INSPECTION_PENDING && (
                                    <>
                                        <CardFooter className="flex gap-2 sm:gap-4 p-4">
                                            <Button
                                                className={`${cardFooterButtonClass} ${buttonGradientClass}`}
                                                onClick={() => onStartInspectionClick(form)}
                                            >
                                                Start Inspection
                                            </Button>
                                        </CardFooter>
                                    </>
                                )}
                            </Card>
                        ))
                    ) : (
                        <Text className="w-full text-center text-gray-500 text-sm sm:text-base">
                            No matching inspections found.
                        </Text>
                    )}
                </div>
            </div>
        </div>
    );
}

