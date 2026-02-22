'use client';

import React from 'react';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    ArrowLeft,
    Building2,
    Calendar,
    Clock,
    FileText,
    MapPin,
    User,
    Phone,
    Mail,
    CheckCircle,
    AlertCircle,
    Download,
    Eye,
    Package,
    Beaker,
    Shield,
    Leaf,
    Factory,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getApplicationDetailById } from '@/actions/dashboard/actions';
import { getDistrictName, getMandalByCode } from '@/components/utils/helpers';
import { Loader2 } from 'lucide-react';
import { ApplicationFullDetail } from '@/actions/dashboard/types';
import { useSession } from 'next-auth/react';
import { StepStatus, ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { trackStaffApprovalHistory } from '@/actions/applicationStatus/applicationStatus';
import { decodeRemarks } from '@/utils/remarksEncoder';
import OlmsFormBPreviewModal from '@/components/olmsFormBPreview';
import { findApplicationByID } from '@/actions/application/application';
import { findLicenseByID } from '@/actions/license/license';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { PesticidesInsight } from './components/PesticidesInsight';
import { FertilizersInsight } from './components/FertilizersInsight';
import { SeedsInsight } from './components/SeedsInsight';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'COMPLETED':
            return 'bg-green-100 text-green-800';
        case 'IN_PROGRESS':
            return 'bg-yellow-100 text-yellow-800';
        case 'PENDING':
            return 'bg-gray-100 text-gray-800';
        case 'VERIFIED':
            return 'bg-green-100 text-green-800';
        case 'UNDER_REVIEW':
            return 'bg-yellow-100 text-yellow-800';
        case 'REJECTED':
            return 'bg-red-100 text-red-800';
        case 'PAID':
            return 'bg-green-100 text-green-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const getStageIcon = (status: string) => {
    switch (status) {
        case 'COMPLETED':
            return <CheckCircle className="w-5 h-5 text-green-600" />;
        case 'IN_PROGRESS':
            return <AlertCircle className="w-5 h-5 text-yellow-600" />;
        case 'PENDING':
            return <Clock className="w-5 h-5 text-gray-400" />;
        default:
            return <Clock className="w-5 h-5 text-gray-400" />;
    }
};

const getCategoryIcon = (category: string) => {
    switch (category) {
        case 'Hybrid Crops':
            return <Leaf className="w-5 h-5 text-green-600" />;
        case 'Variety Crops':
            return <Package className="w-5 h-5 text-blue-600" />;
        case 'Insecticides':
            return <Shield className="w-5 h-5 text-red-600" />;
        case 'Fungicides':
            return <Beaker className="w-5 h-5 text-purple-600" />;
        case 'NBS Fertilizers':
            return <Factory className="w-5 h-5 text-orange-600" />;
        default:
            return <Package className="w-5 h-5 text-gray-600" />;
    }
};

export default function ApplicationDetailsPage() {
    const params = useParams();
    const applicationId = params.id as string;
    const tabclasses =
        'data-[state=active]:bg-[#008F83] data-[state=active]:text-white data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:bg-gray-50 rounded text-sm';
    const [activeTab, setActiveTab] = useState('insight');
    const [application, setApplication] = useState<ApplicationFullDetail | null>(null);
    const [fullApplicationData, setFullApplicationData] = useState<any>(null);
    const [history, setHistory] = useState<ApplicationStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const { data: session } = useSession();
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
    const accessToken = session?.accessToken ? session.accessToken : '';
    const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
    const [licenseId, setLicenseId] = useState<string | null>(null);
    const [applicationForm, setApplicationForm] = useState<ApplicationForm | null>(null);
    const handleApiError = useApiErrorHandler();
    useEffect(() => {
        const fetchApplicationDetails = async () => {
            setLoading(true);
            try {
                const [dashboardDetail, fullApp, historyData] = await Promise.all([
                    getApplicationDetailById(applicationId, accessToken),
                    findApplicationByID(applicationId, accessToken),
                    trackStaffApprovalHistory(applicationId, accessToken),
                ]);

                if (historyData) {
                    const sortedHistory = historyData.sort((a, b) => {
                        if (a.sequenceNumber !== b.sequenceNumber) {
                            return a.sequenceNumber - b.sequenceNumber;
                        }
                        if (a.designation === 'MAO' && b.designation !== 'MAO') return -1;
                        if (a.designation !== 'MAO' && b.designation === 'MAO') return 1;
                        return 0;
                    });
                    setHistory(sortedHistory);
                }

                console.log('dashboardDetail', dashboardDetail);
                if (dashboardDetail) {
                    setApplication(dashboardDetail);
                } else {
                    setError('Application not found');
                }

                if (fullApp) {
                    setFullApplicationData(fullApp);
                    console.log('fullApp', fullApp);
                }
            } catch (err) {
                setError('Failed to fetch application details');
                console.error('Error fetching application details:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchApplicationDetails();
    }, [applicationId]); // Dependency array with applicationId to prevent infinite loop

    if (loading) {
        return (
            <div className="p-6 max-w-7xl mx-auto mt-20 flex items-center justify-center h-64">
                <div className="flex items-center space-x-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Loading application details...</span>
                </div>
            </div>
        );
    }

    if (error || !application) {
        return (
            <div className="p-6 max-w-7xl mx-auto mt-20">
                <Button variant="ghost" size="sm" onClick={() => router.back()} className="flex items-center space-x-2 mb-6">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Applications</span>
                </Button>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-red-600">{error || 'No application data available'}</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const completedStages = application.flow.filter((stage) => stage.status === 'COMPLETED').length;
    const totalStages = application.flow.length;
    const progressPercentage = (completedStages / totalStages) * 100;

    const handleDownload = async (fileUrl: string, fileName: string) => {
        console.log('fileUrl', fileUrl);
        try {
            const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(fileUrl)}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            console.log('response', response);
            if (!response.ok) {
                throw new Error('Failed to download file');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName; // Use the actual file name for download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url); // Clean up
        } catch (err) {
            console.error('Error downloading file:', err);
            setError('Failed to download file');
        }
    };

    // helper.ts (or inside same component)
    function getStatusColor(status: string): string {
        switch (status) {
            case 'PENDING':
                return 'bg-gray-200 text-gray-800';
            case 'INSPECTION_PENDING':
                return 'bg-yellow-200 text-yellow-800';
            case 'INSPECTION_COMPLETED':
                return 'bg-blue-200 text-blue-800';
            case 'FORWARDED':
                return 'bg-purple-200 text-purple-800';
            case 'APPROVED':
                return 'bg-green-200 text-green-800';
            case 'RETURNED':
            case 'RETURN_TO_MAO':
            case 'RETURN_TO_APPLICANT':
                return 'bg-orange-200 text-orange-800';
            case 'REJECTED':
                return 'bg-red-200 text-red-800';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    }

    function isCompletedStatus(status?: StepStatus) {
        return status === StepStatus.INSPECTION_COMPLETED || status === StepStatus.APPROVED || status === StepStatus.FORWARDED;
    }

    const handleOpenLicenseModal = async () => {
        try {
            const appWithForm = await findApplicationByID(applicationId, accessToken);
            if (!appWithForm?.applicationForm) {
                handleApiError('Application form not found');
                return;
            }

            setApplicationForm(appWithForm.applicationForm as unknown as ApplicationForm);

            try {
                const license = await findLicenseByID(appWithForm.existingLicenseId ?? '');
                setLicenseId(license.id);
            } catch (licenseError) {
                if (appWithForm.applicationForm.type === Type.RENEWAL) {
                    setLicenseId(applicationId);
                } else {
                    handleApiError('License not found for this application');
                    return;
                }
            }

            setIsLicenseModalOpen(true);
        } catch (err) {
            handleApiError('Failed to load license preview');
        }
    };

    const handleCloseLicenseModal = () => {
        setIsLicenseModalOpen(false);
        setLicenseId(null);
        setApplicationForm(null);
    };

    const getFormData = () => {
        if (!fullApplicationData) return null;

        if (fullApplicationData.department === Department.SEEDS) {
            let data = fullApplicationData.formData;
            if (fullApplicationData.renewalData && fullApplicationData.renewalData.formData) {
                data = {
                    ...fullApplicationData.renewalData.formData,
                    challanDetails: fullApplicationData.renewalData.challanDetails || fullApplicationData.challanDetails,
                };
            }

            if (fullApplicationData.amendmentData) {
                data = {
                    ...data,
                    ...fullApplicationData.amendmentData,
                    challanDetails:
                        fullApplicationData.amendmentData.challanDetails ||
                        fullApplicationData.challanDetails ||
                        data.challanDetails,
                };
            }
            return data;
        }

        if (fullApplicationData.department === Department.FERTILIZERS) {
            let data = fullApplicationData.renewalFormData || fullApplicationData.formData;

            if (fullApplicationData.amendmentData) {
                data = {
                    ...data,
                    ...fullApplicationData.amendmentData,
                    challanDetails:
                        fullApplicationData.amendmentData.challanDetails ||
                        fullApplicationData.challanDetails ||
                        data.challanDetails,
                };
            } else if (fullApplicationData.renewalFormData) {
                data = {
                    ...data,
                    challanDetails: fullApplicationData.challanDetails || data.challanDetails,
                };
            }
            return data;
        }

        if (fullApplicationData.department === Department.PESTICIDES) {
            let data = fullApplicationData.formData;
            if (fullApplicationData.renewalData) {
                data = {
                    ...fullApplicationData.renewalData,
                    challanDetails: fullApplicationData.renewalData.challanDetails || fullApplicationData.challanDetails,
                };
            }
            if (fullApplicationData.amendmentData) {
                data = {
                    ...data,
                    ...fullApplicationData.amendmentData,
                    challanDetails:
                        fullApplicationData.amendmentData.challanDetails ||
                        fullApplicationData.challanDetails ||
                        data.challanDetails,
                };
            }
            return data;
        }

        return fullApplicationData.formData;
    };

    const displayFormData = getFormData();

    return (
        <div className="pt-6 pb-6 mx-auto mt-20">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="sm" onClick={() => router.back()} className="flex items-center space-x-2">
                        <ArrowLeft className="w-6 h-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
                            <span>Application Details - {application.referenceNo}</span>
                        </h1>
                       {fullApplicationData?.department !== Department.PESTICIDES && (
                            <p className="text-sm text-gray-600">
                                {application.companyName} • {application.productName}
                            </p>
                        )}
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(application.status)}>{application.status.replace('_', ' ')}</Badge>
                    <span className="text-sm text-gray-500">{application.daysInProcess} days in process</span>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                            <Building2 className="w-8 h-8 text-blue-600" />
                            <div>
                                <p className="text-sm text-gray-600">Company</p>
                                <p className="font-semibold">{application.insight.businessDetails?.firmName}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                            <Calendar className="w-8 h-8 text-green-600" />
                            <div>
                                <p className="text-sm text-gray-600">Submitted</p>
                                <p className="font-semibold">{application.applicationDate}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                            <User className="w-8 h-8 text-purple-600" />
                            <div>
                                <p className="text-sm text-gray-600">Officer</p>
                                <p className="font-semibold">{application.flow[application.flow.length - 1]?.processedBy}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                            <MapPin className="w-8 h-8 text-red-600" />
                            <div>
                                <p className="text-sm text-gray-600">District</p>
                                <p className="font-semibold">{getDistrictName(application.district)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-gray-300">
                    <TabsTrigger value="insight" className={`${tabclasses}`}>
                        Application Insight
                    </TabsTrigger>
                    <TabsTrigger value="flow" className={`${tabclasses}`}>
                        Application History
                    </TabsTrigger>
                    <TabsTrigger value="documents" className={`${tabclasses}`}>
                        Submitted Documents
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="insight" className="space-y-6">
                    {/* Old Design / Summary Cards */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <FileText className="w-5 h-5" />
                                    <span>Application Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Application Number</p>
                                        <p className="font-semibold">{application.insight.applicationNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Submission Date</p>
                                        <p className="font-semibold">{application.insight.submissionDate}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Applicant Type</p>
                                        <p className="font-semibold">{application.insight.applicantType}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">License Type</p>
                                        <p className="font-semibold">{application.insight.licenseType}</p>
                                    </div>
                                    {/* <div>
                                        <p className="text-sm text-gray-600">Validity Period</p>
                                        <p className="font-semibold">{application.insight.validityPeriod}</p>
                                    </div> */}
                                    <div>
                                        <p className="text-sm text-gray-600">Current Status</p>
                                        <Badge className={getStatusColor(application.status)}>
                                            {application.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                    <div></div>
                                    {application.status === 'APPROVED' && (
                                        <div>
                                            <Button
                                                onClick={handleOpenLicenseModal}
                                                variant="outline"
                                                className="flex items-center space-x-2 bg-green-600 text-white hover:bg-green-500"
                                            >
                                                <Eye className="w-4 h-4" />
                                                <span>View Approved License</span>
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center space-x-2">
                                    <User className="w-5 h-5" />
                                    <span>Contact Information</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center space-x-3">
                                        <User className="w-4 h-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm text-gray-600">Primary Contact</p>
                                            <p className="font-semibold">{application.insight.contact.primaryContact}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <Phone className="w-4 h-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm text-gray-600">Phone</p>
                                            <p className="font-semibold">{application.insight.contact.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm text-gray-600">Email</p>
                                            <p className="font-semibold">{application.insight.contact.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                                        <div>
                                            <p className="text-sm text-gray-600">Address</p>
                                            <p className="font-semibold">{application.insight.contact.address}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {fullApplicationData ? (
                        <>
                            <div className="mt-8">
                                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    Form Details
                                </h2>
                                {fullApplicationData.department === Department.PESTICIDES && (
                                    <PesticidesInsight formData={displayFormData} />
                                )}
                                {fullApplicationData.department === Department.FERTILIZERS && (
                                    <FertilizersInsight formData={displayFormData} />
                                )}
                                {fullApplicationData.department === Department.SEEDS && (
                                    <SeedsInsight formData={displayFormData} />
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-32 text-gray-500">
                            <Loader2 className="w-6 h-6 animate-spin mr-2" />
                            Loading full application data...
                        </div>
                    )}
                </TabsContent>

                {/* Application History Tab */}
                <TabsContent value="flow" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Clock className="w-5 h-5" />
                                <span>Application Flow Tunnel</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {(history.length > 0 ? history : application.flow).map((stage: any, index: number) => {
                                    const isMaoReturn =
                                        (stage.actionTaken?.status === StepStatus.RETURN_TO_MAO ||
                                            stage.actionTaken?.status === StepStatus.RETURNED) &&
                                        stage.designation === 'MAO';
                                    const getPlaceName = (item: any) => {
                                        if (item.username?.split('_')[0] === 'MAO') {
                                            return getMandalByCode(item.username.split('_')[1]) || '';
                                        } else if (item.username?.split('_')[0] === 'ADA') {
                                            return item.username.split('_')[1] || '';
                                        } else if (item.username?.split('_')[0] === 'DAO') {
                                            return getDistrictName(item.username.split('_')[1]) || '';
                                        }
                                        return '';
                                    };

                                    return (
                                        <div key={stage.id || index} className="flex items-start space-x-4">
                                            {/* Left side icons + line */}
                                            <div className="flex flex-col items-center">
                                                {getStageIcon(
                                                    isCompletedStatus(stage.actionTaken?.status)
                                                        ? 'COMPLETED'
                                                        : stage.actionTaken?.status === 'REJECTED' ||
                                                            stage.actionTaken?.status === 'RETURNED'
                                                          ? 'REJECTED'
                                                          : 'PENDING'
                                                )}
                                                {index < (history.length > 0 ? history.length : application.flow.length) - 1 && (
                                                    <div
                                                        className={`w-0.5 h-16 mt-2 ${
                                                            isCompletedStatus(stage.actionTaken?.status)
                                                                ? 'bg-green-300'
                                                                : 'bg-gray-300'
                                                        }`}
                                                    />
                                                )}
                                            </div>

                                            {/* Right side details */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-semibold text-gray-900">{stage.designation}</h4>
                                                    <Badge className={getStatusColor(stage.actionTaken?.status || 'NONE')}>
                                                        {isMaoReturn
                                                            ? 'PENDING'
                                                            : (stage?.actionTaken?.status || '').replace(/_/g, ' ')}
                                                    </Badge>
                                                </div>

                                                {/* Info grid */}
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                                    <div>
                                                        <p className="text-gray-600">Date</p>
                                                        <p className="font-medium">
                                                            {stage?.createdTimeStamp
                                                                ? new Date(stage.createdTimeStamp).toDateString()
                                                                : 'Not started'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-600">Officer</p>
                                                        <p className="font-medium">
                                                            {stage.processedBy}
                                                            {getPlaceName(stage) ? `, ${getPlaceName(stage)}` : ''}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-600">Duration</p>
                                                        <p className="font-medium">
                                                            {(() => {
                                                                const created = stage?.createdTimeStamp
                                                                    ? new Date(stage.createdTimeStamp)
                                                                    : null;
                                                                const updated = stage?.updatedTimeStamp
                                                                    ? new Date(stage.updatedTimeStamp)
                                                                    : new Date();

                                                                if (!created) return 0;

                                                                const diffDays = Math.ceil(
                                                                    (updated.getTime() - created.getTime()) /
                                                                        (1000 * 60 * 60 * 24)
                                                                );

                                                                return diffDays >= 0 ? diffDays : 0;
                                                            })()}{' '}
                                                            day(s)
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Remarks */}
                                                <div className="mt-2 text-wrap break-all">
                                                    <p className="text-gray-600 text-sm">Remarks</p>
                                                    <p className="text-sm">{decodeRemarks(stage.actionTaken?.remarks)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Related Documents Tab */}
                <TabsContent value="documents" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <FileText className="w-5 h-5" />
                                <span>Submitted Documents</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse table-fixed">
                                    <thead>
                                        <tr className="bg-gray-50 border-b">
                                            <th className="text-left p-3 font-medium text-gray-700 border-r w-[30%]">
                                                File Name
                                            </th>
                                            <th className="text-left p-3 font-medium text-gray-700 border-r w-[25%]">
                                                Document Name
                                            </th>
                                            <th className="text-left p-3 font-medium text-gray-700 border-r w-[20%]">
                                                Upload Date
                                            </th>
                                            <th className="text-left p-3 font-medium text-gray-700 border-r w-[10%]">Format</th>
                                            <th className="text-left p-3 font-medium text-gray-700 w-[15%]">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {application.documents.map((doc, index) => (
                                            <tr
                                                key={doc.id}
                                                className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}
                                            >
                                                <td className="p-3 border-r break-all">
                                                    <span className="font-medium text-blue-600">{doc.name}</span>
                                                </td>
                                                <td className="p-3 border-r break-words">
                                                    <span className="text-gray-900">{doc.type}</span>
                                                </td>
                                                <td className="p-3 border-r">
                                                    <span className="text-gray-600">{doc.uploadDate}</span>
                                                </td>
                                                <td className="p-3 border-r">
                                                    <Badge variant="outline">{doc.format}</Badge>
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex space-x-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            type="submit"
                                                            onClick={() => handleDownload(doc?.url, doc?.name)}
                                                        >
                                                            <Download className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {isLicenseModalOpen && licenseId && applicationForm && (
                <OlmsFormBPreviewModal
                    id={licenseId}
                    token={accessToken}
                    isOpen={isLicenseModalOpen}
                    onClose={handleCloseLicenseModal}
                    type={FormType.LICENSE}
                    subCategory={applicationForm.subCategory as SubCategory}
                    category={applicationForm.category}
                    department={applicationForm.department as Department}
                    level={applicationForm.level as Level}
                    status={application.status}
                    isFormC={applicationForm.department === Department.SEEDS && applicationForm.type === Type.RENEWAL}
                />
            )}
        </div>
    );
}
