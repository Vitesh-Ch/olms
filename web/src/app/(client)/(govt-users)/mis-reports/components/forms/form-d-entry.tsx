"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { Header } from "../layout/header"

interface FormDRecord {
  id: number
  cropName: string
  varietyName: string
  seedClass: string
  openingStock: string
  quantityPurchased: string
  totalImported: string
  total: string
  totalSold: string
  totalExported: string
  closingStock: string
}

export function FormDEntry() {
  const [selectedMonth, setSelectedMonth] = useState("")
  const [selectedYear, setSelectedYear] = useState("")
  const [licenseeName, setLicenseeName] = useState("")
  const [designation, setDesignation] = useState("")
  const [records, setRecords] = useState<FormDRecord[]>([
    {
      id: 1,
      cropName: "",
      varietyName: "",
      seedClass: "",
      openingStock: "",
      quantityPurchased: "",
      totalImported: "",
      total: "",
      totalSold: "",
      totalExported: "",
      closingStock: "",
    },
  ])

  const addNewRecord = () => {
    const newRecord: FormDRecord = {
      id: records.length + 1,
      cropName: "",
      varietyName: "",
      seedClass: "",
      openingStock: "",
      quantityPurchased: "",
      totalImported: "",
      total: "",
      totalSold: "",
      totalExported: "",
      closingStock: "",
    }
    setRecords([...records, newRecord])
  }

  const updateRecord = (id: number, field: keyof FormDRecord, value: string) => {
    setRecords(records.map((record) => (record.id === id ? { ...record, [field]: value } : record)))
  }

  const handleSubmit = () => {
    console.log("Submitting Form D data:", {
      month: selectedMonth,
      year: selectedYear,
      licenseeName,
      designation,
      records,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Form D Reports" showBackButton={true} />

      <div className="p-6 max-w-7xl mx-auto">
        {/* Top Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="january">January</SelectItem>
              <SelectItem value="february">February</SelectItem>
              <SelectItem value="march">March</SelectItem>
              <SelectItem value="april">April</SelectItem>
              <SelectItem value="may">May</SelectItem>
              <SelectItem value="june">June</SelectItem>
              <SelectItem value="july">July</SelectItem>
              <SelectItem value="august">August</SelectItem>
              <SelectItem value="september">September</SelectItem>
              <SelectItem value="october">October</SelectItem>
              <SelectItem value="november">November</SelectItem>
              <SelectItem value="december">December</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>

          <Input
            placeholder="Name of Licensee"
            value={licenseeName}
            onChange={(e) => setLicenseeName(e.target.value)}
            className="bg-white"
          />

          <Input
            placeholder="Designation of Licensee"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className="bg-white"
          />
        </div>

        {/* Records */}
        <div className="space-y-6">
          {records.map((record) => (
            <Card key={record.id} className="bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Record {record.id}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <Select value={record.cropName} onValueChange={(value) => updateRecord(record.id, "cropName", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Name of the Crop" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rice">Rice</SelectItem>
                      <SelectItem value="cotton">Cotton</SelectItem>
                      <SelectItem value="maize">Maize</SelectItem>
                      <SelectItem value="chilli">Chilli</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    placeholder="Name of the variety"
                    value={record.varietyName}
                    onChange={(e) => updateRecord(record.id, "varietyName", e.target.value)}
                  />

                  <Select
                    value={record.seedClass}
                    onValueChange={(value) => updateRecord(record.id, "seedClass", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Class of Seed" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="foundation">Foundation</SelectItem>
                      <SelectItem value="certified">Certified</SelectItem>
                      <SelectItem value="truthfully-labeled">Truthfully Labeled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <Input
                    placeholder="Opening stock"
                    value={record.openingStock}
                    onChange={(e) => updateRecord(record.id, "openingStock", e.target.value)}
                  />

                  <Input
                    placeholder="Quantity purchased during the month"
                    value={record.quantityPurchased}
                    onChange={(e) => updateRecord(record.id, "quantityPurchased", e.target.value)}
                  />

                  <Input
                    placeholder="Total quantity imported"
                    value={record.totalImported}
                    onChange={(e) => updateRecord(record.id, "totalImported", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <Input
                    placeholder="Total"
                    value={record.total}
                    onChange={(e) => updateRecord(record.id, "total", e.target.value)}
                  />

                  <Input
                    placeholder="Total quantity sold"
                    value={record.totalSold}
                    onChange={(e) => updateRecord(record.id, "totalSold", e.target.value)}
                  />

                  <Input
                    placeholder="Total quantity exported"
                    value={record.totalExported}
                    onChange={(e) => updateRecord(record.id, "totalExported", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Closing stock"
                    value={record.closingStock}
                    onChange={(e) => updateRecord(record.id, "closingStock", e.target.value)}
                  />
                </div>

                {record.id === records.length && (
                  <div className="flex justify-end mt-4">
                    <Button onClick={addNewRecord} className="bg-green-500 hover:bg-green-600 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add More
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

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
