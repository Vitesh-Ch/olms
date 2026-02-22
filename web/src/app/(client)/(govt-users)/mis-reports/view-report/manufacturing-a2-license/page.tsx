'use client';

import { useRouter } from 'next/navigation';
import { Header } from '@/app/(client)/(govt-users)/mis-reports/components/layout/header';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useState, useMemo, useEffect } from 'react';
import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import { ManageColumnsModal } from '../total-applications/components/manage-columns-modal';
import { ExportDropdown } from '../total-applications/components/export-dropdown';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import { Department } from '@/sharedutilities/enum/department';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory } from '@/sharedutilities/enum/type';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { getFertilizerManufacturingFLicenseStats } from '@/actions/misReports/fertilizerManufacturingLicenseStats';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getFertilizerManufacturingA2LicenseStats } from '@/actions/misReports/fertilizerManufacturingA2LicenseStats';
import { FertilizerManufacturingA2LicenseStatResponse } from '@/sharedinterfaces/misReports/fertilizerManufacturingA2LicenseStats.interface';

export default function ManufacturingA2LicensePage() {
    const router = useRouter();
    const pageTitle = 'Details of Manufacturing A2 Licenses';
    const departmentName = 'Fertilizers';

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    // Data State
    const [data, setData] = useState<FertilizerManufacturingA2LicenseStatResponse[]>([]);
    const [filteredData, setFilteredData] = useState<FertilizerManufacturingA2LicenseStatResponse[]>([]);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const pageSizeOptions = [10, 20, 30];

    // Column Management State
    const allColumns = [
        { key: 'sNo', label: 'S.No' },
        { key: 'district_name', label: 'Name of the District' },
        { key: 'water_soluble_complex_fertilizers_count', label: '100% Water-soluble Complex' },
        { key: 'water_soluble_mixture_fertilizers_count', label: '100% Water Soluble Mixture' },
        { key: 'beneficial_element_fertilizer_count', label: 'Beneficial Element ' },
        { key: 'bio_fertilizers_count', label: 'Bio Fertilizers' },
        { key: 'customized_fertilizer_count', label: 'Customized Fertilizer' },
        { key: 'fortified_fertilizers_count', label: 'Fortified Fertilizers' },
        { key: 'liquid_fertilizers_count', label: 'Liquid Fertilizers' },
        { key: 'non_edible_de_oiled_cake_fertilizer_count', label: 'Non Edible De-oiled Cake' },
        { key: 'organic_fertilizers_count', label: 'Organic Fertilizers' },
        { key: 'provisional_fertilizers_count', label: 'Provisional Fertilizers' },
        { key: 'straight_micro_nutrients_count', label: 'Straight Micro-Nutrients' },
        { key: 'straight_nitrogenous_fertilizers_count', label: 'Straight Nitrogenous' },
        { key: 'straight_phosphorus_fertilizers_count', label: 'Straight Phosphorus' },
        { key: 'straight_potassium_fertilizers_count', label: 'Straight Potassium' },
        { key: 'straight_sulphur_fertilizers_count', label: 'Straight Sulphur' },
        { key: 'nano_fertilizers_count', label: 'Nano Fertilizers' },
        { key: 'bio_stimulants_count', label: 'Bio Stimulants' },
        { key: 'total_licenses', label: 'Total Licenses' },
    ];
    const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(allColumns.map((c) => c.key));

    const handleColumnSave = (columns: string[]) => {
        // Ensure 'district_name' and 'sNo' are always included if desired, generally we keep key columns
        const mandatoryColumns = ['sNo', 'district_name'];
        const newColumns = Array.from(new Set([...mandatoryColumns, ...columns]));
        setVisibleColumnKeys(newColumns);
    };

    const orderedVisibleColumns = allColumns.filter((col) => visibleColumnKeys.includes(col.key));

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            try {
                showLoading();
                // Static Call as per requirements
                const response = await getFertilizerManufacturingA2LicenseStats(
                    Department.FERTILIZERS,
                    Category.MANUFACTURING,
                    SubCategory.MANUFACTURING_A2_LICENSE
                );
                console.log('AAAAAAA2API Response:', response);
                setData(response);
                setFilteredData(response);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };

        fetchData();
    }, []);

    // Filter Data (Search)
    useEffect(() => {
        let result = data;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter((item) => item.district_name.toLowerCase().includes(query));
        }
        setFilteredData(result);
        setCurrentPage(1); // Reset to first page on filter change
    }, [searchQuery, data]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredData.slice(start, start + itemsPerPage);
    }, [filteredData, currentPage, itemsPerPage]);

    // Sorting state
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);

    const handleSort = (key: string) => {
        if (key === 'sNo') return; // Don't sort serial number
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    // Sort Logic for current view (or global if we sort before pagination - usually global)
    // Let's sort filteredData globally before pagination
    const sortedAndFilteredData = useMemo(() => {
        let sorted = [...filteredData];
        if (sortKey) {
            sorted.sort((a: any, b: any) => {
                if (a[sortKey] < b[sortKey]) return sortAsc ? -1 : 1;
                if (a[sortKey] > b[sortKey]) return sortAsc ? 1 : -1;
                return 0;
            });
        }
        return sorted;
    }, [filteredData, sortKey, sortAsc]);

    // Re-apply pagination on sorted data
    const displayedData = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return sortedAndFilteredData.slice(start, start + itemsPerPage);
    }, [sortedAndFilteredData, currentPage, itemsPerPage]);

    const renderSortIcon = (columnKey: string) => {
        if (sortKey !== columnKey) return <FaSort className="ml-2 h-4 w-4" />;
        return sortAsc ? <FaSortUp className="ml-2 h-4 w-4" /> : <FaSortDown className="ml-2 h-4 w-4" />;
    };

    // PDF Preview State
    const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

    const handleExport = async (scope: 'all' | 'page', exportFormat: 'excel' | 'pdf') => {
        const dataToExport = scope === 'page' ? displayedData : sortedAndFilteredData;

        if (exportFormat === 'excel') {
            const exportData = dataToExport.map((item, index) => {
                const row: any = {};
                // Recalculate S.No for export based on global or page scope
                const globalIndex = scope === 'page' ? (currentPage - 1) * itemsPerPage + index + 1 : index + 1;

                allColumns.forEach((col) => {
                    if (col.key === 'sNo') row[col.label] = globalIndex;
                    else row[col.label] = (item as any)[col.key];
                });
                return row;
            });

            // Prepare Headers
            const headers = [
                ['Report Name', pageTitle],
                ['Department', departmentName],
                ['Generated On', format(new Date(), 'dd-MM-yyyy HH:mm')],
                [],
                ['Filters Applied'],
                ['Search', searchQuery || 'None'],
                [],
            ];

            const worksheet = XLSX.utils.json_to_sheet(exportData, { origin: `A${headers.length + 1}` });
            XLSX.utils.sheet_add_aoa(worksheet, headers, { origin: 'A1' });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
            XLSX.writeFile(workbook, `Manufacturing_F_Licenses_${new Date().toISOString().split('T')[0]}.xlsx`);
        } else {
            // PDF Export
            const doc = new jsPDF();
            doc.setFontSize(16);
            doc.text(pageTitle, 14, 20);

            doc.setFontSize(10);
            let yPos = 30;
            doc.text(`Department: ${departmentName}`, 14, yPos);
            yPos += 5;
            doc.text(`Generated On: ${format(new Date(), 'dd-MM-yyyy HH:mm')}`, 14, yPos);
            yPos += 5;
            doc.text(`Search: ${searchQuery || 'None'}`, 14, yPos);
            yPos += 10;

            const tableColumn = orderedVisibleColumns.map((col) => col.label);
            const tableRows = dataToExport.map((item, index) => {
                const globalIndex = scope === 'page' ? (currentPage - 1) * itemsPerPage + index + 1 : index + 1;
                return orderedVisibleColumns.map((col) => {
                    if (col.key === 'sNo') return globalIndex;
                    return (item as any)[col.key];
                });
            });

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

    const handleCellClick = (row: FertilizerManufacturingA2LicenseStatResponse, col: { key: string; label: string }) => {
        // 1. Exclude 'Category' column
        if (col.key === 'sNo' || col.key === 'district_name') return;

        // 2. Check value > 0
        const value = row[col.key as keyof FertilizerManufacturingA2LicenseStatResponse] as number;
        if (value === 0) return;

        // 4. Navigate
        router.push(
            `/mis-reports/view-report/manufacturing-a2-license/details?district=${row.district_code}&reportType=${col.key}`
        );
    };

    return (
        <div className="min-h-screen">
            <Header
                title={`${departmentName} - ${pageTitle}`}
                showBackButton={true}
                showHomeButton={true}
                showBreadcrumbs={false}
            />

            <div className="mx-auto">
                <Card>
                    <CardHeader>
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col xl:flex-row items-center justify-between gap-4">
                                <div className="flex w-full xl:w-auto items-center gap-2">
                                    <div className="relative w-full xl:w-96">
                                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search by District Name..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-8"
                                        />
                                    </div>
                                </div>
                                <div className="flex w-full xl:w-auto items-center justify-end gap-2">
                                    <ManageColumnsModal
                                        columns={allColumns.filter((c) => c.key !== 'district_name' && c.key !== 'sNo')} // Exclude mandatory columns from toggle
                                        selectedColumns={visibleColumnKeys}
                                        onSave={handleColumnSave}
                                    />
                                    <ExportDropdown handleExport={handleExport} isIncludePage={true} />
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-auto rounded-[10px] w-full mt-4">
                            <Table className="min-w-full">
                                <TableHeader className="bg-[#008F83]">
                                    <TableRow>
                                        {orderedVisibleColumns.map((col) => (
                                            <TableHead
                                                key={col.key}
                                                className="text-white font-medium cursor-pointer hover:bg-[#007A70] transition-colors whitespace-nowrap"
                                                onClick={() => handleSort(col.key)}
                                            >
                                                <div className="flex items-center gap-1">
                                                    {col.label}
                                                    {col.key !== 'sNo' && renderSortIcon(col.key)}
                                                </div>
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {displayedData.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={orderedVisibleColumns.length}
                                                className="text-center py-8 text-gray-500"
                                            >
                                                No records found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        displayedData.map((row, idx) => (
                                            <TableRow key={idx}>
                                                {orderedVisibleColumns.map(col => {
                                                    const value = row[col.key as keyof FertilizerManufacturingA2LicenseStatResponse] as number;
                                                    return (
                                                        <TableCell key={`${idx}-${col.key}`} className={`p-4 ${(col.key === 'sNo' || col.key === 'district_name') || value === 0 ? '' : 'cursor-pointer hover:bg-gray-200'}`} onClick={() => handleCellClick(row, col)}>
                                                            {col.key === 'sNo'
                                                                ? (currentPage - 1) * itemsPerPage + idx + 1
                                                                : (row as any)[col.key]
                                                            }
                                                        </TableCell>
                                                    )
                                                })}
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <span>Rows per page:</span>
                                <Select
                                    value={String(itemsPerPage)}
                                    onValueChange={(val) => {
                                        setItemsPerPage(Number(val));
                                        setCurrentPage(1);
                                    }}
                                >
                                    <SelectTrigger className="h-8 w-[70px]">
                                        <SelectValue placeholder={itemsPerPage} />
                                    </SelectTrigger>
                                    <SelectContent side="top">
                                        {pageSizeOptions.map((size) => (
                                            <SelectItem key={size} value={String(size)}>
                                                {size}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </Button>
                                <div className="text-sm font-medium">
                                    Page {currentPage} of {totalPages || 1}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage >= totalPages}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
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
                        <Button variant="outline" onClick={() => setIsPdfModalOpen(false)}>
                            Close
                        </Button>
                        <Button
                            onClick={() => {
                                const link = document.createElement('a');
                                link.href = pdfPreviewUrl!;
                                link.download = `Manufacturing_F_Licenses_${new Date().toISOString().split('T')[0]}.pdf`;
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
