"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Building, Award, Store, ClipboardCheck, Package, BarChart3, Leaf } from 'lucide-react'
import { useRouter } from "next/navigation"

interface FertilizersDashboardProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function FertilizersDashboard({ userRole }: FertilizersDashboardProps) {
  const router = useRouter()

  const reports = [
    {
      id: "total-licenses",
      title: "Total Number of Licenses",
      description: "Comprehensive overview of all fertilizer licenses",
      icon: Award,
      color: "bg-blue-500",
      route: "/mis-reports/fertilizers/total-licenses"
    },
    {
      id: "manufacturing-f",
      title: "Manufacturing (F) Licenses",
      description: "Manufacturing fertilizer license details",
      icon: Building,
      color: "bg-green-500",
      route: "/mis-reports/fertilizers/manufacturing-f"
    },
    {
      id: "manufacturing-a2",
      title: "Manufacturing (A2) Licenses",
      description: "Manufacturing A2 category license details",
      icon: Building,
      color: "bg-purple-500",
      route: "/mis-reports/fertilizers/manufacturing-a2"
    },
    {
      id: "state-wholesale",
      title: "State Wholesale Licenses",
      description: "State-level wholesale fertilizer licenses",
      icon: Store,
      color: "bg-orange-500",
      route: "/mis-reports/fertilizers/state-wholesale"
    },
    {
      id: "retail-licenses",
      title: "Retail Licenses",
      description: "Retail fertilizer dealer licenses",
      icon: Store,
      color: "bg-teal-500",
      route: "/mis-reports/fertilizers/retail-licenses"
    },
    {
      id: "license-processing",
      title: "License Processing Status",
      description: "Status of license applications in process",
      icon: ClipboardCheck,
      color: "bg-red-500",
      route: "/mis-reports/fertilizers/license-processing"
    },
    {
      id: "license-status",
      title: "License Status Report",
      description: "Current status of all fertilizer licenses",
      icon: FileText,
      color: "bg-indigo-500",
      route: "/mis-reports/fertilizers/license-status"
    },
    {
      id: "inspection-report",
      title: "Inspection Report",
      description: "Fertilizer facility inspection reports",
      icon: ClipboardCheck,
      color: "bg-pink-500",
      route: "/mis-reports/fertilizers/inspection-report"
    },
    {
      id: "processing-days",
      title: "Processing Days Report",
      description: "License processing time analysis",
      icon: BarChart3,
      color: "bg-yellow-500",
      route: "/mis-reports/fertilizers/processing-days"
    },
    {
      id: "stock-report",
      title: "Stock Report",
      description: "Fertilizer stock and inventory reports",
      icon: Package,
      color: "bg-cyan-500",
      route: "/mis-reports/fertilizers/stock-report"
    }
  ]

  const handleReportClick = (route: string) => {
    router.push(route)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fertilizers Reports</h2>
          <p className="text-gray-600 mt-1">Comprehensive reporting system for fertilizers management</p>
        </div>
        <div className="flex items-center space-x-2">
          <Leaf className="h-6 w-6 text-green-600" />
          <span className="text-sm text-gray-500">{reports.length} Reports Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => {
          const IconComponent = report.icon
          return (
            <Card key={report.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${report.color} text-white group-hover:scale-110 transition-transform`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                </div>
                <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                  {report.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {report.description}
                </p>
                <Button 
                  onClick={() => handleReportClick(report.route)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  View Report
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
              </div>
              <FileText className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">License Reports</p>
                <p className="text-2xl font-bold text-gray-900">5</p>
              </div>
              <Award className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Status Reports</p>
                <p className="text-2xl font-bold text-gray-900">3</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Stock Reports</p>
                <p className="text-2xl font-bold text-gray-900">1</p>
              </div>
              <Package className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
