"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  FileText,
  Building2,
  Sprout,
  Shield,
  Users,
  TrendingUp,
  Calendar,
  Download,
  Filter,
  BarChart3,
  Badge,
  Wheat,
  Clock
} from "lucide-react"
import Link from "next/link"
import { Header } from "@/app/(client)/(govt-users)/mis-reports/components/layout/header"
import { useSession } from "next-auth/react";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";

export default function Dashboard() {
  const { data: session } = useSession();
  const privileges = session?.user.privileges ?? [];
  const roles = session?.user?.role
  const designation = session?.user?.username ?? ''
  
  const [selectedTab, setSelectedTab] = useState(() => {
    // Retrieve the last selected tab from localStorage, or default to 'fertilizers'
    return typeof window !== "undefined" ? localStorage.getItem("selectedTab") || "pesticides" : "pesticides";
  });
  
  // Update localStorage when the selected tab changes
  useEffect(() => {
    localStorage.setItem("selectedTab", selectedTab);
  }, [selectedTab]);
  
  const pesticidesReports = [
    {
      id: "application-reports-status",
      title: "Application report status",
      description: "Applications status",
      icon: Users,
      route: "/mis-reports/pesticides/application-reports-status",
      count: 1247,
      status: "active",
    },
    {
      id: "total-applications",
      title: "Status of Pesticides Applications",
      description: "View details of all applications",
      icon: FileText,
      route: "/mis-reports/view-report/total-applications?department=pesticides",
    },
    {
      id: "total-licenses",
      title: "Details of Pesticides Licenses",
      description: "View details of all licenses",
      icon: Shield,
      route: "/mis-reports/view-report/total-licenses?department=pesticides",
    },
    {
      id: "status-report",
      title: "Status Report of processed Applications (Time Taken)",
      description: "Analysis of application processing time",
      icon: Clock,
      route: "/mis-reports/view-report/status-report?department=pesticides",
    },
    {
      id: "employee-sla",
      title: "Employee SLA status",
      description: "Service Level Agreement status for employees",
      icon: Users,
      route: "/mis-reports/view-report/employee-sla?department=pesticides",
    },
    {
      id: "manufacturing-licenses",
      title: "Details of Manufacturing Licenses",
      description: "Complete details of all manufacturing licenses by district and mandal",
      icon: Building2,
      route: "/mis-reports/pesticides/manufacturing-licenses",
      count: 156,
      status: "active",
    },
    {
      id: "commercial-pest-control",
      title: "Commercial Pest Control Operations (Fumigation)",
      description: "ALP, MBR operations and total PCO licenses by company",
      icon: Shield,
      route: "/mis-reports/pesticides/commercial-pest-control",
      count: 89,
      status: "active",
    },
    {
      id: "principal-certificate",
      title: "Principal Certificate (Appendix)",
      description: "Company-wise distributors and product details",
      icon: FileText,
      route: "/mis-reports/pesticides/principal-certificate",
      count: 45,
      status: "active",
    },
    {
      id: "retail-licenses",
      title: "Details of Pesticides Retail Licenses",
      description: "Private outlets, societies, RSKs, and FPOs by district",
      icon: Users,
      route: "/mis-reports/pesticides/retail-licenses",
      count: 1247,
      status: "active",
    },
    {
      id: "household-pest-control",
      title: "Pest Control Operations (Household)",
      description: "Household pest control licenses by district and mandal",
      icon: Shield,
      route: "/mis-reports/pesticides/household-pest-control",
      count: 234,
      status: "active",
    },
    {
      id: "inspection-reports",
      title: "Status of Half Yearly Inspection Reports",
      description: "Manufacturing units inspection report submission status",
      icon: Calendar,
      route: "/mis-reports/pesticides/inspection-reports",
      count: 78,
      status: "pending",
    },
    {
      id: "manufacturing-stock",
      title: "Stock Report - Manufacturing Units",
      description: "Monthly stock report submission status for manufacturing units",
      icon: BarChart3,
      route: "/mis-reports/pesticides/manufacturing-stock",
      count: 156,
      status: "active",
    },
    {
      id: "marketers-stock",
      title: "Stock Report - Marketers",
      description: "Monthly stock report submission status for marketers",
      icon: TrendingUp,
      route: "/mis-reports/pesticides/marketers-stock",
      count: 89,
      status: "active",
    },
    {
      id: "distributors-stock",
      title: "Stock Report - Distributors",
      description: "Monthly stock report submission status for distributors",
      icon: Download,
      route: "/mis-reports/pesticides/distributors-stock",
      count: 345,
      status: "active",
    },
    {
      id: "retailers-stock",
      title: "Stock Report - Retailer Dealers",
      description: "Monthly stock report submission status for retailer dealers",
      icon: Users,
      route: "/mis-reports/pesticides/retailers-stock",
      count: 1247,
      status: "active",
    },
  ]

  const fertilizersReports = [
    // {
    //   id: "total-licenses",
    //   title: "Total Number of Licenses",
    //   description: "Complete breakdown of all fertilizer licenses by type and location",
    //   icon: FileText,
    //   route: "/mis-reports/fertilizers/total-licenses",
    //   count: 2456,
    //   status: "active",
    // },
    // {
    //   id: "manufacturing-f",
    //   title: "Details of Manufacturing F Licenses",
    //   description: "NPK granulated mixture and micronutrient manufacturing licenses",
    //   icon: Building2,
    //   route: "/mis-reports/fertilizers/manufacturing-f",
    //   count: 89,
    //   status: "active",
    // },
    // {
    //   id: "manufacturing-a2",
    //   title: "Details of Manufacturing A2 Licenses",
    //   description: "Organic fertilizers, biofertilizers, and biostimulants licenses",
    //   icon: Sprout,
    //   route: "/mis-reports/fertilizers/manufacturing-a2",
    //   count: 156,
    //   status: "active",
    // },
    // {
    //   id: "state-wholesale",
    //   title: "Details of State Wholesale Licenses",
    //   description: "AP state sources, other state, and imported fertilizer licenses",
    //   icon: TrendingUp,
    //   route: "/mis-reports/fertilizers/state-wholesale",
    //   count: 234,
    //   status: "active",
    // },
    // {
    //   id: "retail-licenses",
    //   title: "Details of Retail Licenses",
    //   description: "Private outlets, societies, RSKs, and FPOs retail licenses",
    //   icon: Users,
    //   route: "/mis-reports/fertilizers/fertilizers-retail",
    //   count: 1789,
    //   status: "active",
    // },
    // {
    //   id: "license-processing",
    //   title: "License Processing Status",
    //   description: "Applications received, under process, sanctioned, and rejected",
    //   icon: Filter,
    //   route: "/mis-reports/fertilizers/license-processing",
    //   count: 345,
    //   status: "pending",
    // },
    // {
    //   id: "license-status",
    //   title: "Valid, Grace Period, and Expired Licenses",
    //   description: "License validity status across all categories",
    //   icon: Calendar,
    //   route: "/mis-reports/fertilizers/license-status",
    //   count: 2456,
    //   status: "active",
    // },
    // {
    //   id: "inspection-report",
    //   title: "Half Yearly Inspection Report Status",
    //   description: "Manufacturing units inspection report submission status",
    //   icon: Shield,
    //   route: "/mis-reports/fertilizers/inspection-report",
    //   count: 245,
    //   status: "active",
    // },
    // {
    //   id: "processing-days",
    //   title: "Applications Pending Beyond Threshold Days",
    //   description: "Applications pending beyond specified processing days",
    //   icon: Calendar,
    //   route: "/mis-reports/fertilizers/processing-days",
    //   count: 23,
    //   status: "urgent",
    // },
    // {
    //   id: "stock-report",
    //   title: "Stock Report Status",
    //   description: "Biofertilizers, organic, and biostimulants stock report status",
    //   icon: BarChart3,
    //   route: "/mis-reports/fertilizers/stock-report",
    //   count: 567,
    //   status: "active",
    // },
    {
      id: "total-applications",
      title: "Status of Fertilizers Applications",
      description: "View details of all applications",
      icon: FileText,
      route: "/mis-reports/view-report/total-applications?department=fertilizers",
    },
    {
      id: "application-status",
      title: "Application Status Report",
      description: "Fertilizers license application processing status",
      icon: Shield,
      route: "/mis-reports/fertilizers/application-status",
      count: 123,
      status: "active",
    },
    {
      id: "total-licenses",
      title: "Details of Fertilizers Licenses",
      description: "View details of all licenses",
      icon: Shield,
      route: "/mis-reports/view-report/total-licenses?department=fertilizers",
    },
    {
      id: "status-report",
      title: "Status Report of processed Applications (Time Taken)",
      description: "Analysis of application processing time",
      icon: Clock,
      route: "/mis-reports/view-report/status-report?department=fertilizers",
    },
    {
      id: "employee-sla",
      title: "Employee SLA status",
      description: "Service Level Agreement status for employees",
      icon: Users,
      route: "/mis-reports/view-report/employee-sla?department=fertilizers",
    },
    {
      id: "manufacturing-f",
      title: "Details of Manufacturing F Licenses",
      description: "NPK granulated mixture and micronutrient manufacturing licenses",
      icon: Building2,
      route: "/mis-reports/view-report/manufacturing-f-license",
      count: 89,
      status: "active",
    },
    {
      id: "manufacturing-a2",
      title: "Details of Manufacturing A2 Licenses",
      description: "",
      icon: FileText,
      route: "/mis-reports/view-report/manufacturing-a2-license",
      count: 89,
      status: "active",
    },
  ]

  const seedsReports = [
    // {
    //   id: "license-list",
    //   title: "License List Report",
    //   description: "Complete list of all seed licenses with details",
    //   icon: FileText,
    //   route: "/mis-reports/seeds/license-list",
    //   count: 456,
    //   status: "active",
    // },
    // {
    //   id: "license-count",
    //   title: "License Count Report",
    //   description: "Statistical count of licenses by various categories",
    //   icon: BarChart3,
    //   route: "/mis-reports/seeds/license-count",
    //   count: 456,
    //   status: "active",
    // },
    {
      id: "application-status",
      title: "Application Status Report",
      description: "Seed license application processing status",
      icon: Shield,
      route: "/mis-reports/seeds/application-status",
      count: 123,
      status: "pending",
    },
    {
      id: "total-applications",
      title: "Status of Seeds Applications",
      description: "View details of all applications",
      icon: FileText,
      route: "/mis-reports/view-report/total-applications?department=seeds",
    },
    {
      id: "total-licenses",
      title: "License Count Report",
      description: "View details of all licenses",
      icon: Shield,
      route: "/mis-reports/view-report/total-licenses?department=seeds",
    },
    {
      id: "status-report",
      title: "Status Report of processed Applications (Time Taken)",
      description: "Analysis of application processing time",
      icon: Clock,
      route: "/mis-reports/view-report/status-report?department=seeds",
    },
    {
      id: "employee-sla",
      title: "Employee SLA status",
      description: "Service Level Agreement status for employees",
      icon: Users,
      route: "/mis-reports/view-report/employee-sla?department=seeds",
    },
    {
      id: "cropwise-license",
      title: "Crop-wise License Report",
      description: "License distribution across different crop categories",
      icon: Sprout,
      route: "/mis-reports/seeds/cropwise-count",
      count: 234,
      status: "active",
    },
    {
      id: "formd-receival",
      title: "Form-D Receival Report",
      description: "Form-D submission and receival status tracking",
      icon: Download,
      route: "/mis-reports/seeds/formD-receivals",
      count: 789,
      status: "active",
    },
    {
      id: "state-sales",
      title: "State Form-D report",
      description: "State-wide seed sales data and analytics",
      icon: TrendingUp,
      route: "/mis-reports/seeds/state-formD",
      count: 1234,
      status: "active",
    },
    {
      id: "district-sales",
      title: "District Form-D Report",
      description: "District-wise seed sales breakdown and analysis",
      icon: Users,
      route: "/mis-reports/seeds/district-formD",
      count: 567,
      status: "active",
    },
    {
      id: "production-plan",
      title: "Production Plan Report",
      description: "Seed production planning and target tracking",
      icon: Calendar,
      route: "/mis-reports/seeds/production-plan",
      count: 345,
      status: "active",
    },
    {
      id: "production-details",
      title: "Production Details Report",
      description: "Detailed seed production data and metrics",
      icon: Building2,
      route: "/mis-reports/seeds/production-details",
      count: 678,
      status: "active",
    },
    {
      id: "market-plan",
      title: "Market Plan Report",
      description: "Seed marketing plan and distribution strategy",
      icon: Filter,
      route: "/mis-reports/seeds/market-plan",
      count: 234,
      status: "active",
    },
    {
      id: "marketing-details",
      title: "Marketing Details Report",
      description: "Detailed marketing data and performance metrics",
      icon: TrendingUp,
      route: "/mis-reports/seeds/market-details",
      count: 456,
      status: "active",
    },
  ]

  // Parse user designations from session
  const raw = session?.user?.designation as string | string[] | undefined;
  let userDesignations: string[] = [];
  if (Array.isArray(raw)) {
    userDesignations = raw;
  } else if (typeof raw === 'string' && raw.trim() !== '') {
    try {
      const parsed = JSON.parse(raw);
      userDesignations = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      userDesignations = raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }

  // Check for C&DA or Super Admin
  const isSuperOrCDA = privileges.includes(Privilege.SUPER) || userDesignations.includes('C & DA');

  // Implementation for MAO, DAO, ADA(R) - Jurisdiction Level Access
  const restrictedPatterns = ["MAO", "DAO", "ADA(R)", "ADA (R)"];
  const allowedReportIds = ["total-applications", "total-licenses"];

  const isRestrictedUser = !isSuperOrCDA && userDesignations.some(designation => {
    // Check if designation starts with or contains the pattern (safeguard against variations)
    return restrictedPatterns.some(pattern => 
        designation.toUpperCase().includes(pattern.toUpperCase()) || 
        designation.split('_')[0].toUpperCase() === pattern.toUpperCase()
    );
  });

  const canViewPesticides =
    isSuperOrCDA ||
    isRestrictedUser ||
    privileges.includes(Privilege.PESTICIDES_LEGACY) ||
    userDesignations.some((d) =>
      [
        'Agricultural Officer (Pesticides)',
        'Assistant Director of Agriculture (Pesticides)',
        'Deputy Director of Agriculture (Pesticides)',
        'Joint Director of Agriculture (Pesticides)',
        'Addl. Director of Agriculture (Pesticides)',
        'DDA',
        'Deputy Director of Agriculture',
      ].includes(d)
    );

  const canViewFertilizers =
    isSuperOrCDA ||
    isRestrictedUser ||
    privileges.includes(Privilege.FERTILIZERS_LEGACY) ||
    userDesignations.some((d) =>
      [
        'Agricultural Officer (Fertilizers)',
        'Assistant Director of Agriculture (Fertilizers)',
        'Deputy Director of Agriculture (Fertilizers)',
        'Joint Director of Agriculture (Fertilizers)',
        'Addl. Director of Agriculture (Fertilizers)',
        'Superintendent (Fertilizers)',
        'Senior Office Assistant (Fertilizers)',
      ].includes(d)
    );

  const canViewSeeds =
    isSuperOrCDA ||
    isRestrictedUser ||
    privileges.includes(Privilege.SEEDS_LEGACY) ||
    userDesignations.some((d) =>
      [
        'Agricultural Officer(SRC)-I',
        'Agricultural Officer(SRC)-II',
        'Assistant Director of Agriculture (SRC)',
        'Deputy Director of Agriculture (Seeds)',
        'Senior Office Assistant',
        'Superintendent',
        'Joint Director of Agriculture (Seeds)',
        'Addl. Director of Agriculture',
      ].includes(d)
    );

  const getFilteredReports = (reports: any[]) => {
    if (isRestrictedUser) {
      return reports.filter(r => allowedReportIds.includes(r.id));
    }
    return reports;
  };

  const filteredPesticidesReports = getFilteredReports(pesticidesReports);
  const filteredFertilizersReports = getFilteredReports(fertilizersReports);
  const filteredSeedsReports = getFilteredReports(seedsReports);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "urgent":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const allowedTabs: { value: string; label: string; icon: any; reports: any[] }[] = [];

  if (canViewPesticides) {
    allowedTabs.push({
      value: "pesticides",
      label: "Pesticides",
      icon: Shield,
      reports: filteredPesticidesReports,
    });
  }

  if (canViewFertilizers) {
    allowedTabs.push({
      value: "fertilizers",
      label: "Fertilizers",
      icon: Sprout,
      reports: filteredFertilizersReports,
    });
  }

  if (canViewSeeds) {
    allowedTabs.push({
      value: "seeds",
      label: "Seeds",
      icon: Wheat,
      reports: filteredSeedsReports,
    });
  }



  // Ensure selectedTab is valid for the current user
  useEffect(() => {
    if (allowedTabs.length > 0) {
      const isSelectedValid = allowedTabs.some((tab) => tab.value === selectedTab);
      if (!isSelectedValid) {
        setSelectedTab(allowedTabs[0].value);
      }
    }
  }, [allowedTabs, selectedTab]);

  const ReportCard = ({ report }: { report: any }) => (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <report.icon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-sm font-medium leading-tight">{report.title}</CardTitle>
              {/* <Badge className={`mt-1 text-xs ${getStatusColor(report.status)}`}>{report.count} records</Badge> */}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-gray-600 mb-4 line-clamp-2">{report.description}</p>
        <Link href={report.route}>
          <Button className="w-full bg-green-600 hover:bg-green-700 text-white text-sm">View Report</Button>
        </Link>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="OLMS MIS Reports" showBackButton={false} showHomeButton={false} showBreadcrumbs={false} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {canViewPesticides && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Shield className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pesticides Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{filteredPesticidesReports.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {canViewFertilizers && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Sprout className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Fertilizers Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{filteredFertilizersReports.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {canViewSeeds && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Wheat className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Seeds Reports</p>
                    <p className="text-2xl font-bold text-gray-900">{filteredSeedsReports.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {isSuperOrCDA && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Reports</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {pesticidesReports.length + fertilizersReports.length + seedsReports.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 h-auto sm:h-10 rounded-[10px] bg-gray-200 w-full">
            {allowedTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex items-center space-x-2 rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {allowedTabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value}>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{tab.label} Module Reports</h2>
                <p className="text-gray-600">
                  {tab.value === "pesticides" && "Comprehensive reporting for pesticide licensing, operations, and compliance"}
                  {tab.value === "fertilizers" && "Complete fertilizer licensing, processing, and stock management reports"}
                  {tab.value === "seeds" && "Seed licensing, production, marketing, and sales analytics"}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {tab.reports.map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
