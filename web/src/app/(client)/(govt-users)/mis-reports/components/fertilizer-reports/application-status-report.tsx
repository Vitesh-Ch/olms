'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/pagination';
import { getSubmittedFertilizersApplications } from '@/actions/misReports/fertilizersMISReports';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';
import { Badge } from '@/components/ui/badge';
import { Department } from '@/sharedutilities/enum/department';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Loader2 } from 'lucide-react';
import { ExportDropdown } from '@/app/(client)/(govt-users)/mis-reports/view-report/total-applications/components/export-dropdown';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from "date-fns";

interface ApplicationStatusData {
  applicationNumber: string;
  dateOfApplication: Date | null;
  typeOfApplication: string;
  nameOfFirm: string;
  addressOfFirm: string;
  applicationCurrentlyWith: string;
  designation: string;
  district: string;
  mandal: string;
  dateOnWhichApplicationReceived: Date | null;
  daysSinceLastUpdate: number;
}

interface ApplicationStatusReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
  department: Department
}

export function ApplicationStatusReport({ userRole, department }: ApplicationStatusReportProps) {
  const [data, setData] = useState<ApplicationStatusData[]>([]);
  const [filteredData, setFilteredData] = useState<ApplicationStatusData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    applicationNumber: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getSubmittedFertilizersApplications(department);
        console.log('Raw result:', result);

        const flattened: ApplicationStatusData[] = result.map((item: any) => ({
          applicationNumber: item.applicationNumber,
          dateOfApplication: item.dateOfApplication ? new Date(item.dateOfApplication) : null,
          typeOfApplication: item.typeOfApplication,
          nameOfFirm: item.nameOfTheFirm ?? '',
          addressOfFirm: item.addressOfTheFirm,
          applicationCurrentlyWith: item.applicationCurrentlyWith,
          designation: item.designation,
          district: String(item.district),
          mandal: String(item.mandal),
          dateOnWhichApplicationReceived: item.dateOnWhichApplicationReceived
            ? new Date(item.dateOnWhichApplicationReceived)
            : null,
          daysSinceLastUpdate: item.daysSinceLastUpdate
        }));

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching application status:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [department]);

  useEffect(() => {
    let filtered = data;

    // Filter by District
    if (filters.district && filters.district !== 'all') {
      const district = districts.find((d) => String(d.code) === String(filters.district));
      if (district) {
        filtered = filtered.filter((item) => String(item.district) === String(district.code));
      }
    }

    // Filter by Search Text
    if (filters.applicationNumber && filters.applicationNumber.length >= 3) {
      const search = filters.applicationNumber.toLowerCase();
      filtered = filtered.filter((item) =>
        item.applicationNumber.toLowerCase().includes(search) ||
        item.typeOfApplication.toLowerCase().includes(search)
      );
    }

    setFilteredData(filtered);
    setCurrentPage(1);

  }, [filters, data]);


  const getApplicationTypeColor = (type: string) => {
    switch (type) {
      case 'New CSL License':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'New DSL License':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CSL License Renewal':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'DSL License Renewal':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'License Amendment':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatFirmAddress = (raw: string): string => {
    if (!raw) return '-';
    // Simplified formatter for display
    const parts = raw.split(',').map((p) => p.trim());
    return parts.filter(Boolean).join(', ');
  };

  const columns = [
    { key: 'applicationNumber', label: 'Application Number', visible: true },
    { key: 'dateOfApplication', label: 'Date of Application', visible: true },
    { key: 'typeOfApplication', label: 'Type of Application', visible: true },
    { key: 'nameOfFirm', label: 'Name of the Firm', visible: true },
    { key: 'addressOfFirm', label: 'Address of Firm(Marketing firm are as per endorsment)', visible: true },
    { key: 'applicationCurrentlyWith', label: 'Application currently with', visible: true },
    { key: 'dateOnWhichApplicationReceived', label: 'Date on which Application received', visible: true },
    { key: 'daysSinceLastUpdate', label: 'No.of days delay', visible: true },
  ];

  const handleExport = (scope: 'all' | 'page', exportFormat: 'excel' | 'pdf') => {
    const dataToExport = scope === 'page' ? currentRows : filteredData;

    if (exportFormat === 'excel') {
        const exportDataFormatted = dataToExport.map((item) => ({
            'Application Number': item.applicationNumber,
            'Date of Application': item.dateOfApplication ? new Date(item.dateOfApplication).toLocaleDateString() : '-',
            'Type of Application': item.typeOfApplication,
            'Name of the Firm': item.nameOfFirm,
            'Address of Firm': formatFirmAddress(item.addressOfFirm),
            'Application currently with': `${item.applicationCurrentlyWith}, ${item.designation}, ${getDistrictName(item.district)}, ${getMandalName(item.district, item.mandal)}`,
            'Date on which Application received': item.dateOnWhichApplicationReceived ? new Date(item.dateOnWhichApplicationReceived).toLocaleDateString() : '-',
            'No.of days delay': item.daysSinceLastUpdate || 0
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportDataFormatted);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Status Report');
        XLSX.writeFile(workbook, `Application_Status_Report_${format(new Date(), 'dd-MM-yyyy')}.xlsx`);
    } else {
        const doc = new jsPDF();
        
        doc.setFontSize(16);
        doc.text("Application Status Report", 14, 20);

        doc.setFontSize(10);
        doc.text(`Generated On: ${format(new Date(), 'dd-MM-yyyy HH:mm')}`, 14, 30);
        
        const tableColumn = columns.map(col => col.label);
        const tableRows = dataToExport.map(item => [
            item.applicationNumber,
            item.dateOfApplication ? new Date(item.dateOfApplication).toLocaleDateString() : '-',
            item.typeOfApplication,
            item.nameOfFirm,
            formatFirmAddress(item.addressOfFirm),
            `${item.applicationCurrentlyWith}, ${item.designation}`,
            item.dateOnWhichApplicationReceived ? new Date(item.dateOnWhichApplicationReceived).toLocaleDateString() : '-',
            item.daysSinceLastUpdate
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            theme: 'grid',
            headStyles: { fillColor: [0, 143, 131] },
            styles: { fontSize: 8 }
        });

        doc.save(`Application_Status_Report_${format(new Date(), 'dd-MM-yyyy')}.pdf`);
    }
  };

  return (
    <div>
      <Card style={{ backgroundColor: '#ffffff' }} className="px-none mx-none border shadow-none pt-4">
        <CardContent>
            {/* Filters Row */}
           <div className="flex flex-wrap items-center gap-2 mb-4">
               {/* District Filter */}
               {(userRole === "super-admin" || userRole === "admin" || userRole === "dept-head") && (
                   <div className="w-[180px]">
                       <Select 
                           value={filters.district} 
                           onValueChange={(val) => setFilters(prev => ({ ...prev, district: val }))}
                       >
                           <SelectTrigger className="h-9 text-xs bg-white">
                               <SelectValue placeholder="Select District" />
                           </SelectTrigger>
                           <SelectContent>
                               <SelectItem value="all">All Districts</SelectItem>
                               {districts.map((d) => (
                                   <SelectItem key={d.code} value={d.code} className="cursor-pointer text-xs">
                                       {d.name}
                                   </SelectItem>
                               ))}
                           </SelectContent>
                       </Select>
                   </div>
               )}

                {/* Search Filter */}
                <div className="relative w-full sm:w-[200px]">
                    <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-[9px] z-10" />
                    <Input
                        placeholder="Search"
                        value={filters.applicationNumber}
                        onChange={(e) => {
                            setFilters((prev) => ({ ...prev, applicationNumber: e.target.value }));
                        }}
                        className="search-input w-full h-9 pl-8 bg-white text-xs"
                    />
                </div>

                 <div className="flex flex-end items-center gap-4 justify-end ml-auto">
                    <ExportDropdown
                         handleExport={handleExport}
                         isIncludePage={true}
                         disabled={filteredData.length === 0}
                    />
                </div>
           </div>

           {/* Content */}
           {isLoading ? (
             <div className="flex items-center justify-center h-64 border rounded-[10px]">
                <div className="flex items-center space-x-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#008F83]" />
                    <span className="text-gray-500">Loading data...</span>
                </div>
             </div>
           ) : (
                <>
                <div className="overflow-auto rounded-[10px] w-full border">
                <Table className="w-full min-w-[1000px]">
                    <TableHeader className="bg-[#008F83] text-white text-xs">
                    <TableRow>
                        <TableHead className="text-white whitespace-nowrap h-12">Application Number</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Date of Application</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Type of Application</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Name of the Firm</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Address of Firm</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Application currently with</TableHead>
                        <TableHead className="text-white whitespace-nowrap">Date on which Application received</TableHead>
                        <TableHead className="text-white whitespace-nowrap">No.of days delay</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody className="text-xs">
                    {currentRows.length === 0 ? (
                        <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                            No applications found matching the search criteria
                        </TableCell>
                        </TableRow>
                    ) : (
                        currentRows.map((item) => (
                        <TableRow key={item.applicationNumber} className="hover:bg-gray-50">
                            <TableCell className="font-medium text-blue-600">{item.applicationNumber}</TableCell>
                            <TableCell>
                            {item.dateOfApplication ? new Date(item.dateOfApplication).toLocaleDateString() : '-'}
                            </TableCell>
                            <TableCell>
                            <Badge variant="outline" className={getApplicationTypeColor(item.typeOfApplication)}>
                                {item.typeOfApplication}
                            </Badge>
                            </TableCell>
                            <TableCell className="font-medium">{item.nameOfFirm}</TableCell>
                            <TableCell className="whitespace-normal break-words w-[300px]" title={formatFirmAddress(item.addressOfFirm)}>{formatFirmAddress(item.addressOfFirm)}</TableCell>
                            <TableCell>
                            <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs border border-blue-100 inline-block">
                                {item.applicationCurrentlyWith}, {item.designation}, {getDistrictName(item.district)},{' '}
                                {getMandalName(item.district, item.mandal)}
                            </div>
                            </TableCell>
                            <TableCell>
                            {item.dateOnWhichApplicationReceived
                                ? new Date(item.dateOnWhichApplicationReceived).toLocaleDateString()
                                : '-'}
                            </TableCell>
                            <TableCell>
                                <span className={
                                    item.daysSinceLastUpdate > 30 
                                    ? 'text-red-500 font-bold' 
                                    : item.daysSinceLastUpdate > 15 
                                    ? 'text-yellow-600 font-semibold' 
                                    : 'text-green-600'
                                }>
                                    {item.daysSinceLastUpdate} Days
                                </span>
                            </TableCell>
                        </TableRow>
                        ))
                    )}
                    </TableBody>
                </Table>
                </div>
                <div className="mt-4">
                    <Pagination
                        totalItems={filteredData.length}
                        currentPage={currentPage}
                        rowsPerPage={rowsPerPage}
                        onPageChange={setCurrentPage}
                        onRowsPerPageChange={setRowsPerPage}
                    />
                </div>
            </>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
