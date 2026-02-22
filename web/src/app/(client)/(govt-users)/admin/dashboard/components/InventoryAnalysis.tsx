'use client'

import { JSX, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, TooltipProps, Tooltip } from 'recharts'
import { useRouter } from 'next/navigation'

interface InventoryItem {
  productName: string
  lowStock: number
  balanceStock: number
  totalStockReceived: number
}

interface ChartContainerProps {
  config: {
    [key: string]: {
      label: string
      color: string
    }
  }
  className?: string
  children: React.ReactNode
}

interface ChartTooltipProps {
  content: (props: TooltipProps<number, string>) => JSX.Element | null
}

interface InventoryAnalysisProps {
  data: InventoryItem[]
}

export function InventoryAnalysis({ data }: InventoryAnalysisProps) {
  const [selectedProduct, setSelectedProduct] = useState('Cotton')
  const [selectedMonth, setSelectedMonth] = useState('Jan - 2024')

  const months = [
    'Jan - 2024', 'Feb - 2024', 'Mar - 2024', 'Apr - 2024', 
    'May - 2024', 'Jun - 2024', 'Jul - 2024', 'Aug - 2024',
    'Sep - 2024', 'Oct - 2024', 'Nov - 2024', 'Dec - 2024'
  ]

  const products = ['Cotton', 'Onion', 'Paddy', 'Mirchi', 'Tomato']

  const selectedProductData = data.find(item => item.productName === selectedProduct) || data[2]

  const chartData = data.map(item => ({
    name: item.productName,
    lowStock: item.lowStock,
    balanceStock: item.balanceStock,
    total: item.totalStockReceived
  }))

  const getBarColor = (productName: string, dataKey: string) => {
    return dataKey === 'lowStock' ? '#EF4444' : '#10B981'
  }

  const router = useRouter()

  const handleInventoryClick = (product?: string) => {
    const productParam = product || 'All Products'
    router.push(`/admin/dashboard/inventory?product=${encodeURIComponent(productParam)}`)
  }

  return (
    <Card className="mb-6 bg-white cursor-pointer hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="text-sm font-medium">Inventory Analysis</CardTitle>
            <p className="text-xs text-gray-600 mt-1">Top 5 least products in the inventory</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={selectedProduct} onValueChange={setSelectedProduct}>
              <SelectTrigger className="w-32 text-xs">
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                {products.map(product => (
                  <SelectItem key={product} value={product} className="text-xs">{product}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-32 text-xs">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month} value={month} className="text-xs">{month}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="h-80 mb-4 cursor-pointer" onClick={() => handleInventoryClick()}>
          <ChartContainer
            className="h-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={chartData} 
                margin={{ top: 20, right: 20, left: 10, bottom: 60 }}
                barCategoryGap="15%"
              >
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  content={(props) => {
                    const { active, payload, label } = props as any;
                    if (active && payload && payload.length) {
                      const total = payload.reduce((sum: number, entry: { value?: number }) => sum + (entry.value || 0), 0)
                      return (
                        <div className="bg-white p-2 border border-gray-200 rounded-lg shadow-md">
                          <p className="font-medium text-xs text-gray-800 mb-1">{label}</p>
                          <p className="text-xs text-gray-600">Total Stock: {total} Tonnes</p>
                          {payload.map((entry: { name: string; value?: number; color?: string }, index: number) => (
                            <div key={index} className="flex items-center justify-between">
                              <div className="flex items-center">
                                <div 
                                  className="w-2 h-2 rounded-full mr-1" 
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-xs">{entry.name}:</span>
                              </div>
                              <span className="text-xs font-medium ml-2">{entry.value} Tonnes</span>
                            </div>
                          ))}
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar 
                  dataKey="lowStock" 
                  stackId="stock"
                  fill="#EF4444"
                  radius={[0, 0, 0, 0]}
                />
                <Bar 
                  dataKey="balanceStock" 
                  stackId="stock"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        <div 
          className="bg-gray-50 p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
          onClick={() => handleInventoryClick(selectedProduct)}
        >
          <h4 className="font-medium text-sm text-gray-800 mb-2">{selectedProduct} Stock Details</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-600 rounded"></div>
              <div>
                <p className="text-xs text-gray-600">{selectedProduct} Total Stock</p>
                <p className="font-medium text-sm text-gray-800">{selectedProductData.totalStockReceived} Tonnes</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <div>
                <p className="text-xs text-gray-600">Low Stock</p>
                <p className="font-medium text-sm text-red-600">{selectedProductData.lowStock} Tonnes</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <div>
                <p className="text-xs text-gray-600">Balance Stock</p>
                <p className="font-medium text-sm text-green-600">{selectedProductData.balanceStock} Tonnes</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="bg-red-50 p-2 rounded-lg text-center">
            <p className="text-xs text-red-600">Critical Stock</p>
            <p className="text-sm font-medium text-red-700">
              {data.filter(item => item.balanceStock < 100).length}
            </p>
            <p className="text-xs text-red-500">Products</p>
          </div>
          <div className="bg-yellow-50 p-2 rounded-lg text-center">
            <p className="text-xs text-yellow-600">Low Stock</p>
            <p className="text-sm font-medium text-yellow-700">
              {data.filter(item => item.balanceStock >= 100 && item.balanceStock < 300).length}
            </p>
            <p className="text-xs text-yellow-500">Products</p>
          </div>
          <div className="bg-green-50 p-2 rounded-lg text-center">
            <p className="text-xs text-green-600">Adequate Stock</p>
            <p className="text-sm font-medium text-green-700">
              {data.filter(item => item.balanceStock >= 300).length}
            </p>
            <p className="text-xs text-green-500">Products</p>
          </div>
          <div className="bg-blue-50 p-2 rounded-lg text-center">
            <p className="text-xs text-blue-600">Total Products</p>
            <p className="text-sm font-medium text-blue-700">{data.length}</p>
            <p className="text-xs text-blue-500">Monitored</p>
          </div>
        </div>

        <div className="mt-3 text-center">
          <p className="text-xs text-gray-500">Click on chart or legend to view detailed inventory analysis</p>
        </div>
      </CardContent>
    </Card>
  )
}