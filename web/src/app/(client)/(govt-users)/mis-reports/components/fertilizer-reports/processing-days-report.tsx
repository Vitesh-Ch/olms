"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ReportFilters } from "../common/report-filters"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {  getMandalName, getDistrictName, getSubDivisionName } from "@/components/utils/helpers"
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface ProcessingDaysData {
  sno: number
  mandal: string
  subDivision: string
  district: string
  firmName: string
  applicationId: string
  licenseCategory: string
  daysPending: number
}

interface ProcessingDaysReportProps {
  userRole: "admin" | "super-admin" | "dept-head"
}

export function ProcessingDaysReport({ userRole }: ProcessingDaysReportProps) {
  const [data, setData] = useState<ProcessingDaysData[]>([])
  const [filteredData, setFilteredData] = useState<ProcessingDaysData[]>([])
  const [thresholdDays, setThresholdDays] = useState(30)

  useEffect(() => {
    const sampleData: ProcessingDaysData[] = [
      {
        sno: 1,
        mandal: "Anantapur",
        subDivision: "Anantapur",
        district: "Anantapur",
        firmName: "ABC Fertilizers Pvt Ltd",
        applicationId: "AP/FER/2024/001",
        licenseCategory: "Manufacturing Form F",
        daysPending: 45,
      },
      {
        sno: 2,
        mandal: "Chittoor",
        subDivision: "Chittoor",
        district: "Chittoor",
        firmName: "XYZ Organic Solutions",
        applicationId: "AP/FER/2024/002",
        licenseCategory: "Manufacturing Form A2",
        daysPending: 38,
      },
      {
        sno: 3,
        mandal: "Guntur",
        subDivision: "Guntur",
        district: "Guntur",
        firmName: "PQR Agro Industries",
        applicationId: "AP/FER/2024/003",
        licenseCategory: "State Wholesale",
        daysPending: 52,
      },
      {
        sno: 4,
        mandal: "Vijayawada",
        subDivision: "Krishna",
        district: "Krishna",
        firmName: "DEF Bio Fertilizers",
        applicationId: "AP/FER/2024/004",
        licenseCategory: "Retail License",
        daysPending: 33,
      },
    ]
    setData(sampleData)
    setFilteredData(sampleData.filter((item) => item.daysPending > thresholdDays))
  }, [thresholdDays])

  const handleFilterChange = (filters: any) => {
    let filtered = data.filter((item) => item.daysPending > thresholdDays)

    if (filters.district) {
      filtered = filtered.filter((item) => item.district.toLowerCase().includes(filters.district.toLowerCase()))
    }

    if (filters.mandal) {
      filtered = filtered.filter((item) => item.mandal.toLowerCase().includes(filters.mandal.toLowerCase()))
    }

    setFilteredData(filtered)
  }

  const averageDays =
    filteredData.length > 0
      ? (filteredData.reduce((sum, item) => sum + item.daysPending, 0) / filteredData.length).toFixed(1)
      : "0"

  return (
    <div>
      <ReportFilters userRole={userRole} onFilterChange={handleFilterChange} showDistrict={true} />

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <Label htmlFor="threshold">Applications pending more than:</Label>
            <Input
              id="threshold"
              type="number"
              value={thresholdDays}
              onChange={(e) => setThresholdDays(Number(e.target.value))}
              className="w-24"
            />
            <span>days</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Status of no. of Days taken to process the application. (More than {thresholdDays} days)</span>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">{filteredData.length} Overdue</span>
              <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full">Avg: {averageDays} days</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead>Sub Division</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Firm Name</TableHead>
                  <TableHead>Application ID</TableHead>
                  <TableHead>Category of License</TableHead>
                  <TableHead className="text-center">No of Days pending</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.sno}>
                    <TableCell className="font-medium">{item.sno}</TableCell>
                    <TableCell>{getDistrictName(item.district)}</TableCell>
                    <TableCell>{getSubDivisionName(item.district, item.subDivision)}</TableCell>
                    <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                    <TableCell className="font-medium">{item.firmName}</TableCell>
                    <TableCell className="font-mono text-sm">{item.applicationId}</TableCell>
                    <TableCell>{item.licenseCategory}</TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          item.daysPending > 60
                            ? "bg-red-100 text-red-800"
                            : item.daysPending > 45
                              ? "bg-orange-100 text-orange-800"
                              : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {item.daysPending} days
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      No applications pending beyond {thresholdDays} days found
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
