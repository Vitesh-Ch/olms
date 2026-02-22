'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { PaginationControls } from '@/components/ui/pagination-controls';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, FileText, Loader2, ArrowLeft, Eye, Filter, Search, X } from 'lucide-react';
import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';
import { Department } from '@/shared/utilities/enum/department';
import { MISReportFilters } from '@/shared/interfaces/misReports/filters.interface';

import { useSession } from 'next-auth/react';
import { getStaffProfileById } from '@/actions/staff/staff';
import { Role } from '@/sharedinterfaces/auth/role.interface';
import { JurisdictionFilter } from '@/app/(client)/(govt-users)/mis-reports/components/JurisdictionFilter';
import { useForm, FormProvider } from 'react-hook-form';
import OlmsFormBPreviewModal from '@/components/olmsFormBPreview';
import { FormType, SubCategory, Type } from '@/shared/utilities/enum/type';
import { Level } from '@/shared/utilities/enum/level';
import { Text } from '@/components/ui/typography';
import { ExportDropdown } from '../../total-applications/components/export-dropdown';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import locationData from '@/shared/locations/districts-SubDivisions.json';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { getFertilizerManufacturingA2LicenseDetails } from '@/actions/misReports/fertilizerManufacturingA2LicenseStats';
import { FertilizerManufacturingLicenseDetails } from '@/sharedinterfaces/misReports/fertilizerManufacturingLicenseStats.interface';

// --- Interfaces & Helpers ---

interface LocationBase {
    code: string;
    name: string;
}

interface Mandal extends LocationBase {}

interface SubDivision extends LocationBase {
    mandals?: Mandal[];
}

interface District extends LocationBase {
    subdivisions?: SubDivision[];
}

const ORDERED_VISIBLE_COLUMNS = [
    { key: 'firmName', label: 'Firm Name' },
    { key: 'licenseNumber', label: 'License No' },
    { key: 'dateOfIssue', label: 'Issue Date' },
    { key: 'validityDate', label: 'Validity Date' },
    { key: 'district', label: 'District' },
    { key: 'subdivision', label: 'Sub Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'approvedBy', label: 'Approved By' },
];

const formatDate = (dateVal: string | Date | undefined | null): string => {
    if (!dateVal) return '-';
    if (String(dateVal).toUpperCase() === 'PERMANENT') return 'Permanent';
    try {
        const date = new Date(dateVal);
        if (!isNaN(date.getTime())) {
            return date.toISOString().split('T')[0].split('-').reverse().join('-'); // DD-MM-YYYY
        }
    } catch (e) {
        // Fallback to original value if date parsing fails
    }
    return String(dateVal || '');
};

const getLocationName = (
    type: 'district' | 'subDivision' | 'mandal',
    code?: string,
    parentCodes?: { district?: string; subDivision?: string }
) => {
    if (!code) return 'All';

    const districts = (locationData as any).districts as District[];
    const district = districts.find((d) => String(d.code) === String(parentCodes?.district || (type === 'district' ? code : '')));

    if (type === 'district') {
        const d = districts.find((d) => String(d.code) === String(code));
        return d ? d.name : code;
    }

    if (type === 'subDivision' && parentCodes?.district) {
        const sub = district?.subdivisions?.find((s) => String(s.code) === String(code));
        return sub ? sub.name : code;
    }

    if (type === 'mandal' && parentCodes?.district && parentCodes?.subDivision) {
        const sub = district?.subdivisions?.find((s) => String(s.code) === String(parentCodes.subDivision));
        const man = sub?.mandals?.find((m) => String(m.code) === String(code));
        return man ? man.name : code;
    }

    return code;
};

function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default function ManufacturingA2LicenseDetailsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [data, setData] = useState<FertilizerManufacturingLicenseDetails[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const handleApiError = useApiErrorHandler();
    // Modal State
    const [selectedLicense, setSelectedLicense] = useState<FertilizerManufacturingLicenseDetails | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Filters State
    const [district, setDistrict] = useState<string>('');
    const [subDivision, setSubDivision] = useState<string>('');
    const [mandal, setMandal] = useState<string>('');

    // Jurisdiction Lock State
    const [initialJurisdiction, setInitialJurisdiction] = useState<
        { district?: string; subDivision?: string; mandal?: string } | undefined
    >(undefined);
    const [disabledLevels, setDisabledLevels] = useState<('district' | 'subdivision' | 'mandal')[] | undefined>(undefined);

    const [searchText, setSearchText] = useState('');
    const debouncedSearchText = useDebounce(searchText, 500);

    // PDF Preview State
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
    const [pdfFilename, setPdfFilename] = useState('');

    // Cleanup blob url when it changes or component unmounts
    useEffect(() => {
        return () => {
            if (pdfPreviewUrl) {
                URL.revokeObjectURL(pdfPreviewUrl);
            }
        };
    }, [pdfPreviewUrl]);

    const handleDownloadPdf = () => {
        if (pdfPreviewUrl && pdfFilename) {
            const link = document.createElement('a');
            link.href = pdfPreviewUrl;
            link.download = pdfFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setIsPdfPreviewOpen(false);
        }
    };

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    // Extract filters from URL
    const districtCode = searchParams.get('district');
    const reportType = searchParams.get('reportType');

    // Sync URL params to local state if needed (mostly for initial load)
    useEffect(() => {
        if (districtCode && districtCode !== district) {
            setDistrict(districtCode);
            setInitialJurisdiction({ district: districtCode, subDivision: undefined, mandal: undefined });
        }
    }, [districtCode, district]);

    const jurisdictionFetchedRef = useRef(false);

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
                                mandal: juris.mandalCode || undefined,
                            };

                            const levelsToDisable: ('district' | 'subdivision' | 'mandal')[] = [];
                            if (newFilters.district) levelsToDisable.push('district');
                            if (newFilters.subDivision) levelsToDisable.push('subdivision');
                            if (newFilters.mandal) levelsToDisable.push('mandal');

                            if (newFilters.district || newFilters.subDivision || newFilters.mandal) {
                                setInitialJurisdiction(newFilters);
                                setDisabledLevels(levelsToDisable);

                                // Authoritative overwrite of local filter state
                                setDistrict(newFilters.district || '');
                                setSubDivision(newFilters.subDivision || '');
                                setMandal(newFilters.mandal || '');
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

    const methods = useForm();

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const reportTy =
                    reportType === 'water_soluble_complex_fertilizers_count'
                        ? 'water_soluble_complex_fertilizers_count'
                        : reportType === 'water_soluble_mixture_fertilizers_count'
                          ? 'water_soluble_mixture_fertilizers_count'
                          : reportType === 'beneficial_element_fertilizer_count'
                            ? 'beneficial_element_fertilizer_count'
                            : reportType === 'bio_fertilizers_count'
                              ? 'bio_fertilizers_count'
                              : reportType === 'bio_stimulants_count'
                                ? 'bio_stimulants_count'
                                : reportType === 'customized_fertilizer_count'
                                  ? 'customized_fertilizer_count'
                                  : reportType === 'fortified_fertilizers_count'
                                    ? 'fortified_fertilizers_count'
                                    : reportType === 'liquid_fertilizers_count'
                                      ? 'liquid_fertilizers_count'
                                      : reportType === 'nano_fertilizers_count'
                                        ? 'nano_fertilizers_count'
                                        : reportType === 'non_edible_de_oiled_cake_fertilizer_count'
                                          ? 'non_edible_de_oiled_cake_fertilizer_count'
                                          : reportType === 'organic_fertilizers_count'
                                            ? 'organic_fertilizers_count'
                                            : reportType === 'straight_micro_nutrients_count'
                                              ? 'straight_micro_nutrients_count'
                                              : reportType === 'straight_nitrogenous_fertilizers_count'
                                                ? 'straight_nitrogenous_fertilizers_count'
                                                : reportType === 'straight_phosphorus_fertilizers_count'
                                                  ? 'straight_phosphorus_fertilizers_count'
                                                  : reportType === 'provisional_fertilizers_count'
                                                    ? 'provisional_fertilizers_count'
                                                    : reportType === 'straight_potassium_fertilizers_count'
                                                      ? 'straight_potassium_fertilizers_count'
                                                      : reportType === 'straight_sulphur_fertilizers_count'
                                                        ? 'straight_sulphur_fertilizers_count'
                                                        : reportType === 'total_manufacturing_licenses'
                                                          ? 'TOTAL'
                                                          : 'TOTAL';
                const payload: MISReportFilters = {
                    department: Department.FERTILIZERS,
                    districtCode: districtCode || undefined,
                    subDivisionCode: subDivision || undefined,
                    mandalCode: mandal || undefined,
                    searchText: debouncedSearchText || undefined,
                    page,
                    limit,
                };
                console.log('Fetching details with filters:', { payload, reportTy });
                const response = await getFertilizerManufacturingA2LicenseDetails(
                    payload,
                    SubCategory.MANUFACTURING_A2_LICENSE,
                    reportTy || ''
                );
                console.log('API Response:', response);
                if (response) {
                    setData(response.data);
                    setTotalCount(response.totalCount);
                } else {
                    setData([]);
                    setTotalCount(0);
                }
            } catch (err) {
                console.error('Failed to fetch details:', err);
                setError(err instanceof Error ? err : new Error('Unknown error'));
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [district, subDivision, mandal, page, limit, debouncedSearchText]);

    // Sorting state
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);

    // Sort handler
    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const renderSortIcon = (columnKey: string) => {
        if (sortKey !== columnKey) return <FaSort className="ml-2 h-4 w-4 text-white/50" />;
        return sortAsc ? <FaSortUp className="ml-2 h-4 w-4 text-white" /> : <FaSortDown className="ml-2 h-4 w-4 text-white" />;
    };

    // Sorted Data
    const sortedData = React.useMemo(() => {
        let sorted = [...data];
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
    }, [data, sortKey, sortAsc]);

    const handleExport = async (scope: 'all' | 'page', exportFormat: 'excel' | 'pdf') => {
        let dataToExport: FertilizerManufacturingLicenseDetails[] = [];

        const reportTy =
            reportType === 'npk_granulated_mixture_count'
                ? 'NPK'
                : reportType === 'ap_micronutrients_count'
                  ? 'AP_MICRO'
                  : reportType === 'other_states_micronutrients_count'
                    ? 'OTHER_MICRO'
                    : 'TOTAL';
        if (scope === 'all') {
            if (!accessToken) return;
            try {
                setIsLoading(true);
                const payload: MISReportFilters = {
                    department: Department.FERTILIZERS,
                    districtCode: districtCode || undefined,
                    page: 1,
                    limit: 10000,
                };
                const response = await getFertilizerManufacturingA2LicenseDetails(
                    payload,
                    SubCategory.MANUFACTURING_A2_LICENSE,
                    reportTy
                );
                if (response.data) {
                    dataToExport = response.data;
                }
            } catch (e) {
                console.error('Export fetch failed', e);
                dataToExport = sortedData; // Fallback
            } finally {
                setIsLoading(false);
            }
        } else {
            dataToExport = sortedData;
        }

        const districtName = getLocationName('district', district);
        const subDivisionName = getLocationName('subDivision', subDivision, { district: district });
        const mandalName = getLocationName('mandal', mandal, { district: district, subDivision: subDivision });
        const formattedDepartment = Department.FERTILIZERS;

        if (exportFormat === 'excel') {
            const exportData = dataToExport.map((item) => {
                const row: any = {};
                ORDERED_VISIBLE_COLUMNS.forEach((col) => {
                    // @ts-ignore
                    row[col.label] = item[col.key as keyof licenseViewDetails];
                });
                return row;
            });

            // Prepare Filter Headers
            const filterHeaders = [
                ['Report Name', `${reportTy} Manufacturing A2 License Report`],
                ['Department', formattedDepartment],
                [],
                ['Filters Applied'],
                ['District', districtName],
                ['Sub Division', subDivisionName],
                ['Mandal', mandalName],
                ['Search Text', debouncedSearchText || 'None'],
                [],
            ];

            // Create Worksheet with extra rows for filters
            // We start the data at A11 (filterHeaders.length + 1)
            const worksheet = XLSX.utils.json_to_sheet(exportData, { origin: `A${filterHeaders.length + 1}` });

            // Add Filter Headers at A1
            XLSX.utils.sheet_add_aoa(worksheet, filterHeaders, { origin: 'A1' });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Manufacturing A2 License');
            XLSX.writeFile(workbook, `${reportTy}_Manufacturing_A2_License_${new Date().toISOString().split('T')[0]}.xlsx`);
        } else {
            // PDF Export
            const doc = new jsPDF('l', 'mm', 'a4'); // Landscape

            // Add Title
            doc.setFontSize(16);
            doc.setTextColor(0, 51, 102);
            doc.text(`${reportTy} Manufacturing A2 License Report`, 14, 20);

            // Add Filters
            doc.setFontSize(10);
            doc.setTextColor(100);
            let yPos = 30;

            const filtersText = [
                `Department: ${formattedDepartment}`,
                `Location: District: ${districtName}, Sub Division: ${subDivisionName}, Mandal: ${mandalName}`,
                `Search Text: ${debouncedSearchText || 'None'}`,
            ];

            filtersText.forEach((text) => {
                doc.text(text, 14, yPos);
                yPos += 5;
            });
            yPos += 5;

            const tableColumn = ORDERED_VISIBLE_COLUMNS.map((col) => col.label);
            const tableRows = dataToExport.map((item) => {
                return ORDERED_VISIBLE_COLUMNS.map((col) => {
                    // @ts-ignore
                    const val = item[col.key as keyof licenseViewDetails];

                    // Format Dates
                    if (col.key === 'dateOfIssue' || col.key === 'validityDate') {
                        return formatDate(val as string);
                    }

                    // Ensure string return for PDF compatibility
                    return col.key === 'category' ? String(val || '').replaceAll('_', ' ') : String(val || '');
                });
            });

            // @ts-ignore
            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: yPos,
                theme: 'grid',
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    valign: 'middle',
                    overflow: 'linebreak',
                },
                headStyles: {
                    fillColor: [0, 143, 131],
                    textColor: 255,
                    fontStyle: 'bold',
                    halign: 'center',
                },
                columnStyles: {
                    0: { cellWidth: 35 }, // Firm Name
                    1: { cellWidth: 30 }, // License No
                    2: { halign: 'center', cellWidth: 25 }, // Issue
                    3: { halign: 'center', cellWidth: 25 }, // Validity
                    7: { halign: 'center' }, // Approved By
                },
                alternateRowStyles: {
                    fillColor: [245, 250, 250],
                },
            });

            // Generate Blob for Preview instead of direct save
            const blob = doc.output('blob');
            const blobUrl = URL.createObjectURL(blob);
            setPdfPreviewUrl(blobUrl);
            setPdfFilename(`${reportTy}_Manufacturing_F_License_${new Date().toISOString().split('T')[0]}.pdf`);
            setIsPdfPreviewOpen(true);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-teal-50/20 pb-12">
            <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 mt-[6rem]">
                <div className="mb-2 flex items-center justify-between">
                    <Button variant="outline" onClick={() => router.back()} className="gap-2 px-4 shadow-sm">
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </Button>
                </div>
                <div className="flex items-center gap-3 py-6">
                    <div className="h-8 w-1.5 bg-gradient-to-b from-teal-500 to-teal-700 rounded-full shadow-sm" />
                    <div className="flex flex-col">
                        <Text className="text-gray-500 font-medium text-xs uppercase tracking-widest mb-0.5">Report View</Text>
                        <Text className="text-gray-800 font-bold text-xl tracking-tight">
                            {reportType === 'total_manufacturing_licenses'
                                ? 'Total'
                                : reportType === 'npk_granulated_mixture_count'
                                  ? 'NPK Granulated Mixture'
                                  : reportType === 'ap_micronutrients_count'
                                    ? 'AP Micronutrients'
                                    : 'Other States Micronutrients'}{' '}
                            Manufacturing A2 Licenses
                        </Text>
                    </div>
                </div>

                <Card className="border-0 shadow-xl bg-white rounded-xl overflow-hidden ring-1 ring-black/[0.08]">
                    <CardHeader className="border-b border-gray-100 px-6 py-6 bg-white">
                        <div className="flex flex-col xl:flex-row gap-6 items-start xl:items-center justify-between w-full">
                            <div className="flex flex-col md:flex-row flex-wrap items-stretch md:items-center gap-4 w-full xl:w-auto flex-1">
                                <FormProvider {...methods}>
                                    <JurisdictionFilter
                                        layout="row"
                                        initialValues={initialJurisdiction}
                                        disabledLevels={disabledLevels}
                                        onFilterChange={(filters) => {
                                            setDistrict(filters.district || '');
                                            setSubDivision(filters.subDivision || '');
                                            setMandal(filters.mandal || '');
                                            setPage(1);
                                        }}
                                    />
                                </FormProvider>

                                {/* Search Section */}
                                <div className="relative group w-full md:w-auto md:flex-1 md:min-w-[250px]">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-teal-600">
                                        <Search className="h-4 w-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                                    </div>
                                    <Input
                                        placeholder="Search by Firm Name, License No, Approved By..."
                                        className="pl-10 h-11 bg-white border-gray-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all rounded-lg text-sm shadow-sm placeholder:text-gray-400 w-full hover:border-gray-300"
                                        value={searchText}
                                        onChange={(e) => {
                                            setSearchText(e.target.value);
                                            setPage(1);
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-end w-full xl:w-auto">
                                <ExportDropdown handleExport={handleExport} isIncludePage={true} />
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0 min-h-[400px]">
                        {/* Loading State */}
                        {isLoading && (
                            <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-50 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-3 bg-white px-8 py-6 rounded-2xl shadow-2xl ring-1 ring-black/5 animate-in fade-in zoom-in duration-300">
                                    <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                                    <span className="font-semibold text-gray-700 text-sm tracking-wide uppercase">
                                        Loading Records...
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table className="min-w-full w-full">
                                <TableHeader className="bg-[#008F83]">
                                    <TableRow className="hover:bg-transparent border-b-0">
                                        <TableHead
                                            className="text-white font-bold uppercase text-[11px] tracking-wider py-4 pl-6 whitespace-nowrap cursor-pointer hover:bg-[#007A70] transition-colors"
                                            onClick={() => handleSort('firmName')}
                                        >
                                            <div className="flex items-center">Firm Name {renderSortIcon('firmName')}</div>
                                        </TableHead>
                                        <TableHead
                                            className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap cursor-pointer hover:bg-[#007A70] transition-colors"
                                            onClick={() => handleSort('licenseNumber')}
                                        >
                                            <div className="flex items-center">License No {renderSortIcon('licenseNumber')}</div>
                                        </TableHead>
                                        <TableHead
                                            className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap cursor-pointer hover:bg-[#007A70] transition-colors"
                                            onClick={() => handleSort('dateOfIssue')}
                                        >
                                            <div className="flex items-center">Issue Date {renderSortIcon('dateOfIssue')}</div>
                                        </TableHead>
                                        <TableHead
                                            className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap cursor-pointer hover:bg-[#007A70] transition-colors"
                                            onClick={() => handleSort('validityDate')}
                                        >
                                            <div className="flex items-center">Validity {renderSortIcon('validityDate')}</div>
                                        </TableHead>
                                        <TableHead className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap">
                                            District
                                        </TableHead>
                                        <TableHead className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap">
                                            SubDivision
                                        </TableHead>
                                        <TableHead className="text-white font-bold uppercase text-[11px] tracking-wider py-4 whitespace-nowrap">
                                            Mandal
                                        </TableHead>

                                       
                                        <TableHead className="text-white font-bold uppercase text-[11px] tracking-wider py-4 pr-6 text-center">
                                            Action
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!isLoading && !error && data.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={10} className="h-64 text-center">
                                                <div className="flex flex-col items-center justify-center p-8">
                                                    <div className="bg-gray-50 p-6 rounded-full mb-4 shadow-inner">
                                                        <FileText className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <h3 className="font-semibold text-gray-900 mb-1">No Records Found</h3>
                                                    <p className="text-gray-500 text-sm max-w-[250px]">
                                                        Try adjusting your filters or search terms to find what you're looking
                                                        for.
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!isLoading && error && (
                                        <TableRow>
                                            <TableCell colSpan={10} className="h-64 text-center">
                                                <div className="flex flex-col items-center justify-center p-8 text-red-500">
                                                    <AlertCircle className="w-10 h-10 mb-3 text-red-100 fill-red-500" />
                                                    <p className="font-semibold text-red-600">Unable to load data</p>
                                                    <p className="text-red-400 text-xs mt-1">Please try again later</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}

                                    {!isLoading &&
                                        !error &&
                                        sortedData.map((detail, idx) => (
                                            <TableRow
                                                key={idx}
                                                className="cursor-pointer hover:bg-teal-50/40 border-b border-gray-100 transition-all duration-200 group"
                                            >
                                                <TableCell className="py-4 pl-6 font-semibold text-gray-700 group-hover:text-teal-700 transition-colors">
                                                    {detail.firmName}
                                                </TableCell>
                                                <TableCell className="py-4 font-semibold text-gray-700 group-hover:text-teal-700 transition-colors w-fit">
                                                    {detail.licenseNumber}
                                                </TableCell>
                                                <TableCell className="py-4 text-gray-600 text-sm whitespace-nowrap">
                                                    {formatDate(detail.dateOfIssue)}
                                                </TableCell>
                                                <TableCell className="py-4 text-gray-600 text-sm whitespace-nowrap">
                                                    {formatDate(detail.validityDate)}
                                                </TableCell>
                                                <TableCell className="py-4 text-gray-600 text-sm">{detail.district}</TableCell>
                                                <TableCell className="py-4 text-gray-600 text-sm">{detail.subdivision}</TableCell>
                                                <TableCell className="py-4 text-gray-600 text-sm">{detail.mandal}</TableCell>

                                                <TableCell className="py-4 pr-6 text-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 text-teal-600 hover:text-teal-700 hover:bg-teal-100 rounded-full transition-transform hover:scale-105 active:scale-95 shadow-sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedLicense(detail);
                                                            setIsModalOpen(true);
                                                        }}
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="border-t border-gray-100 bg-gray-50/50 py-4 px-6">
                            <PaginationControls
                                currentPage={page}
                                totalPages={Math.ceil(totalCount / limit)}
                                pageSize={limit}
                                totalRecords={totalCount}
                                onPageChange={setPage}
                                onPageSizeChange={(newSize) => {
                                    setLimit(newSize);
                                    setPage(1);
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {isModalOpen && selectedLicense && (
                <OlmsFormBPreviewModal
                    id={selectedLicense.applicationId || ''}
                    token={accessToken}
                    isOpen={isModalOpen}
                    department={selectedLicense.department as Department}
                    type={selectedLicense.type === 'LEGACY' ? FormType.LICENSE : (selectedLicense.type as FormType) || ''}
                    level={selectedLicense.level as Level}
                    subCategory={selectedLicense.subCategory}
                    category={selectedLicense.category || ''}
                    status={selectedLicense.status}
                    isFormC={false}
                    directUrl={selectedLicense.licenseDocument?.url || ''}
                    onClose={() => setIsModalOpen(false)}
                />
            )}

            {/* PDF Preview Modal */}
            <Dialog open={isPdfPreviewOpen} onOpenChange={setIsPdfPreviewOpen}>
                <DialogContent className="max-w-5xl w-[90vw] h-[90vh] flex flex-col p-6">
                    <DialogHeader className="flex-shrink-0">
                        <DialogTitle>PDF Preview</DialogTitle>
                    </DialogHeader>

                    <div className="flex-1 w-full h-full bg-gray-100 rounded-md overflow-hidden border border-gray-200">
                        {pdfPreviewUrl && <iframe src={pdfPreviewUrl} className="w-full h-full" title="PDF Preview" />}
                    </div>

                    <DialogFooter className="flex-shrink-0 gap-2 mt-4 sm:space-x-2">
                        <Button variant="outline" onClick={() => setIsPdfPreviewOpen(false)}>
                            Cancel
                        </Button>
                        <Button className="bg-teal-600 hover:bg-teal-700 text-white" onClick={handleDownloadPdf}>
                            Download
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
