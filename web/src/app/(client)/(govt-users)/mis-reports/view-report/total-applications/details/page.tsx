"use client"

import { useSearchParams } from "next/navigation";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useState, useEffect, useTransition, useCallback, useRef } from "react";
import { ExportDropdown } from "../components/export-dropdown";
import { Department } from "@/sharedutilities/enum/department";
import { MISReportFilters, MISStatus } from "@/sharedinterfaces/misReports/filters.interface";
import { getApplicationsByStatusDetail } from "@/actions/misReports/misReports";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Search, Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import * as XLSX from 'xlsx';
import { useRouter } from "next/navigation";
import { JurisdictionFilter } from "../../../components/JurisdictionFilter";
import DistrictsData from '@/shared/locations/districts-SubDivisions.json';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getEmployeeSLAReport } from "@/actions/misReports/employeeSla";
import { EmployeeSLAApplicationList } from "@/sharedinterfaces/misReports/employeeSLA.interface";
import { useSession } from "next-auth/react";
import { getStaffProfileById } from "@/actions/staff/staff";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { TotalApplicationsDetails } from "@/sharedinterfaces/misReports/totalApplications.interface";

// Interfaces for Location Data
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


const getStatusColor = (status: string) => {
  const s = status?.toUpperCase() || "";
  if (s.includes("APPROVED")) return "bg-green-100 text-green-800 border-green-200";
  if (s.includes("REJECT")) return "bg-red-100 text-red-800 border-red-200";
  if (s.includes("RETURN")) return "bg-orange-100 text-orange-800 border-orange-200";
  if (s.includes("INSPECTION_COMPLETED")) return "bg-teal-100 text-teal-800 border-teal-200";
  if (s.includes("INSPECTION_PENDING") || s.includes("PENDING")) return "bg-yellow-100 text-yellow-800 border-yellow-200";
  if (s.includes("FORWARD") || s.includes("SUBMIT")) return "bg-blue-100 text-blue-800 border-blue-200";
  return "bg-gray-100 text-gray-800 border-gray-200";
};


export default function TotalApplicationsDetailsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { data: session } = useSession();


    // Parse Initial Filters from Query Params
    const initialDepartment = searchParams.get("department") || "Unknown Department";
    const initialFromDate = searchParams.get("fromDate") ? new Date(searchParams.get("fromDate")!) : undefined;
    const initialToDate = searchParams.get("toDate") ? new Date(searchParams.get("toDate")!) : undefined;
    const initialDistrict = searchParams.get("districtCode") || undefined;
    const initialSubDivision = searchParams.get("subDivisionCode") || undefined;
    const initialMandal = searchParams.get("mandalCode") || undefined;
    const initialType = searchParams.get("type") ? searchParams.get("type")?.split(',') : undefined;

    const [initialJurisdiction, setInitialJurisdiction] = useState<{ district?: string; subDivision?: string; mandal?: string } | undefined>(
        (initialDistrict || initialSubDivision || initialMandal) ? 
        { district: initialDistrict, subDivision: initialSubDivision, mandal: initialMandal } : undefined
    );
    const [disabledLevels, setDisabledLevels] = useState<('district' | 'subdivision' | 'mandal')[] | undefined>(undefined);
    const jurisdictionFetchedRef = useRef(false);

    useEffect(() => {
        const fetchUserJurisdiction = async () => {
             // Only apply lock logic if STAFF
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
                                   
                                   // Also update main filters state to reflect the authoritative jurisdiction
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
                     console.error("Failed to fetch user jurisdiction", e);
                 }
             }
         };
         fetchUserJurisdiction();
       }, [session?.user?.id, session?.accessToken, session?.user?.role]);

    
    // Sanitize staffDesignation to remove suffixes like "- (district,subdivision,mandal)"
    const rawStaffDesignation = searchParams.get("staffDesignation");
    const staffDesignation = rawStaffDesignation
        ? rawStaffDesignation.replace(/\s*[-]?\s*\([^(]*(?:district|subdivision|mandal)[^)]*\)/gi, '').trim()
        : undefined;

    // Context Filters
    const categoryFilter = searchParams.get("category");
    const statusFilter = searchParams.get("status");
    const slaStatus = searchParams.get("slaStatus");

    // Map status string to MISStatus enum
    const mapStatus = (s: string | null): MISStatus[] => {
        if (!s) return [];
        switch (s.toLowerCase()) {
            case 'applied': return [MISStatus.APPLIED, MISStatus.SANCTIONED, MISStatus.RETURNED, MISStatus.REJECTED, MISStatus.IN_PROCESS];
            case 'sanctioned': return [MISStatus.SANCTIONED];
            case 'returned': return [MISStatus.RETURNED];
            case 'rejected': return [MISStatus.REJECTED];
            case 'inprocess': return [MISStatus.IN_PROCESS];
            default: return [];
        }
    };

    const [filters, setFilters] = useState<MISReportFilters>({
        department: initialDepartment.toUpperCase() as Department,
        fromDate: initialFromDate,
        toDate: initialToDate,
        districtCode: initialDistrict,
        subDivisionCode: initialSubDivision,
        mandalCode: initialMandal,
        type: initialType as any,
        category: categoryFilter ? [categoryFilter] : undefined,
        misStatus: mapStatus(statusFilter),
        page: 1,
        limit: 10,
        searchText: "",
        slaStatus: (slaStatus as "WITHIN_SLA" | "BEYOND_SLA" | undefined) || undefined,
        staffDesignation: staffDesignation || undefined,
        fetchListOfLicenses: !!slaStatus,
    });

    const formattedDepartment = initialDepartment.charAt(0).toUpperCase() + initialDepartment.slice(1);
    const pageTitle = `${categoryFilter || 'Application'} Details - ${statusFilter ? statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1) : (slaStatus || 'All')}`;

    // Data State
    const [data, setData] = useState<any[]>([]); // Using any[] because we extended the interface with 'status' in backend
    const [totalCount, setTotalCount] = useState(0);
    const [isPending, startTransition] = useTransition();

    // Search State
    const [searchText, setSearchText] = useState("");

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchText.length > 3) {
                setFilters(prev => {
                    if (prev.searchText !== searchText) {
                        return { ...prev, searchText, page: 1 };
                    }
                    return prev;
                });
            } else if (searchText.length === 0) {
                setFilters(prev => {
                    if (prev.searchText !== "") {
                        return { ...prev, searchText: "", page: 1 };
                    }
                    return prev;
                });
            }
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchText]);

    // PDF Preview State
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!session?.accessToken) return;
        startTransition(async () => {
            try {
                console.log("Fetching details with filters:", filters);

                if (filters.slaStatus) {
                    const result = await getEmployeeSLAReport({
                        ...filters,
                        slaStatus: (filters.slaStatus as "WITHIN_SLA" | "BEYOND_SLA" | undefined) || undefined,
                        fromDate: filters.fromDate ? new Date(filters.fromDate) : undefined,
                        toDate: filters.toDate ? new Date(filters.toDate) : undefined,
                        fetchListOfLicenses: true,
                    }, session.accessToken);
                    console.log("Raw SLA Report Result:", result);
                    let allData = Array.isArray(result) ? (result as EmployeeSLAApplicationList[]) : [];
                    
                    const startIndex = (filters.page! - 1) * (filters.limit || 10);
                    const endIndex = startIndex + (filters.limit || 10);
                    
                    const paginatedData = allData.slice(startIndex, endIndex);

                    setData(paginatedData);
                    console.log('Paginated SLA Data:', paginatedData);
                    setTotalCount(allData.length);

                } else {
                    const response = await getApplicationsByStatusDetail(filters, session.accessToken);
                    setData(response.data);
                    setTotalCount(response.meta.total);
                }
            } catch (error) {
                console.error("Failed to fetch details", error);
                setData([]);
                setTotalCount(0);
            }
        });
    }, [filters, session?.accessToken]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Handlers
    const handlePageChange = (newPage: number) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    };

    const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, limit: Number(e.target.value), page: 1 }));
    };

    const handleSearch = (text: string) => {
        setSearchText(text);
        setFilters(prev => ({ ...prev, searchText: text, page: 1 }));
    };

    const handleFilterChange = (f: any) => {
        setFilters(prev => ({
            ...prev,
            districtCode: f.district,
            subDivisionCode: f.subDivision,
            mandalCode: f.mandal,
            page: 1
        }));
    };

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

    const handleExport = async (scope: 'all' | 'page', formatType: 'excel' | 'pdf') => {
        if (!session?.accessToken) return;
        let exportData = [];
        if (scope === 'page') {
            exportData = data;
        } else {
            if (filters.slaStatus) {
                 const result = await getEmployeeSLAReport({
                        ...filters,
                        slaStatus: (filters.slaStatus as "WITHIN_SLA" | "BEYOND_SLA" | undefined) || undefined,
                        fromDate: filters.fromDate ? new Date(filters.fromDate) : undefined,
                        toDate: filters.toDate ? new Date(filters.toDate) : undefined,
                        fetchListOfLicenses: true,
                    }, session.accessToken);
                 exportData = Array.isArray(result) ? (result as EmployeeSLAApplicationList[]) : [];
            } else {
                 const allResponse = await getApplicationsByStatusDetail({ ...filters, page: 1, limit: 10000 }, session.accessToken);
                 exportData = allResponse.data;
            }
        }

        const districtName = getLocationName('district', filters.districtCode);
        const subDivisionName = getLocationName('subDivision', filters.subDivisionCode, { district: filters.districtCode });
        const mandalName = getLocationName('mandal', filters.mandalCode, { district: filters.districtCode, subDivision: filters.subDivisionCode });

        if (formatType === 'excel') {
            let sheetData;
            
            if (filters.slaStatus) {
                 sheetData = exportData.map((item: any) => {
                    const slaItem = item as EmployeeSLAApplicationList;
                    return {
                        "S.No": slaItem.slNo,
                        "Category": slaItem.category,
                        "Application ID": slaItem.referenceNo,
                        "Firm Name": slaItem.firmName,
                        "Type": slaItem.type,
                        "Submitted Date": slaItem.submittedDate ? format(new Date(slaItem.submittedDate), 'MMM dd, yyyy') : "N/A",
                        "Latest Date": slaItem.latestDate ? format(new Date(slaItem.latestDate), 'MMM dd, yyyy') : "N/A",
                        "Status": slaItem.status || "N/A"
                    };
                });
            } else {
                sheetData = exportData.map(item => {
                    const dName = getLocationName('district', item.district);
                    const sdName = getLocationName('subDivision', item.subdivision, { district: item.district });
                    const mName = getLocationName('mandal', item.mmc, { district: item.district, subDivision: item.subdivision });

                    const baseData = {
                        "Application ID": item.applicationId,
                        "Company Name": item.firmName,
                        "Mobile Number": item.mobileNumber,
                    };

                    if (statusFilter?.toLowerCase() === 'sanctioned') {
                        Object.assign(baseData, { "License Number": item.licenseNumber });
                    }

                    return {
                        ...baseData,
                        "Officer": item.officer,
                        "District": dName,
                        "Sub-division": sdName,
                        "Mandal": mName,
                        "Submitted Date": item.submittedDate ? format(new Date(item.submittedDate), 'MMM dd, yyyy') : "N/A",
                        "Last Updated": item.lastUpdatedDate ? format(new Date(item.lastUpdatedDate), 'MMM dd, yyyy') : "N/A",
                        "Status": item.status || "N/A"
                    };
                });
            }

            // Prepare Filter Headers
            const filterHeaders = [
                ["Report Name", filters.slaStatus ? "Employee SLA Details Report" : "Application Details Report"],
                ["Department", formattedDepartment],
                [],
                ["Filters Applied"],
                ["From Date", filters.fromDate ? format(filters.fromDate, 'MMM dd, yyyy') : 'N/A'],
                ["To Date", filters.toDate ? format(filters.toDate, 'MMM dd, yyyy') : 'N/A'],
                ["District", districtName],
                ["Sub Division", subDivisionName],
                ["Mandal", mandalName],
                ["Status", statusFilter || 'All'],
                ["Category", categoryFilter || 'All'],
                ["Type", filters.type ? filters.type.join(', ') : 'All'],
                ["Search Text", searchText || 'N/A'],
                ...(filters.slaStatus ? [["SLA Status", filters.slaStatus], ["Designation", filters.staffDesignation || 'N/A']] : []),
                []
            ];

            const worksheet = XLSX.utils.json_to_sheet(sheetData, { origin: `A${filterHeaders.length + 1}` });
            XLSX.utils.sheet_add_aoa(worksheet, filterHeaders, { origin: "A1" });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Details');
            XLSX.writeFile(workbook, `Application_Details_${new Date().toISOString().split('T')[0]}.xlsx`);

        } else {
            // PDF Export
            const doc = new jsPDF();

            // Add Title
            doc.setFontSize(16);
            doc.text(filters.slaStatus ? "Employee SLA Details Report" : "Application Details Report", 14, 20);

            // Add Filters
            doc.setFontSize(10);
            let yPos = 30;

            const filtersText = [
                `Department: ${formattedDepartment}`,
                `Date Range: ${filters.fromDate ? format(filters.fromDate, 'MMM dd, yyyy') : 'N/A'} - ${filters.toDate ? format(filters.toDate, 'MMM dd, yyyy') : 'N/A'}`,
                `Location: District: ${districtName}, Sub-Division: ${subDivisionName}, Mandal: ${mandalName}`,
                `Status: ${statusFilter || 'All'} | Category: ${categoryFilter || 'All'}`,
                `Type: ${filters.type ? filters.type.join(', ') : 'All'}`,
                `Search: ${searchText || 'N/A'}`
            ];
            
            if (filters.slaStatus) {
                filtersText.push(`SLA Status: ${filters.slaStatus} | Designation: ${filters.staffDesignation || 'N/A'}`);
            }

            filtersText.forEach(text => {
                doc.text(text, 14, yPos);
                yPos += 5;
            });
            yPos += 5;

            let tableColumn, tableRows;
            
            if (filters.slaStatus) {
                tableColumn = ["S.No", "Category", "App ID", "Firm Name", "Type", "Submitted", "Latest", "Status"];
                tableRows = (exportData as EmployeeSLAApplicationList[]).map(item => [
                    item.slNo,
                    item.category,
                    item.referenceNo,
                    item.firmName,
                    item.type,
                    item.submittedDate ? format(new Date(item.submittedDate), 'MMM dd, yyyy') : "N/A",
                    item.latestDate ? format(new Date(item.latestDate), 'MMM dd, yyyy') : "N/A",
                    item.status || "N/A"
                ]);
            } else {
                const showLicense = statusFilter?.toLowerCase() === 'sanctioned';
                tableColumn = ["App ID", "Company", "Mobile", ...(showLicense ? ["License No"] : []), "Officer", "District", "Sub-Div", "Mandal", "Submitted", "Last Updated"];
                tableRows = exportData.map((item: TotalApplicationsDetails) => {
                const dName = getLocationName('district', item.district);
                const sdName = getLocationName('subDivision', item.subdivision, { district: item.district });
                const mName = getLocationName('mandal', item.mmc, { district: item.district, subDivision: item.subdivision });

                return [
                    item.referenceNumber,
                    item.firmName,
                    item.mobileNumber,
                    ...(showLicense ? [item.licenseNumber] : []),
                    item.officer,
                    dName,
                    sdName,
                    mName,
                    item.submittedDate ? format(new Date(item.submittedDate), 'MMM dd, yyyy') : "N/A",
                    item.lastUpdatedDate ? format(new Date(item.lastUpdatedDate), 'MMM dd, yyyy') : "N/A"
                ];
            });
            }

            // @ts-ignore
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: yPos,
                theme: 'grid',
                headStyles: { fillColor: [0, 143, 131] },
                styles: { fontSize: 8 },
            });

            const blob = doc.output('blob');
            const url = URL.createObjectURL(blob);
            setPdfPreviewUrl(url);
            setIsPdfModalOpen(true);
        }
    };

    const totalPages = Math.ceil(totalCount / (filters.limit || 10));

    // Pagination Component
    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        let startPage = Math.max(1, (filters.page || 1) - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(
                <Button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`mx-1 px-3 py-1 rounded ${filters.page === i ? 'bg-[#008F83] text-white hover:bg-[#007A70]' : 'bg-white text-black border hover:bg-gray-100'}`}
                    disabled={filters.page === i}
                >
                    {i}
                </Button>
            );
        }
        return pageNumbers;
    };

    return (
        <div className="pt-24">
            <Card style={{ backgroundColor: '#ffffff' }} className="px-none mx-none">
                <CardHeader>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center justify-start">
                                 <Button variant="ghost" size="sm" onClick={() => router.back()} className="flex items-center border mr-4">
                                    <ArrowLeft className="w-4 h-4" />
                                    <span>Back</span>
                                </Button>
                                <span className="font-semibold text-lg break-words">
                                    {formattedDepartment} - {pageTitle}
                                </span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Badge variant="default" className="text-sm bg-[#008F83]">
                                    {totalCount} records
                                </Badge>
                                <ExportDropdown handleExport={handleExport} isIncludePage={true} />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                   
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            <div className="relative w-full sm:w-[250px]">
                                <Search className="w-4 h-4 text-gray-500 absolute left-2.5 top-2.5 z-10" />
                                <Input
                                    placeholder="Search by Firm Name or ID"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchText)}
                                    className="w-full h-9 pl-9 bg-white text-sm"
                                />
                            </div>
                            {!filters.slaStatus && (
                                <JurisdictionFilter
                                    onFilterChange={handleFilterChange}
                                    layout="row"
                                    initialValues={initialJurisdiction}
                                    disabledLevels={disabledLevels}
                                />
                            )}
                        </div>
                        <div className="overflow-auto rounded-[10px] w-full mt-4 border">
                            <Table className="w-full min-w-[1000px]">
                                <TableHeader className="bg-[#008F83] text-white text-xs">
                                    <TableRow>
                                        {filters.slaStatus ? (
                                            <>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">S.No</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Category</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Application ID</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Firm Name</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Type</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Submitted Date</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Latest Date</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Status</TableHead>
                                            </>
                                        ) : (
                                            <>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">S.No</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Application ID</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Company Name</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Mobile Number</TableHead>
                                                {statusFilter?.toLowerCase() === 'sanctioned' && (
                                                    <TableHead className="text-white p-3 whitespace-nowrap h-12">License Number</TableHead>
                                                )}
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Officer</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">District</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Sub-division</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Mandal</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Submitted Date</TableHead>
                                                <TableHead className="text-white p-3 whitespace-nowrap h-12">Last Updated</TableHead>
                                            </>
                                        )}
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="text-xs">
                                    {isPending ? (
                                        <TableRow>
                                            <TableCell colSpan={filters.slaStatus ? 8 : 9} className="text-center py-8">
                                                <div className="flex items-center justify-center">
                                                    <Loader2 className="w-6 h-6 animate-spin mr-2" />
                                                    Loading...
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={filters.slaStatus ? 8 : 9} className="text-center py-8 text-gray-500">
                                                No records found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        data.map((item, idx) => {
                                            if (filters.slaStatus) {
                                                const slaItem = item as EmployeeSLAApplicationList;
                                                return (
                                                    <TableRow key={idx} className="cursor-pointer hover:bg-gray-100" onClick={() => router.push(`/mis-reports/application-details/${slaItem.applicationId}`)}>
                                                        <TableCell className="p-3">{slaItem.slNo}</TableCell>
                                                        <TableCell className="p-3">{slaItem.category}</TableCell>
                                                        <TableCell className="p-3 font-medium text-blue-600">{slaItem.referenceNo}</TableCell>
                                                        <TableCell className="p-3">{slaItem.firmName}</TableCell>
                                                        <TableCell className="p-3">{slaItem.type}</TableCell>
                                                        <TableCell className="p-3">{slaItem.submittedDate ? format(new Date(slaItem.submittedDate), 'dd-MM-yyyy') : "N/A"}</TableCell>
                                                        <TableCell className="p-3">{slaItem.latestDate ? format(new Date(slaItem.latestDate), 'dd-MM-yyyy') : "N/A"}</TableCell>
                                                        <TableCell className="p-3">
                                                            <Badge variant="outline" className={getStatusColor(slaItem.status || '')}>
                                                                {slaItem.status}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            } else {
                                            const districtName = getLocationName('district', item.district);
                                            const subDivisionName = getLocationName('subDivision', item.subdivision, { district: item.district });
                                            const mandalName = getLocationName('mandal', item.mmc, { district: item.district, subDivision: item.subdivision });

                                            return (
                                                <TableRow key={idx} className="cursor-pointer hover:bg-gray-100" onClick={() => router.push(`/mis-reports/application-details/${item.applicationId}`)}>
                                                    <TableCell className="p-3">{(filters.page! - 1) * (filters.limit || 10) + idx + 1}</TableCell>
                                                    <TableCell className="p-3 font-medium text-blue-600">{item.referenceNumber}</TableCell>
                                                    <TableCell className="p-3">
                                                        <div className="max-w-[250px] whitespace-normal break-words">
                                                            {item.firmName}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="p-3">{item.mobileNumber}</TableCell>
                                                    {statusFilter?.toLowerCase() === 'sanctioned' && (
                                                        <TableCell className="p-3">{item.licenseNumber}</TableCell>
                                                    )}
                                                    <TableCell className="p-3">{item.officer}</TableCell>
                                                    <TableCell className="p-3">{districtName}</TableCell>
                                                    <TableCell className="p-3">{subDivisionName}</TableCell>
                                                    <TableCell className="p-3">{mandalName}</TableCell>
                                                    <TableCell className="p-3">{item.submittedDate ? format(new Date(item.submittedDate), 'dd-MM-yyyy') : "N/A"}</TableCell>
                                                    <TableCell className="p-3">{item.lastUpdatedDate ? format(new Date(item.lastUpdatedDate), 'dd-MM-yyyy') : "N/A"}</TableCell>
                                                </TableRow>
                                            );
                                            }
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalCount > 0 && (
                            <div className="flex flex-col sm:flex-row justify-between items-center mt-4 p-2 border-t border-gray-200 gap-4">
                                <div className="text-sm text-center sm:text-left">
                                    Showing {Math.min((filters.page! - 1) * (filters.limit || 10) + 1, totalCount)} to {Math.min(filters.page! * (filters.limit || 10), totalCount)} of {totalCount} entries
                                    <select
                                        value={filters.limit || 10}
                                        onChange={handleLimitChange}
                                        className="ml-2 p-1 border rounded"
                                    >
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                        <option value={50}>50</option>
                                        <option value={100}>100</option>
                                    </select>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Button
                                        onClick={() => handlePageChange(filters.page! - 1)}
                                        disabled={filters.page === 1 || isPending}
                                        className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 text-black"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </Button>

                                    {renderPageNumbers()}

                                    <Button
                                        onClick={() => handlePageChange(filters.page! + 1)}
                                        disabled={filters.page! >= totalPages || isPending}
                                        className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 text-black"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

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
                            link.download = `Application_Details_${new Date().toISOString().split('T')[0]}.pdf`;
                            link.click();
                        }}>Download PDF</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
