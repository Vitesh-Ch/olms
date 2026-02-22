"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Building, Shield, Award, Store, Home, ClipboardCheck, Package, Users, Truck, ShoppingCart, BarChart3 } from 'lucide-react'
import { useRouter } from "next/navigation"

interface PesticidesDashboardProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function PesticidesDashboard({ userRole }: PesticidesDashboardProps) {
  const router = useRouter()

  const reports = [
    {
      id: "manufacturing-licenses",
      title: "Details of Manufacturing Licenses",
      description: "S.No, Name of the District, Mandal, Total Number of Mfg Licenses",
      icon: Building,
      color: "bg-blue-500",
      route: "/mis-reports/pesticides/manufacturing-licenses"
    },
    {
      id: "commercial-pest-control",
      title: "Commercial Pest Control Operations (Fumigation)",
      description: "S.No, Name of the Company, District, Mandal, ALP Operations, MBR Operations, Both ALP & MBR Operations, Total Number of PCO (Fumigation) Licenses",
      icon: Shield,
      color: "bg-green-500",
      route: "/mis-reports/pesticides/commercial-pest-control"
    },
    {
      id: "principal-certificate",
      title: "Principal Certificate (Appendix)",
      description: "S.No, Name of the Company, No of Distributors, Total Number of Products",
      icon: Award,
      color: "bg-purple-500",
      route: "/mis-reports/pesticides/principal-certificate"
    },
    {
      id: "retail-licenses",
      title: "Details of Pesticides Retail Licenses",
      description: "S.No, Name of the District, Division, Mandal, Private outlets, Societies (PACS / DCMS), RSKs, FPOs, Total",
      icon: Store,
      color: "bg-orange-500",
      route: "/mis-reports/pesticides/retail-licenses"
    },
    {
      id: "household-pest-control",
      title: "Pest Control Operations (House Hold)",
      description: "S.No, Name of the District, Mandal, Total Number Pest Control Operations (House Hold) Licenses",
      icon: Home,
      color: "bg-teal-500",
      route: "/mis-reports/pesticides/household-pest-control"
    },
    {
      id: "inspection-reports",
      title: "Status of Submission of Half Yearly Inspection Reports",
      description: "Manufacturing units inspection reports for specified period",
      icon: ClipboardCheck,
      color: "bg-red-500",
      route: "/mis-reports/pesticides/inspection-reports"
    },
    {
      id: "manufacturing-stock",
      title: "Status of Submission of Stock Report - Manufacturing Units",
      description: "Monthly stock reports from manufacturing units (Units in Kgs/Litres)",
      icon: Package,
      color: "bg-indigo-500",
      route: "/mis-reports/pesticides/manufacturing-stock"
    },
    {
      id: "marketers-stock",
      title: "Status of Submission of Stock Report - Marketers",
      description: "Monthly stock reports from marketers (Units in Kgs/Litres)",
      icon: Users,
      color: "bg-pink-500",
      route: "/mis-reports/pesticides/marketers-stock"
    },
    {
      id: "distributors-stock",
      title: "Status of Submission of Stock Report - Distributors",
      description: "Monthly stock reports from distributors (Units in Kgs/Litres)",
      icon: Truck,
      color: "bg-yellow-500",
      route: "/mis-reports/pesticides/distributors-stock"
    },
    {
      id: "retailers-stock",
      title: "Status of Submission of Stock Report - Retailer Dealers",
      description: "Monthly stock reports from retailer dealers (Units in Kgs/Litres)",
      icon: ShoppingCart,
      color: "bg-cyan-500",
      route: "/mis-reports/pesticides/retailers-stock"
    }
  ]

  const handleReportClick = (route: string) => {
    router.push(route)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pesticides Reports</h2>
          <p className="text-gray-600 mt-1">Comprehensive reporting system for pesticides management</p>
        </div>
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-6 w-6 text-green-600" />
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
                <p className="text-sm text-gray-600">Stock Reports</p>
                <p className="text-2xl font-bold text-gray-900">4</p>
              </div>
              <Package className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Inspection Reports</p>
                <p className="text-2xl font-bold text-gray-900">1</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
