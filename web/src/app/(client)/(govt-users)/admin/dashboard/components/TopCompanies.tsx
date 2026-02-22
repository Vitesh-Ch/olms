'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TopCompany, Department } from '@/actions/dashboard/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getTopFiveCompanies } from '@/actions/dashboard/actions'
import { Loader2 } from 'lucide-react'

interface TopCompaniesProps {
  data?: TopCompany[] // optional since we'll fetch from BE
  selectedDepartment: Department
}

export function TopCompanies({selectedDepartment }: TopCompaniesProps) {
  const router = useRouter()
  const [companies, setCompanies] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const getTitle = () => {
    switch (selectedDepartment) {
      case Department.SEEDS:
        return 'Top 5 Companies with Max. Crops and Hybrids'
      case Department.FERTILIZERS:
        return 'Top 5 Companies with Max Fertilizer Grades'
      case Department.PESTICIDES:
        return 'Top 5 Companies with Max Pesticides'
      default:
        return 'Top Companies'
    }
  }

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true)
      try {
        const res = await getTopFiveCompanies(selectedDepartment)
        console.log('Fetched companies data:', res)
        // Map API response to UI format
        const mapped = res.map((c: any) => ({
          id: c.licenseNumber, // unique identifier
          name: c.firmName,
          count: c.cropCount,
          rank: c.rank,
          district: c.district,
          mandal: c.mandal,
          village: c.village,
          validity: c.validity,
        }))
        setCompanies(mapped)
      } catch (error) {
        console.error('Error fetching companies data:', error)
      }finally {
        setLoading(false)
      }
    }
    fetchCompanies()
  }, [selectedDepartment])

  const handleCardClick = () => {
    const deptParam = selectedDepartment.toLowerCase()
    router.push(`/admin/dashboard/top-companies/${deptParam}`)
  }

  if (loading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Delay Monitoring Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-80">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Loading companies data...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mb-8 bg-white cursor-pointer hover:shadow-lg transition-shadow" onClick={handleCardClick}>
      <CardHeader>
        <CardTitle className='text-sm'>{getTitle()}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {companies.slice(0, 5).map((company, index) => (
            <div
              key={company.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </div>
                <span className="font-small">{company.name || "SEEDS FORM"}</span>
              </div>
              <span className="text-lg font-bold text-blue-600">{company.count}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">Click to view detailed company analysis</p>
        </div>
      </CardContent>
    </Card>
  )
}
