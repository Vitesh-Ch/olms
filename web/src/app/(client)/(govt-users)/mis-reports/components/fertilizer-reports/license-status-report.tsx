'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/pagination';
import { getLicenseValidityRecords } from '@/actions/misReports/fertilizersMISReports';
import { getMandalName, getDistrictName, getSubDivisionName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface LicenseStatusData {
  sno: number;
  district: string;
  division: string;
  mandal: string;
  totalLicenses: number;
  licensesInGracePeriod: number;
  licensesExpired: number;
}

interface LicenseStatusReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function LicenseStatusReport({ userRole }: LicenseStatusReportProps) {
  const [data, setData] = useState<LicenseStatusData[]>([]);
  const [filteredData, setFilteredData] = useState<LicenseStatusData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    division: 'all',
    mandal: 'all',
    dateFrom: '',
    dateTo: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getLicenseValidityRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: LicenseStatusData[] = [];

        result.forEach((districtItem: any) => {
          districtItem.divisions.forEach((divisionItem: any) => {
            divisionItem.mandals.forEach((mandalItem: any) => {
              flattened.push({
                sno: sno++,
                district: districtItem.district,
                division: divisionItem.division,
                mandal: mandalItem.mandal,
                totalLicenses: mandalItem.totalLicenses,
                licensesInGracePeriod: mandalItem.licensesInGracePeriod,
                licensesExpired: mandalItem.licensesExpired,
              });
            });
          });
        });

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching license count data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFilterChange = (newFilters: any) => {
    setFilters((prev) => ({
      ...prev,
      district: newFilters.district ?? prev.district,
      division: newFilters.division ?? prev.division,
      mandal: newFilters.mandal ?? prev.mandal,
    }));

    let filtered = data;

    if (newFilters.district && newFilters.district !== 'all') {
      const district = districts.find((d) => d.code === newFilters.district);
      if (district) {
        filtered = filtered.filter((item) => item.district === district.code);
      }
    }

    if (newFilters.division && newFilters.division !== 'all') {
      const division = districts
        .flatMap((d) => d.subdivisions)
        .find((s) => s.code === newFilters.division);
      if (division) {
        filtered = filtered.filter((item) => item.division === division.code);
      }
    }

    if (newFilters.mandal && newFilters.mandal !== 'all') {
      const mandal = districts
        .flatMap((d) => d.subdivisions)
        .flatMap((s) => s.mandals)
        .find((m) => m.code === newFilters.mandal);
      if (mandal) {
        filtered = filtered.filter((item) => item.mandal === mandal.code);
      }
    }

    setFilteredData(filtered);
  };

  const handleDateChange = (field: 'dateFrom' | 'dateTo', value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    // Note: Date filtering is not implemented in the data layer since the API response
    // does not include date-related fields. If the API supports date filtering,
    // additional logic would be needed here to filter based on dateFrom and dateTo.
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalLicenses: acc.totalLicenses + item.totalLicenses,
      licensesInGracePeriod: acc.licensesInGracePeriod + item.licensesInGracePeriod,
      licensesExpired: acc.licensesExpired + item.licensesExpired,
    }),
    { totalLicenses: 0, licensesInGracePeriod: 0, licensesExpired: 0 }
  );

  const validLicenses = totals.totalLicenses - totals.licensesInGracePeriod - totals.licensesExpired;

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'S.No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'division', label: 'Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalLicenses', label: 'Total No. of Licenses' },
    { key: 'licensesInGracePeriod', label: 'No. of Licenses in Grace Period' },
    { key: 'licensesExpired', label: 'No. of Licenses Expired' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    division: getSubDivisionName(item.district, item.division),
    mandal: getMandalName(item.district, item.mandal),
    totalLicenses: item.totalLicenses,
    licensesInGracePeriod: item.licensesInGracePeriod,
    licensesExpired: item.licensesExpired,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Division', Value: filters.division === 'all' ? 'All Divisions' : getSubDivisionName(filters.district, filters.division) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'From Date', Value: filters.dateFrom || 'None' },
    { 'Filter Applied': 'To Date', Value: filters.dateTo || 'None' },
  ];

  return (
    <div>
      {/* <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleDateChange('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleDateChange('dateTo', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card> */}

      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        data={exportData}
        columns={columns}
        fileName="LicenseStatusReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Details of Valid Licenses, Licenses in Grace Period and Expired Licenses</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Period: {filters.dateFrom || 'Start Date'} to {filters.dateTo || 'End Date'}
              </div>
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                {validLicenses} Valid
              </span>
              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
                {totals.licensesInGracePeriod} Grace Period
              </span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">
                {totals.licensesExpired} Expired
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Name of the District</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">Total No. of Licenses</TableHead>
                  <TableHead className="text-center">No. of Licenses in Grace Period</TableHead>
                  <TableHead className="text-center">No. of Licenses Expired</TableHead>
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
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={`${item.district}-${item.division}-${item.mandal}`}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                      <TableCell className="text-center">{item.totalLicenses}</TableCell>
                      <TableCell className="text-center text-yellow-600 font-semibold">
                        {item.licensesInGracePeriod}
                      </TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">
                        {item.licensesExpired}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.totalLicenses}</TableCell>
                    <TableCell className="text-center text-yellow-600">{totals.licensesInGracePeriod}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.licensesExpired}</TableCell>
                  </TableRow>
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