'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Search, Download, ArrowLeft, Loader2, XCircle, MapPin, Calendar } from 'lucide-react'
import { fetchRejectedApplications } from '../../../../../../actions/dashboard/actions'
import { Badge } from '@/components/ui/badge'
import { getDistrictName } from '@/components/utils/helpers';
import { Department } from '@/actions/dashboard/types'
interface RejectionDetail {
  id: string
  applicationId: string
  referenceNumber: string
  companyName: string
  // productName: string
  rejectionDate: string
  // rejectionReason: string
  rejectedBy: string
  district: string
  category: string
  resubmissionAllowed: boolean
  appealStatus: 'None' | 'Pending' | 'Approved' | 'Rejected'
  remarks: string
}

const getAppealStatusColor = (status: string) => {
  switch (status) {
    case 'Approved': return 'bg-green-100 text-green-800'
    case 'Pending': return 'bg-yellow-100 text-yellow-800'
    case 'Rejected': return 'bg-red-100 text-red-800'
    case 'None': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export default function RejectedCountPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedDistrict = searchParams.get('district') || 'All Districts'
  const selectedMonth = searchParams.get('month') || '2025-08'
  const department = (searchParams.get('department') || Department.ALL) as Department
  
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [appealStatusFilter, setAppealStatusFilter] = useState('ALL')
  const [resubmissionFilter, setResubmissionFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [rejectionDetails, setRejectionDetails] = useState<RejectionDetail[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRejections = async () => {
      setLoading(true)
      setError(null)
      try {
        const dist = selectedDistrict === 'All Districts' ? undefined : selectedDistrict
        const data = await fetchRejectedApplications(selectedMonth,department, dist);
        console.log("data", data)
        let apps: any[] = []
        if (selectedDistrict === 'All Districts') {
          apps = Object.values(data.distApps).flat()
        } else {
          apps = data.distApps[selectedDistrict] || []
        }
        const mapped: RejectionDetail[] = apps.map(app => ({
          id: `${app.id}-rej`,
          applicationId: app.id,
          referenceNumber: app.referenceNo,
          companyName: app.formData?.firmDetails?.firmName ||app.formData?.fumigationFirmDetails?.firmName || app.fullName || 'Unknown',
          rejectionDate: app.updatedTimeStamp ? new Date(app.updatedTimeStamp).toISOString().split('T')[0] : 'Unknown',
          rejectedBy: app.formData?.rejectedBy || 'Unknown',
          district: app.district || 'Unknown',
          category: app.category || 'Unknown',
          resubmissionAllowed: false, // Adjust based on data if available
          appealStatus: 'None', // Adjust based on data if available
          remarks: app.formData?.remarks || ''
        }))
        setRejectionDetails(mapped)
      } catch (err) {
        console.error('Error fetching rejections:', err)
        setError('Failed to load rejection data')
      } finally {
        setLoading(false)
      }
    }
    fetchRejections()
  }, [selectedDistrict, selectedMonth])

  let filteredData = rejectionDetails

  // Apply additional filters
  if (categoryFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.category === categoryFilter)
  }

  if (appealStatusFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.appealStatus === appealStatusFilter)
  }

  if (resubmissionFilter !== 'ALL') {
    const allowed = resubmissionFilter === 'ALLOWED'
    filteredData = filteredData.filter(item => item.resubmissionAllowed === allowed)
  }

  if (searchTerm) {
    filteredData = filteredData.filter(item =>
      item.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      // item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  const categories = ['ALL', 'Seeds', 'Fertilizers', 'Pesticides']
  const appealStatuses = ['ALL', 'None', 'Pending', 'Approved', 'Rejected']
  const resubmissionOptions = ['ALL', 'ALLOWED', 'NOT_ALLOWED']

  const formatMonthDisplay = (monthYear: string) => {
    const [year, month] = monthYear.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleString('default', { month: 'short', year: 'numeric' })
  }

  const handleRowClick = (applicationId: string) => {
    router.push(`/admin/dashboard/application-details/${applicationId}`)
  }

  return (
    <div className="p-6 mt-20">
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
            <span>Back to Dashboard</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Rejected Applications Analysis
            </h1>
            <p className="text-sm text-gray-600">
              Detailed rejection records and appeal tracking
              {selectedDistrict !== 'All Districts' && ` - ${selectedDistrict}`}
              {' • ' + formatMonthDisplay(selectedMonth)}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <span>Rejection Details</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {filteredData.length} rejections
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading rejection data...</span>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              {error}
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search rejections..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category === 'ALL' ? 'All Categories' : category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={appealStatusFilter} onValueChange={setAppealStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Appeal Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {appealStatuses.map(status => (
                      <SelectItem key={status} value={status}>
                        {status === 'ALL' ? 'All Appeals' : status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={resubmissionFilter} onValueChange={setResubmissionFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Resubmission" />
                  </SelectTrigger>
                  <SelectContent>
                    {resubmissionOptions.map(option => (
                      <SelectItem key={option} value={option}>
                        {option === 'ALL' ? 'All' : option === 'ALLOWED' ? 'Allowed' : 'Not Allowed'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export Excel
                </Button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Reference No</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Company Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Category</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Rejection Date</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Rejected By</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">District</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Resubmission</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Appeal Status</th>
                      <th className="text-left p-3 font-medium text-gray-700">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((rejection, index) => (
                      <tr 
                        key={rejection.id} 
                        className={`border-b hover:bg-gray-50 cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}
                        onClick={() => handleRowClick(rejection.applicationId)}
                      >
                        <td className="p-3 border-r">
                          <span className="font-medium text-red-600">{rejection.referenceNumber}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{rejection.companyName}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge variant="outline">{rejection.category}</Badge>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{rejection.rejectionDate}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{rejection.rejectedBy}</span>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{getDistrictName(rejection?.district)}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r text-center">
                          {rejection.resubmissionAllowed ? (
                            <Badge className="bg-green-100 text-green-800">Allowed</Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">Not Allowed</Badge>
                          )}
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getAppealStatusColor(rejection.appealStatus)}>
                            {rejection.appealStatus}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span className="text-sm text-gray-600">{rejection.remarks}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No rejection records found matching the current filters.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-red-50 p-4 rounded-lg text-center border-l-4 border-red-500">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <p className="text-sm text-red-600">Total Rejections</p>
                  </div>
                  <p className="text-2xl font-bold text-red-700">{filteredData.length}</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center border-l-4 border-yellow-500">
                  <p className="text-sm text-yellow-600 mb-2">Pending Appeals</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {filteredData.filter(r => r.appealStatus === 'Pending').length}
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center border-l-4 border-green-500">
                  <p className="text-sm text-green-600 mb-2">Resubmission Allowed</p>
                  <p className="text-2xl font-bold text-green-700">
                    {filteredData.filter(r => r.resubmissionAllowed).length}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center border-l-4 border-blue-500">
                  <p className="text-sm text-blue-600 mb-2">Appeal Success Rate</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {filteredData.filter(r => r.appealStatus !== 'None').length > 0 ? 
                      Math.round((filteredData.filter(r => r.appealStatus === 'Approved').length / 
                      filteredData.filter(r => r.appealStatus !== 'None').length) * 100) : 0}%
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {filteredData.length} rejection records for {formatMonthDisplay(selectedMonth)}</span>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}