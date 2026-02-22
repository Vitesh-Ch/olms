"use client";

import React, { useMemo, useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/app/(client)/(govt-users)/mis-reports/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MultiSelect, Option } from "@/components/ui/multi-select";
import { JurisdictionFilter } from "@/app/(client)/(govt-users)/mis-reports/components/JurisdictionFilter";
import { Department } from "@/shared/utilities/enum/department";
import { licenseData } from '@/shared/interfaces/misReports/totalLicenses.interface';
import { fetchTotalLicenses } from "@/actions/misReports/misReports";
import { ValidityEnum } from '@/shared/utilities/enum/validityEnum';
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';
import { useSession } from "next-auth/react";
import { getStaffProfileById } from '@/actions/staff/staff';
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import { Loader2, FileText, FileSpreadsheet, ChevronDown } from "lucide-react";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import DistrictsData from '@/shared/locations/districts-SubDivisions.json';

// --- Constants & Interfaces ---

interface FilterValues {
  district: string;
  subDivision: string;
  mandal: string;
  validity: ValidityEnum;
  category: string[];
  department: Department;
}

const validityOptions: Option[] = [
  { label: "All", value: ValidityEnum.ALL },
  { label: "Valid", value: ValidityEnum.VALID },
  { label: "Grace Period", value: ValidityEnum.GRACE_PERIOD },
  { label: "Expired", value: ValidityEnum.EXPIRED },
];

const DepartmentCategories: Record<string, Option[]> = {
  [Department.SEEDS]: [
    { label: 'CSL', value: 'STATE' },
    { label: 'DSL', value: 'DISTRICT' },
  ],
  [Department.PESTICIDES]: [
    { label: 'Manufacturing', value: 'MANUFACTURING' },
    { label: 'Marketing', value: 'MARKETING' },
    { label: 'PCO', value: 'PCO' },
    { label: 'Bio Pesticides', value: 'BIO_PESTICIDES' },
    { label: 'Insecticide License', value: 'INSECTICIDE_LICENSE' },
    { label: 'Pesticide Household', value: 'PESTICIDE_HOUSEHOLD' },
    { label: 'Commercial PCO Non Fumigation', value: 'COMMERCIAL_PCO_NON_FUMIGATION' },
  ],
  [Department.FERTILIZERS]: [
    { label: 'Manufacturing F License', value: 'MANUFACTURING_F_LICENSE' },
    { label: 'Manufacturing A2 License', value: 'MANUFACTURING_A2_LICENSE' },
    { label: 'Wholesale State', value: 'WHOLESALE_STATE' },
    { label: 'Wholesale District', value: 'WHOLESALE_DISTRICT' },
    { label: 'Wholesale Divisional', value: 'WHOLESALE_DIVISIONAL' },
    { label: 'Private Retail', value: 'PRIVATE_RETAIL' },
    { label: 'Co-operative Society', value: 'CO_OPERATIVE_SOCIETY' },
    { label: 'FPO', value: 'FPO' },
    { label: 'RSK', value: 'RSK' },
  ]
};

// --- Hooks ---

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

function useLicenseReport(filters: FilterValues) {
  const [data, setData] = useState<licenseData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';

  const filtersJson = JSON.stringify(filters);
  const debouncedFiltersJson = useDebounce(filtersJson, 500);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (!accessToken) return;

      const currentFilters: FilterValues = JSON.parse(debouncedFiltersJson);
      setIsLoading(true);
      setError(null);

      try {
        const payload: MISReportFilters = {
          fromDate: new Date(),
          toDate: new Date(),
          districtCode: currentFilters.district || undefined,
          subDivisionCode: currentFilters.subDivision || undefined,
          mandalCode: currentFilters.mandal || undefined,
          validity: currentFilters.validity || ValidityEnum.ALL,
          category: currentFilters.category?.length > 0 ? currentFilters.category : undefined,
          department: currentFilters.department.toUpperCase() as Department,
        };

        const response = await fetchTotalLicenses(payload, accessToken);

        if (isMounted) {
          if ('data' in response) {
            setData(response.data as licenseData[]);
          } else {
            setData([]);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to fetch report:", err);
          setError(err instanceof Error ? err : new Error('Unknown error'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => { isMounted = false; };
  }, [debouncedFiltersJson, accessToken]);

  return { data, isLoading, error };
}

// --- Export Component (Inline to match style) ---

const ExportDropdown = ({ handleExport, disabled }: { handleExport: (scope: 'all' | 'page', type: 'excel' | 'pdf') => void, disabled: boolean }) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          className="bg-[#008F83] hover:bg-[#007770] text-white w-[140px] h-10 justify-between disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="end">
        <div className="flex flex-col">
          <Button
            variant="ghost"
            className="justify-start rounded-none font-normal"
            onClick={() => {
              handleExport('all', 'excel');
              setOpen(false);
            }}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel
          </Button>
          <Button
            variant="ghost"
            className="justify-start rounded-none font-normal"
            onClick={() => {
              handleExport('all', 'pdf');
              setOpen(false);
            }}
          >
            <FileText className="mr-2 h-4 w-4" /> PDF
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

// --- Main Component ---

export default function TotalLicensesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const departmentQuery = searchParams.get("department") || Department.ALL;
  const department = departmentQuery.toUpperCase() as Department;
  const formattedDepartment = departmentQuery.charAt(0).toUpperCase() + departmentQuery.slice(1).toLowerCase();

  const { data: session } = useSession();
  const [initialJurisdiction, setInitialJurisdiction] = useState<{ district?: string; subDivision?: string; mandal?: string } | undefined>(undefined);
  const [disabledLevels, setDisabledLevels] = useState<('district' | 'subdivision' | 'mandal')[] | undefined>(undefined);
  const jurisdictionFetchedRef = useRef(false);

  // Filters State
  const [filters, setFilters] = useState<FilterValues>({
    district: "",
    subDivision: "",
    mandal: "",
    validity: ValidityEnum.ALL,
    category: [],
    department: department
  });

  // PDF Preview State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

  // Fetch Jurisdiction
  useEffect(() => {
    const fetchUserJurisdiction = async () => {
      if (session?.user?.id && session?.accessToken && session.user.role === Role.STAFF) {
        if (jurisdictionFetchedRef.current) return;
        try {
          const staff = await getStaffProfileById(session.user.id, session.accessToken);
          if (staff && staff.staffDesignations && staff.staffDesignations.length > 0) {
            jurisdictionFetchedRef.current = true;
            const juris = staff.staffDesignations[0].jurisdiction;
            if (juris) {
              const newFilters = {
                district: juris.districtCode || undefined,
                subDivision: juris.divisionCode || undefined,
                mandal: juris.mandalCode || undefined
              };

              const levelsToDisable: ('district' | 'subdivision' | 'mandal')[] = [];
              if (newFilters.district) levelsToDisable.push('district');
              if (newFilters.subDivision) levelsToDisable.push('subdivision');
              if (newFilters.mandal) levelsToDisable.push('mandal');

              if (newFilters.district || newFilters.subDivision || newFilters.mandal) {
                setInitialJurisdiction(newFilters);
                setDisabledLevels(levelsToDisable);
                setFilters(prev => ({
                  ...prev,
                  district: newFilters.district || "",
                  subDivision: newFilters.subDivision || "",
                  mandal: newFilters.mandal || ""
                }));
              }
            }
          }
        } catch (e) {
          console.error("Failed to fetch user jurisdiction", e);
        }
      }
    };
    fetchUserJurisdiction();
  }, [session?.user?.id, session?.accessToken, session?.user?.role]);

  // Data Fetching
  const { data: totalLicensesData, isLoading, error: isError } = useLicenseReport(filters);

  // Sorting
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const renderSortIcon = (columnKey: string) => {
    if (sortKey !== columnKey) return <FaSort className="ml-2 h-4 w-4" />;
    return sortAsc ? <FaSortUp className="ml-2 h-4 w-4" /> : <FaSortDown className="ml-2 h-4 w-4" />;
  };

  const processedData = useMemo(() => {
    let sorted = [...totalLicensesData];
    if (sortKey) {
      sorted.sort((a, b) => {
        // @ts-ignore
        const valA = a[sortKey];
        // @ts-ignore
        const valB = b[sortKey];
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
    }
    return sorted;
  }, [totalLicensesData, sortKey, sortAsc]);

  // Options
  const categoryOptions = useMemo(() => {
    if (department && DepartmentCategories[department]) {
      return DepartmentCategories[department];
    }
    return [];
  }, [department]);

  const selectedValidity = useMemo(() => {
    // MultiSelect expects an array
    return [filters.validity];
  }, [filters.validity]);

  // Handlers
  const handleJurisdictionChange = (
    { district, subDivision, mandal }: { district?: string; subDivision?: string; mandal?: string }
  ) => {
    setFilters(prev => ({
      ...prev,
      district: district || "",
      subDivision: subDivision || "",
      mandal: mandal || ""
    }));
  };

  const handleCategoryClick = (category: string) => {
    const params = new URLSearchParams();
    if (filters.district) params.set('district', filters.district);
    if (filters.subDivision) params.set('subDivision', filters.subDivision);
    if (filters.mandal) params.set('mandal', filters.mandal);
    if (filters.validity) params.set('validity', filters.validity);
    if (filters.department) params.set('department', filters.department);
    params.set('category', category);

    router.push(`/mis-reports/view-report/total-licenses/list?${params.toString()}`);
  };

  const handleExport = (scope: 'all' | 'page', type: 'excel' | 'pdf') => {
    if (!totalLicensesData || totalLicensesData.length === 0) return;

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `Details_of_${formattedDepartment}_Licenses_${timestamp}`;

    // Helper functions for names
    const getDistrictName = (code: string) => (DistrictsData as any).districts.find((d: any) => d.code === code)?.name || code;
    const getSubDivisionName = (distCode: string, subDivCode: string) => {
      const district = (DistrictsData as any).districts.find((d: any) => d.code === distCode);
      return district?.subdivisions?.find((sd: any) => sd.code === subDivCode)?.name || subDivCode;
    };
    const getMandalName = (distCode: string, subDivCode: string, mandalCode: string) => {
      const district = (DistrictsData as any).districts.find((d: any) => d.code === distCode);
      const subDiv = district?.subdivisions?.find((sd: any) => sd.code === subDivCode);
      const mandal = subDiv?.mandals?.find((m: any) => m.code === mandalCode);
      return mandal?.name || mandalCode;
    };

    const appliedFilters: { key: string; value: string }[] = [];
    const distName = filters.district ? getDistrictName(filters.district) : "All";
    appliedFilters.push({ key: 'District', value: distName });

    if (filters.district) {
      const subDivName = filters.subDivision ? getSubDivisionName(filters.district, filters.subDivision) : "All";
      appliedFilters.push({ key: 'Sub Division', value: subDivName });
      if (filters.subDivision) {
        const mandalName = filters.mandal ? getMandalName(filters.district, filters.subDivision, filters.mandal) : "All";
        appliedFilters.push({ key: 'Mandal', value: mandalName });
      }
    }

    const validLabel = validityOptions.find(o => o.value === filters.validity)?.label || "All";
    appliedFilters.push({ key: 'Validity', value: validLabel });

    if (filters.category && filters.category.length > 0) {
      const catLabels = filters.category.map(c => categoryOptions.find(opt => opt.value === c)?.label || c).join(', ');
      appliedFilters.push({ key: 'Categories', value: catLabels });
    } else {
      appliedFilters.push({ key: 'Categories', value: 'All' });
    }

    const tableData = totalLicensesData.map((item, index) => ({
      'S.No': index + 1,
      'Category': (item.category || "").replace(/_/g, ' ').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      'Count': item.count
    }));

    if (type === 'excel') {
      const wb = XLSX.utils.book_new();
      const wsData = [
        [`Details of ${formattedDepartment} Licenses`],
        [`Generated on: ${new Date().toLocaleDateString()}`],
        [],
        ["Applied Filters:"],
        ...appliedFilters.map(f => [f.key, f.value]),
        [],
        ["S.No", "Category", "Count"],
        ...tableData.map(item => [item['S.No'], item['Category'], item['Count']])
      ];
      const ws = XLSX.utils.aoa_to_sheet(wsData);
      ws['!cols'] = [{ wch: 10 }, { wch: 40 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws, `Details_of_${formattedDepartment}_Licenses`);
      XLSX.writeFile(wb, `${filename}.xlsx`);
    } else {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      doc.setFontSize(18);
      doc.setTextColor(0, 143, 131);
      doc.setFont('', 'bold');
      doc.text(`Details of ${formattedDepartment} Licenses`, pageWidth / 2, 15, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('', 'normal');
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth - 14, 22, { align: 'right' });

      let yPos = 35;
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.setFont('', 'bold');
      doc.text("Applied Filters:", 14, yPos);
      yPos += 8;
      doc.setFontSize(10);

      appliedFilters.forEach((item) => {
        doc.setFont('', 'bold');
        doc.setTextColor(60, 60, 60);
        doc.text(`${item.key}:`, 14, yPos);
        doc.setFont('', 'normal');
        doc.setTextColor(0);
        const keyWidth = doc.getTextWidth(`${item.key}:`);
        const valueText = item.value;
        const splitValue = doc.splitTextToSize(valueText, pageWidth - 14 - (14 + keyWidth + 2));
        doc.text(splitValue, 14 + keyWidth + 2, yPos);
        yPos += (5 * splitValue.length) + 2;
      });
      yPos += 5;

      autoTable(doc, {
        head: [['S.No', 'Category', 'Count']],
        body: tableData.map(item => [item['S.No'], item['Category'], item['Count']]),
        startY: yPos,
        headStyles: { fillColor: [0, 143, 131], halign: 'center', fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [245, 250, 250] },
        columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 1: { cellWidth: 'auto' }, 2: { halign: 'right', cellWidth: 30 } },
        styles: { lineColor: [230, 230, 230], lineWidth: 0.1 }
      });

      const blob = doc.output('blob');
      const url = URL.createObjectURL(blob);
      setPdfPreviewUrl(url);
      setIsPdfModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen">
      <Header
        title={`Details of ${formattedDepartment} Licenses`}
        showBackButton={true}
        showHomeButton={true}
        showBreadcrumbs={false}
      />

      <div className="mx-auto">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4">
              {/* Row 1: Primary Filters (Jurisdiction) & Actions */}
              <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 pb-2">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full xl:w-auto">
                  <JurisdictionFilter
                    layout="row"
                    initialValues={initialJurisdiction}
                    disabledLevels={disabledLevels}
                    onFilterChange={handleJurisdictionChange}
                  />
                </div>
                <div className="flex items-center justify-end w-full xl:w-auto">
                  <ExportDropdown handleExport={handleExport} disabled={totalLicensesData.length === 0} />
                </div>
              </div>

              {/* Row 2: Secondary Filters (Validity & Category) */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                <div className="w-full sm:w-64">
                  <MultiSelect
                    options={validityOptions}
                    selected={selectedValidity}
                    onChange={(val) => {
                      // Single select behavior for validity
                      const value = val[val.length - 1] || ValidityEnum.ALL;
                      setFilters(prev => ({ ...prev, validity: value as ValidityEnum }));
                    }}
                    placeholder="Select Validity"
                  />
                </div>
                <div className="w-full sm:w-80">
                  <MultiSelect
                    options={categoryOptions}
                    selected={filters.category}
                    onChange={(val) => setFilters(prev => ({ ...prev, category: val }))}
                    placeholder="Select Categories"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto rounded-[10px] w-full mt-4">
              {isLoading && totalLicensesData.length > 0 && (
                <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-[#008F83] animate-spin" />
                </div>
              )}
              <Table className="min-w-full">
                <TableHeader className="bg-[#008F83]">
                  <TableRow>
                    <TableHead className="w-[100px] text-white font-medium pl-8">S.No</TableHead>
                    <TableHead
                      className="text-white font-medium cursor-pointer hover:bg-[#007A70] transition-colors"
                      onClick={() => handleSort('category')}
                    >
                      <div className="flex items-center">
                        Category Name
                        {renderSortIcon('category')}
                      </div>
                    </TableHead>
                    <TableHead
                      className="text-white font-medium text-right pr-10 cursor-pointer hover:bg-[#007A70] transition-colors"
                      onClick={() => handleSort('count')}
                    >
                      <div className="flex items-center justify-end">
                        Count
                        {renderSortIcon('count')}
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && totalLicensesData.length === 0 ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={`skeleton-${i}`}>
                        <TableCell className="pl-8"><div className="h-5 w-8 bg-gray-100 rounded-md animate-pulse" /></TableCell>
                        <TableCell><div className="h-5 w-64 bg-gray-100 rounded-md animate-pulse" /></TableCell>
                        <TableCell className="pr-10"><div className="h-5 w-20 bg-gray-100 rounded-md ml-auto animate-pulse" /></TableCell>
                      </TableRow>
                    ))
                  ) : isError ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-red-500">
                        Unable to load data. Use refresh or try again later.
                      </TableCell>
                    </TableRow>
                  ) : processedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                        No records found for current filters...
                      </TableCell>
                    </TableRow>
                  ) : (
                    processedData.map((row, idx) => (
                      <TableRow
                        key={`${row.category}-${idx}`}
                        className="cursor-pointer hover:bg-gray-100"
                        onClick={() => handleCategoryClick(row.category)}
                      >
                        <TableCell className="pl-8 font-medium text-gray-500">{idx + 1}</TableCell>
                        <TableCell className="font-medium">
                          {row.category.replaceAll('_', ' ').toUpperCase()}
                        </TableCell>
                        <TableCell className="text-right pr-10 font-bold">
                          {row.count.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isPdfModalOpen} onOpenChange={setIsPdfModalOpen}>
        <DialogContent className="max-w-4xl w-full h-[90vh]">
          <DialogHeader>
            <DialogTitle>PDF Preview</DialogTitle>
          </DialogHeader>
          <div className="flex-1 w-full h-full min-h-[500px] border rounded-md overflow-hidden bg-gray-100">
            {pdfPreviewUrl ? (
              <iframe src={pdfPreviewUrl} className="w-full h-full" title="PDF Preview" />
            ) : (
              <div className="flex items-center justify-center h-full">Loading Preview...</div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPdfModalOpen(false)}>Close</Button>
            <Button onClick={() => {
              const link = document.createElement('a');
              link.href = pdfPreviewUrl!;
              link.download = `Details_of_${department}_Licenses_${new Date().toISOString().split('T')[0]}.pdf`;
              link.click();
            }}>Download PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}