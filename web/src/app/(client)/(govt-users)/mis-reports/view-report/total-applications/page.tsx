"use client"

import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/app/(client)/(govt-users)/mis-reports/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, useMemo, useEffect, useTransition, useRef } from "react";
import { FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import { DateRange } from "react-day-picker";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { MultiSelect, Option } from "@/components/ui/multi-select";
import { ManageColumnsModal } from "./components/manage-columns-modal";
import { ExportDropdown } from "./components/export-dropdown";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';
import { Type } from "@/shared/utilities/enum/type";
import { subDays, format } from "date-fns";
import { JurisdictionFilter } from "../../components/JurisdictionFilter";
import { MISReportFilters } from "@/sharedinterfaces/misReports/filters.interface";
import { TotalApplications } from "@/sharedinterfaces/misReports/totalApplications.interface";
import * as XLSX from 'xlsx';
import { Department } from "@/sharedutilities/enum/department";
import { getApplicationStatusCounts } from "@/actions/misReports/misReports";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import DistrictsData from '@/shared/locations/districts-SubDivisions.json';
import { useSession } from "next-auth/react";
import { getStaffProfileById } from "@/actions/staff/staff";
import { Role } from "@/sharedinterfaces/auth/role.interface";

interface District {
  code: string;
  name: string;
  subdivisions: SubDivisions[];
}

interface SubDivisions {
  code: string;
  name: string;
  mandals: Mandal[];
}

interface Mandal {
  code: string;
  name: string;
}



export default function TotalApplicationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams()
  const department = searchParams.get("department") || "Unknown Department"

  const formattedDepartment = department.charAt(0).toUpperCase() + department.slice(1)

  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  // Date Range State - Default to past week
  const [date, setDate] = useState<DateRange | undefined>({
    from: subDays(new Date(), 7),
    to: new Date()
  });

  const [filters, setFilters] = useState<MISReportFilters>({
    department: department.toUpperCase() as Department,
    fromDate: date?.from,
    toDate: date?.to,
  });

  // Type Filter State
  const typeOptions: Option[] = [
    { label: 'New', value: Type.NEW },
    { label: 'Renewal', value: Type.RENEWAL },
    { label: 'Amendment', value: Type.AMMENDMENT },
  ];
  const [selectedTypes, setSelectedTypes] = useState<Type[]>([])

  // Column Management State
  const allColumns = [
    { key: 'category', label: 'Category' },
    { key: 'applied', label: 'Applied' },
    { key: 'sanctioned', label: 'Sanctioned' },
    { key: 'returned', label: 'Returned' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'inProcess', label: 'In Progress' },
  ];
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(allColumns.map(c => c.key));

  const handleColumnSave = (columns: string[]) => {
    // Ensure category is always included
    const newColumns = columns.includes('category') ? columns : ['category', ...columns];
    setVisibleColumnKeys(newColumns);
  };

  const { data: session } = useSession();
  const [initialJurisdiction, setInitialJurisdiction] = useState<{ district?: string; subDivision?: string; mandal?: string } | undefined>(undefined);
  const [disabledLevels, setDisabledLevels] = useState<('district' | 'subdivision' | 'mandal')[] | undefined>(undefined);
  const jurisdictionFetchedRef = useRef(false);

  useEffect(() => {
    const fetchUserJurisdiction = async () => {
        if (session?.user?.id && session?.accessToken && session.user.role === Role.STAFF) {
            if (jurisdictionFetchedRef.current) return;
            try {
                // Fetch staff profile to get jurisdiction
                const staff = await getStaffProfileById(session.user.id, session.accessToken);
                if (staff && staff.staffDesignations && staff.staffDesignations.length > 0) {
                     jurisdictionFetchedRef.current = true;
                     // Use the jurisdiction from the first designation
                     // Logic can be improved to select specific designation if needed
                     const juris = staff.staffDesignations[0].jurisdiction;
                     if (juris) {
                          // Map DB fields to Filter fields
                          // database: divisionCode -> filter: subDivisionCode
                          const newFilters = {
                              district: juris.districtCode || undefined,
                              subDivision: juris.divisionCode || undefined, 
                              mandal: juris.mandalCode || undefined
                          };

                          const levelsToDisable: ('district' | 'subdivision' | 'mandal')[] = [];
                          if (newFilters.district) levelsToDisable.push('district');
                          if (newFilters.subDivision) levelsToDisable.push('subdivision');
                          if (newFilters.mandal) levelsToDisable.push('mandal');
                          
                          // Only set if at least one level is present
                          if (newFilters.district || newFilters.subDivision || newFilters.mandal) {
                              setInitialJurisdiction(newFilters);
                              setDisabledLevels(levelsToDisable);
                              setFilters(prev => ({
                                  ...prev,
                                  districtCode: newFilters.district,
                                  subDivisionCode: newFilters.subDivision,
                                  mandalCode: newFilters.mandal
                              }));
                          }
                     }
                }
            } catch (e) {
               handleApiError(e);
            }
        }
    };
    fetchUserJurisdiction();
  }, [session?.user?.id, session?.accessToken, session?.user?.role]);

  const [data, setData] = useState<TotalApplications[]>([])

  useEffect(() => {
    // Only fetch if required filters are present (optional, depends on logic)
    const fetchData = async () => {
      if (!session?.accessToken) return;
      try {
        showLoading();
        const response = await getApplicationStatusCounts(filters, session.accessToken);
        if (response) {
          setData(response as TotalApplications[]);
        }
      } catch (error) {
        handleApiError(error);
      } finally {
        hideLoading();
      }
    };

    fetchData();
  }, [filters, session?.accessToken]);

  // Row (Category) Management State
  // Derive unique categories dynamically from data
  // Since data is mocked, we compute this initially. 
  // In real backend scenario, this would re-compute when data changes.
  const uniqueCategories = useMemo(() => Array.from(new Set(data.map(d => d.category))), [data]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  // Update state to handle updates
  // useMemo(() => {
  //   setSelectedCategories([]);
  // }, [data]);

  const categoryOptions: Option[] = uniqueCategories.map(cat => ({
    label: cat.replaceAll('_', ' ').replaceAll('-', ' '),
    value: cat
  }));

  // Sorting state
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortAsc, setSortAsc] = useState(true)

  // Sort handler
  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  // Filter and Sort Data
  const processedData = useMemo(() => {
    let filtered = data;

    // Only filter if categories are selected
    if (selectedCategories.length > 0) {
      filtered = data.filter(item => selectedCategories.includes(item.category));
    }

    if (sortKey) {
      filtered.sort((a: any, b: any) => {
        if (a[sortKey] < b[sortKey]) return sortAsc ? -1 : 1
        if (a[sortKey] > b[sortKey]) return sortAsc ? 1 : -1
        return 0
      })
    }

    return filtered
  }, [data, sortKey, sortAsc, selectedCategories])

  const renderSortIcon = (columnKey: string) => {
    if (sortKey !== columnKey) return <FaSort className="ml-2 h-4 w-4" />
    return sortAsc ? <FaSortUp className="ml-2 h-4 w-4" /> : <FaSortDown className="ml-2 h-4 w-4" />
  }

  const orderedVisibleColumns = allColumns.filter(col => visibleColumnKeys.includes(col.key));

  // PDF Preview State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

  // Helper: Get Location Name
  const getLocationName = (type: 'district' | 'subDivision' | 'mandal', code: string | undefined, parentCodes?: { district?: string, subDivision?: string }) => {
    if (!code || code === 'N/A') return "All";
    // Ensure inputs are strings for comparison
    const codeStr = String(code);
    const distCodeStr = parentCodes?.district ? String(parentCodes.district) : undefined;
    const subCodeStr = parentCodes?.subDivision ? String(parentCodes.subDivision) : undefined;

    if (type === 'district') {
      const district = (DistrictsData as any).districts.find((d: District) => d.code === codeStr);
      return district ? district.name : codeStr;
    }

    if (type === 'subDivision' && distCodeStr) {
      const district = (DistrictsData as any).districts.find((d: District) => d.code === distCodeStr);
      const sub = district?.subdivisions.find((s: SubDivisions) => s.code === codeStr);
      return sub ? sub.name : codeStr;
    }

    if (type === 'mandal' && distCodeStr && subCodeStr) {
      const district = (DistrictsData as any).districts.find((d: District) => d.code === distCodeStr);
      const sub = district?.subdivisions.find((s: SubDivisions) => s.code === subCodeStr);
      const mandal = sub?.mandals.find((m: Mandal) => m.code === codeStr);
      return mandal ? mandal.name : codeStr;
    }

    return codeStr;
  };

  const handleExport = async (scope: 'all' | 'page', exportFormat: 'excel' | 'pdf') => {
    let dataToExport: TotalApplications[] = [];
    dataToExport = processedData;

    const districtName = getLocationName('district', filters.districtCode);
    const subDivisionName = getLocationName('subDivision', filters.subDivisionCode, { district: filters.districtCode });
    const mandalName = getLocationName('mandal', filters.mandalCode, { district: filters.districtCode, subDivision: filters.subDivisionCode });

    if (exportFormat === 'excel') {
      const exportData = dataToExport.map(item => {
        const row: any = {};
        orderedVisibleColumns.forEach(col => {
          row[col.label] = item[col.key as keyof TotalApplications];
        });
        return row;
      });

      // Prepare Filter Headers
      const filterHeaders = [
        ["Report Name", "Total Applications Report"],
        ["Department", formattedDepartment],
        [],
        ["Filters Applied"],
        ["From Date", filters.fromDate ? format(filters.fromDate, 'MMM dd, yyyy') : 'N/A'],
        ["To Date", filters.toDate ? format(filters.toDate, 'MMM dd, yyyy') : 'N/A'],
        ["District", districtName],
        ["Sub Division", subDivisionName],
        ["Mandal", mandalName],
        ["Type", filters.type ? filters.type.join(', ') : 'All'],
        ["Category", selectedCategories.length > 0 ? selectedCategories.join(', ') : 'All'],
        []
      ];

      // Create Worksheet with extra rows for filters
      // We start the data at A9 (filterHeaders.length + 1)
      const worksheet = XLSX.utils.json_to_sheet(exportData, { origin: `A${filterHeaders.length + 1}` });

      // Add Filter Headers at A1
      XLSX.utils.sheet_add_aoa(worksheet, filterHeaders, { origin: "A1" });

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Total Applications');
      XLSX.writeFile(workbook, `Total_Applications_${new Date().toISOString().split('T')[0]}.xlsx`);
    } else {
      // PDF Export
      const doc = new jsPDF();

      // Add Title
      doc.setFontSize(16);
      doc.text("Total Applications Report", 14, 20);

      // Add Filters
      doc.setFontSize(10);
      let yPos = 30;

      const filtersText = [
        `Department: ${formattedDepartment}`,
        `Date Range: ${filters.fromDate ? format(filters.fromDate, 'MMM dd, yyyy') : 'N/A'} - ${filters.toDate ? format(filters.toDate, 'MMM dd, yyyy') : 'N/A'}`,
        `Location: ${districtName} / ${subDivisionName} / ${mandalName}`,
        `Type: ${filters.type ? filters.type.join(', ') : 'All'}`,
        `Category: ${selectedCategories.length > 0 ? selectedCategories.join(', ') : 'All'}`
      ];

      filtersText.forEach(text => {
        doc.text(text, 14, yPos);
        yPos += 5;
      });
      yPos += 5;

      const tableColumn = orderedVisibleColumns.map(col => col.label);
      const tableRows = dataToExport.map(item => {
        return orderedVisibleColumns.map(col => {
          // @ts-ignore
          const val = item[col.key as keyof TotalApplications];
          return col.label === 'Category' ? String(val).replaceAll('_', ' ').replaceAll('-', ' ') : val;
        });
      });

      // @ts-ignore
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: yPos,
        theme: 'grid',
        headStyles: { fillColor: [0, 143, 131] }, // Matches #008F83
      });

      const blob = doc.output('blob');
      const url = URL.createObjectURL(blob);
      setPdfPreviewUrl(url);
      setIsPdfModalOpen(true);
    }
  };

  const handleCellClick = (row: TotalApplications, col: { key: string; label: string }) => {
    // 1. Exclude 'Category' column
    if (col.key === 'category') return;

    // 2. Check value > 0
    const value = row[col.key as keyof TotalApplications] as number;
    if (value === 0) return;

    // 3. Construct Query Params (Forward all filters)
    const query = new URLSearchParams();
    if (filters.fromDate) query.set('fromDate', filters.fromDate.toISOString());
    if (filters.toDate) query.set('toDate', filters.toDate.toISOString());
    if (filters.department) query.set('department', filters.department);
    if (filters.districtCode) query.set('districtCode', filters.districtCode);
    if (filters.subDivisionCode) query.set('subDivisionCode', filters.subDivisionCode);
    if (filters.mandalCode) query.set('mandalCode', filters.mandalCode);
    if (filters.type) query.set('type', filters.type.join(','));

    // Add specific row/col context
    query.set('category', row.category); // The specific category row clicked
    query.set('status', col.key); // The specific status column clicked (e.g., 'applied', 'sanctioned')

    // 4. Navigate
    router.push(`/mis-reports/view-report/total-applications/details?${query.toString()}`);
  }

  return (
    <div className="min-h-screen">
      <Header
        title={`Status of ${formattedDepartment} Applications`}
        showBackButton={true}
        showHomeButton={true}
        showBreadcrumbs={false}
      />

      <div className="mx-auto">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4">
              {/* Row 1: Primary Filters (Date, Jurisdiction) & Actions */}
              <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 pb-2">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full xl:w-auto">
                  <DatePickerWithRange date={date} setDate={(date) => {
                    setDate(date);
                    setFilters(prev => ({
                      ...prev,
                      fromDate: date?.from,
                      toDate: date?.to,
                    }));
                  }} />
                  <JurisdictionFilter
                    initialValues={initialJurisdiction}
                    disabledLevels={disabledLevels}
                    onFilterChange={(f) => {
                      setFilters(prev => ({
                        ...prev,
                        districtCode: f.district,
                        subDivisionCode: f.subDivision,
                        mandalCode: f.mandal ? f.mandal : undefined
                      }));
                    }}
                    layout="row"
                  />
                </div>
                <div className="flex items-center justify-end w-full xl:w-auto">
                  <ExportDropdown handleExport={handleExport} isIncludePage={false} disabled={processedData.length === 0} />
                </div>
              </div>

              {/* Row 2: Secondary Filters (Manage, Type) */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2">
                <div className="flex items-center gap-2">
                  <ManageColumnsModal
                    columns={allColumns}
                    selectedColumns={visibleColumnKeys}
                    onSave={handleColumnSave}
                  />
                  <div className="w-full sm:w-64">
                    <MultiSelect
                      options={categoryOptions}
                      selected={selectedCategories}
                      onChange={(value) => {
                        setSelectedCategories(value);
                      }}
                      placeholder="Select Category"
                    />
                  </div>
                </div>
                <div className="w-full sm:w-64">
                  <MultiSelect
                    options={typeOptions}
                    selected={selectedTypes}
                    onChange={(value) => {
                      setFilters(prev => ({
                        ...prev,
                        type: value as Type[]
                      }));
                      setSelectedTypes(value as Type[]);
                    }}
                    placeholder="Select Type"
                  />
                </div>
              </div>

            </div>
          </CardHeader>
          <CardContent>

            <div className="overflow-auto rounded-[10px] w-full mt-4">
              <Table className="min-w-full">
                <TableHeader className="bg-[#008F83]">
                  <TableRow>
                    {orderedVisibleColumns.map(col => (
                      <TableHead
                        key={col.key}
                        className="text-white font-medium cursor-pointer hover:bg-[#007A70] transition-colors"
                        onClick={() => handleSort(col.key)}
                      >
                        <div className="flex items-center">
                          {col.label}
                          {renderSortIcon(col.key)}
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={visibleColumnKeys.length} className="text-center py-8 text-gray-500">
                        No records found for current filters...
                      </TableCell>
                    </TableRow>
                  ) : (
                    processedData.map((row, idx) => (
                      <TableRow key={idx}>
                        {orderedVisibleColumns.map(col => {
                          const value = row[col.key as keyof typeof row];
                          return (
                            <TableCell key={`${idx}-${col.key}`} onClick={() => handleCellClick(row, col)} className={`${(col.key === 'sNo' || col.key === 'category') || value === 0 ? '' : 'cursor-pointer hover:bg-gray-200'}`}>
                              {/* @ts-ignore dynamic access */}
                              {col.label === 'Category' ? value?.replaceAll('_', ' ').replaceAll('-', ' ') : value}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            {/* Pagination Removed */}
          </CardContent>
        </Card>
      </div>

      {/* PDF Preview Modal */}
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
              link.download = `Total_Applications_${new Date().toISOString().split('T')[0]}.pdf`;
              link.click();
            }}>Download PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
