'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Department, ApprovalData } from '../../../../../../../actions/dashboard/types'
import { getApprovals, getDashboardStats } from '../../../../../../../actions/dashboard/actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input';
import { Search, Download, ArrowLeft, Loader2, CheckCircle, Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface ApprovalDetail {
  id: string
  companyName: string
  productName: string
  category: string
  approvalDate: string
  approvalNumber: string
  validityPeriod: string
  approvedBy: string
  district: string
  licenseType: string
  conditions: string
  status: 'Active' | 'Expired' | 'Suspended'
}

const getDepartmentTitle = (dept: string) => {
  switch (dept.toUpperCase()) {
    case 'SEEDS': return 'Seeds'
    case 'FERTILIZERS': return 'Fertilizers'
    case 'PESTICIDES': return 'Pesticides'
    default: return 'All'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active': return 'bg-green-100 text-green-800'
    case 'Expired': return 'bg-red-100 text-red-800'
    case 'Suspended': return 'bg-yellow-100 text-yellow-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export default function ApprovalsPage() {
  const params = useParams()
  const router = useRouter()
  const department = params.department as Department
  
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [approvals, setApprovals] = useState<ApprovalDetail[]>([])
  const [loading, setLoading] = useState(true)

  // Convert string to Department enum
  const getDepartmentEnum = (dept: string): Department => {
    switch (dept.toUpperCase()) {
      case 'SEEDS': return Department.SEEDS
      case 'FERTILIZERS': return Department.FERTILIZERS
      case 'PESTICIDES': return Department.PESTICIDES
      default: return Department.ALL
    }
  }

  // Fetch approvals data from backend
  useEffect(() => {
    const fetchApprovals = async () => {
      setLoading(true)
      try {
        // Filter mock data based on department

        const result = await getApprovals(department)
        const deptEnum = getDepartmentEnum(department)
        let filteredApprovals = result
        
        if (deptEnum === Department.SEEDS) {
          filteredApprovals = result.filter(app => 
            ['Hybrid Crops', 'Variety Crops'].includes(app.category)
          )
        } else if (deptEnum === Department.FERTILIZERS) {
          filteredApprovals = result.filter(app => 
            ['NBS Fertilizers', 'Non-NBS Fertilizers'].includes(app.category)
          )
        } else if (deptEnum === Department.PESTICIDES) {
          filteredApprovals = result.filter(app => 
            ['Insecticides', 'Fungicides', 'Herbicides'].includes(app.category)
          )
        }
        
        setApprovals(filteredApprovals)
      } catch (error) {
        console.error('Error fetching approvals data:', error)
        setApprovals([])
      } finally {
        setLoading(false)
      }
    }

    fetchApprovals()
  }, [department])

  // Filter data
  let filteredData = approvals

  if (categoryFilter !== 'ALL') {
    filteredData = filteredData.filter(app => app.category === categoryFilter)
  }

  if (statusFilter !== 'ALL') {
    filteredData = filteredData.filter(app => app.status === statusFilter)
  }

  if (searchTerm) {
    filteredData = filteredData.filter(app =>
      app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.approvalNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  const categories = ['ALL', 'Hybrid Crops', 'Variety Crops', 'NBS Fertilizers', 'Non-NBS Fertilizers', 'Insecticides', 'Fungicides', 'Herbicides']
  const statuses = ['ALL', 'Active', 'Expired', 'Suspended']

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
              {getDepartmentTitle(department)} Approvals
            </h1>
            <p className="text-sm text-gray-600">Detailed approval records and license management</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>{getDepartmentTitle(department)} Approval Details</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {filteredData.length} approvals
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading approval details...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search approvals..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48">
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
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Approval ID</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Company Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Product Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Category</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Approval Number</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Approval Date</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Validity Period</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Approved By</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">District</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">License Type</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Status</th>
                      <th className="text-left p-3 font-medium text-gray-700">Conditions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((approval, index) => (
                      <tr key={approval.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <span className="font-medium text-blue-600">{approval.id}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{approval.companyName}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{approval.productName}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge variant="outline">{approval.category}</Badge>
                        </td>
                        <td className="p-3 border-r">
                          <span className="font-medium text-green-600">{approval.approvalNumber}</span>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{approval.approvalDate}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{approval.validityPeriod}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{approval.approvedBy}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{approval.district}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{approval.licenseType}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getStatusColor(approval.status)}>
                            {approval.status}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <span className="text-sm text-gray-600">{approval.conditions}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No approvals found matching the current filters.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 p-4 rounded-lg text-center border-l-4 border-green-500">
                  <p className="text-sm text-green-600 mb-2">Active Approvals</p>
                  <p className="text-2xl font-bold text-green-700">
                    {filteredData.filter(a => a.status === 'Active').length}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center border-l-4 border-blue-500">
                  <p className="text-sm text-blue-600 mb-2">Total Approvals</p>
                  <p className="text-2xl font-bold text-blue-700">{filteredData.length}</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center border-l-4 border-yellow-500">
                  <p className="text-sm text-yellow-600 mb-2">Expiring Soon</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {filteredData.filter(a => a.validityPeriod === '1 Year').length}
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center border-l-4 border-purple-500">
                  <p className="text-sm text-purple-600 mb-2">Categories</p>
                  <p className="text-2xl font-bold text-purple-700">
                    {new Set(filteredData.map(a => a.category)).size}
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {filteredData.length} approvals</span>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
