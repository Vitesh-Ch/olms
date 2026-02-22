'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input';
import { Search, Download, ArrowLeft, Loader2, Shield, CheckCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface InspectionDetail {
  id: string
  entityName: string
  entityType: 'Company' | 'Dealer'
  inspectionType: 'Regular' | 'Seasonal'
  inspectionDate: string
  inspector: string
  district: string
  status: 'Complete' | 'Pending' | 'Overdue'
  findings: string
  complianceScore: number
  nextInspectionDue: string
  remarks: string
}

const mockInspectionDetails: InspectionDetail[] = [
  {
    id: 'INS001',
    entityName: 'Mahyco Seeds Ltd',
    entityType: 'Company',
    inspectionType: 'Regular',
    inspectionDate: '2024-01-15',
    inspector: 'Dr. Rajesh Kumar',
    district: 'Guntur',
    status: 'Complete',
    findings: 'All standards met',
    complianceScore: 95,
    nextInspectionDue: '2024-07-15',
    remarks: 'Excellent facility maintenance'
  },
  {
    id: 'INS002',
    entityName: 'Green Valley Dealers',
    entityType: 'Dealer',
    inspectionType: 'Seasonal',
    inspectionDate: '2024-01-18',
    inspector: 'Mrs. Priya Sharma',
    district: 'Krishna',
    status: 'Complete',
    findings: 'Minor storage issues',
    complianceScore: 78,
    nextInspectionDue: '2024-06-18',
    remarks: 'Storage temperature needs monitoring'
  },
  {
    id: 'INS003',
    entityName: 'Syngenta India',
    entityType: 'Company',
    inspectionType: 'Regular',
    inspectionDate: '2024-01-20',
    inspector: 'Mr. Suresh Reddy',
    district: 'Visakhapatnam',
    status: 'Pending',
    findings: 'Inspection scheduled',
    complianceScore: 0,
    nextInspectionDue: '2024-01-25',
    remarks: 'Awaiting facility access'
  },
  {
    id: 'INS004',
    entityName: 'Agri Supply Chain',
    entityType: 'Dealer',
    inspectionType: 'Regular',
    inspectionDate: '2024-01-22',
    inspector: 'Dr. Lakshmi Devi',
    district: 'East Godavari',
    status: 'Overdue',
    findings: 'Not inspected',
    complianceScore: 0,
    nextInspectionDue: '2024-01-22',
    remarks: 'Multiple reschedules, enforcement required'
  },
  {
    id: 'INS005',
    entityName: 'Kaveri Seeds',
    entityType: 'Company',
    inspectionType: 'Seasonal',
    inspectionDate: '2024-01-25',
    inspector: 'Mr. Venkat Rao',
    district: 'West Godavari',
    status: 'Complete',
    findings: 'Good compliance',
    complianceScore: 88,
    nextInspectionDue: '2024-07-25',
    remarks: 'Documentation needs improvement'
  }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Complete': return 'bg-green-100 text-green-800'
    case 'Pending': return 'bg-yellow-100 text-yellow-800'
    case 'Overdue': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getComplianceColor = (score: number) => {
  if (score >= 90) return 'text-green-600'
  if (score >= 70) return 'text-yellow-600'
  if (score > 0) return 'text-red-600'
  return 'text-gray-400'
}

export default function InspectionCoveragePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const district = searchParams.get('district') || 'All Districts'
  const analysisType = searchParams.get('type') || 'all' // 'company' or 'dealer' or 'all'
  
  const [searchTerm, setSearchTerm] = useState('')
  const [entityTypeFilter, setEntityTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [inspectionTypeFilter, setInspectionTypeFilter] = useState('ALL')
  const [loading, setLoading] = useState(false)

  // Filter data based on analysis type from URL params
  let filteredData = mockInspectionDetails

  if (analysisType === 'company') {
    filteredData = filteredData.filter(item => item.entityType === 'Company')
  } else if (analysisType === 'dealer') {
    filteredData = filteredData.filter(item => item.entityType === 'Dealer')
  }

  // Apply additional filters
  if (entityTypeFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.entityType === entityTypeFilter)
  }

  if (statusFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.status === statusFilter)
  }

  if (inspectionTypeFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.inspectionType === inspectionTypeFilter)
  }

  if (district !== 'All Districts') {
    filteredData = filteredData.filter(item => item.district === district)
  }

  if (searchTerm) {
    filteredData = filteredData.filter(item =>
      item.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.inspector.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  const entityTypes = ['ALL', 'Company', 'Dealer']
  const statuses = ['ALL', 'Complete', 'Pending', 'Overdue']
  const inspectionTypes = ['ALL', 'Regular', 'Seasonal']

  const getPageTitle = () => {
    const typeMap: { [key: string]: string } = {
      'company': 'Company Inspection Coverage',
      'dealer': 'Dealer Inspection Coverage',
      'all': 'Complete Inspection Coverage'
    }
    return typeMap[analysisType] || 'Inspection Coverage Analysis'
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
              {getPageTitle()}
            </h1>
            <p className="text-sm text-gray-600">
              Detailed inspection records and compliance tracking
              {district !== 'All Districts' && ` - ${district}`}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <span>Inspection Coverage Details</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {filteredData.length} inspections
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading inspection data...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search inspections..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Entity Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {entityTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {type === 'ALL' ? 'All Types' : type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status}>
                        {status === 'ALL' ? 'All Status' : status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={inspectionTypeFilter} onValueChange={setInspectionTypeFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {inspectionTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {type === 'ALL' ? 'All Types' : type}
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
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Inspection ID</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Entity Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Entity Type</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Inspection Type</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Inspection Date</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Inspector</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">District</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Status</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Compliance Score</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Findings</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Next Due</th>
                      <th className="text-left p-3 font-medium text-gray-700">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((inspection, index) => (
                      <tr key={inspection.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <span className="font-medium text-blue-600">{inspection.id}</span>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-2">
                            {inspection.entityType === 'Company' ? 
                              <Shield className="w-4 h-4 text-blue-500" /> : 
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            }
                            <span className="text-gray-900">{inspection.entityName}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <Badge variant="outline">{inspection.entityType}</Badge>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{inspection.inspectionType}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{inspection.inspectionDate}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{inspection.inspector}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{inspection.district}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getStatusColor(inspection.status)}>
                            {inspection.status}
                          </Badge>
                        </td>
                        <td className="p-3 border-r text-center">
                          <div className="flex items-center justify-center space-x-2">
                            {inspection.complianceScore > 0 ? (
                              <>
                                <div className="w-12 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${
                                      inspection.complianceScore >= 90 ? 'bg-green-500' : 
                                      inspection.complianceScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${inspection.complianceScore}%` }}
                                  ></div>
                                </div>
                                <span className={`font-bold ${getComplianceColor(inspection.complianceScore)}`}>
                                  {inspection.complianceScore}%
                                </span>
                              </>
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-sm text-gray-600">{inspection.findings}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{inspection.nextInspectionDue}</span>
                        </td>
                        <td className="p-3">
                          <span className="text-sm text-gray-600">{inspection.remarks}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No inspection records found matching the current filters.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center border-l-4 border-green-500">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <p className="text-sm text-green-600">Complete</p>
                  </div>
                  <p className="text-2xl font-bold text-green-700">
                    {filteredData.filter(i => i.status === 'Complete').length}
                  </p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center border-l-4 border-yellow-500">
                  <p className="text-sm text-yellow-600 mb-2">Pending</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {filteredData.filter(i => i.status === 'Pending').length}
                  </p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center border-l-4 border-red-500">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <p className="text-sm text-red-600">Overdue</p>
                  </div>
                  <p className="text-2xl font-bold text-red-700">
                    {filteredData.filter(i => i.status === 'Overdue').length}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center border-l-4 border-blue-500">
                  <p className="text-sm text-blue-600 mb-2">Avg Compliance</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {filteredData.filter(i => i.complianceScore > 0).length > 0 ? 
                      Math.round(filteredData.filter(i => i.complianceScore > 0).reduce((sum, i) => sum + i.complianceScore, 0) / 
                      filteredData.filter(i => i.complianceScore > 0).length) : 0}%
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {filteredData.length} inspection records</span>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
