"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Header } from "../layout/header"

export function LicenseApplicationForm() {
  const [formData, setFormData] = useState({
    applicationType: "",
    firmName: "",
    proprietorName: "",
    contactNumber: "",
    email: "",
    saleAddress: "",
    storageAddress: "",
    processingAddress: "",
    legalPersonName: "",
    legalPersonContact: "",
    adminPersonName: "",
    adminPersonContact: "",
    district: "",
    subDivision: "",
    mandal: "",
  })

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = () => {
    console.log("Submitting license application:", formData)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="License Application" showBackButton={true} />

      <div className="p-6 max-w-7xl mx-auto">
        {/* Application Type Filter */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Select value={formData.applicationType} onValueChange={(value) => updateField("applicationType", value)}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Type of Application" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csl">Central Seed License (CSL)</SelectItem>
              <SelectItem value="dsl">District Seed License (DSL)</SelectItem>
              <SelectItem value="renewal">License Renewal</SelectItem>
            </SelectContent>
          </Select>

          <Select value={formData.district} onValueChange={(value) => updateField("district", value)}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="anantapur">Anantapur</SelectItem>
              <SelectItem value="chittoor">Chittoor</SelectItem>
              <SelectItem value="guntur">Guntur</SelectItem>
              <SelectItem value="krishna">Krishna</SelectItem>
            </SelectContent>
          </Select>

          <Select value={formData.subDivision} onValueChange={(value) => updateField("subDivision", value)}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select Sub-division" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="division1">Division 1</SelectItem>
              <SelectItem value="division2">Division 2</SelectItem>
              <SelectItem value="division3">Division 3</SelectItem>
            </SelectContent>
          </Select>

          <Select value={formData.mandal} onValueChange={(value) => updateField("mandal", value)}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select Mandal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mandal1">Mandal 1</SelectItem>
              <SelectItem value="mandal2">Mandal 2</SelectItem>
              <SelectItem value="mandal3">Mandal 3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Main Application Form */}
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900">License Application Details</h3>
            </div>

            {/* Firm Information */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-700 mb-4">Firm Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Name of the Firm"
                  value={formData.firmName}
                  onChange={(e) => updateField("firmName", e.target.value)}
                />
                <Input
                  placeholder="Proprietor Name"
                  value={formData.proprietorName}
                  onChange={(e) => updateField("proprietorName", e.target.value)}
                />
                <Input
                  placeholder="Contact Number"
                  value={formData.contactNumber}
                  onChange={(e) => updateField("contactNumber", e.target.value)}
                />
                <Input
                  placeholder="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </div>
            </div>

            {/* Address Information */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-700 mb-4">Address Information</h4>
              <div className="grid grid-cols-1 gap-4">
                <Textarea
                  placeholder="Sale Address"
                  value={formData.saleAddress}
                  onChange={(e) => updateField("saleAddress", e.target.value)}
                  rows={2}
                />
                <Textarea
                  placeholder="Storage Address"
                  value={formData.storageAddress}
                  onChange={(e) => updateField("storageAddress", e.target.value)}
                  rows={2}
                />
                <Textarea
                  placeholder="Processing & Packing Address"
                  value={formData.processingAddress}
                  onChange={(e) => updateField("processingAddress", e.target.value)}
                  rows={2}
                />
              </div>
            </div>

            {/* Responsible Persons */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-700 mb-4">Responsible Persons</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Person Responsible for Legal Matters"
                  value={formData.legalPersonName}
                  onChange={(e) => updateField("legalPersonName", e.target.value)}
                />
                <Input
                  placeholder="Legal Person Contact Number"
                  value={formData.legalPersonContact}
                  onChange={(e) => updateField("legalPersonContact", e.target.value)}
                />
                <Input
                  placeholder="Person Responsible for Day-to-Day Administration"
                  value={formData.adminPersonName}
                  onChange={(e) => updateField("adminPersonName", e.target.value)}
                />
                <Input
                  placeholder="Admin Person Contact Number"
                  value={formData.adminPersonContact}
                  onChange={(e) => updateField("adminPersonContact", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Actions */}
        <div className="flex justify-end space-x-4 mt-8">
          <Button variant="outline" className="px-6 bg-transparent">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700 text-white px-6">
            Submit
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  )
}
