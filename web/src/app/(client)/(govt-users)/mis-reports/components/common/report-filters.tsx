'use client';

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search, Download } from "lucide-react";
import { APMicroNutrients, NPKGranulatedMixtureFertilizer, OtherStateFormulations } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { ManufacturingA2LicenseLabel } from "@/sharedutilities/enum/a2LicenseEnums";
import { districts } from '@/sharedlocations/districts-SubDivisions.json';
import { exportToExcel } from "@/components/excelSheet";

interface District {
  code: string;
  name: string;
  subdivisions: Subdivision[];
}

interface Subdivision {
  code: string;
  name: string;
  mandals: Mandal[];
}

interface Mandal {
  code: string;
  name: string;
}

interface Column {
  key: string;
  label: string;
}

interface FilterConfig {
  key: string;
  label: string;
  type: 'select' | 'input' | 'date' | 'period';
  options?: { value: string; label: string }[];
}

interface ReportFiltersProps {
  userRole: "admin" | "super-admin" | "dept-head";
  onFilterChange: (filters: any) => void;
  data?: any[];
  columns?: Column[];
  fileName?: string;
  filterMetadata?: { 'Filter Applied': string; Value: string | null }[]; // Updated type
  showDateRange?: boolean;
  showMonth?: boolean;
  showYear?: boolean;
  showDistrict?: boolean;
  showDivision?: boolean;
  showMandals?: boolean;
  showMfgFlicenseCategory?: boolean;
  showMfgA2licenseCategory?: boolean;
  showPeriod?: boolean;
  defaultCategory?: string;
  customFilters?: FilterConfig[];
  search?: string;
  searchText?: string;
}

export function ReportFilters({
  userRole,
  onFilterChange,
  data = [],
  columns = [],
  fileName = "Report",
  filterMetadata = [],
  showDateRange = false,
  showMonth = false,
  showYear = false,
  showDistrict = false,
  showDivision = false,
  showMandals = false,
  showMfgFlicenseCategory = false,
  showMfgA2licenseCategory = false,
  showPeriod = false,
  defaultCategory = "",
  customFilters = [],
  search = '',
  searchText
}: ReportFiltersProps) {
  const [filters, setFilters] = useState({
    district: "all",
    subdivision: "all",
    mandal: "all",
    dateFrom: "",
    dateTo: "",
    month: "all",
    year: "all",
    status: "",
    category: defaultCategory,
    period: "Jan-Jun",
    search: ""
  });
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>([]);
  const [mandals, setMandals] = useState<Mandal[]>([]);

  const categoryItems = [
    { value: "all", label: "All Categories" },
    { value: "NPKGranulatedMixtureFertilizer", label: "NPK Granulated Mixture Fertilizers" },
    { value: "APMicroNutrients", label: "AP Mixture of Micro Nutrients" },
    { value: "OtherStateFormulations", label: "Other State Formulations" },
    ...Object.values(OtherStateFormulations).map((val) => ({
      value: `OtherStateFormulations:${val}`,
      label: val,
    })),
  ];

  const a2Categories = Object.values(ManufacturingA2LicenseLabel).map((val) => ({
    value: val,
    label: val,
  }));

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const years = ["2021", "2022", "2023", "2024", "2025"];
  const periods = ["Jan-Jun", "Jul-Dec"];

  useEffect(() => {
    if (filters.district && filters.district !== "all") {
      const selectedDistrict = districts.find((d) => d.code === filters.district);
      setSubdivisions(selectedDistrict ? selectedDistrict.subdivisions : []);
      setMandals([]);
      setFilters((prev) => ({ ...prev, subdivision: "all", mandal: "all" }));
    } else {
      setSubdivisions([]);
      setMandals([]);
      setFilters((prev) => ({ ...prev, subdivision: "all", mandal: "all" }));
    }
  }, [filters.district]);

  useEffect(() => {
    if (filters.subdivision && filters.subdivision !== "all") {
      const selectedSubdivision = subdivisions.find((s) => s.code === filters.subdivision);
      setMandals(selectedSubdivision ? selectedSubdivision.mandals : []);
      setFilters((prev) => ({ ...prev, mandal: "all" }));
    } else {
      setMandals([]);
      setFilters((prev) => ({ ...prev, mandal: "all" }));
    }
  }, [filters.subdivision, subdivisions]);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      district: "all",
      subdivision: "all",
      mandal: "all",
      dateFrom: "",
      dateTo: "",
      month: "all",
      year: "all",
      status: "",
      category: defaultCategory,
      period: "Jan-Jun",
      search: ''
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const applyFilters = () => {
    onFilterChange(filters);
  };

  const handleExport = () => {
    if (data.length > 0 && columns.length > 0) {
      exportToExcel({
        data,
        columns,
        fileName,
        sheetName: "ReportData",
        filterMetadata,
      });
    }
  };

  const renderFilter = (config: FilterConfig) => {
    switch (config.type) {
      case 'select':
        return (
          <div key={config.key}>
            <Label htmlFor={config.key}>{config.label}</Label>
            <Select value={filters[config.key]} onValueChange={(value) => handleFilterChange(config.key, value)}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder={`Select ${config.label}`} />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {config.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      case 'input':
        return (
          <div key={config.key}>
            <Label htmlFor={config.key}>{config.label}</Label>
            <Input
              id={config.key}
              placeholder={`Enter ${config.label}`}
              value={filters[config.key]}
              onChange={(e) => handleFilterChange(config.key, e.target.value)}
              className="bg-white"
            />
          </div>
        );
      case 'date':
        return (
          <div key={config.key}>
            <Label htmlFor={config.key}>{config.label}</Label>
            <Input
              id={config.key}
              type="date"
              value={filters[config.key]}
              onChange={(e) => handleFilterChange(config.key, e.target.value)}
              className="bg-white"
            />
          </div>
        );
      case 'period':
        return (
          <div key={config.key}>
            <Label htmlFor={config.key}>{config.label}</Label>
            <Select value={filters[config.key]} onValueChange={(value) => handleFilterChange(config.key, value)}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder={`Select ${config.label}`} />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {periods.map((period) => (
                  <SelectItem key={period} value={period}>{period}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-center mb-4">
          <Filter className="h-5 w-5 mr-2 text-green-600" />
          <h3 className="text-lg font-semibold">Report Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {showDistrict && (userRole === "super-admin" || userRole === "dept-head" || userRole === 'admin') && (
            <div>
              <Label htmlFor="district">District</Label>
              <Select value={filters.district} onValueChange={(value) => handleFilterChange("district", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select District" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Districts</SelectItem>
                  {districts.map((district) => (
                    <SelectItem key={district.code} value={district.code}>
                      {district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showDivision && (userRole === "super-admin" || userRole === "admin") && (
            <div>
              <Label htmlFor="subdivision">Subdivision</Label>
              <Select value={filters.subdivision} onValueChange={(value) => handleFilterChange("subdivision", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Subdivision" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Subdivisions</SelectItem>
                  {subdivisions.map((subdivision) => (
                    <SelectItem key={subdivision.code} value={subdivision.code}>
                      {subdivision.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showMandals && (
            <div>
              <Label htmlFor="mandal">Mandal</Label>
              <Select value={filters.mandal} onValueChange={(value) => handleFilterChange("mandal", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Mandal" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Mandals</SelectItem>
                  {mandals.map((mandal) => (
                    <SelectItem key={mandal.code} value={mandal.code}>
                      {mandal.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showMfgFlicenseCategory && (
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={filters.category} onValueChange={(value) => handleFilterChange("category", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {categoryItems.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showMfgA2licenseCategory && (
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={filters.category} onValueChange={(value) => handleFilterChange("category", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {a2Categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showYear && (
            <div>
              <Label htmlFor="year">Year</Label>
              <Select value={filters.year} onValueChange={(value) => handleFilterChange("year", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showMonth && (
            <div>
              <Label htmlFor="month">Month</Label>
              <Select value={filters.month} onValueChange={(value) => handleFilterChange("month", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Month" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Months</SelectItem>
                  {months.map((month) => (
                    <SelectItem key={month} value={month.toLowerCase()}>{month}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {showPeriod && (
            <div>
              <Label htmlFor="period">Period</Label>
              <Select value={filters.period} onValueChange={(value) => handleFilterChange("period", value)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Period" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {periods.map((period) => (
                    <SelectItem key={period} value={period}>{period}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {searchText && (
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder={searchText}
                value={filters.search || ""}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="bg-white"
              />
            </div>
          )}

        {showDateRange && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                className="bg-white"
              />
            </div>
            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="flex items-end space-x-2">
              <Button onClick={applyFilters} size='lg' className="w-full bg-green-600 hover:bg-green-700">
                <Search className="h-4 w-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        )}
          {customFilters.map(renderFilter)}

        </div>
            <div className="flex justify-end items-center space-x-2 mt-4">
              <Button variant="outline" size='lg' onClick={clearFilters}>
                Clear Filters
              </Button>

              {data.length > 0 && columns.length > 0 && (
                <Button onClick={handleExport} size='lg' className="bg-green-500 hover:bg-green-700">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              )}
            </div>
      </CardContent>
    </Card>
  );
}