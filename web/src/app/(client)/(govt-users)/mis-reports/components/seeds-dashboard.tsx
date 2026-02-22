"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Building, Award, Store, ClipboardCheck, Package, BarChart3, Sprout, Users, TrendingUp } from 'lucide-react'
import { useRouter } from "next/navigation"

interface SeedsDashboardProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function SeedsDashboard({ userRole }: SeedsDashboardProps) {
  const router = useRouter()

  const reports = [
    {
      id: "license-list",
      title: "License List Report",
      description: "Comprehensive list of all seed licenses",
      icon: Award,
      color: "bg-blue-500",
      route: "/mis-reports/seeds/license-list"
    },
    {
      id: "license-count",
      title: "License Count Report",
      description: "Statistical count of seed licenses by category",
      icon: BarChart3,
      color: "bg-green-500",
      route: "/mis-reports/seeds/license-count"
    },
    {
      id: "cropwise-license",
      title: "Crop-wise License Report",
      description: "License distribution by crop categories",
      icon: Sprout,
      color: "bg-purple-500",
      route: "/mis-reports/seeds/cropwise-license"
    },
    {
      id: "formd-receival",
      title: "Form-D Receival Report",
      description: "Form-D submission and receival status",
      icon: FileText,
      color: "bg-orange-500",
      route: "/mis-reports/seeds/formd-receival"
    },
    {
      id: "state-sales",
      title: "State Sales Report",
      description: "State-level seed sales analysis",
      icon: TrendingUp,
      color: "bg-teal-500",
      route: "/mis-reports/seeds/state-sales"
    },
    {
      id: "district-sales",
      title: "District Sales Report",
      description: "District-wise seed sales breakdown",
      icon: Store,
      color: "bg-red-500",
      route: "/mis-reports/seeds/district-sales"
    },
    {
      id: "production-plan",
      title: "Production Plan Report",
      description: "Seed production planning and targets",
      icon: ClipboardCheck,
      color: "bg-indigo-500",
      route: "/mis-reports/seeds/production-plan"
    },
    {
      id: "production-details",
      title: "Production Details Report",
      description: "Detailed seed production statistics",
      icon: Package,
      color: "bg-pink-500",
      route: "/mis-reports/seeds/production-details"
    },
    {
      id: "market-plan",
      title: "Market Plan Report",
      description: "Seed marketing plans and strategies",
      icon: Users,
      color: "bg-yellow-500",
      route: "/mis-reports/seeds/market-plan"
    },
    {
      id: "marketing-details",
      title: "Marketing Details Report",
      description: "Detailed seed marketing analysis",
      icon: TrendingUp,
      color: "bg-cyan-500",
      route: "/mis-reports/seeds/marketing-details"
    },
    {
      id: "application-status",
      title: "Application Status Report",
      description: "Status of seed license applications",
      icon: ClipboardCheck,
      color: "bg-gray-500",
      route: "/mis-reports/seeds/application-status"
    }
  ]

  const handleReportClick = (route: string) => {
    router.push(route)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Seeds Reports</h2>
          <p className="text-gray-600 mt-1">Comprehensive reporting system for seeds management</p>
        </div>
        <div className="flex items-center space-x-2">
          <Sprout className="h-6 w-6 text-green-600" />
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
                <p className="text-2xl font-bold text-gray-900">3</p>
              </div>
              <Award className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Sales Reports</p>
                <p className="text-2xl font-bold text-gray-900">4</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Production Reports</p>
                <p className="text-2xl font-bold text-gray-900">4</p>
              </div>
              <Package className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
