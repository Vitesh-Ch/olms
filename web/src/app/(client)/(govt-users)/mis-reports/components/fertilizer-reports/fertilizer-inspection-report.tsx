"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ReportFilters } from "../common/report-filters"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {  getMandalName, getDistrictName, getSubDivisionName } from "@/components/utils/helpers"
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface FertilizerInspectionData {
  sno: number
  district: string
  division: string
  mandal: string
  totalManufacturingUnits: number
  formFSubmitted: number
  formA2Submitted: number
  formFNotSubmitted: number
  formA2NotSubmitted: number
}

interface FertilizerInspectionReportProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function FertilizerInspectionReport({ userRole }: FertilizerInspectionReportProps) {
  const [data, setData] = useState<FertilizerInspectionData[]>([])
  const [filteredData, setFilteredData] = useState<FertilizerInspectionData[]>([])
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  useEffect(() => {
    const sampleData: FertilizerInspectionData[] = [
      {
        sno: 1,
        district: "Anantapur",
        division: "Anantapur",
        mandal: "Anantapur",
        totalManufacturingUnits: 15,
        formFSubmitted: 8,
        formA2Submitted: 5,
        formFNotSubmitted: 1,
        formA2NotSubmitted: 1,
      },
      {
        sno: 2,
        district: "Anantapur",
        division: "Anantapur",
        mandal: "Atmakur",
        totalManufacturingUnits: 10,
        formFSubmitted: 6,
        formA2Submitted: 3,
        formFNotSubmitted: 1,
        formA2NotSubmitted: 0,
      },
      {
        sno: 3,
        district: "Chittoor",
        division: "Chittoor",
        mandal: "Chittoor",
        totalManufacturingUnits: 20,
        formFSubmitted: 12,
        formA2Submitted: 6,
        formFNotSubmitted: 1,
        formA2NotSubmitted: 1,
      },
      {
        sno: 4,
        district: "Guntur",
        division: "Guntur",
        mandal: "Guntur",
        totalManufacturingUnits: 25,
        formFSubmitted: 15,
        formA2Submitted: 8,
        formFNotSubmitted: 1,
        formA2NotSubmitted: 1,
      },
      {
        sno: 5,
        district: "Krishna",
        division: "Krishna",
        mandal: "Vijayawada",
        totalManufacturingUnits: 18,
        formFSubmitted: 10,
        formA2Submitted: 6,
        formFNotSubmitted: 1,
        formA2NotSubmitted: 1,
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
      totalManufacturingUnits: acc.totalManufacturingUnits + item.totalManufacturingUnits,
      formFSubmitted: acc.formFSubmitted + item.formFSubmitted,
      formA2Submitted: acc.formA2Submitted + item.formA2Submitted,
      formFNotSubmitted: acc.formFNotSubmitted + item.formFNotSubmitted,
      formA2NotSubmitted: acc.formA2NotSubmitted + item.formA2NotSubmitted,
    }),
    { totalManufacturingUnits: 0, formFSubmitted: 0, formA2Submitted: 0, formFNotSubmitted: 0, formA2NotSubmitted: 0 },
  )

  const totalSubmitted = totals.formFSubmitted + totals.formA2Submitted
  const totalNotSubmitted = totals.formFNotSubmitted + totals.formA2NotSubmitted
  const submissionRate = totals.totalManufacturingUnits > 0 ? ((totalSubmitted / (totalSubmitted + totalNotSubmitted)) * 100).toFixed(1) : "0"

  return (
    <div>
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <ReportFilters userRole={userRole} onFilterChange={handleFilterChange} showDistrict={true} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of Submission of Half Yearly inspection reports of Manufacturing units</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Period: {dateFrom || "Start Date"} to {dateTo || "End Date"}
              </div>
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">{submissionRate}% Submitted</span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">
                {totalNotSubmitted} Pending
              </span>
            </div>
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
                  <TableHead className="text-center">Total No. of Manufacturing Units</TableHead>
                  <TableHead className="text-center" colSpan={2}>No. of units for which half yearly inspection report submitted</TableHead>
                  <TableHead className="text-center" colSpan={2}>No. of units for which half yearly inspection report not submitted</TableHead>
                </TableRow>
                <TableRow>
                  <TableHead colSpan={5}></TableHead>
                  <TableHead className="text-center text-xs">Form F</TableHead>
                  <TableHead className="text-center text-xs">Form A2</TableHead>
                  <TableHead className="text-center text-xs">Form F</TableHead>
                  <TableHead className="text-center text-xs">Form A2</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.sno}>
                    <TableCell className="font-medium">{item.sno}</TableCell>
                    <TableCell>{getDistrictName(item.district)}</TableCell>
                    <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                    <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                    <TableCell className="text-center">{item.totalManufacturingUnits}</TableCell>
                    <TableCell className="text-center text-green-600 font-semibold">
                      {item.formFSubmitted}
                    </TableCell>
                    <TableCell className="text-center text-green-600 font-semibold">
                      {item.formA2Submitted}
                    </TableCell>
                    <TableCell className="text-center text-red-600 font-semibold">
                      {item.formFNotSubmitted}
                    </TableCell>
                    <TableCell className="text-center text-red-600 font-semibold">
                      {item.formA2NotSubmitted}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.totalManufacturingUnits}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.formFSubmitted}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.formA2Submitted}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.formFNotSubmitted}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.formA2NotSubmitted}</TableCell>
                  </TableRow>
                )}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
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
