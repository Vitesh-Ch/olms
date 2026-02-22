'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Department } from '../../../../../../../actions/dashboard/types'
import { getTopFiveCompanies } from '../../../../../../../actions/dashboard/actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Search, Download, ArrowLeft, Loader2, Building2, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getVillageName, getMandalName, getDistrictName } from "@/components/utils/helpers";

// Define the TopCompany interface to match the backend data structure
interface TopCompany {
  id: string;
  name: string;
  count: number;
  department: string;
  district: string;
  mandal: string;
  village: string;
  validity: string;
  rank: number;
}

const getDepartmentTitle = (dept: string) => {
  switch (dept.toUpperCase()) {
    case 'SEEDS': return 'Seeds'
    case 'FERTILIZERS': return 'Fertilizers'
    case 'PESTICIDES': return 'Pesticides'
    default: return 'All'
  }
}

const getCompanyTypeTitle = (dept: string) => {
  switch (dept.toUpperCase()) {
    case 'SEEDS': return 'Crops and Hybrids'
    case 'FERTILIZERS': return 'Fertilizer Grades'
    case 'PESTICIDES': return 'Pesticides'
    default: return 'Products'
  }
}

export default function TopCompaniesPage() {
  const params = useParams()
  const router = useRouter()
  const department = params.department as string
  
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('count')
  const [companies, setCompanies] = useState<TopCompany[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch companies data from backend
  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true)
      try {
        const data = await getTopFiveCompanies(department.toUpperCase() as unknown as Department);
        console.log('Fetched companies data:', data)
        // Map the fetched data to the TopCompany interface
        const mappedCompanies: TopCompany[] = data.map((item: any) => ({
          id: item.licenseNumber,
          name: item.firmName,
          count: item.cropCount,
          department: department.toUpperCase(),
          district: item.district,
          mandal: item.mandal,
          village: item.village,
          validity: item.validity,
          rank: item.rank
        }))
        setCompanies(mappedCompanies)
      } catch (error) {
        console.error('Error fetching companies data:', error)
        setCompanies([])
      } finally {
        setLoading(false)
      }
    }

    fetchCompanies()
  }, [department])

  // Filter and sort data
  let filteredData = companies

  // Filter by search term
  if (searchTerm) {
    filteredData = filteredData.filter(company =>
      company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.id.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  // Sort data
  filteredData = [...filteredData].sort((a, b) => {
    switch (sortBy) {
      case 'count':
        return b.count - a.count
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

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
              Top {getDepartmentTitle(department as unknown as Department)} Companies
            </h1>
            <p className="text-sm text-gray-600">Companies with maximum {getCompanyTypeTitle(department as unknown as Department).toLowerCase()}</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Top Companies - {getCompanyTypeTitle(department as unknown as Department)}</span>
            <Badge variant="outline" className="text-sm">
              {filteredData.length} companies
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading companies data...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search companies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="count">By Count (High to Low)</SelectItem>
                    <SelectItem value="name">By Name (A to Z)</SelectItem>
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
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Rank</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Company ID</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Company Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Department</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">{getCompanyTypeTitle(department as unknown as Department)} Count</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">District</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Mandal</th>
                      <th className="text-left p-3 font-medium text-gray-700">Village</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((company, index) => (
                      <tr key={company.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                              index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                            }`}>
                              {company.rank}
                            </div>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="font-medium text-gray-600">{company.id}</span>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-2">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-900">{company.name || "SEEDS FORM"}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <Badge variant="outline">
                            {getDepartmentTitle(company.department)}
                          </Badge>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-blue-500" />  
                            <span className="text-xl font-bold text-blue-600">{company.count}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="font-medium text-gray-600">{getDistrictName(company.district)}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="font-medium text-gray-600">{getMandalName(company.district,company.mandal)}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-medium text-gray-600">{getVillageName(company.district,company.mandal,company.village)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No companies found matching the current filters.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-blue-600 mb-1">Total Companies</p>
                  <p className="text-2xl font-bold text-blue-700">{companies.length}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-green-600 mb-1">Total {getCompanyTypeTitle(department as unknown as Department)}</p>
                  <p className="text-2xl font-bold text-green-700">
                    {companies.reduce((sum, c) => sum + c.count, 0)}
                  </p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-yellow-600 mb-1">Average per Company</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {companies.length > 0 ? Math.round(companies.reduce((sum, c) => sum + c.count, 0) / companies.length) : 0}
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <p className="text-sm text-purple-600 mb-1">Top Performer</p>
                  <p className="text-lg font-bold text-purple-700">
                    {companies.length > 0 ? companies[0]?.name.split(' ')[0] : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {filteredData.length} companies</span>
                <span>• Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}