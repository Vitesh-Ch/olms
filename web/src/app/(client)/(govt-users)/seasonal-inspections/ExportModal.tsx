'use client';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useState, useMemo, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import ReactSelect from 'react-select';
import Districts from '@/sharedlocations/districts-SubDivisions.json';
// ... imports
import { getWholesaleRetailProformaTwoReport, getWholesaleRetailProformaThreeReport, getWholesaleRetailProformaOneReport, getMfgInspectionOneReport, getMfgInspectionTwoReport } from '@/actions/seasonal/seasonalInspections';
import { WholesaleRetailProformaTwo, WholesaleRetailProformaThree } from '@/sharedinterfaces/fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import { useLoading } from '@/hooks/use-loading';

// Option Type for React Select
interface Option {
    label: string;
    value: string;
    [key: string]: any;
}

// Define column structure
type ColumnDef = {
    id: string;
    label: string; // Display label for the refined manage columns list
    group: string; // Group for the manage columns UI
    headers: string[]; // 3-level headers for Excel export: [Top, Middle, Bottom]
};

// Helper to generate repetitive columns
const generateDiversionColumns = (prefix: string, topHeader: string, midHeader: string | null): ColumnDef[] => {
    const columns = [
        { id: 'noOfShowCauseNoticesIssued', label: 'No. of Show cause notices issued' },
        { id: 'noOfLicensesSuspended', label: 'No. of licenses Suspended' },
        { id: 'noOfLicensesCancelled', label: 'No. of licenses Cancelled' },
        { id: 'noOf6ACasesFiled', label: 'No. of 6A cases Filed' },
        { id: 'noOfFIRCasesRegistered', label: 'No. of FIR cases registered' },
        { id: 'quantityOfFertilizersDetainedInMTs', label: 'Quantity of Fertilizers Detained (in MTs)' },
        { id: 'valueOfTheDetainedStockInLakhs', label: 'Value of the Detained Stock (in Lakhs)' },
        { id: 'quantityOfFertilizersSeizedInMTs', label: 'Quantity of Fertilizers Seized (in MTs)' },
        { id: 'valueOfTheSeizedStockInLakhs', label: 'Value of the Seized Stock (in Lakhs)' },
    ];

    return columns.map(col => ({
        id: `${prefix}.${col.id}`,
        label: col.label,
        group: midHeader || topHeader,
        headers: [
            topHeader,
            midHeader || topHeader, // If no mid header, repeat top (will merge vertically or be horizontal span if others exist)
            col.label
        ]
    }));
};

const wholesaleRetailProforma1Columns: ColumnDef[] = [
    { id: 'district', label: 'District', group: 'Basic Info', headers: ['District', 'District', 'District'] },

    // Outlets
    { id: 'totalNumberOfOutlets.manufacturing', label: 'Manufacturing', group: 'Total Number of Outlets', headers: ['Total Number of Outlets in the District', 'Manufacturing', 'Manufacturing'] },
    { id: 'totalNumberOfOutlets.wholesale', label: 'Wholesale', group: 'Total Number of Outlets', headers: ['Total Number of Outlets in the District', 'Wholesale', 'Wholesale'] },
    { id: 'totalNumberOfOutlets.retail', label: 'Retail', group: 'Total Number of Outlets', headers: ['Total Number of Outlets in the District', 'Retail', 'Retail'] },
    { id: 'totalNumberOfOutlets.total', label: 'Total', group: 'Total Number of Outlets', headers: ['Total Number of Outlets in the District', 'Total', 'Total'] },

    // Targets
    { id: 'privateTargetForInspection.manufacturing', label: 'Manufacturing', group: 'Private Target for Inspection', headers: ['Private Target for inspection (For Specific period)', 'Manufacturing', 'Manufacturing'] },
    { id: 'privateTargetForInspection.wholesale', label: 'Wholesale', group: 'Private Target for Inspection', headers: ['Private Target for inspection (For Specific period)', 'Wholesale', 'Wholesale'] },
    { id: 'privateTargetForInspection.retail', label: 'Retail', group: 'Private Target for Inspection', headers: ['Private Target for inspection (For Specific period)', 'Retail', 'Retail'] },
    { id: 'privateTargetForInspection.total', label: 'Total', group: 'Private Target for Inspection', headers: ['Private Target for inspection (For Specific period)', 'Total', 'Total'] },

    // Inspected
    { id: 'noOfOutletsInspected.manufacturing', label: 'Manufacturing', group: 'No. of Outlets Inspected', headers: ['No. of outlets inspected', 'Manufacturing', 'Manufacturing'] },
    { id: 'noOfOutletsInspected.wholesale', label: 'Wholesale', group: 'No. of Outlets Inspected', headers: ['No. of outlets inspected', 'Wholesale', 'Wholesale'] },
    { id: 'noOfOutletsInspected.retail', label: 'Retail', group: 'No. of Outlets Inspected', headers: ['No. of outlets inspected', 'Retail', 'Retail'] },
    { id: 'noOfOutletsInspected.total', label: 'Total', group: 'No. of Outlets Inspected', headers: ['No. of outlets inspected', 'Total', 'Total'] },

    // Pending Inspections
    { id: 'pendingInspections.manufacturing', label: 'Manufacturing', group: 'Pending Inspections', headers: ['Pending Inspections', 'Manufacturing', 'Manufacturing'] },
    { id: 'pendingInspections.wholesale', label: 'Wholesale', group: 'Pending Inspections', headers: ['Pending Inspections', 'Wholesale', 'Wholesale'] },
    { id: 'pendingInspections.retail', label: 'Retail', group: 'Pending Inspections', headers: ['Pending Inspections', 'Retail', 'Retail'] },
    { id: 'pendingInspections.total', label: 'Total', group: 'Pending Inspections', headers: ['Pending Inspections', 'Total', 'Total'] },

    // Achievement
    { id: 'achievement.manufacturing', label: 'Manufacturing', group: 'Achievement %', headers: ['% of Achievement', 'Manufacturing', 'Manufacturing'] },
    { id: 'achievement.wholesale', label: 'Wholesale', group: 'Achievement %', headers: ['% of Achievement', 'Wholesale', 'Wholesale'] },
    { id: 'achievement.retail', label: 'Retail', group: 'Achievement %', headers: ['% of Achievement', 'Retail', 'Retail'] },
    { id: 'achievement.total', label: 'Total', group: 'Achievement %', headers: ['% of Achievement', 'Total', 'Total'] },

    // Diversion
    ...generateDiversionColumns('diversionToIndustrialPurpose', 'Diversion', 'Diversion to Industrial Purpose'),
    ...generateDiversionColumns('diversionToOtherStates', 'Diversion', 'Diversion to other States'),
    ...generateDiversionColumns('totalDiversion', 'Diversion', 'Total Diversion (Industrial Purpose + Other States)'),

    // Other Contraventions
    ...generateDiversionColumns('excessMRPBlackMarketing', 'Excess MRP / Black Marketing', null),
    ...generateDiversionColumns('hoarding', 'Hoarding', null),
    ...generateDiversionColumns('taggingOfProducts', 'Tagging of Products', null),
    ...generateDiversionColumns('miscellaneousContraventions', 'Miscellaneous Contraventions (Unauthorized sale and storage, Spurious fertilizers, non-maintainance of stock registers etc.)', null),
    ...generateDiversionColumns('grandTotal', 'Total (Diversion+ Excess MRP+ Hoarding + Tagging+ Miscellaneous)', null),
];

const wholesaleRetailProforma2Columns: ColumnDef[] = [
    { id: 'district', label: 'District', group: 'Basic Info', headers: ['District', 'District', 'District'] },
    { id: 'totalNoOfOutlets', label: 'Total No. of outlets', group: 'Basic Info', headers: ['Total No.of outlets', 'Total No.of outlets', 'Total No.of outlets'] },
    { id: 'totalNoOfInspections', label: 'Total No. of Inspections', group: 'Basic Info', headers: ['Total No. of Inspections (for the specific period Month/Season)', 'Total No. of Inspections (for the specific period Month/Season)', 'Total No. of Inspections (for the specific period Month/Season)'] },

    // Action Taken Group
    { id: 'actionTaken.noOfShowCauseNoticesIssued', label: 'No. of Show cause notices issued', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'No. of Show cause notices issued', 'No. of Show cause notices issued'] },
    { id: 'actionTaken.noOf6ACasesFiled', label: 'No. of 6A cases registered', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'No. of 6A cases registered', 'No. of 6A cases registered'] },
    { id: 'actionTaken.noOfFIRCasesRegistered', label: 'No. of FIRs registered', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'No. of FIRs registered', 'No. of FIRs registered'] },
    { id: 'actionTaken.noOfLicensesSuspended', label: 'No. of licenses Suspended', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'No. of licenses Suspended', 'No. of licenses Suspended'] },
    { id: 'actionTaken.noOfLicensesCancelled', label: 'No. of licenses Cancelled', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'No. of licenses Cancelled', 'No. of licenses Cancelled'] },
    { id: 'actionTaken.quantityOfFertilizersDetainedInMTs', label: 'Quantity of Fertilizers Detained (in MTs)', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'Quantity of Fertilizers Detained (in MTs)', 'Quantity of Fertilizers Detained (in MTs)'] },
    { id: 'actionTaken.valueOfTheDetainedStockInLakhs', label: 'Value of the Detained Stock (in Lakhs)', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'Value of the Detained Stock (in Lakhs)', 'Value of the Detained Stock (in Lakhs)'] },
    { id: 'actionTaken.quantityOfFertilizersSeizedInMTs', label: 'Quantity of Fertilizer Seized (in MTs)', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'Quantity of Fertilizer Seized (in MTs)', 'Quantity of Fertilizer Seized (in MTs)'] },
    { id: 'actionTaken.valueOfTheSeizedStockInLakhs', label: 'Value of the Seized Stock (in Lakhs)', group: 'Details of Action Taken', headers: ['Details of Action Taken', 'Value of the Seized Stock (in Lakhs)', 'Value of the Seized Stock (in Lakhs)'] },
];

// Special Handling for Proforma 3: It has distinct tables rather than columns
type Proforma3Section = 'suspendedLicenses' | 'cancelledLicenses' | 'sixACases' | 'firCases' | 'miscellaneous';
const wholesaleRetailProforma3Sections: { id: Proforma3Section, label: string }[] = [
    { id: 'suspendedLicenses', label: 'SUSPENDED LICENSES DETAILS' },
    { id: 'cancelledLicenses', label: 'CANCELLED LICENSES DETAILS' },
    { id: 'sixACases', label: '6A CASES DETAILS' },
    { id: 'firCases', label: 'FIR DETAILS' },
    { id: 'miscellaneous', label: 'MISCELLANIOUS (OTHER THAN DIVERSION, BLACK MARKETING, HOARDING, TAGGING)' },
];

// Helper to create columns for Proforma 3 sections
const createProforma3Columns = (sectionId: string, sectionLabel: string, type: 'standard' | 'case' | 'fir' | 'misc'): ColumnDef[] => {
    const base = [
        { id: 'sNo', label: 'S.No' },
        { id: type === 'case' || type === 'fir' || type === 'misc' ? 'nameOfFirmPerson' : 'nameOfFirm', label: type === 'case' || type === 'fir' || type === 'misc' ? 'Name of the Firm/ Dealer/ Person' : 'Name of the Firm/ Dealer' },
        { id: 'village', label: 'Village' },
        { id: 'mandal', label: 'Mandal' },
        { id: 'licenseNumberAndValidity', label: 'License Number and Validity' },
        { id: 'contravention', label: 'Contravention' },
    ];

    if (type === 'case') {
        base.push({ id: 'caseNumberAndDate', label: '6A Case Number and Date' });
    } else if (type === 'fir') {
        base.push({ id: 'firNumberAndDate', label: 'FIR Number and Date' });
    }

    base.push(
        { id: 'quantityDetainedInMTs', label: 'Quantity of Fertilizers Detained (in MTs)' },
        { id: 'valueDetainedInLakhs', label: 'Value of the Detained Stock (in Lakhs)' },
        { id: 'quantitySeizedInMTs', label: 'Quantity of Fertilizers Seized (in MTs)' },
        { id: 'valueSeizedInLakhs', label: 'Value of the Seized Stock (in Lakhs)' }
    );

    if (type !== 'misc') {
        base.push({ id: 'status', label: type === 'case' || type === 'fir' ? 'Status of the Case' : 'Status' });
    }

    base.push({ id: 'remarks', label: 'Remarks' });

    return base.map(col => ({
        id: `${sectionId}.${col.id}`,
        label: col.label,
        group: sectionLabel,
        headers: [], // Not used for Proforma 3
    }));
};

const wholesaleRetailProforma3Columns: ColumnDef[] = [
    ...createProforma3Columns('suspendedLicenses', 'SUSPENDED LICENSES DETAILS', 'standard'),
    ...createProforma3Columns('cancelledLicenses', 'CANCELLED LICENSES DETAILS', 'standard'),
    ...createProforma3Columns('sixACases', '6A CASES DETAILS', 'case'),
    ...createProforma3Columns('firCases', 'FIR DETAILS', 'fir'),
    ...createProforma3Columns('miscellaneous', 'MISCELLANIOUS (OTHER THAN DIVERSION, BLACK MARKETING, HOARDING, TAGGING)', 'misc'),
];

const mfgInspection1Columns: ColumnDef[] = [
    { id: 'sNo', label: 'S.No', group: 'Basic Details', headers: ['S.No', 'S.No', 'S.No'] },
    { id: 'category', label: 'Category', group: 'Basic Details', headers: ['Category', 'Category', 'Category'] },
    { id: 'grade', label: 'Grade', group: 'Basic Details', headers: ['Grade', 'Grade', 'Grade'] },
    { id: 'district', label: 'District', group: 'Basic Details', headers: ['District', 'District', 'District'] },
    { id: 'mfgUnitName', label: 'Mfg Unit Name', group: 'Basic Details', headers: ['Mfg Unit Name', 'Mfg Unit Name', 'Mfg Unit Name'] },
    { id: 'address', label: 'Address', group: 'Basic Details', headers: ['Address', 'Address', 'Address'] },

    // Production Details
    { id: 'productionDetails.previousYear', label: 'Production - Previous Year', group: 'Production Details', headers: ['Production details', 'Previous Year 2024-25', 'Previous Year 2024-25'] },
    { id: 'productionDetails.currentYear', label: 'Production - Current Year', group: 'Production Details', headers: ['Production details', 'Current Year 2025-26', 'Current Year 2025-26'] },

    // Over all Sale Details
    { id: 'overallSaleDetails.previousYear', label: 'Overall Sale - Previous Year', group: 'Over all Sale Details', headers: ['Over all Sale Details', 'Previous Year 2024-25', 'Previous Year 2024-25'] },
    { id: 'overallSaleDetails.currentYear', label: 'Overall Sale - Current Year', group: 'Over all Sale Details', headers: ['Over all Sale Details', 'Current Year 2025-26', 'Current Year 2025-26'] },

    // Sale in AP State
    { id: 'saleInAPState.previousYear', label: 'AP State Sale - Previous Year', group: 'Sale in AP State', headers: ['Sale in AP State', 'Previous Year 2024-25', 'Previous Year 2024-25'] },
    { id: 'saleInAPState.currentYear', label: 'AP State Sale - Current Year', group: 'Sale in AP State', headers: ['Sale in AP State', 'Current Year 2025-26', 'Current Year 2025-26'] },
];

const mfgInspection2Columns = wholesaleRetailProforma3Columns;

// Dummy columns for other proformas
const dummyColumns: ColumnDef[] = [
    { id: 'district', label: 'District', group: 'Basic Info', headers: ['District', 'District', 'District'] },
    { id: 'dummy1', label: 'Dummy Column 1', group: 'Dummy Group', headers: ['Dummy Header', 'Dummy Subheader', 'Dummy Column 1'] },
    { id: 'dummy2', label: 'Dummy Column 2', group: 'Dummy Group', headers: ['Dummy Header', 'Dummy Subheader', 'Dummy Column 2'] },
];

type Department = 'Fertilizers' | 'Seeds' | 'Pesticides';

interface Proforma {
    id: string;
    label: string;
}

const departments: Record<Department, Proforma[]> = {
    'Fertilizers': [
        { id: 'wholesale_retail_proforma_1', label: 'Wholesale Retail Proforma-1' },
        { id: 'wholesale_retail_proforma_2', label: 'Wholesale Retail Proforma-2' },
        { id: 'wholesale_retail_proforma_3', label: 'Wholesale Retail Proforma-3' },
        { id: 'mfg_inspection_1', label: 'MFG Inspection 1' },
        { id: 'mfg_inspection_2', label: 'MFG Inspection 2' },
    ],
    'Seeds': [
        { id: 'seeds_dummy_1', label: 'Seeds Proforma 1' },
    ],
    'Pesticides': [
        { id: 'pesticides_dummy_1', label: 'Pesticides Proforma 1' },
    ]
};

const columnDefinitions: Record<string, ColumnDef[]> = {
    'wholesale_retail_proforma_1': wholesaleRetailProforma1Columns,
    'wholesale_retail_proforma_2': wholesaleRetailProforma2Columns,
    'wholesale_retail_proforma_3': wholesaleRetailProforma3Columns,
    'mfg_inspection_1': mfgInspection1Columns,
    'mfg_inspection_2': mfgInspection2Columns,
    'seeds_dummy_1': dummyColumns,
    'pesticides_dummy_1': dummyColumns,
};

const cardFooterButtonClass = 'flex items-center gap-2 font-medium text-xs sm:text-sm';
const buttonGradientClass =
    'bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white rounded-[5px] px-4 py-2 hover:from-[#3AA84B] hover:to-[#007A6F] transition-colors';

export default function ExportModal() {
    const [open, setOpen] = useState(false);

    // State for selectors
    const [selectedDepartment, setSelectedDepartment] = useState<Department | undefined>(undefined);
    const [selectedProforma, setSelectedProforma] = useState<string | undefined>(undefined);

    // Filter States
    const [activeTab, setActiveTab] = useState('columns');
    const [dateFilterType, setDateFilterType] = useState<'all' | 'custom'>('all');
    const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
    const [toDate, setToDate] = useState<Date | undefined>(undefined);

    const [locationFilterType, setLocationFilterType] = useState<'all' | 'custom'>('all');

    // Multi-select states (Store full option objects to easily access nested data)
    const [selectedDistricts, setSelectedDistricts] = useState<Option[]>([]);
    const [selectedSubDivisions, setSelectedSubDivisions] = useState<Option[]>([]);
    const [selectedMandals, setSelectedMandals] = useState<Option[]>([]);

    const { showLoading, hideLoading } = useLoading();

    // Derived Options
    const districtOptions: Option[] = useMemo(() => {
        return Districts.districts.map((d: any) => ({
            label: d.name,
            value: d.code,
            subdivisions: d.subdivisions
        }));
    }, []);

    const subDivisionOptions: Option[] = useMemo(() => {
        if (selectedDistricts.length === 0) return [];
        return selectedDistricts.flatMap(d =>
            (d.subdivisions || []).map((sd: any) => ({
                label: sd.name,
                value: sd.code,
                mandals: sd.mandals,
                districtCode: d.value // Context if needed
            }))
        );
    }, [selectedDistricts]);

    const mandalOptions: Option[] = useMemo(() => {
        if (selectedSubDivisions.length === 0) return [];
        return selectedSubDivisions.flatMap(sd =>
            (sd.mandals || []).map((m: any) => ({
                label: m.name,
                value: m.code,
                subDivisionCode: sd.value
            }))
        );
    }, [selectedSubDivisions]);


    // Get available columns based on selected proforma
    const availableColumns = useMemo(() => {
        return selectedProforma ? columnDefinitions[selectedProforma] || [] : [];
    }, [selectedProforma]);

    const [selectedColumnIds, setSelectedColumnIds] = useState<string[]>([]);

    // Reset selected columns when available columns change
    useEffect(() => {
        if (open && availableColumns.length > 0) {
            setSelectedColumnIds(availableColumns.map(c => c.id));
        }
    }, [availableColumns, open]);

    // Update Proforma Options when Department Changes
    useEffect(() => {
        // Reset Proforma when Dept changes
        setSelectedProforma(undefined);
        // Reset Tabs and Filters
        setActiveTab('columns');
        setDateFilterType('all');
        setLocationFilterType('all');

        setSelectedDistricts([]);
        setSelectedSubDivisions([]);
        setSelectedMandals([]);
    }, [selectedDepartment]);

    // Cleanup Filters when Toggling Location Type
    useEffect(() => {
        if (locationFilterType === 'all') {
            setSelectedDistricts([]);
            setSelectedSubDivisions([]);
            setSelectedMandals([]);
        }
    }, [locationFilterType]);

    // Mock data for export
    const data: any[] = []; // Fetch or pass data here

    const toggleColumn = (id: string) => {
        setSelectedColumnIds(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedColumnIds(availableColumns.map(c => c.id));
        } else {
            setSelectedColumnIds([]);
        }
    };

    // ... existing code ...

    const handleExport = async () => {
        // ... Log ...

        if (selectedProforma === 'wholesale_retail_proforma_1') {
            await handleExportProforma1();
            return;
        }

        if (selectedProforma === 'wholesale_retail_proforma_3') {
            await handleExportProforma3();
            return;
        }

        if (selectedProforma === 'wholesale_retail_proforma_2') {
            await handleExportProforma2();
            return;
        }

        if (selectedProforma === 'mfg_inspection_1') {
            await handleExportMfgInspection1();
            return;
        }

        if (selectedProforma === 'mfg_inspection_2') {
            await handleExportMfgInspection2();
            return;
        }

        const columnsToExport = availableColumns.filter(c => selectedColumnIds.includes(c.id));

        // ... rest of Proforma 1 logic ...
    };

    const handleExportProforma1 = async () => {
        // 1. Construct Filters (Proforma 1 is state-wide, only date filter applies)
        const filtersPayload = {
            date: dateFilterType === 'custom' && fromDate && toDate ? { from: fromDate, to: toDate } : 'all' as const,
        };

        try {
            showLoading();

            // 2. Call API
            const report = await getWholesaleRetailProformaOneReport({
                filters: filtersPayload
            });

            // 3. Generate Excel with Complex Multi-level Headers
            const wb = XLSX.utils.book_new();

            // Get selected columns to export
            const columnsToExport = availableColumns.filter(c => selectedColumnIds.includes(c.id));

            // Build worksheet data with 3-level headers
            const wsData: any[][] = [];
            const merges: XLSX.Range[] = [];

            // Row 1: Main Title
            const title = "Proforma - I: Statement showing the details of Fertilizers enforcement on Diversion Excess MRP, Black Marketing, Hoarding and Tagging as on";
            wsData.push([title]);
            if (columnsToExport.length > 1) {
                merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: columnsToExport.length - 1 } });
            }

            // Row 2: Date
            const dateStr = `Date: ${dateFilterType === 'custom' && fromDate ? format(fromDate, 'dd-MM-yyyy') : ''} ${dateFilterType === 'custom' && toDate ? 'to ' + format(toDate, 'dd-MM-yyyy') : ''}`;
            wsData.push([dateStr]);

            // Rows 3-5: Multi-level Headers (constructed from column definitions)
            const headerRow1: string[] = []; // Top level
            const headerRow2: string[] = []; // Middle level
            const headerRow3: string[] = []; // Bottom level

            let currentCol = 0;
            const headerMerges: Map<string, { start: number, end: number, level: number }> = new Map();

            columnsToExport.forEach((col, index) => {
                const [h1, h2, h3] = col.headers;

                // Add to each header row
                headerRow1.push(h1 || '');
                headerRow2.push(h2 || '');
                headerRow3.push(h3 || '');

                // Track merges for grouping
                const key1 = `${h1}_1`;
                const key2 = `${h1}_${h2}_2`;

                if (!headerMerges.has(key1)) {
                    headerMerges.set(key1, { start: index, end: index, level: 1 });
                } else {
                    headerMerges.get(key1)!.end = index;
                }

                if (!headerMerges.has(key2)) {
                    headerMerges.set(key2, { start: index, end: index, level: 2 });
                } else {
                    headerMerges.get(key2)!.end = index;
                }
            });

            wsData.push(headerRow1);
            wsData.push(headerRow2);
            wsData.push(headerRow3);

            // Apply header merges
            headerMerges.forEach((range, key) => {
                if (range.start < range.end) {
                    merges.push({ s: { r: 2 + range.level - 1, c: range.start }, e: { r: 2 + range.level - 1, c: range.end } });
                }
            });

            // Data Rows
            report.reportData.forEach(districtData => {
                const row: any[] = [];
                columnsToExport.forEach(col => {
                    const keys = col.id.split('.');
                    let value: any = districtData;

                    // Navigate nested structure
                    for (const key of keys) {
                        if (value && typeof value === 'object') {
                            value = value[key];
                        } else {
                            value = '';
                            break;
                        }
                    }

                    row.push(value ?? '');
                });
                wsData.push(row);
            });

            // Create worksheet
            const ws = XLSX.utils.aoa_to_sheet(wsData);
            ws['!merges'] = merges;

            // Set column widths
            const colWidths = columnsToExport.map(() => ({ wch: 15 }));
            ws['!cols'] = colWidths;

            XLSX.utils.book_append_sheet(wb, ws, "Proforma 1 Report");
            XLSX.writeFile(wb, "Seasonal_Inspection_Proforma1.xlsx");
            setOpen(false);

        } catch (error) {
            console.error("Failed to export Proforma 1", error);
        } finally {
            hideLoading();
        }
    };

    const handleExportProforma2 = async () => {
        // 1. Construct Filters
        const filtersPayload = constructFiltersPayload();

        // 2. Map Columns (Strings -> Boolean Object)
        const columnsPayload: WholesaleRetailProformaTwo = {
            sNo: selectedColumnIds.includes('sNo') ? 1 : 0,
            district: selectedColumnIds.includes('district'),
            totalNoOfOutlets: selectedColumnIds.includes('totalNoOfOutlets'),
            totalNoOfInspections: selectedColumnIds.includes('totalNoOfInspections'),
            actionTaken: {
                noOfShowCauseNoticesIssued: selectedColumnIds.includes('actionTaken.noOfShowCauseNoticesIssued'),
                noOfLicensesSuspended: selectedColumnIds.includes('actionTaken.noOfLicensesSuspended'),
                noOfLicensesCancelled: selectedColumnIds.includes('actionTaken.noOfLicensesCancelled'),
                noOf6ACasesFiled: selectedColumnIds.includes('actionTaken.noOf6ACasesFiled'),
                noOfFIRCasesRegistered: selectedColumnIds.includes('actionTaken.noOfFIRCasesRegistered'),
                quantityOfFertilizersDetainedInMTs: selectedColumnIds.includes('actionTaken.quantityOfFertilizersDetainedInMTs'),
                valueOfTheDetainedStockInLakhs: selectedColumnIds.includes('actionTaken.valueOfTheDetainedStockInLakhs'),
                quantityOfFertilizersSeizedInMTs: selectedColumnIds.includes('actionTaken.quantityOfFertilizersSeizedInMTs'),
                valueOfTheSeizedStockInLakhs: selectedColumnIds.includes('actionTaken.valueOfTheSeizedStockInLakhs'),
            }
        };

        try {
            showLoading();
            // 3. Call API
            const report = await getWholesaleRetailProformaTwoReport({
                filters: filtersPayload,
                proformaColumns: columnsPayload
            });

            // 4. Generate Excel
            const wb = XLSX.utils.book_new();

            const columnsToExport = availableColumns.filter(c => selectedColumnIds.includes(c.id));

            // Map reportData to rows
            const dataRows = report.reportData.map(item => {
                return columnsToExport.map(col => {
                    const keys = col.id.split('.');
                    if (keys[0] === 'actionTaken') {
                        return (item as any)[keys[1]] ?? '';
                    }
                    return (item as any)[col.id] ?? (item as any)[keys[keys.length - 1]] ?? '';
                });
            });

            // --- Constructing Headers Manually for Proforma 2 ---
            const wsData: any[][] = [];
            const merges: XLSX.Range[] = [];

            // Row 1: Title
            const title = "Statement showing the details of Fertilizers enforcement on Diversion, Excess MRP, Black Marketing, Hoarding and Tagging etc from";
            wsData.push([title]);
            // Merge Row 1 across all columns
            if (columnsToExport.length > 1) {
                merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: columnsToExport.length - 1 } });
            }

            // Row 2: Date
            const dateStr = `Date: ${dateFilterType === 'custom' && fromDate ? format(fromDate, 'dd-MM-yyyy') : ''} ${dateFilterType === 'custom' && toDate ? 'to ' + format(toDate, 'dd-MM-yyyy') : ''}`;
            wsData.push([dateStr]);
            // Merge Row 2? Usually Date is Left aligned or merged. Let's merge across all just to be safe or leave as first cell.
            // Image shows "Date:" at start.

            // Row 3 & 4: Dynamic Headers
            const headerRow3: string[] = [];
            const headerRow4: string[] = [];

            let actionTakenStartIndex = -1;
            let actionTakenEndIndex = -1;

            columnsToExport.forEach((col, index) => {
                const isActionTaken = col.group === 'Details of Action Taken';

                if (isActionTaken) {
                    // Row 3: "Details of Action Taken" (Only for first one)
                    if (actionTakenStartIndex === -1) {
                        actionTakenStartIndex = index;
                        headerRow3.push('Details of Action Taken');
                    } else {
                        headerRow3.push(''); // Empty for merge
                    }
                    actionTakenEndIndex = index;

                    // Row 4: Specific Label
                    headerRow4.push(col.label);
                } else {
                    // Basic Info columns (S.No, District, etc.)
                    // Row 3: Label
                    headerRow3.push(col.label);
                    // Row 4: Empty (Vertical Merge)
                    headerRow4.push('');

                    // Add Vertical Merge for this column (Row 3 to Row 4)
                    // Row indices in Excel (0-based): Title=0, Date=1, H3=2, H4=3
                    merges.push({ s: { r: 2, c: index }, e: { r: 3, c: index } });
                }
            });

            // Merge "Details of Action Taken" horizontally in Row 3
            if (actionTakenStartIndex !== -1 && actionTakenEndIndex !== -1 && actionTakenEndIndex > actionTakenStartIndex) {
                merges.push({ s: { r: 2, c: actionTakenStartIndex }, e: { r: 2, c: actionTakenEndIndex } });
            }

            wsData.push(headerRow3);
            wsData.push(headerRow4);

            // Append Data
            dataRows.forEach(r => wsData.push(r));

            const ws = XLSX.utils.aoa_to_sheet(wsData);
            ws['!merges'] = merges;

            // Cell Styles (width)
            const colWidths = columnsToExport.map(col => ({ wch: 20 })); // Standard width
            ws['!cols'] = colWidths;

            XLSX.utils.book_append_sheet(wb, ws, "Proforma 2");
            XLSX.writeFile(wb, "Seasonal_Inspection_Proforma2.xlsx");
            setOpen(false);

        } catch (error) {
            console.error("Failed to export Proforma 2", error);
        } finally {
            hideLoading();
        }
    };

    // Helper: Construct Filters
    const constructFiltersPayload = () => ({
        date: dateFilterType === 'custom' && fromDate && toDate ? { from: fromDate, to: toDate } : 'all' as const,
        location: locationFilterType === 'custom' ? {
            districts: selectedDistricts.map(d => d.label),
            subDivisions: selectedSubDivisions.map(sd => sd.label),
            mandals: selectedMandals.map(m => m.label)
        } : 'all' as const
    });

    // Helper: Construct Columns Payload for Proforma 3 & Mfg 2
    const constructProforma3ColumnsPayload = (): WholesaleRetailProformaThree => {
        const payload: any = {};

        const sections: { key: keyof WholesaleRetailProformaThree, prefix: string }[] = [
            { key: 'suspendedLicenses', prefix: 'suspendedLicenses' },
            { key: 'cancelledLicenses', prefix: 'cancelledLicenses' },
            { key: 'sixACases', prefix: 'sixACases' },
            { key: 'firCases', prefix: 'firCases' },
            { key: 'miscellaneous', prefix: 'miscellaneous' }
        ];

        sections.forEach(({ key, prefix }) => {
            // Check if any column in this section is selected
            if (availableColumns.some(c => c.id.startsWith(prefix + '.') && selectedColumnIds.includes(c.id))) {
                // Dynamically build the object based on selected columns
                const item: any = { sNo: 1 };
                // Get all possible columns for this section from availableColumns
                const sectionCols = availableColumns.filter(c => c.id.startsWith(prefix + '.'));

                sectionCols.forEach(col => {
                    const fieldName = col.id.split('.').pop();
                    if (fieldName && selectedColumnIds.includes(col.id)) {
                        item[fieldName] = true;
                    }
                });

                payload[key] = [item];
            }
        });

        return payload;
    };

    // Helper: Generate Excel for Multi-Section Reports (Proforma 3 & Mfg 2)
    const generateMultiSectionExcel = async (
        apiAction: (payload: any) => Promise<any>,
        reportTitle: string,
        fileName: string
    ) => {
        const filtersPayload = constructFiltersPayload();
        const columnsPayload = constructProforma3ColumnsPayload();

        try {
            showLoading();
            const report = await apiAction({
                filters: filtersPayload,
                proformaColumns: columnsPayload
            });

            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.aoa_to_sheet([]);
            let currentRow = 0;

            // 0. Main Title & District
            XLSX.utils.sheet_add_aoa(ws, [[reportTitle]], { origin: { r: 1, c: 0 } });
            if (!ws['!merges']) ws['!merges'] = [];
            // Merge title across a reasonable number of columns (e.g., 12)
            ws['!merges'].push({ s: { r: 1, c: 0 }, e: { r: 1, c: 12 } });

            XLSX.utils.sheet_add_aoa(ws, [[`Name of the District: ${report.districtName || ''}`]], { origin: { r: 2, c: 0 } });

            currentRow = 4;

            // Define section mapping
            const sectionMapping: { id: Proforma3Section, dataKey: string }[] = [
                { id: 'suspendedLicenses', dataKey: 'suspendedLicenses' },
                { id: 'cancelledLicenses', dataKey: 'cancelledLicenses' },
                { id: 'sixACases', dataKey: 'sixACases' },
                { id: 'firCases', dataKey: 'firCases' },
                { id: 'miscellaneous', dataKey: 'miscellaneous' },
            ];

            // Iterate through sections
            sectionMapping.forEach(({ id, dataKey }) => {
                const section = wholesaleRetailProforma3Sections.find(s => s.id === id);
                if (!section) return;

                // Find selected columns for this section
                const sectionSelectedCols = availableColumns.filter(col =>
                    col.id.startsWith(id + '.') && selectedColumnIds.includes(col.id)
                );

                if (sectionSelectedCols.length > 0) {
                    // 1. Table Title
                    XLSX.utils.sheet_add_aoa(ws, [[section.label]], { origin: { r: currentRow, c: 0 } });

                    // Merge title
                    if (!ws['!merges']) ws['!merges'] = [];
                    ws['!merges'].push({ s: { r: currentRow, c: 0 }, e: { r: currentRow, c: sectionSelectedCols.length - 1 } });
                    currentRow += 1;

                    // 2. Headers
                    const headerRow = sectionSelectedCols.map(c => c.label);
                    XLSX.utils.sheet_add_aoa(ws, [headerRow], { origin: { r: currentRow, c: 0 } });
                    currentRow += 1;

                    // 3. Data
                    const sectionData = (report[dataKey] as any[]) || [];
                    if (sectionData.length > 0) {
                        const dataRows = sectionData.map(item => {
                            return sectionSelectedCols.map(col => {
                                const key = col.id.split('.').pop();
                                // Handle special mapping for nameOfFirmPerson if needed, or assume direct key access
                                if (key === 'nameOfFirmPerson' && item['nameOfFirm'] !== undefined) {
                                    return item['nameOfFirm'];
                                }
                                return item[key as string] ?? '';
                            });
                        });
                        XLSX.utils.sheet_add_aoa(ws, dataRows, { origin: { r: currentRow, c: 0 } });
                        currentRow += dataRows.length + 2; // Spacing
                    } else {
                        XLSX.utils.sheet_add_aoa(ws, [['No Records Found']], { origin: { r: currentRow, c: 0 } });
                        currentRow += 2;
                    }
                }
            });

            // Cell Styles (width)
            const colWidths = new Array(20).fill({ wch: 25 }); // Apply a general width for now
            ws['!cols'] = colWidths;

            XLSX.utils.book_append_sheet(wb, ws, "Report");
            XLSX.writeFile(wb, fileName);
            setOpen(false);

        } catch (error) {
            console.error("Failed to export report", error);
        } finally {
            hideLoading();
        }
    };

    const handleExportProforma3 = async () => {
        await generateMultiSectionExcel(
            getWholesaleRetailProformaThreeReport,
            'Proforma II: Details of Licenses Suspended, Cancelled, 6A Cases and FIRs Filed',
            'Wholesale_Retail_Proforma3.xlsx'
        );
    };

    const handleExportMfgInspection1 = async () => {
        // 1. Construct Filters
        const filtersPayload = constructFiltersPayload();

        try {
            showLoading();

            // 2. Call API
            const report = await getMfgInspectionOneReport({
                filters: filtersPayload
            });

            // 3. Generate Excel
            const wb = XLSX.utils.book_new();

            // Get selected columns to export
            const columnsToExport = availableColumns.filter(c => selectedColumnIds.includes(c.id));

            // Build worksheet data with 3-level headers
            const wsData: any[][] = [];
            const merges: XLSX.Range[] = [];

            // Row 1: Main Title
            const title = "Proforma - I: Statement showing the Production and Sales Details of Manufacturing Units";
            wsData.push([title]);
            if (columnsToExport.length > 1) {
                merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: columnsToExport.length - 1 } });
            }

            // Row 2: Date
            const dateStr = `Date: ${dateFilterType === 'custom' && fromDate ? format(fromDate, 'dd-MM-yyyy') : ''} ${dateFilterType === 'custom' && toDate ? 'to ' + format(toDate, 'dd-MM-yyyy') : ''}`;
            wsData.push([dateStr]);

            // Rows 3-5: Multi-level Headers
            const headerRow1: string[] = []; // Top level
            const headerRow2: string[] = []; // Middle level
            const headerRow3: string[] = []; // Bottom level

            const headerMerges: Map<string, { start: number, end: number, level: number }> = new Map();

            columnsToExport.forEach((col, index) => {
                const [h1, h2, h3] = col.headers;

                // Add to each header row
                headerRow1.push(h1 || '');
                headerRow2.push(h2 || '');
                headerRow3.push(h3 || '');

                // Track merges
                const key1 = `${h1}_1`;
                const key2 = `${h1}_${h2}_2`;

                // Level 1 Merges
                if (!headerMerges.has(key1)) {
                    headerMerges.set(key1, { start: index, end: index, level: 1 });
                } else {
                    headerMerges.get(key1)!.end = index;
                }

                // Level 2 Merges
                if (!headerMerges.has(key2)) {
                    headerMerges.set(key2, { start: index, end: index, level: 2 });
                } else {
                    headerMerges.get(key2)!.end = index;
                }
            });

            wsData.push(headerRow1);
            wsData.push(headerRow2);
            wsData.push(headerRow3);

            // Apply header merges
            headerMerges.forEach((range, key) => {
                if (range.start < range.end) {
                    merges.push({ s: { r: 2 + range.level - 1, c: range.start }, e: { r: 2 + range.level - 1, c: range.end } });
                }
            });

            // Vertical merges for identical headers
            columnsToExport.forEach((col, index) => {
                const [h1, h2, h3] = col.headers;
                if (h1 === h2 && h2 === h3) {
                    // Merge Row 3 to 5
                    merges.push({ s: { r: 2, c: index }, e: { r: 4, c: index } });
                } else if (h1 === h2) {
                    // Merge Row 3 to 4
                    merges.push({ s: { r: 2, c: index }, e: { r: 3, c: index } });
                } else if (h2 === h3) {
                    // Merge Row 4 to 5
                    merges.push({ s: { r: 3, c: index }, e: { r: 4, c: index } });
                }
            });

            // Data Rows
            report.reportData.forEach(item => {
                const row: any[] = [];
                columnsToExport.forEach(col => {
                    const keys = col.id.split('.');
                    let value: any = item;

                    // Navigate nested structure
                    for (const key of keys) {
                        if (value && typeof value === 'object') {
                            value = value[key];
                        } else {
                            value = '';
                            break;
                        }
                    }

                    row.push(value ?? '');
                });
                wsData.push(row);
            });

            // Create worksheet
            const ws = XLSX.utils.aoa_to_sheet(wsData);
            ws['!merges'] = merges;

            // Set column widths
            const colWidths = columnsToExport.map(() => ({ wch: 20 }));
            ws['!cols'] = colWidths;

            XLSX.utils.book_append_sheet(wb, ws, "Mfg Inspection Report");
            XLSX.writeFile(wb, "Mfg_Inspection_Proforma1.xlsx");
            setOpen(false);

        } catch (error) {
            console.error("Failed to export Mfg Proforma 1", error);
        } finally {
            hideLoading();
        }
    };

    const handleExportMfgInspection2 = async () => {
        await generateMultiSectionExcel(
            getMfgInspectionTwoReport,
            'Proforma II (Manufacturing): Details of Licenses Suspended, Cancelled, 6A Cases and FIRs Filed',
            'Mfg_Inspection_Proforma2.xlsx'
        );
    };

    // Group columns for display
    const groupedColumns = availableColumns.reduce((acc, col) => {
        const group = col.group || 'Other';
        if (!acc[group]) acc[group] = [];
        acc[group].push(col);
        return acc;
    }, {} as Record<string, ColumnDef[]>);

    const toggleGroup = (group: string, checked: boolean) => {
        const groupCols = groupedColumns[group] || [];
        const groupColIds = groupCols.map(c => c.id);

        if (checked) {
            // Select all in group
            setSelectedColumnIds(prev => {
                const newIds = new Set([...prev, ...groupColIds]);
                return Array.from(newIds);
            });
        } else {
            // Deselect all in group
            setSelectedColumnIds(prev => prev.filter(id => !groupColIds.includes(id)));
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className={`${cardFooterButtonClass} ${buttonGradientClass}`}>
                    Export
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
                <div className="p-6 pb-0 space-y-4">
                    <DialogHeader>
                        <DialogTitle>Manage Export Columns</DialogTitle>
                        <DialogDescription>
                            Select the Department and Proforma to configure your export.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Department</Label>
                            <Select
                                value={selectedDepartment}
                                onValueChange={(val) => setSelectedDepartment(val as Department)}
                            >
                                <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select Department" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(departments).map((dept) => (
                                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {selectedDepartment && (
                            <div className="space-y-2">
                                <Label>Proforma</Label>
                                <Select
                                    value={selectedProforma}
                                    onValueChange={(val) => setSelectedProforma(val)}
                                >
                                    <SelectTrigger className="h-10">
                                        <SelectValue placeholder="Select Proforma" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments[selectedDepartment]?.map((prof) => (
                                            <SelectItem key={prof.id} value={prof.id}>{prof.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>

                    {selectedProforma && availableColumns.length > 0 && (
                        <div className="pt-2">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger
                                        value="columns"
                                        className="data-[state=active]:bg-[#0B5F72] data-[state=active]:text-white data-[state=active]:shadow-sm"
                                    >
                                        Manage Columns
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="filters"
                                        className="data-[state=active]:bg-[#0B5F72] data-[state=active]:text-white data-[state=active]:shadow-sm"
                                    >
                                        Filters
                                    </TabsTrigger>
                                </TabsList>
                                <div className="border border-t-0 rounded-b-md p-4 bg-white min-h-[400px]">
                                    <TabsContent value="columns" className="mt-0 space-y-4">
                                        <div className="flex items-center space-x-2 pb-4 border-b border-gray-200">
                                            <Checkbox
                                                id="select-all"
                                                checked={selectedColumnIds.length === availableColumns.length}
                                                onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                                            />
                                            <Label htmlFor="select-all" className="font-semibold">Select All Columns</Label>
                                        </div>
                                        <div className="h-[350px] overflow-y-auto p-2">
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                                                {Object.entries(groupedColumns).map(([group, cols]) => {
                                                    const isGroupActive = cols.some(c => selectedColumnIds.includes(c.id));
                                                    return (
                                                        <div key={group} className="space-y-3">
                                                            <div className="flex items-center space-x-2 border-b pb-1 mb-2">
                                                                <Checkbox
                                                                    id={`group-${group}`}
                                                                    checked={isGroupActive}
                                                                    onCheckedChange={(checked) => toggleGroup(group, checked as boolean)}
                                                                />
                                                                <Label htmlFor={`group-${group}`} className="font-semibold text-[#0B5F72] text-sm cursor-pointer hover:text-[#0B5F72]/80">
                                                                    {group}
                                                                </Label>
                                                            </div>
                                                            {cols.map(col => (
                                                                <div key={col.id} className="flex items-start space-x-2 ml-1">
                                                                    <Checkbox
                                                                        id={col.id}
                                                                        checked={selectedColumnIds.includes(col.id)}
                                                                        onCheckedChange={() => toggleColumn(col.id)}
                                                                        disabled={!isGroupActive}
                                                                    />
                                                                    <Label
                                                                        htmlFor={col.id}
                                                                        className={`text-xs leading-tight cursor-pointer ${!isGroupActive ? 'text-gray-400 cursor-not-allowed' : ''}`}
                                                                    >
                                                                        {col.label}
                                                                    </Label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="filters" className="mt-0 space-y-6">
                                        {/* Date Filter */}
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-base font-semibold text-[#0B5F72]">Date Selection</Label>
                                                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                                    <button
                                                        onClick={() => setDateFilterType('all')}
                                                        className={`px-3 py-1 text-sm rounded-md transition-all ${dateFilterType === 'all' ? 'bg-white shadow text-[#0B5F72] font-medium' : 'text-gray-500'}`}
                                                    >
                                                        All
                                                    </button>
                                                    <button
                                                        onClick={() => setDateFilterType('custom')}
                                                        className={`px-3 py-1 text-sm rounded-md transition-all ${dateFilterType === 'custom' ? 'bg-white shadow text-[#0B5F72] font-medium' : 'text-gray-500'}`}
                                                    >
                                                        Custom
                                                    </button>
                                                </div>
                                            </div>

                                            {dateFilterType === 'custom' && (
                                                <div className="grid grid-cols-2 gap-4 pt-2">
                                                    <div className="space-y-2">
                                                        <Label>From Date</Label>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button
                                                                    variant={"outline"}
                                                                    className={cn(
                                                                        "w-full justify-start text-left font-normal",
                                                                        !fromDate && "text-muted-foreground"
                                                                    )}
                                                                >
                                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                                    {fromDate ? format(fromDate, "PPP") : <span>Pick a date</span>}
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={fromDate}
                                                                    onSelect={setFromDate}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>To Date</Label>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <Button
                                                                    variant={"outline"}
                                                                    className={cn(
                                                                        "w-full justify-start text-left font-normal",
                                                                        !toDate && "text-muted-foreground"
                                                                    )}
                                                                >
                                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                                    {toDate ? format(toDate, "PPP") : <span>Pick a date</span>}
                                                                </Button>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={toDate}
                                                                    onSelect={setToDate}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-gray-200" />

                                        {/* Location Filter */}
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-base font-semibold text-[#0B5F72]">Location Selection</Label>
                                                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                                    <button
                                                        onClick={() => setLocationFilterType('all')}
                                                        className={`px-3 py-1 text-sm rounded-md transition-all ${locationFilterType === 'all' ? 'bg-white shadow text-[#0B5F72] font-medium' : 'text-gray-500'}`}
                                                    >
                                                        All
                                                    </button>
                                                    <button
                                                        onClick={() => setLocationFilterType('custom')}
                                                        className={`px-3 py-1 text-sm rounded-md transition-all ${locationFilterType === 'custom' ? 'bg-white shadow text-[#0B5F72] font-medium' : 'text-gray-500'}`}
                                                    >
                                                        Custom
                                                    </button>
                                                </div>
                                            </div>

                                            {locationFilterType === 'custom' && (
                                                <div className="space-y-2 pt-2">
                                                    <div className="space-y-1">
                                                        <Label>District</Label>
                                                        <ReactSelect
                                                            options={districtOptions}
                                                            isMulti
                                                            value={selectedDistricts}
                                                            onChange={(selected: any) => {
                                                                setSelectedDistricts(selected || []);
                                                                // Clear downstream selections
                                                                setSelectedSubDivisions([]);
                                                                setSelectedMandals([]);
                                                            }}
                                                            className="text-sm"
                                                            placeholder="Select Districts..."
                                                        />
                                                    </div>

                                                    {selectedDistricts.length > 0 && (
                                                        <div className="space-y-1">
                                                            <Label>Sub-division</Label>
                                                            <ReactSelect
                                                                options={subDivisionOptions}
                                                                isMulti
                                                                value={selectedSubDivisions}
                                                                onChange={(selected: any) => {
                                                                    setSelectedSubDivisions(selected || []);
                                                                    // Clear downstream selections
                                                                    setSelectedMandals([]);
                                                                }}
                                                                className="text-sm"
                                                                placeholder="Select Sub-divisions..."
                                                            />
                                                        </div>
                                                    )}

                                                    {selectedSubDivisions.length > 0 && (
                                                        <div className="space-y-1">
                                                            <Label>Mandal</Label>
                                                            <ReactSelect
                                                                options={mandalOptions}
                                                                isMulti
                                                                value={selectedMandals}
                                                                onChange={(selected: any) => setSelectedMandals(selected || [])}
                                                                className="text-sm"
                                                                placeholder="Select Mandals..."
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                </div>
                            </Tabs>
                        </div>
                    )}
                </div>

                <div className="p-6 pt-4">
                    <DialogFooter>
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button
                                className={`${buttonGradientClass}`}
                                onClick={handleExport}
                                disabled={!selectedProforma || selectedColumnIds.length === 0}
                            >
                                Download Excel
                            </Button>
                        </div>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}