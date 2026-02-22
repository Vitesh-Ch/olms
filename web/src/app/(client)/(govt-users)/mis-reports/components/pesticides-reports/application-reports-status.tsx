'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';
import { Badge } from '@/components/ui/badge';
import { Department } from '@/sharedutilities/enum/department';
import { getSubmittedPesticidesApplications } from '@/actions/misReports/pesticidesMISReports';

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

export function ApplicationReportStatus({ userRole, department }: ApplicationStatusReportProps) {
  const [data, setData] = useState<ApplicationStatusData[]>([]);
  const [filteredData, setFilteredData] = useState<ApplicationStatusData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    subDivision: 'all',
    mandal: 'all',
    applicationNumber: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getSubmittedPesticidesApplications(department);
        console.log('Raw result:', result);

        const flattened: ApplicationStatusData[] = result.map((item: any) => ({
          applicationNumber: item.applicationNumber,
          dateOfApplication: item.dateOfApplication ? new Date(item.dateOfApplication) : null,
          typeOfApplication: item.typeOfApplication,
          nameOfFirm: item.nameOfTheFirm,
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

  const handleFilterChange = (newFilters: any) => {
    setFilters((prev) => ({
      ...prev,
      district: newFilters.district ?? prev.district,
      subDivision: newFilters.subDivision ?? prev.subDivision,
      mandal: newFilters.mandal ?? prev.mandal,
      applicationNumber: newFilters.search ?? prev.applicationNumber,
    }));
    setCurrentPage(1); // Reset to page 1 when filtering

    let filtered = data;

    console.log('Applying filters:', newFilters);
    console.log('Initial data count:', data.length);

    if (newFilters.district && newFilters.district !== 'all') {
      const district = districts.find((d) => String(d.code) === String(newFilters.district));
      console.log('Selected district:', district);
      if (district) {
        filtered = filtered.filter((item) => String(item.district) === String(district.code));
        console.log('Data after district filter:', filtered.length);
      }
    }

    if (newFilters.subDivision && newFilters.subDivision !== 'all') {
      const subDivision = districts
        .flatMap((d) => d.subdivisions)
        .find((s) => String(s.code) === String(newFilters.subDivision));
      console.log('Selected subDivision:', subDivision);
      if (subDivision) {
        filtered = filtered.filter((item) => String(item.mandal) === String(subDivision.code));
        console.log('Data after subDivision filter:', filtered.length);
      }
    }

    if (newFilters.mandal && newFilters.mandal !== 'all') {
      const mandal = districts
        .flatMap((d) => d.subdivisions)
        .flatMap((s) => s.mandals)
        .find((m) => String(m.code) === String(newFilters.mandal));
      console.log('Selected mandal:', mandal);
      if (mandal) {
        filtered = filtered.filter((item) => String(item.mandal) === String(mandal.code));
        console.log('Data after mandal filter:', filtered.length);
      }
    }

    if (newFilters.search && newFilters.search.length >= 3) {
      filtered = filtered.filter((item) =>
        item.applicationNumber.toLowerCase().includes(newFilters.search.toLowerCase()) ||
        item.typeOfApplication.toLowerCase().includes(newFilters.search.toLowerCase())
      );
      console.log('Data after search filter:', filtered.length);
    }



    setFilteredData(filtered);
    console.log('Final filtered data count:', filtered.length);
  };

  const getApplicationTypeColor = (type: string) => {
    switch (type) {
      case 'New CSL License':
        return 'bg-green-100 text-green-800';
      case 'New DSL License':
        return 'bg-blue-100 text-blue-800';
      case 'CSL License Renewal':
        return 'bg-yellow-100 text-yellow-800';
      case 'DSL License Renewal':
        return 'bg-orange-100 text-orange-800';
      case 'License Amendment':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFirmAddress = (raw: string): string => {
    if (!raw) {
      console.warn('Empty addressOfFirm received');
      return '-';
    }

    // Split by comma and trim, handling spaces carefully
    const parts = raw.split(',').map((p) => p.trim());
    // Expected format: doorNo, location, villageCode, mandalCode, subdivisionCode, districtCode, pincode
    let [doorNo, location, villageCode, mandalCode, subdivisionCode, districtCode, pincode] = parts;

    // Handle case where mandalCode contains a space (e.g., "5242 18")
    if (mandalCode && mandalCode.includes(' ')) {
      const [correctMandalCode, correctSubdivisionCode] = mandalCode.split(' ').map((p) => p.trim());
      mandalCode = correctMandalCode; // e.g., "5242"
      subdivisionCode = correctSubdivisionCode; // e.g., "18"
      // Adjust subsequent fields
      districtCode = parts[4] || '';
      pincode = parts[5] || '';
    }
    const villageName = villageCode && mandalCode && districtCode
    ? getVillageName(districtCode, mandalCode, villageCode) || villageCode
    : villageCode || '';
  const mandalName = mandalCode && districtCode
    ? getMandalName(districtCode, mandalCode) || mandalCode
    : mandalCode || '';
  const subdivisionName = subdivisionCode && districtCode
    ? getSubDivisionName(districtCode, subdivisionCode) || subdivisionCode
    : subdivisionCode || '';
  const districtName = districtCode ? getDistrictName(districtCode) || districtCode : '';

    return [doorNo || '', location || '', villageName, mandalName, subdivisionName, districtName, pincode ? `Pin: ${pincode.replace(/^-?\s*/, '')}` : '']
      .filter((p) => p && p.trim() !== '')
      .join(', ');
  };

  // Define columns for export
  const columns = [
    { key: 'applicationNumber', label: 'Application Number' },
    { key: 'dateOfApplication', label: 'Date of Application' },
    { key: 'typeOfApplication', label: 'Type of Application' },
    { key: 'nameOfFirm', label: 'Name of the Firm' },
    { key: 'addressOfFirm', label: 'Address of Firm' },
    { key: 'applicationCurrentlyWith', label: 'Application currently with' },
    { key: 'dateOnWhichApplicationReceived', label: 'Date on which Application received' },
    { key: 'daysSinceLastUpdate', label: 'No.of days delay' },
  ];

  // Prepare export data with formatted fields
  const exportData = filteredData.map((item) => ({
    applicationNumber: item.applicationNumber,
    dateOfApplication: item.dateOfApplication ? new Date(item.dateOfApplication).toLocaleDateString() : '-',
    typeOfApplication: item.typeOfApplication,
    nameOfFirm: item.nameOfFirm,
    addressOfFirm: formatFirmAddress(item.addressOfFirm),
    applicationCurrentlyWith: `${item.applicationCurrentlyWith}, ${item.designation}, ${getDistrictName(item.district)}, ${getMandalName(item.district, item.mandal)}`,
    dateOnWhichApplicationReceived: item.dateOnWhichApplicationReceived
      ? new Date(item.dateOnWhichApplicationReceived).toLocaleDateString()
      : '-',
    daysSinceLastUpdate: item?.daysSinceLastUpdate || 0,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Sub-division', Value: filters.subDivision === 'all' ? 'All Sub-divisions' : getSubDivisionName(filters.district, filters.subDivision) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Application Number', Value: filters.applicationNumber || 'None' },
  ];



  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        searchText="Search"
        data={exportData}
        columns={columns}
        fileName="ApplicationStatusReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Application Status</span>
            <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Total Applications: {filteredData.length}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application Number</TableHead>
                  <TableHead>Date of Application</TableHead>
                  <TableHead>Type of Application</TableHead>
                  <TableHead>Name of the Firm</TableHead>
                  <TableHead>Address of Firm(Marketing firm are as per endorsment)</TableHead>
                  <TableHead>Application currently with</TableHead>
                  <TableHead>Date on which Application received</TableHead>
                  <TableHead>No.of days delay</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No applications found matching the search criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={item.applicationNumber}>
                      <TableCell className="font-medium">{item.applicationNumber}</TableCell>
                      <TableCell>
                        {item.dateOfApplication ? new Date(item.dateOfApplication).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={getApplicationTypeColor(item.typeOfApplication)}>
                          {item.typeOfApplication}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{item.nameOfFirm}</TableCell>
                      <TableCell className="min-w-[300px] whitespace-normal">{formatFirmAddress(item.addressOfFirm)}</TableCell>
                      <TableCell>
                        <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-sm">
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
                        {item.daysSinceLastUpdate}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <Pagination
            totalItems={filteredData.length}
            currentPage={currentPage}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}