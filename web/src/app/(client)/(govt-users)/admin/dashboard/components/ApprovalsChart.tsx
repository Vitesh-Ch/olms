'use client'

import { useRouter } from 'next/navigation'
import { ApprovalData, Department } from '../../../../../../actions/dashboard/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

interface ApprovalsChartProps {
  data: ApprovalData[]
  selectedDepartment: Department
}

export function ApprovalsChart({ data, selectedDepartment }: ApprovalsChartProps) {
  const router = useRouter()

  const getTitle = () => {
    switch (selectedDepartment) {
      case Department.SEEDS:
        return 'Total Approvals of Crops and Hybrids'
      case Department.FERTILIZERS:
        return 'Total Approvals of NBS & Non NBS Fertilizers'
      case Department.PESTICIDES:
        return 'Total Approvals of Pesticides'
      default:
        return 'Total Approvals'
    }
  }

  // Handle bar click to navigate to detailed approvals page
  const handleBarClick = (data: any) => {
    const deptParam = selectedDepartment.toLowerCase()
    router.push(`/admin/dashboard/approvals/${deptParam}`)
  }

  // Handle card click to navigate to detailed approvals page
  const handleCardClick = () => {
    const deptParam = selectedDepartment.toLowerCase()
    router.push(`/admin/dashboard/approvals/${deptParam}`)
  }

  return (
    <Card className="mb-8 bg-white cursor-pointer hover:shadow-lg transition-shadow" onClick={handleCardClick}>
      <CardHeader>
        <CardTitle>{getTitle()}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 mb-4">
          <ChartContainer
            config={{
              count: { label: "Approvals", color: "#10B981" }
            }}
            className="h-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={data} 
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                onClick={handleBarClick}
                className="cursor-pointer"
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="category" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar 
                  dataKey="count" 
                  fill="var(--color-count)"
                  radius={[4, 4, 0, 0]}
                  className="hover:opacity-80 cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
        
        {/* Summary Cards - CLICKABLE */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.map((approval, index) => (
            <div 
              key={index} 
              className="bg-green-50 p-4 rounded-lg text-center cursor-pointer hover:bg-green-100 transition-colors"
              onClick={(e) => {
                e.stopPropagation()
                handleCardClick()
              }}
            >
              <h4 className="text-sm font-medium text-green-800">{approval.category}</h4>
              <p className="text-2xl font-bold text-green-600 mt-1">{approval.count}</p>
              <p className="text-sm text-green-500">{approval.percentage}% of total</p>
            </div>
          ))}
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">Click on bars or tiles to view detailed approval records</p>
        </div>
      </CardContent>
    </Card>
  )
}
