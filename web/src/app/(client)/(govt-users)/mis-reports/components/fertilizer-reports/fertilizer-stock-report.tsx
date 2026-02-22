"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ReportFilters } from "../common/report-filters"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {  getMandalName, getDistrictName, getSubDivisionName } from "@/components/utils/helpers"
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface FertilizerStockData {
  sno: number
  district: string
  division: string
  mandal: string
  retailDealersUpdated: number
  biostimulants: number
  organicFertilizers: number
  bioFertilizers: number
}

interface FertilizerStockReportProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function FertilizerStockReport({ userRole }: FertilizerStockReportProps) {
  const [data, setData] = useState<FertilizerStockData[]>([])
  const [filteredData, setFilteredData] = useState<FertilizerStockData[]>([])
  const [selectedMonth, setSelectedMonth] = useState("")

  useEffect(() => {
    const sampleData: FertilizerStockData[] = [
      {
        sno: 1,
        district: "Anantapur",
        division: "Anantapur",
        mandal: "Anantapur",
        retailDealersUpdated: 45,
        biostimulants: 32,
        organicFertilizers: 28,
        bioFertilizers: 35,
      },
      {
        sno: 2,
        district: "Anantapur",
        division: "Anantapur",
        mandal: "Atmakur",
        retailDealersUpdated: 32,
        biostimulants: 24,
        organicFertilizers: 20,
        bioFertilizers: 26,
      },
      {
        sno: 3,
        district: "Chittoor",
        division: "Chittoor",
        mandal: "Chittoor",
        retailDealersUpdated: 58,
        biostimulants: 42,
        organicFertilizers: 38,
        bioFertilizers: 45,
      },
      {
        sno: 4,
        district: "Guntur",
        division: "Guntur",
        mandal: "Guntur",
        retailDealersUpdated: 72,
        biostimulants: 55,
        organicFertilizers: 48,
        bioFertilizers: 58,
      },
      {
        sno: 5,
        district: "Krishna",
        division: "Krishna",
        mandal: "Vijayawada",
        retailDealersUpdated: 65,
        biostimulants: 48,
        organicFertilizers: 42,
        bioFertilizers: 52,
      },
    ]
    setData(sampleData)
    setFilteredData(sampleData)
  }, [])

  const handleFilterChange = (filters: any) => {
    let filtered = data

    if (filters.district) {
      filtered = filtered.filter((item) => item.district.toLowerCase().includes(filters.district.toLowerCase()))
    }

    if (filters.division) {
      filtered = filtered.filter((item) => item.division.toLowerCase().includes(filters.division.toLowerCase()))
    }

    if (filters.mandal) {
      filtered = filtered.filter((item) => item.mandal.toLowerCase().includes(filters.mandal.toLowerCase()))
    }

    setFilteredData(filtered)
  }

  const totals = filteredData.reduce(
    (acc, item) => ({
      retailDealersUpdated: acc.retailDealersUpdated + item.retailDealersUpdated,
      biostimulants: acc.biostimulants + item.biostimulants,
      organicFertilizers: acc.organicFertilizers + item.organicFertilizers,
      bioFertilizers: acc.bioFertilizers + item.bioFertilizers,
    }),
    { retailDealersUpdated: 0, biostimulants: 0, organicFertilizers: 0, bioFertilizers: 0 },
  )

  return (
    <div>
      <Card className="mb-6">
        <CardContent className="p-6">
          <div>
            <Label htmlFor="month">Month</Label>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger>
                <SelectValue placeholder="Select Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Months</SelectItem>
                <SelectItem value="January">January</SelectItem>
                <SelectItem value="February">February</SelectItem>
                <SelectItem value="March">March</SelectItem>
                <SelectItem value="April">April</SelectItem>
                <SelectItem value="May">May</SelectItem>
                <SelectItem value="June">June</SelectItem>
                <SelectItem value="July">July</SelectItem>
                <SelectItem value="August">August</SelectItem>
                <SelectItem value="September">September</SelectItem>
                <SelectItem value="October">October</SelectItem>
                <SelectItem value="November">November</SelectItem>
                <SelectItem value="December">December</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <ReportFilters userRole={userRole} onFilterChange={handleFilterChange} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of submission of Stock report in Form N for Biostimulants, Organic Fertilizers, Bio fertilizers</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Month: {selectedMonth || "All Months"} | Units in Tonnes/ Kilo Litres
              </div>
            </div>
            <span className="text-sm font-normal bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
              {totals.retailDealersUpdated} Dealers Updated
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Name of the District</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">No. of Retail Dealers updated</TableHead>
                  <TableHead className="text-center">Biostimulants</TableHead>
                  <TableHead className="text-center">Organic Fertilizers</TableHead>
                  <TableHead className="text-center">Bio fertilizers</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.sno}>
                    <TableCell className="font-medium">{item.sno}</TableCell>
                    <TableCell>{getDistrictName(item.district)}</TableCell>
                    <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                    <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                    <TableCell className="text-center font-semibold">{item.retailDealersUpdated}</TableCell>
                    <TableCell className="text-center">{item.biostimulants}</TableCell>
                    <TableCell className="text-center">{item.organicFertilizers}</TableCell>
                    <TableCell className="text-center">{item.bioFertilizers}</TableCell>
                  </TableRow>
                ))}
                {filteredData.length > 0 && (
                  <TableRow className="bg-teal-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.retailDealersUpdated}</TableCell>
                    <TableCell className="text-center">{totals.biostimulants}</TableCell>
                    <TableCell className="text-center">{totals.organicFertilizers}</TableCell>
                    <TableCell className="text-center">{totals.bioFertilizers}</TableCell>
                  </TableRow>
                )}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
