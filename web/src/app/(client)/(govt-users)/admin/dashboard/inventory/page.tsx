'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input';
import { Search, Download, ArrowLeft, Loader2, Package, AlertTriangle, TrendingDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface InventoryDetail {
  id: string
  productName: string
  category: string
  supplier: string
  batchNumber: string
  totalStockReceived: number
  lowStock: number
  balanceStock: number
  unitPrice: number
  totalValue: number
  lastUpdated: string
  expiryDate: string
  storageLocation: string
  qualityGrade: 'A' | 'B' | 'C'
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expired'
}

const mockInventoryDetails: InventoryDetail[] = [
  {
    id: 'INV001',
    productName: 'Onion',
    category: 'Seeds',
    supplier: 'Mahyco Seeds Ltd',
    batchNumber: 'ON2024001',
    totalStockReceived: 450,
    lowStock: 380,
    balanceStock: 70,
    unitPrice: 125.50,
    totalValue: 8785,
    lastUpdated: '2024-01-15',
    expiryDate: '2024-12-31',
    storageLocation: 'Warehouse A-1',
    qualityGrade: 'A',
    status: 'Low Stock'
  },
  {
    id: 'INV002',
    productName: 'Paddy',
    category: 'Seeds',
    supplier: 'Bayer CropScience',
    batchNumber: 'PD2024002',
    totalStockReceived: 520,
    lowStock: 180,
    balanceStock: 340,
    unitPrice: 98.75,
    totalValue: 33575,
    lastUpdated: '2024-01-14',
    expiryDate: '2025-06-30',
    storageLocation: 'Warehouse B-2',
    qualityGrade: 'A',
    status: 'In Stock'
  },
  {
    id: 'INV003',
    productName: 'Cotton',
    category: 'Seeds',
    supplier: 'Syngenta India',
    batchNumber: 'CT2024003',
    totalStockReceived: 329,
    lowStock: 272,
    balanceStock: 48,
    unitPrice: 156.25,
    totalValue: 7500,
    lastUpdated: '2024-01-13',
    expiryDate: '2024-08-15',
    storageLocation: 'Warehouse A-3',
    qualityGrade: 'B',
    status: 'Low Stock'
  },
  {
    id: 'INV004',
    productName: 'Mirchi',
    category: 'Seeds',
    supplier: 'Pioneer Hi-Bred',
    batchNumber: 'MR2024004',
    totalStockReceived: 680,
    lowStock: 220,
    balanceStock: 460,
    unitPrice: 89.50,
    totalValue: 41170,
    lastUpdated: '2024-01-12',
    expiryDate: '2025-03-20',
    storageLocation: 'Warehouse C-1',
    qualityGrade: 'A',
    status: 'In Stock'
  },
  {
    id: 'INV005',
    productName: 'Tomato',
    category: 'Seeds',
    supplier: 'Kaveri Seeds',
    batchNumber: 'TM2024005',
    totalStockReceived: 390,
    lowStock: 180,
    balanceStock: 210,
    unitPrice: 112.75,
    totalValue: 23677.5,
    lastUpdated: '2024-01-11',
    expiryDate: '2024-11-30',
    storageLocation: 'Warehouse B-1',
    qualityGrade: 'A',
    status: 'In Stock'
  }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'In Stock': return 'bg-green-100 text-green-800'
    case 'Low Stock': return 'bg-yellow-100 text-yellow-800'
    case 'Out of Stock': return 'bg-red-100 text-red-800'
    case 'Expired': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

const getQualityColor = (grade: string) => {
  switch (grade) {
    case 'A': return 'bg-green-100 text-green-800'
    case 'B': return 'bg-yellow-100 text-yellow-800'
    case 'C': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export default function InventoryPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const productFilter = searchParams.get('product') || 'All Products'
  
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [qualityFilter, setQualityFilter] = useState('ALL')
  const [supplierFilter, setSupplierFilter] = useState('ALL')
  const [loading, setLoading] = useState(false)

  // Filter data
  let filteredData = mockInventoryDetails

  if (productFilter !== 'All Products') {
    filteredData = filteredData.filter(item => item.productName === productFilter)
  }

  if (statusFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.status === statusFilter)
  }

  if (qualityFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.qualityGrade === qualityFilter)
  }

  if (supplierFilter !== 'ALL') {
    filteredData = filteredData.filter(item => item.supplier === supplierFilter)
  }

  if (searchTerm) {
    filteredData = filteredData.filter(item =>
      item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  const statuses = ['ALL', 'In Stock', 'Low Stock', 'Out of Stock', 'Expired']
  const qualities = ['ALL', 'A', 'B', 'C']
  const suppliers = ['ALL', 'Mahyco Seeds Ltd', 'Bayer CropScience', 'Syngenta India', 'Pioneer Hi-Bred', 'Kaveri Seeds']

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
              Inventory Management
            </h1>
            <p className="text-sm text-gray-600">
              Detailed stock analysis and inventory tracking
              {productFilter !== 'All Products' && ` - ${productFilter}`}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="w-5 h-5 text-blue-600" />
              <span>Inventory Details</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {filteredData.length} products
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading inventory data...</span>
              </div>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search inventory..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                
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

                <Select value={qualityFilter} onValueChange={setQualityFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Quality" />
                  </SelectTrigger>
                  <SelectContent>
                    {qualities.map(quality => (
                      <SelectItem key={quality} value={quality}>
                        {quality === 'ALL' ? 'All Grades' : `Grade ${quality}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map(supplier => (
                      <SelectItem key={supplier} value={supplier}>
                        {supplier === 'ALL' ? 'All Suppliers' : supplier}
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
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Product ID</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Product Name</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Supplier</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Batch Number</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Total Received</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Low Stock</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Balance Stock</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Unit Price</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Total Value</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Quality Grade</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Status</th>
                      <th className="text-left p-3 font-medium text-gray-700 border-r">Storage Location</th>
                      <th className="text-left p-3 font-medium text-gray-700">Expiry Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((item, index) => (
                      <tr key={item.id} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                        <td className="p-3 border-r">
                          <span className="font-medium text-blue-600">{item.id}</span>
                        </td>
                        <td className="p-3 border-r">
                          <div className="flex items-center space-x-2">
                            <Package className="w-4 h-4 text-gray-400" />
                            <span className="font-medium text-gray-900">{item.productName}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-gray-900">{item.supplier}</span>
                        </td>
                        <td className="p-3 border-r">
                          <span className="font-mono text-sm text-gray-600">{item.batchNumber}</span>
                        </td>
                        <td className="p-3 border-r text-center">
                          <span className="font-medium text-gray-900">{item.totalStockReceived} T</span>
                        </td>
                        <td className="p-3 border-r text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <TrendingDown className="w-4 h-4 text-red-500" />
                            <span className="font-medium text-red-600">{item.lowStock} T</span>
                          </div>
                        </td>
                        <td className="p-3 border-r text-center">
                          <span className={`font-bold ${item.balanceStock < 100 ? 'text-red-600' : item.balanceStock < 300 ? 'text-yellow-600' : 'text-green-600'}`}>
                            {item.balanceStock} T
                          </span>
                        </td>
                        <td className="p-3 border-r text-right">
                          <span className="text-gray-900">₹{item.unitPrice.toFixed(2)}</span>
                        </td>
                        <td className="p-3 border-r text-right">
                          <span className="font-medium text-green-600">₹{item.totalValue.toLocaleString()}</span>
                        </td>
                        <td className="p-3 border-r text-center">
                          <Badge className={getQualityColor(item.qualityGrade)}>
                            Grade {item.qualityGrade}
                          </Badge>
                        </td>
                        <td className="p-3 border-r">
                          <Badge className={getStatusColor(item.status)}>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="p-3 border-r">
                          <span className="text-sm text-gray-600">{item.storageLocation}</span>
                        </td>
                        <td className="p-3">
                          <span className="text-sm text-gray-600">{item.expiryDate}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No inventory records found matching the current filters.
                </div>
              )}

              {/* Summary Stats */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-red-50 p-4 rounded-lg text-center border-l-4 border-red-500">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <p className="text-sm text-red-600">Critical Stock</p>
                  </div>
                  <p className="text-2xl font-bold text-red-700">
                    {filteredData.filter(item => item.balanceStock < 100).length}
                  </p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg text-center border-l-4 border-yellow-500">
                  <p className="text-sm text-yellow-600 mb-2">Low Stock</p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {filteredData.filter(item => item.status === 'Low Stock').length}
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center border-l-4 border-green-500">
                  <p className="text-sm text-green-600 mb-2">Total Value</p>
                  <p className="text-2xl font-bold text-green-700">
                    ₹{filteredData.reduce((sum, item) => sum + item.totalValue, 0).toLocaleString()}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-center border-l-4 border-blue-500">
                  <p className="text-sm text-blue-600 mb-2">Total Stock</p>
                  <p className="text-2xl font-bold text-blue-700">
                    {filteredData.reduce((sum, item) => sum + item.balanceStock, 0)} T
                  </p>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
                <span>Showing {filteredData.length} inventory items</span>
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
