"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { Header } from "../layout/header"

interface ProductionRecord {
  id: number
  crop: string
  variety: string
  areaUnderProduction: string
  quantityAvailable: string
  expectedYield: string
}

export function ProductionPlanForm() {
  const [selectedYear, setSelectedYear] = useState("")
  const [licenseeName, setLicenseeName] = useState("")
  const [licenseNumber, setLicenseNumber] = useState("")
  const [district, setDistrict] = useState("")
  const [records, setRecords] = useState<ProductionRecord[]>([
    {
      id: 1,
      crop: "",
      variety: "",
      areaUnderProduction: "",
      quantityAvailable: "",
      expectedYield: "",
    },
  ])

  const addNewRecord = () => {
    const newRecord: ProductionRecord = {
      id: records.length + 1,
      crop: "",
      variety: "",
      areaUnderProduction: "",
      quantityAvailable: "",
      expectedYield: "",
    }
    setRecords([...records, newRecord])
  }

  const updateRecord = (id: number, field: keyof ProductionRecord, value: string) => {
    setRecords(records.map((record) => (record.id === id ? { ...record, [field]: value } : record)))
  }

  const handleSubmit = () => {
    console.log("Submitting production plan:", {
      year: selectedYear,
      licenseeName,
      licenseNumber,
      district,
      records,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Production Plan" showBackButton={true} />

      <div className="p-6 max-w-7xl mx-auto">
        {/* Top Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
            placeholder="License Number"
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            className="bg-white"
          />

          <Input
            placeholder="Name of Licensee"
            value={licenseeName}
            onChange={(e) => setLicenseeName(e.target.value)}
            className="bg-white"
          />

          <Select value={district} onValueChange={setDistrict}>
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
        </div>

        {/* Production Records */}
        <div className="space-y-6">
          {records.map((record) => (
            <Card key={record.id} className="bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Production Record {record.id}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <Select value={record.crop} onValueChange={(value) => updateRecord(record.id, "crop", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Crop" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rice">Rice</SelectItem>
                      <SelectItem value="cotton">Cotton</SelectItem>
                      <SelectItem value="maize">Maize</SelectItem>
                      <SelectItem value="chilli">Chilli</SelectItem>
                      <SelectItem value="groundnut">Groundnut</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    placeholder="Variety"
                    value={record.variety}
                    onChange={(e) => updateRecord(record.id, "variety", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Total area under production (Hectares)"
                    value={record.areaUnderProduction}
                    onChange={(e) => updateRecord(record.id, "areaUnderProduction", e.target.value)}
                  />

                  <Input
                    placeholder="Total quantity available (Quintals)"
                    value={record.quantityAvailable}
                    onChange={(e) => updateRecord(record.id, "quantityAvailable", e.target.value)}
                  />

                  <Input
                    placeholder="Expected yield per hectare"
                    value={record.expectedYield}
                    onChange={(e) => updateRecord(record.id, "expectedYield", e.target.value)}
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
