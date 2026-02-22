'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Search, Download, ArrowLeft, Loader2, Calendar, Clock, AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getDelayApplicationsByDelayType } from '@/actions/dashboard/actions'
import {getDistrictName} from '@/components/utils/helpers'

interface DelayDetail {
  referenceNumber: string
  companyName: string
  currentStage: string
  delayType: 'PENDING' | 'REJECTED' | 'STAGE_DELAY' | 'BOTTLENECK'
  delayDays: number
  officerName: string
  district: string
  priority?: 'High' | 'Medium' | 'Low'
  lastAction?: string
  remarks?: string
}

const getDelayTypeColor = (type: string) => {
  switch (type) {
    case 'PENDING': return 'bg-green-100 text-green-800'
    case 'REJECTED': return 'bg-purple-100 text-purple-800'
    case 'STAGE_DELAY': return 'bg-red-100 text-red-800'
    case 'BOTTLENECK': return 'bg-orange-100 text-orange-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getPriorityColor = (priority?: string) => {
  switch (priority) {
    case 'High': return 'bg-red-100 text-red-800'
    case 'Medium': return 'bg-yellow-100 text-yellow-800'
    case 'Low': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

// Function to determine priority based on delayDays
const getPriorityFromDelayDays = (delayDays: number): 'High' | 'Medium' | 'Low' => {
  if (delayDays > 15) return 'High'
  if (delayDays >= 7) return 'Medium'
  return 'Low'
}

export default function DelayAnalysisPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedDate = searchParams.get('date') || new Date().toISOString().split('T')[0]
  const delayType = searchParams.get('type') || 'all'
  const department = searchParams.get('department') || ''

  const [searchTerm, setSearchTerm] = useState('')
  const [stageFilter, setStageFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState('ALL')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<DelayDetail[]>([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await getDelayApplicationsByDelayType(delayType, department, selectedDate)
        console.log('res', res)
        const mappedData = res.map((item: any) => ({
          ...item,
          priority: getPriorityFromDelayDays(item.delayDays),
          lastAction: item.lastAction || 'N/A',
          remarks: item.remarks || 'No remarks',
        }))
        setData(mappedData || [])
      } catch (err) {
        setError('Failed to fetch delay data')
        console.error('Error fetching delay data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [department, delayType, selectedDate])

 // Derived filtered data
const filteredData = data.filter(item => {
  const typeMap: { [key: string]: string } = {
    'stage': 'STAGE_DELAY',
    'bottleneck': 'BOTTLENECK',
    'rejection': 'REJECTED',
    'pending': 'PENDING'
  }

  const matchesDelayType = delayType === 'all' || item.delayType === typeMap[delayType]
  const matchesPriority = priorityFilter === 'ALL' || item.priority === priorityFilter
  const matchesSearch = searchTerm
    ? item.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase())
    : true

  return matchesDelayType && matchesPriority && matchesSearch
})

const priorities = ['ALL', 'High', 'Medium', 'Low']
  const stages = ['ALL', 'Technical Review', 'Officer Review', 'Quality Check', 'Final Approval', 'Document Verification', 'MAO']

  const getPageTitle = () => {
    const typeMap: { [key: string]: string } = {
      'stage': 'Application Stage Delays',
      'bottleneck': 'Officer Bottlenecks',
      'rejection': 'Rejections by Stage',
      'pending': 'Longest Pending Cases',
      'all': 'All Delay Analysis'
    }
    return typeMap[delayType] || 'Delay Analysis'
  }

  const handleExport = () => {
    console.log('Exporting data to Excel...')
    // Implement actual export logic here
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
              Detailed analysis for {new Date(selectedDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Delay Details - {new Date(selectedDate).toLocaleDateString()}</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {data.length} cases
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading delay analysis...</span>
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
      placeholder="Search applications..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="w-64"
    />
  </div>

  {/* Priority Filter */}
  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
    <SelectTrigger className="w-32">
      <SelectValue placeholder="Priority" />
    </SelectTrigger>
    <SelectContent>
      {priorities.map(priority => (
        <SelectItem key={priority} value={priority}>
          {priority === 'ALL' ? 'All Priorities' : priority}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>

  <Button variant="outline" size="sm" onClick={handleExport}>
    <Download className="w-4 h-4 mr-2" />
    Export Excel
  </Button>
</div>

              {/* Table */}
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Reference Number</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Company Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Current Stage</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Delay Type</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Delay Days</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Responsible Officer</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">District</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Priority</th>
                      {/* <th className="text-left p-3 font-medium text-gray-700 border-r">Last Action</th>
                      <th className="text-left p-3 font-medium text-gray-700">Remarks</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((delay, index) => (
                      <tr key={delay.referenceNumber} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <span className="font-medium text-blue-600">{delay.referenceNumber}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{delay.companyName}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{delay.currentStage}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getDelayTypeColor(delay.delayType)}>
                            {delay.delayType}
                          </Badge>
                        </td>
                        <td className="p-3 border-r text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <Clock className="w-4 h-4 text-red-500" />
                            <span className={`font-bold ${delay.delayDays > 30 ? 'text-red-600' : delay.delayDays > 15 ? 'text-orange-600' : 'text-yellow-600'}`}>
                              {delay.delayDays}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{delay.officerName}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-600">{getDistrictName(delay.district)}</span>
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getPriorityColor(delay.priority)}>
                            {delay.priority || 'N/A'}
                          </Badge>
                        </td>
                        {/* <td className="p-3 border-r">
                          <span className="text-sm text-gray-600">{delay.lastAction || 'N/A'}</span>
                        </td>
                        <td className="p-3">
                          <span className="text-sm text-gray-600">{delay.remarks || 'No remarks'}</span>
                        </td> */}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {data.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No delay cases found.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-red-50 p-4 rounded-lg text-center border-l-4 border-red-500">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <p className="text-sm text-red-600">High Priority</p>
                  </div>
                  <p className="text-2xl font-bold text-red-700">
                    {data.filter(d => d.priority === 'High').length}
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center border-l-4 border-orange-500">
                  <p className="text-sm text-orange-600 mb-2">Avg Delay Days</p>
                  <p className="text-2xl font-bold text-orange-700">
                    {data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.delayDays, 0) / data.length) : 0}
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center border-l-4 border-purple-500">
                  <p className="text-sm text-purple-600 mb-2">Max Delay</p>
                  <p className="text-2xl font-bold text-purple-700">
                    {data.length > 0 ? Math.max(...data.map(d => d.delayDays)) : 0} days
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center border-l-4 border-blue-500">
                  <p className="text-sm text-blue-600 mb-2">Total Cases</p>
                  <p className="text-2xl font-bold text-blue-700">{data.length}</p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {data.length} delay cases for {new Date(selectedDate).toLocaleDateString()}</span>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}