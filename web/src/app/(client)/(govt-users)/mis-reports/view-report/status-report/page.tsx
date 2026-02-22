'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ArrowLeft, Loader2, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { FaSort, FaSortUp, FaSortDown, FaCog } from 'react-icons/fa';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';

// Interfaces
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';
import { reportData } from '@/shared/interfaces/misReports/statusReport.interface';
import { FormStatus } from '@/shared/utilities/enum/formStatus';
import { JurisdictionFilter } from '@/app/(client)/(govt-users)/mis-reports/components/JurisdictionFilter';
import { ExportDropdown } from '@/app/(client)/(govt-users)/mis-reports/view-report/total-applications/components/export-dropdown';

// Actions
import { statusReportToProcessApplications } from '@/actions/misReports/misReports';
import { Department } from '@/sharedutilities/enum/department';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { toTitle } from '@/components/utils/helpers';
import DistrictsData from '@/shared/locations/districts-SubDivisions.json';

// Types
interface ColumnConfig {
    key: keyof reportData;
    label: string;
    visible: boolean;
}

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

export default function StatusReportPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const department = searchParams.get('department') || 'All';
    const { data: session } = useSession();

    // State
    const [loading, setLoading] = useState(false);
    const [allData, setAllData] = useState<reportData[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [hasFilters, setHasFilters] = useState(false);
    const handleApiError = useApiErrorHandler();

    // Filters State
    const [filters, setFilters] = useState<MISReportFilters>({
        department: department as Department,
        fromDate: undefined,
        toDate: undefined,
        searchText: '',
        category: [],
        daysToProcessApplication: 1,
    });

    const [sortKey, setSortKey] = useState<keyof reportData | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [daysError, setDaysError] = useState<string | null>(null);

    // Column Management
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
        referenceNumber: true,
        firmName: true,
        category: true,
        status: true,
        noOfDays: true,
    });

    // PDF Preview State
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

    const columns: ColumnConfig[] = useMemo(
        () => [
            { key: 'category', label: 'Category', visible: columnVisibility.category },
            { key: 'firmName', label: 'Firm Name', visible: columnVisibility.firmName },
            { key: 'referenceNumber', label: 'Application ID', visible: columnVisibility.referenceNumber },
            { key: 'status', label: 'Status', visible: columnVisibility.status },
            { key: 'noOfDays', label: 'No. of Days', visible: columnVisibility.noOfDays },
        ],
        [columnVisibility]
    );

    // Check if any filter is active
    useEffect(() => {
        const isFilterActive = Boolean(
            filters.districtCode ||
            filters.subDivisionCode ||
            filters.mandalCode ||
            filters.searchText ||
            (filters.daysToProcessApplication && filters.daysToProcessApplication > 0)
        );
        setHasFilters(isFilterActive);
    }, [filters]);

    // Data Fetching
    const fetchData = useCallback(async () => {
        // Only fetch if filters are selected
        const isFilterActive = Boolean(
            filters.districtCode ||
            filters.subDivisionCode ||
            filters.mandalCode ||
            filters.searchText ||
            (filters.daysToProcessApplication && filters.daysToProcessApplication > 0)
        );

        if (!isFilterActive) {
            setAllData([]);
            setTotalItems(0);
            setTotalPages(1);
            return;
        }

        setLoading(true);
        try {
            if (!session?.accessToken) return;
            const response = await statusReportToProcessApplications({
                ...filters,
                page,
                limit: itemsPerPage,
            }, session.accessToken);
            const fetchedData = response.data || [];

            setAllData(fetchedData);
            setTotalItems(response.totalCount || 0);
            setTotalPages(Math.ceil((response.totalCount || 0) / itemsPerPage));

            // Reset to page 1 if current page is out of bounds
            if (page > Math.ceil((response.totalCount || 0) / itemsPerPage) && response.totalCount > 0) {
                //    setPage(1); // Do not reset page inside fetch, handle in UI interactions
            }
        } catch (error) {
            handleApiError(error);
            setAllData([]);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    }, [filters, page, itemsPerPage, session?.accessToken]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Update total pages when items per page changes (already handled in fetchData primarily, but harmless to keep)
    useEffect(() => {
        const newTotalPages = Math.ceil(totalItems / itemsPerPage) || 1;
        setTotalPages(newTotalPages);
        if (page > newTotalPages && totalItems > 0) setPage(1);
    }, [itemsPerPage, totalItems]);

    // Handlers
    const handleSort = (key: keyof reportData) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedData = useMemo(() => {
        if (!sortKey) return allData;
        return [...allData].sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];
            if (valA === undefined || valB === undefined) return 0;

            if (valA < valB) return sortAsc ? -1 : 1;
            if (valA > valB) return sortAsc ? 1 : -1;
            return 0;
        });
    }, [allData, sortKey, sortAsc]);

    // Backend pagination: sortedData IS the paginated data
    const paginatedData = sortedData;

    // Pagination Handlers
    const handlePageChange = (newPage: number) => setPage(newPage);
    const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setItemsPerPage(Number(e.target.value));
        setPage(1);
    };
    const handlePrevious = () => page > 1 && setPage((p) => p - 1);
    const handleNext = () => page < totalPages && setPage((p) => p + 1);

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

    // Export Handler
    const handleExport = async (scope: 'all' | 'page', exportFormat: 'excel' | 'pdf') => {
        let dataToExport: reportData[] = [];

        const dName = getLocationName('district', filters.districtCode);
        const sdName = getLocationName('subDivision', filters.subDivisionCode, { district: filters.districtCode });
        const mName = getLocationName('mandal', filters.mandalCode, { district: filters.districtCode, subDivision: filters.subDivisionCode });

        if (scope === 'page') {
            dataToExport = paginatedData;
        } else {
            // Fetch all data for export
            try {
                if (!session?.accessToken) return;
                const response = await statusReportToProcessApplications({
                    ...filters,
                    page: undefined, // remove pagination to get all
                    limit: undefined,
                }, session.accessToken);
                dataToExport = response.data || [];
            } catch (error) {
                handleApiError(error);
                return;
            }
        }

        const visibleColumns = columns.filter((c) => c.visible);

        if (exportFormat === 'excel') {
            const exportData = dataToExport.map((item) => {
                const row: any = {};
                visibleColumns.forEach((col) => {
                    row[col.label] = item[col.key];
                });
                return row;
            });

            // Prepare Filter Metadata
            const generatedOn = `Generated On: ${new Date().toLocaleString()}`;
            const filterRows = [
                ['Report Name:', 'Time taken to process applications', '', '', generatedOn],
                ['Department:', filters.department],
                [],
                ['Filters Applied:'],
                ['Days To Process >', filters.daysToProcessApplication || 'N/A'],
                ['Search Text', filters.searchText || 'N/A'],
                ['District Code', dName || 'All'],
                ['SubDivision Code', sdName || 'All'],
                ['Mandal Code', mName || 'All'],
                [], // Empty row before table
            ];

            const worksheet = XLSX.utils.aoa_to_sheet(filterRows);
            XLSX.utils.sheet_add_json(worksheet, exportData, { origin: -1 }); // -1 appends to the end

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Status Report');
            XLSX.writeFile(workbook, `Status_Report_${scope}_${new Date().toISOString().split('T')[0]}.xlsx`);
        } else {
            // PDF Export
            const doc = new jsPDF();

            // Add Title
            doc.setFontSize(16);
            doc.text('Time taken to process applications', 14, 20);

            // Add Generated On (Right aligned)
            doc.setFontSize(10);
            const pageWidth = doc.internal.pageSize.width;
            doc.text(`Generated On: ${format(new Date(), 'MMM dd, yyyy hh:mm a')}`, pageWidth - 14, 20, { align: 'right' });

            // Add Filters
            let yPos = 30;
            doc.text(`Department: ${department}`, 14, yPos);
            yPos += 6;

            const filtersText = [
                `Days > ${filters.daysToProcessApplication || 'N/A'}`,
                `Search: ${filters.searchText || 'N/A'}`,
                `District: ${dName || 'All'}`,
                `SubDiv: ${sdName || 'All'}`,
                `Mandal: ${mName || 'All'}`,
            ];

            filtersText.forEach((text) => {
                doc.text(text, 14, yPos);
                yPos += 5;
            });
            yPos += 5;

            const tableColumn = visibleColumns.map((col) => col.label);
            const tableRows = dataToExport.map((item) => {
                return visibleColumns.map((col) => {
                    const val = item[col.key];
                    return val; // Add formatting if needed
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

    const handleColumnToggle = (key: string) => {
        setColumnVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleResetColumns = () => {
        setColumnVisibility({
            referenceNumber: true,
            firmName: true,
            category: true,
            status: true,
            noOfDays: true,
        });
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        let startPage = Math.max(1, page - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(
                <Button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`mx-1 px-3 py-1 rounded ${page === i ? 'bg-[#008F83] text-white' : 'bg-white text-black border'}`}
                    disabled={page === i}
                >
                    {i}
                </Button>
            );
        }
        return pageNumbers;
    };

    return (
        <div className="mt-2 pt-24">
            <Card style={{ backgroundColor: '#ffffff' }} className="px-none mx-none">
                <CardHeader>
                    {/* Responsive Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center justify-start">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.back()}
                                className="flex items-center p-0 mr-2 hover:bg-transparent"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <span className="font-semibold text-lg break-words">
                                Time taken to process applications - {department}
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Badge variant="default" className="text-sm bg-[#008F83]">
                                {hasFilters ? totalItems : 0} records
                            </Badge>
                            {/* Export Dropdown */}
                            <ExportDropdown
                                handleExport={handleExport}
                                isIncludePage={true}
                                disabled={!hasFilters || totalItems === 0}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {/* Responsive Filter Bar */}
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        {/* 1. More than X Days Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-sm text-gray-600 whitespace-nowrap">More than</span>
                            <div className="w-[80px]">
                                <Input
                                    type="number"
                                    min={1}
                                    value={filters.daysToProcessApplication || ''}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        if (!isNaN(val) && val <= 0) {
                                            setDaysError('Number should be greater than 0');
                                            setFilters((prev) => ({ ...prev, daysToProcessApplication: undefined }));
                                        } else {
                                            setDaysError(null);
                                            setFilters((prev) => ({
                                                ...prev,
                                                daysToProcessApplication: isNaN(val) ? undefined : val,
                                            }));
                                            setPage(1);
                                        }
                                    }}
                                    className={`w-full h-9 bg-white text-xs ${daysError ? 'border-red-500' : ''}`}
                                />
                            </div>
                            <span className="text-sm text-gray-600 whitespace-nowrap">Days</span>
                        </div>

                        {/* 2. Jurisdiction Filter */}
                        <JurisdictionFilter
                            onFilterChange={(f) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    districtCode: f.district,
                                    subDivisionCode: f.subDivision,
                                    mandalCode: f.mandal || undefined,
                                }));
                                setPage(1);
                            }}
                            layout="row"
                        />

                        {/* 3. Search Filter */}
                        <div className="relative w-full sm:w-[250px]">
                            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5 z-10" />
                            <Input
                                placeholder="Search..."
                                value={filters.searchText || ''}
                                onChange={(e) => {
                                    setFilters((prev) => ({ ...prev, searchText: e.target.value }));
                                    setPage(1);
                                }}
                                className="search-input w-full h-9 pl-8 bg-white text-xs"
                            />
                        </div>
                    </div>

                    {/* Content Section */}
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="flex items-center space-x-2">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span className="text-gray-500">Loading report data...</span>
                            </div>
                        </div>
                    ) : !hasFilters ? (
                        <div className="flex items-center justify-center h-64 border rounded-[10px] bg-gray-50">
                            <div className="text-center">
                                <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                <h3 className="text-lg font-medium text-gray-900">Select filters</h3>
                                <p className="text-gray-500">Please select the filters to display the data</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Table */}
                            <div className="overflow-auto rounded-[10px] w-full border">
                                <Table className="w-full min-w-[1000px]">
                                    <TableHeader className="bg-[#008F83] text-white text-xs">
                                        <TableRow>
                                            {columns.map(
                                                (column) =>
                                                    column.visible && (
                                                        <TableHead
                                                            key={column.key}
                                                            onClick={() => handleSort(column.key)}
                                                            className="cursor-pointer p-3 whitespace-nowrap h-12"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                {column.label}
                                                                {sortKey === column.key ? (
                                                                    sortAsc ? (
                                                                        <FaSortUp size={16} />
                                                                    ) : (
                                                                        <FaSortDown size={16} />
                                                                    )
                                                                ) : (
                                                                    <FaSort size={16} />
                                                                )}
                                                            </div>
                                                        </TableHead>
                                                    )
                                            )}
                                            <TableHead className="p-3 whitespace-nowrap w-[50px]">
                                                <FaCog className="cursor-pointer" onClick={() => setIsColumnModalOpen(true)} />
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody className="text-xs">
                                        {paginatedData.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={columns.filter((c) => c.visible).length + 1}
                                                    className="text-center h-24"
                                                >
                                                    No records found matching the selected filters.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            paginatedData.map((item) => (
                                                <TableRow
                                                    key={item.applicationId}
                                                    className="hover:bg-gray-100 cursor-pointer"
                                                    onClick={() =>
                                                        router.push(`/mis-reports/application-details/${item.applicationId}`)
                                                    }
                                                >
                                                    {columns.map(
                                                        (col) =>
                                                            col.visible && (
                                                                <TableCell key={col.key} className="p-3">
                                                                    {col.key === 'referenceNumber' ? (
                                                                        <span className="font-medium text-blue-600">
                                                                            {item.referenceNumber}
                                                                        </span>
                                                                    ) : col.key === 'status' ? (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className={
                                                                                item.status === FormStatus.APPROVED ||
                                                                                    item.status === FormStatus.COMPLETED
                                                                                    ? 'bg-green-100 text-green-800 border-green-200'
                                                                                    : item.status === FormStatus.REJECTED ||
                                                                                        item.status === FormStatus.CANCELLED
                                                                                        ? 'bg-red-100 text-red-800 border-red-200'
                                                                                        : item.status === FormStatus.RETURNED
                                                                                            ? 'bg-orange-100 text-orange-800 border-orange-200'
                                                                                            : 'bg-blue-100 text-blue-800 border-blue-200'
                                                                            }
                                                                        >
                                                                            {item.status}
                                                                        </Badge>
                                                                    ) : col.key === 'firmName' ? (
                                                                        <div className="max-w-[250px] whitespace-normal break-words">
                                                                            {item.firmName}
                                                                        </div>
                                                                    ) : col.key === 'noOfDays' ? (
                                                                        <span
                                                                            className={
                                                                                item.noOfDays > 30
                                                                                    ? 'text-red-500 font-bold'
                                                                                    : item.noOfDays > 15
                                                                                        ? 'text-yellow-600'
                                                                                        : 'text-green-600'
                                                                            }
                                                                        >
                                                                            {item.noOfDays} Days
                                                                        </span>
                                                                    ) : col.key === 'category' ? (
                                                                        <span>
                                                                            {department === 'pesticides'
                                                                                ? toTitle(item.category || '')
                                                                                : String(item.category || '').replace(/_/g, ' ')}
                                                                        </span>
                                                                    ) : (
                                                                        <span>{item[col.key]}</span>
                                                                    )}
                                                                </TableCell>
                                                            )
                                                    )}
                                                    <TableCell></TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Responsive Pagination */}
                            {totalItems > 0 && (
                                <div className="flex flex-col sm:flex-row justify-between items-center mt-4 p-2 border-t border-gray-200 gap-4">
                                    <div className="text-sm text-center sm:text-left">
                                        Showing {Math.min((page - 1) * itemsPerPage + 1, totalItems)} to{' '}
                                        {Math.min(page * itemsPerPage, totalItems)} of {totalItems} entries
                                        <select
                                            value={itemsPerPage}
                                            onChange={handleItemsPerPageChange}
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
                                            onClick={handlePrevious}
                                            disabled={page === 1}
                                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                        </Button>
                                        {renderPageNumbers()}
                                        <Button
                                            onClick={handleNext}
                                            disabled={page === totalPages}
                                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Manage Columns Dialog */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Manage Columns</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        {columns.map((column) => (
                            <div key={column.key} className="flex items-center space-x-2 mb-2">
                                <Checkbox
                                    checked={columnVisibility[column.key]}
                                    onCheckedChange={() => handleColumnToggle(column.key)}
                                />
                                <span>{column.label}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-end gap-6">
                        <Button onClick={handleResetColumns}>Reset</Button>
                        <Button onClick={() => setIsColumnModalOpen(false)}>Done</Button>
                    </div>
                </DialogContent>
            </Dialog>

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
                        <Button variant="outline" onClick={() => setIsPdfModalOpen(false)}>
                            Close
                        </Button>
                        <Button
                            onClick={() => {
                                const link = document.createElement('a');
                                link.href = pdfPreviewUrl!;
                                link.download = `Status_Report_${new Date().toISOString().split('T')[0]}.pdf`;
                                link.click();
                            }}
                        >
                            Download PDF
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
