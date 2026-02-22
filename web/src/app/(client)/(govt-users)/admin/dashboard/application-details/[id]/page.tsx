'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Building2, Calendar, Clock, FileText, MapPin, User, Phone, Mail, CheckCircle, AlertCircle, Download, Eye, Package, Beaker, Shield, Leaf, Factory } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getApplicationDetailById } from '@/actions/dashboard/actions'
import { getDistrictName } from '@/components/utils/helpers'
import { Loader2 } from 'lucide-react'
import { ApplicationFullDetail } from '@/actions/dashboard/types'
import { useSession } from "next-auth/react";
import { StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import OlmsFormBPreviewModal from '@/components/olmsFormBPreview';
import { findApplicationByID } from '@/actions/application/application';
import { findLicenseByID } from '@/actions/license/license';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles'

const getStatusColor = (status: string) => {
  switch (status) {
    case 'COMPLETED': return 'bg-green-100 text-green-800'
    case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800'
    case 'PENDING': return 'bg-gray-100 text-gray-800'
    case 'VERIFIED': return 'bg-green-100 text-green-800'
    case 'UNDER_REVIEW': return 'bg-yellow-100 text-yellow-800'
    case 'REJECTED': return 'bg-red-100 text-red-800'
    case 'PAID': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getStageIcon = (status: string) => {
  switch (status) {
    case 'COMPLETED': return <CheckCircle className="w-5 h-5 text-green-600" />
    case 'IN_PROGRESS': return <AlertCircle className="w-5 h-5 text-yellow-600" />
    case 'PENDING': return <Clock className="w-5 h-5 text-gray-400" />
    default: return <Clock className="w-5 h-5 text-gray-400" />
  }
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Hybrid Crops': return <Leaf className="w-5 h-5 text-green-600" />
    case 'Variety Crops': return <Package className="w-5 h-5 text-blue-600" />
    case 'Insecticides': return <Shield className="w-5 h-5 text-red-600" />
    case 'Fungicides': return <Beaker className="w-5 h-5 text-purple-600" />
    case 'NBS Fertilizers': return <Factory className="w-5 h-5 text-orange-600" />
    default: return <Package className="w-5 h-5 text-gray-600" />
  }
}

export default function ApplicationDetailsPage() {
  const params = useParams()
  const applicationId = params.id as string
  const tabclasses = 'data-[state=active]:bg-black data-[state=active]:text-white data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:bg-gray-50 rounded-t-lg px-4 py-2 text-sm'
  const [activeTab, setActiveTab] = useState('insight')
  const [application, setApplication] = useState<ApplicationFullDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter();
  const { data: session } = useSession();
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const accessToken = session?.accessToken ? session.accessToken : "";
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [licenseId, setLicenseId] = useState<string | null>(null);
  const [applicationForm, setApplicationForm] = useState<ApplicationForm | null>(null);
  const handleApiError = useApiErrorHandler();
  useEffect(() => {
    const fetchApplicationDetails = async () => {
      setLoading(true)
      try {
        const result = await getApplicationDetailById(applicationId, accessToken);
        console.log("result", result)
        if (result) {
          setApplication(result)
        } else {
          setError('Application not found')
        }
      } catch (err) {
        setError('Failed to fetch application details')
        console.error('Error fetching application details:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchApplicationDetails()
  }, [applicationId]) // Dependency array with applicationId to prevent infinite loop

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto mt-20 flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading application details...</span>
        </div>
      </div>
    )
  }

  if (error || !application) {
    return (
      <div className="p-6 max-w-7xl mx-auto mt-20">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="flex items-center space-x-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Applications</span>
        </Button>
        <Card>
          <CardContent className="p-6">
            <p className="text-red-600">{error || 'No application data available'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const completedStages = application.flow.filter(stage => stage.status === 'COMPLETED').length
  const totalStages = application.flow.length
  const progressPercentage = (completedStages / totalStages) * 100;

  const handleDownload = async (fileUrl: string, fileName: string) => {
    console.log('fileUrl', fileUrl)
    try {
      const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(fileUrl)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      console.log('response', response)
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
    return (
      status === StepStatus.INSPECTION_COMPLETED ||
      status === StepStatus.APPROVED ||
      status === StepStatus.FORWARDED
    )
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
        const license = await findLicenseByID(appWithForm.existingLicenseId ?? "");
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
  
  return (
    <div className="p-6 max-w-7xl mx-auto mt-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Applications</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
              {getCategoryIcon(application.category)}
              <span>Application Details - {application.referenceNo}</span>
            </h1>
            <p className="text-sm text-gray-600">{application.companyName} • {application.productName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Badge className={getStatusColor(application.status)}>
            {application.status.replace('_', ' ')}
          </Badge>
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
                <p className="font-semibold">{application.companyName}</p>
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

      {/* Progress Overview */}
      {/* <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Application Progress</h3>
            <span className="text-sm text-gray-600">{completedStages} of {totalStages} stages completed</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </CardContent>
      </Card> */}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="insight" className={`${tabclasses}`}>Application Insight</TabsTrigger>
          <TabsTrigger value="flow" className={`${tabclasses}`}>Application Flow</TabsTrigger>
          <TabsTrigger value="products" className={`${tabclasses}`}>Product Catalogue</TabsTrigger>
          <TabsTrigger value="documents" className={`${tabclasses}`}>Related Documents</TabsTrigger>
          <TabsTrigger value="reports" className={`${tabclasses}`}>Submitted Reports</TabsTrigger>
        </TabsList>

        {/* Application Insight Tab */}
        <TabsContent value="insight" className="space-y-6">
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
                  <div>
                    <p className="text-sm text-gray-600">Validity Period</p>
                    <p className="font-semibold">{application.insight.validityPeriod}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Status</p>
                    <Badge className={getStatusColor(application.status)}>
                      {application.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
                {application.status === 'APPROVED' && (
                  <div className="mt-4 pt-4 border-t">
                    <Button
                      onClick={handleOpenLicenseModal}
                      variant="outline"
                      className="w-full flex items-center justify-center space-x-2"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Approved License</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            {/* Fee Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Fee Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount</span>
                    <span className="font-semibold">
                      ₹{application.insight.fees.amount?.toLocaleString() ?? 0}
                    </span>
                  </div>
                  {/* <div className="flex justify-between">
                    <span className="text-gray-600">Challan Date</span>
                    <span className="font-semibold">
                      {application.insight.fees.challanDate?.toDateString() ?? 'N/A'}
                    </span>
                  </div> */}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Challan No</span>
                    <span className="font-semibold">
                      {application.insight.fees.challanNo ?? 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Challan Type</span>
                    <span className="font-semibold">
                      {application.insight.fees.challanType ?? 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Payment Status</span>
                    <Badge className={getStatusColor(application.insight.fees.paymentStatus ||
                      'N/A'
                    )}>
                      {application.insight.fees.paymentStatus ?? 'N/A'}
                    </Badge>
                  </div>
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

            {/* Business Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="w-5 h-5" />
                  <span>Business Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {application.insight.businessDetails?.firmName && (
                    <div>
                      <p className="text-sm text-gray-600">Name of the Business Unit</p>
                      <p className="font-semibold">{application.insight.businessDetails.firmName}</p>
                    </div>
                  )}

                  {application.insight.businessDetails?.firmCapacity && (
                    <div>
                      <p className="text-sm text-gray-600">Firm Capacity</p>
                      <p className="font-semibold">{application.insight.businessDetails.firmCapacity}</p>
                    </div>
                  )}

                  {application.insight.businessDetails?.firmType && (
                    <div>
                      <p className="text-sm text-gray-600">Type of the Business</p>
                      <p className="font-semibold">{application.insight.businessDetails.firmType}</p>
                    </div>
                  )}

                  {application.insight.businessDetails?.gstNumber && (
                    <div>
                      <p className="text-sm text-gray-600">GST Number</p>
                      <p className="font-semibold">{application.insight.businessDetails.gstNumber}</p>
                    </div>
                  )}

                  {application.insight.businessDetails?.panNumber && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">PAN Number</p>
                      <p className="font-semibold">{application.insight.businessDetails.panNumber}</p>
                    </div>
                  )}
                </div>

              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Application Flow Tab */}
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
                {application.flow.map((stage: any, index: number) => (
                  <div key={stage.id} className="flex items-start space-x-4">
                    {/* Left side icons + line */}
                    <div className="flex flex-col items-center">
                      {getStageIcon(stage?.status || "NONE")}
                      {index < application.flow.length - 1 && (
                        <div
                          className={`w-0.5 h-16 mt-2 ${isCompletedStatus(stage.actionTaken?.status)
                              ? "bg-green-300"
                              : "bg-gray-300"
                            }`}
                        />
                      )}
                    </div>

                    {/* Right side details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {stage.designation}
                        </h4>
                        <Badge
                          className={getStatusColor(stage.actionTaken?.status || "NONE")}
                        >
                          {(stage?.actionTaken?.status || "").replace(/_/g, " ")}
                        </Badge>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Date</p>
                          <p className="font-medium">
                            {stage?.createdTimeStamp?.toDateString() || "Not started"}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Officer</p>
                          <p className="font-medium">{stage.processedBy}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Duration</p>
                          <p className="font-medium">
                            {(() => {
                              const created = stage?.createdTimeStamp
                                ? new Date(stage.createdTimeStamp)
                                : null
                              const updated = stage?.updatedTimeStamp
                                ? new Date(stage.updatedTimeStamp)
                                : new Date()

                              if (!created) return 0

                              const diffDays = Math.ceil(
                                (updated.getTime() - created.getTime()) /
                                (1000 * 60 * 60 * 24)
                              )

                              return diffDays >= 0 ? diffDays : 0
                            })()}{" "}
                            day(s)
                          </p>
                        </div>
                      </div>

                      {/* Remarks */}
                      <div className="mt-2">
                        <p className="text-gray-600 text-sm">Remarks</p>
                        <p className="text-sm">{stage.actionTaken?.remarks}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Product Catalogue Tab */}
        <TabsContent value="products" className="space-y-6">
          {application.products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="w-5 h-5" />
                  <span>Product Catalogue - {product.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Basic Product Info */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Basic Information</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Product Name</p>
                        <p className="font-semibold">{product.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Category</p>
                        <p className="font-semibold">{product.category}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Variety</p>
                        <p className="font-semibold">{product.variety}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Shelf Life</p>
                        <p className="font-semibold">{product.shelfLife}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Packaging Options</p>
                      <div className="flex flex-wrap gap-2">
                        {product.packagingOptions.map((option, index) => (
                          <Badge key={index} variant="outline">{option}</Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Certifications</p>
                      <div className="flex flex-wrap gap-2">
                        {product.certifications.map((cert, index) => (
                          <Badge key={index} className="bg-green-100 text-green-800">{cert}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quality Parameters */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Quality Parameters</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Genetic Purity</span>
                        <span className="font-semibold">{product.geneticPurity}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Germination Rate</span>
                        <span className="font-semibold">{product.germination}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Moisture Content</span>
                        <span className="font-semibold">{product.moisture}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Storage Conditions</p>
                      <p className="text-sm bg-gray-50 p-2 rounded">{product.storageConditions}</p>
                    </div>
                  </div>

                  {/* Technical Specifications */}
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="font-semibold text-lg">Technical Specifications</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Maturity Period</p>
                        <p className="font-semibold">{product.technicalSpecs.maturityDays}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Plant Height</p>
                        <p className="font-semibold">{product.technicalSpecs.plantHeight}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Fruit Weight</p>
                        <p className="font-semibold">{product.technicalSpecs.fruitWeight}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Expected Yield</p>
                        <p className="font-semibold">{product.technicalSpecs.yield}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-600">Disease Resistance</p>
                        <p className="font-semibold">{product.technicalSpecs.resistance}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Related Documents Tab */}
        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Related Documents</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-3 font-medium text-gray-700 border-r">File Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Document Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Upload Date</th>
                      {/* <th className="text-left p-3 font-medium text-gray-700 border-r">Status</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Size</th> */}
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Format</th>
                      <th className="text-left p-3 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {application.documents.map((doc, index) => (
                      <tr key={doc.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <span className="font-medium text-blue-600">{doc.name}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{doc.type}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{doc.uploadDate}</span>
                        </td>
                        {/* <td className="p-3 border-r">
                          <Badge className={getStatusColor(doc.status)}>
                            {doc.status.replace('_', ' ')}
                          </Badge>
                        </td> */}
                        {/* <td className="p-3 border-r">
                          <span className="text-gray-600">{doc.size}</span>
                        </td> */}
                        <td className="p-3 border-r">
                          <Badge variant="outline">{doc.format}</Badge>
                        </td>
                        <td className="p-3">
                          <div className="flex space-x-2">
                            {/* <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button> */}
                            <Button variant="ghost" size="sm" type='submit' onClick={() => handleDownload(doc?.url, doc?.name)}>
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

        {/* Submitted Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          {application.reports.map((report) => (
            <Card key={report.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5" />
                    <span>{report.name}</span>
                  </div>
                  <Badge className={getStatusColor(report.status)}>
                    {report.status.replace('_', ' ')}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Report Type</p>
                    <p className="font-semibold">{report.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Generated By</p>
                    <p className="font-semibold">{report.generatedBy}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Generated Date</p>
                    <p className="font-semibold">{report.generatedDate}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Summary</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded">{report.summary}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Key Findings</h4>
                    <ul className="space-y-2">
                      {report.findings.map((finding, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex justify-end mt-4">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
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
  )
}
