'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, ArrowLeft, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { FaSort, FaSortUp, FaSortDown, FaCog } from 'react-icons/fa';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import * as XLSX from 'xlsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { DateRange } from 'react-day-picker';
import { MISReportFilters } from '@/sharedinterfaces/misReports/filters.interface';
import { employeeData } from '@/sharedinterfaces/misReports/employeeSLA.interface';
import { JurisdictionFilter } from '@/app/(client)/(govt-users)/mis-reports/components/JurisdictionFilter';
import { getEmployeeSLAReport } from '@/actions/misReports/employeeSla';
import { getDesignationsByDepartment } from '@/actions/staff/designation';
import { Department } from '@/sharedutilities/enum/department';
import { subDays, format } from 'date-fns';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { ExportDropdown } from '@/app/(client)/(govt-users)/mis-reports/view-report/total-applications/components/export-dropdown';
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';
import { toTitle } from '@/components/utils/helpers';
import { useSession } from 'next-auth/react';
import DistrictsData from '@/shared/locations/districts-SubDivisions.json';

interface ColumnConfig {
    key: keyof employeeData;
    label: string;
    visible: boolean;
}
interface LocalEmployeeData extends employeeData {
    id: string;
}

export default function EmployeeSLAPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const department = searchParams.get('department') || 'All';
    const { data: session } = useSession();

    // State
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<LocalEmployeeData[]>([]);
    const [totalItems, setTotalItems] = useState(0);
    const [hasSearched, setHasSearched] = useState(false);
    const handleApiError = useApiErrorHandler();
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

    // Filters
    const [filters, setFilters] = useState<MISReportFilters>({
        department: department.toUpperCase() as Department,
        fromDate: new Date(),
        toDate: new Date(),
        staffDesignation: 'Select Designation',
    });

    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: subDays(new Date(), 7),
        to: new Date(),
    });

    useEffect(() => {
        if (dateRange) {
            setFilters((prev) => ({
                ...prev,
                fromDate: dateRange.from,
                toDate: dateRange.to,
            }));
        }
    }, [dateRange]);

    const [sortKey, setSortKey] = useState<keyof LocalEmployeeData | null>(null);
    const [sortAsc, setSortAsc] = useState(true);

    // Column Management
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
        category: true,
        withinSLA: true,
        beyondSLA: true,
        performance: true,
    });

    const columns: ColumnConfig[] = useMemo(
        () => [
            { key: 'category', label: 'Category', visible: columnVisibility.category },
            { key: 'withinSLA', label: 'Within SLA', visible: columnVisibility.withinSLA },
            { key: 'beyondSLA', label: 'Beyond SLA', visible: columnVisibility.beyondSLA },
            { key: 'performance', label: 'Performance %', visible: columnVisibility.performance },
        ],
        [columnVisibility]
    );

    // Data Fetching
    const fetchData = useCallback(async () => {
        setLoading(true);
        setHasSearched(true);
        try {
            if (!session?.accessToken) return;
            const result = await getEmployeeSLAReport({
                ...filters,
                department: filters.department ? (filters.department.toUpperCase() as any) : undefined,
                staffDesignation:
                    filters.staffDesignation === 'Select Designation' || !filters.staffDesignation
                        ? undefined
                        : filters.staffDesignation
                            .replace(/\s*[-]?\s*\([^(]*(?:district|subdivision|mandal)[^)]*\)/gi, '')
                            .trim(),
            }, session.accessToken);

            const mappedData = (Array.isArray(result) ? result : []).map((item: any, index: number) => ({
                ...item,
                id: item.id || `sla-cat-${index}-${Date.now()}`,
                performance: item.percentage ? parseFloat(item.percentage.replace('%', '')) : 0,
                withinSLA: item.withinSLA || 0,
                beyondSLA: item.beyondSLA || 0,
            }));

            setData(mappedData);
            setTotalItems(mappedData.length);
        } catch (error) {
            handleApiError(error);
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [filters, session?.accessToken]);

    // Handlers
    const handleSort = (key: keyof LocalEmployeeData) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedData = useMemo(() => {
        if (!sortKey) return data;
        return [...data].sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];
            if (valA < valB) return sortAsc ? -1 : 1;
            if (valA > valB) return sortAsc ? 1 : -1;
            return 0;
        });
    }, [data, sortKey, sortAsc]);

    // Interfaces for Location Data (Added)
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

    // Helper: Get Location Name (Added)
    const getLocationName = (type: 'district' | 'subDivision' | 'mandal', code: string | undefined, parentCodes?: { district?: string, subDivision?: string }) => {
        if (!code || code === 'N/A') return "All";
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
        const dataToExport = sortedData;
        const visibleColumns = columns.filter((c) => c.visible);

        const dName = getLocationName('district', filters.districtCode);
        const sdName = getLocationName('subDivision', filters.subDivisionCode, { district: filters.districtCode });
        const mName = getLocationName('mandal', filters.mandalCode, { district: filters.districtCode, subDivision: filters.subDivisionCode });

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
                ['Report Name:', 'Employee SLA Status', '', '', generatedOn],
                ['Department:', department],
                [],
                ['Filters Applied:'],
                [
                    'Date Range:',
                    filters.fromDate && filters.toDate
                        ? `${format(filters.fromDate, 'dd-MM-yyyy')} to ${format(filters.toDate, 'dd-MM-yyyy')}`
                        : 'N/A',
                ],
                ['Designation:', filters.staffDesignation || 'N/A'],
                ['District Code', dName || 'All'],
                ['SubDivision Code', sdName || 'All'],
                ['Mandal Code', mName || 'All'],
                [], // Empty row before table
            ];

            const worksheet = XLSX.utils.aoa_to_sheet(filterRows);
            XLSX.utils.sheet_add_json(worksheet, exportData, { origin: -1 });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee SLA');
            XLSX.writeFile(workbook, `Employee_SLA_${new Date().toISOString().split('T')[0]}.xlsx`);
        } else {
            const doc = new jsPDF();
            doc.setFontSize(16);
            doc.text('Employee SLA Status', 14, 20);

            // Add Generated On (Right aligned)
            doc.setFontSize(10);
            const pageWidth = doc.internal.pageSize.width;
            doc.text(`Generated On: ${format(new Date(), 'MMM dd, yyyy hh:mm a')}`, pageWidth - 14, 20, { align: 'right' });

            let yPos = 30;
            doc.text(`Department: ${department}`, 14, yPos);
            yPos += 6;

            const filtersText = [
                `Date Range: ${filters.fromDate && filters.toDate ? `${format(filters.fromDate, 'dd-MM-yyyy')} to ${format(filters.toDate, 'dd-MM-yyyy')}` : 'N/A'}`,
                `Designation: ${filters.staffDesignation || 'N/A'}`,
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
                    return val;
                });
            });

            // @ts-ignore
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: yPos,
                theme: 'grid',
                headStyles: { fillColor: [0, 143, 131] },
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
            category: true,
            withinSLA: true,
            beyondSLA: true,
            performance: true,
        });
    };

    const handleCellClick = (row: LocalEmployeeData, col: ColumnConfig) => {
        // 1. Exclude 'Category' and 'Performance' column
        if (col.key === 'category' || col.key === 'performance') return;

        // 2. Check value > 0
        const value = row[col.key] as number;
        if (!value || value === 0) return;

        // 3. Construct Query Params (Forward all filters)
        const query = new URLSearchParams();
        if (filters.fromDate) query.set('fromDate', filters.fromDate.toISOString());
        if (filters.toDate) query.set('toDate', filters.toDate.toISOString());
        if (filters.department) query.set('department', filters.department);
        if (filters.districtCode) query.set('districtCode', filters.districtCode || '');
        if (filters.subDivisionCode) query.set('subDivisionCode', filters.subDivisionCode || '');
        if (filters.mandalCode) query.set('mandalCode', filters.mandalCode || '');
        if (filters.staffDesignation && filters.staffDesignation !== 'Select Designation') {
            query.set('staffDesignation', filters.staffDesignation);
        }

        // Add specific row/col context
        query.set('category', row.category); // The specific category row clicked
        query.set('slaStatus', col.key === 'withinSLA' ? 'WITHIN_SLA' : 'BEYOND_SLA');

        // 4. Navigate to Total Applications Details which now handles this
        router.push(`/mis-reports/view-report/total-applications/details?${query.toString()}`);
    };

    const [designations, setDesignations] = useState<{ label: string; value: string }[]>([]);

    useEffect(() => {
        const loadDesignations = async () => {
            try {
                const designationNames = await getDesignationsByDepartment(department.toUpperCase() as any);
                const uniqueDesignationNames = Array.from(new Set(designationNames));
                const formattedDesignations = uniqueDesignationNames
                    .map((name: string) => ({
                        label: name.replace(/[-]?\([^(]*(?:district|subdivision|mandal)[^)]*\)/gi, '').trim(),
                        value: name,
                    }))
                    .sort((a, b) => a.label.localeCompare(b.label));
                formattedDesignations.map((name: { label: string; value: string; }) => {
                    if (name.value === 'ADA') {
                        name.label = 'Assistant Director of Agriculture (O/o DAO)';
                    } else if (name.value === 'ADA (R)') {
                        name.label = 'Assistant Director of Agriculture (Regular)';
                    } else if (name.value === 'AO Technical') {
                        name.label = 'AO (Technical) (O/o DAO)';
                    } else if (name.value === 'C & DA') {
                        name.label = 'Commissioner & Director of Agriculture';
                    } else if (name.value === 'DAO') {
                        name.label = 'District Agricultural Officer';
                    } else if (name.value === 'MAO') {
                        name.label = 'Mandal Agricultural Officer';
                    }
                })
                setDesignations([{ value: 'Select Designation', label: 'Select Designation' }, ...formattedDesignations]);
            } catch (error) {
                handleApiError(error);
                setDesignations([{ value: 'Select Designation', label: 'Select Designation' }]);
            }
        };

        if (department) {
            loadDesignations();
        }
    }, [department]);

    const getJurisdictionLevel = useCallback(
        (designationName: string | undefined): 'district' | 'subdivision' | 'mandal' | 'none' => {
            if (!designationName || designationName === 'Select Designation') return 'none';

            const designation = designationName.toLowerCase();

            if (designation.includes('mandal')) return 'mandal';
            if (designation.includes('subdivision')) return 'subdivision';
            if (designation.includes('district')) return 'district';

            if (designation.includes('mao')) return 'mandal';
            if (designation.includes('ada')) return 'subdivision';
            if (
                designation.includes('dao') ||
                designation.includes('dda') ||
                designation.includes('superintendent') ||
                designation.includes('ao technical') ||
                designation.includes('office assistant')
            ) {
                return 'district';
            }
            return 'none';
        },
        []
    );

    const allowedLevels = useMemo<('district' | 'subdivision' | 'mandal')[] | undefined>(() => {
        const level = getJurisdictionLevel(filters.staffDesignation);
        switch (level) {
            case 'mandal':
                return ['district', 'subdivision', 'mandal'];
            case 'subdivision':
                return ['district', 'subdivision'];
            case 'district':
                return ['district'];
            default:
                return undefined;
        }
    }, [filters.staffDesignation, getJurisdictionLevel]);

    const isSearchDisabled = () => {
        if (
            !filters.fromDate ||
            !filters.toDate ||
            !filters.staffDesignation ||
            filters.staffDesignation === 'Select Designation'
        )
            return true;

        const level = getJurisdictionLevel(filters.staffDesignation);

        if (level === 'mandal' && !filters.mandalCode) return true;
        if (level === 'subdivision' && !filters.subDivisionCode) return true;
        if (level === 'district' && !filters.districtCode) return true;

        return false;
    };

    // Helper to generate empty state message
    const getEmptyStateMessage = () => {
        if (!filters.fromDate || !filters.toDate) return 'Please select a date range';
        if (!filters.staffDesignation || filters.staffDesignation === 'Select Designation') return 'Please select a designation';

        const level = getJurisdictionLevel(filters.staffDesignation);

        if (level === 'district' && !filters.districtCode) return 'Please select a District';
        if (level === 'subdivision' && !filters.subDivisionCode) return 'Please select up to Subdivision level';
        if (level === 'mandal' && !filters.mandalCode) return 'Please select up to Mandal level';

        if (!hasSearched) return 'Please click Search to view data';

        return 'No records found matching the selected filters';
    };

    return (
        <div className="pt-24">
            <Card style={{ backgroundColor: '#ffffff' }} className="px-none mx-none">
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center justify-start">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.back()}
                                className="flex items-center mr-4 border"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back</span>
                            </Button>
                            <span className="justify-start font-semibold ml-2">Employee SLA status- {toTitle(department)}</span>
                        </div>
                        <div className="flex justify-end items-center gap-4">
                            <Badge variant="default" className="text-sm bg-[#008F83]">
                                {totalItems} records
                            </Badge>

                            <ExportDropdown handleExport={handleExport} isIncludePage={true} disabled={sortedData.length === 0} />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {/* Filters */}
                    <div className="flex flex-wrap gap-4 mb-6 items-end">
                        <div className="flex flex-col gap-2">
                            <DatePickerWithRange // Added DatePickerWithRange
                                date={dateRange}
                                setDate={setDateRange}
                            />
                        </div>
                        <div className="flex flex-col gap-2 w-48">
                            <Select
                                value={filters.staffDesignation}
                                onValueChange={(val) => {
                                    setFilters((prev) => ({ ...prev, staffDesignation: val }));
                                }}
                            >
                                <SelectTrigger className="w-full h-9 bg-white">
                                    <SelectValue placeholder="Select Designation" />
                                </SelectTrigger>
                                <SelectContent>
                                    {designations.map((d) => (
                                        <SelectItem key={d.value} value={d.value}>
                                            {d.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <JurisdictionFilter
                            allowedLevels={allowedLevels}
                            onFilterChange={(f) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    districtCode: f.district,
                                    subDivisionCode: f.subDivision, // Updated prop name locally if standardized
                                    mandalCode: f.mandal,
                                }));
                            }}
                            layout="row"
                        />

                        <Button
                            className="bg-[#008F83] text-white"
                            disabled={isSearchDisabled()}
                            onClick={() => {
                                fetchData();
                            }}
                        >
                            <Search className="w-4 h-4 mr-2" />
                            Search
                        </Button>

                        <div className="flex-1"></div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="flex items-center space-x-2">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span>Loading SLA data...</span>
                            </div>
                        </div>
                    ) : sortedData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <Search className="w-12 h-12 mb-2 opacity-20" />
                            {!hasSearched ? (
                                <div className="text-center">
                                    <p className="text-lg font-medium text-gray-600">Please select filters to display the data</p>
                                    <p className="text-sm mt-1">{getEmptyStateMessage()}</p>
                                </div>
                            ) : (
                                <p className="text-lg font-medium text-gray-600">{getEmptyStateMessage()}</p>
                            )}
                        </div>
                    ) : (
                        /* Table */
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
                                                        className={`cursor-pointer p-3 whitespace-nowrap h-12 ${['withinSLA', 'beyondSLA', 'performance'].includes(column.key) ? 'text-center' : ''}`}
                                                    >
                                                        <div
                                                            className={`flex items-center gap-1 ${['withinSLA', 'beyondSLA', 'performance'].includes(column.key) ? 'justify-center' : ''}`}
                                                        >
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
                                    {sortedData.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.filter((c) => c.visible).length + 1}
                                                className="text-center h-24"
                                            >
                                                No records found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        sortedData.map((item) => (
                                            <TableRow key={item.id} className="hover:bg-gray-100">
                                                {columns.map(
                                                    (col) =>
                                                        col.visible && (
                                                            <TableCell
                                                                key={col.key}
                                                                className="p-3 md:text-sm"
                                                                onClick={() => handleCellClick(item, col)}
                                                            >
                                                                {col.key === 'category' && (
                                                                    <span className="font-medium text-gray-800">
                                                                        {item.category}
                                                                    </span>
                                                                )}
                                                                {col.key === 'withinSLA' && (
                                                                    <div className="text-center text-green-700 font-medium cursor-pointer">
                                                                        {item.withinSLA}
                                                                    </div>
                                                                )}
                                                                {col.key === 'beyondSLA' && (
                                                                    <div className="text-center text-red-600 font-bold cursor-pointer">
                                                                        {item.beyondSLA}
                                                                    </div>
                                                                )}
                                                                {col.key === 'performance' && (
                                                                    <div className="flex items-center justify-center">
                                                                        <span
                                                                            className={`mr-2 font-bold ${item.performance >= 90
                                                                                ? 'text-green-600'
                                                                                : item.performance >= 75
                                                                                    ? 'text-yellow-600'
                                                                                    : 'text-red-600'
                                                                                }`}
                                                                        >
                                                                            {item.performance}%
                                                                        </span>
                                                                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden hidden sm:block">
                                                                            <div
                                                                                className={`h-full ${item.performance >= 90
                                                                                    ? 'bg-green-500'
                                                                                    : item.performance >= 75
                                                                                        ? 'bg-yellow-500'
                                                                                        : 'bg-red-500'
                                                                                    }`}
                                                                                style={{ width: `${item.performance}%` }}
                                                                            />
                                                                        </div>
                                                                    </div>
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
                    )}
                </CardContent>
            </Card>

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
            <Dialog open={isPdfModalOpen} onOpenChange={setIsPdfModalOpen}>
                <DialogContent className="max-w-4xl w-full h-[98vh]">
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
                                link.download = `Employee_SLA_${new Date().toISOString().split('T')[0]}.pdf`;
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
