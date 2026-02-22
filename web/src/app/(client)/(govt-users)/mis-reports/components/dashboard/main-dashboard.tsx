"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bug, Leaf, Sprout, BarChart3, Users, FileText, TrendingUp, Calendar, Bell, Settings } from 'lucide-react'
import { PesticidesDashboard } from "../pesticides-dashboard"
import { FertilizersDashboard } from "../fertilizers-dashboard"
import { SeedsDashboard } from "../seeds-dashboard"

interface MainDashboardProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function MainDashboard({ userRole }: MainDashboardProps) {
  const [activeTab, setActiveTab] = useState("pesticides")

  const stats = [
    {
      title: "Total Reports",
      value: "31",
      change: "+12%",
      icon: FileText,
      color: "text-blue-600"
    },
    {
      title: "Active Licenses",
      value: "1,234",
      change: "+5%",
      icon: Users,
      color: "text-green-600"
    },
    {
      title: "Pending Applications",
      value: "89",
      change: "-8%",
      icon: Calendar,
      color: "text-orange-600"
    },
    {
      title: "Compliance Rate",
      value: "94.2%",
      change: "+2.1%",
      icon: TrendingUp,
      color: "text-purple-600"
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Leaf className="h-8 w-8 text-green-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">OLMS MIS</h1>
                  <p className="text-xs text-gray-500">Online License Management System</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <div className="text-sm">
                <p className="font-medium text-gray-900">Welcome, {userRole}</p>
                <p className="text-gray-500">Andhra Pradesh</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                        {stat.change} from last month
                      </p>
                    </div>
                    <IconComponent className={`h-8 w-8 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Main Content Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-6 w-6 text-green-600" />
              <span>MIS Reports Dashboard</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pesticides" className="flex items-center space-x-2">
                  <Bug className="h-4 w-4" />
                  <span>Pesticides</span>
                </TabsTrigger>
                <TabsTrigger value="fertilizers" className="flex items-center space-x-2">
                  <Leaf className="h-4 w-4" />
                  <span>Fertilizers</span>
                </TabsTrigger>
                <TabsTrigger value="seeds" className="flex items-center space-x-2">
                  <Sprout className="h-4 w-4" />
                  <span>Seeds</span>
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="pesticides" className="mt-6">
                <PesticidesDashboard userRole={userRole} />
              </TabsContent>
              
              <TabsContent value="fertilizers" className="mt-6">
                <FertilizersDashboard userRole={userRole} />
              </TabsContent>
              
              <TabsContent value="seeds" className="mt-6">
                <SeedsDashboard userRole={userRole} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
