'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/pagination';
import { getLicensesProcessedRecords } from '@/actions/misReports/fertilizersMISReports';
import { getMandalName, getDistrictName, getSubDivisionName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface LicenseProcessingData {
  sno: number;
  district: string;
  division: string;
  mandal: string;
  totalApplicationsReceived: number;
  licensesUnderProcess: number;
  licensesSanctioned: number;
  licensesRejected: number;
}

interface LicenseProcessingReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function LicenseProcessingReport({ userRole }: LicenseProcessingReportProps) {
  const [data, setData] = useState<LicenseProcessingData[]>([]);
  const [filteredData, setFilteredData] = useState<LicenseProcessingData[]>([]);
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
        const result = await getLicensesProcessedRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: LicenseProcessingData[] = [];

        result.forEach((districtItem: any) => {
          districtItem.divisions.forEach((divisionItem: any) => {
            divisionItem.mandals.forEach((mandalItem: any) => {
              flattened.push({
                sno: sno++,
                district: districtItem.district,
                division: divisionItem.division,
                mandal: mandalItem.mandal,
                totalApplicationsReceived: mandalItem.totalApplicationsReceived,
                licensesUnderProcess: mandalItem.applicationsUnderProcess,
                licensesSanctioned: mandalItem.applicationsSanctioned,
                licensesRejected: mandalItem.applicationsRejected,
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
      totalApplicationsReceived: acc.totalApplicationsReceived + item.totalApplicationsReceived,
      licensesUnderProcess: acc.licensesUnderProcess + item.licensesUnderProcess,
      licensesSanctioned: acc.licensesSanctioned + item.licensesSanctioned,
      licensesRejected: acc.licensesRejected + item.licensesRejected,
    }),
    { totalApplicationsReceived: 0, licensesUnderProcess: 0, licensesSanctioned: 0, licensesRejected: 0 }
  );

  const processingRate =
    totals.totalApplicationsReceived > 0
      ? (((totals.licensesSanctioned + totals.licensesRejected) / totals.totalApplicationsReceived) * 100).toFixed(1)
      : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'S.No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'division', label: 'Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalApplicationsReceived', label: 'No. of Licenses Received' },
    { key: 'licensesUnderProcess', label: 'No. of Licenses under process' },
    { key: 'licensesSanctioned', label: 'No. of Licenses Sanctioned' },
    { key: 'licensesRejected', label: 'No. of Licenses Rejected' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    division: getSubDivisionName(item.district, item.division),
    mandal: getMandalName(item.district, item.mandal),
    totalApplicationsReceived: item.totalApplicationsReceived,
    licensesUnderProcess: item.licensesUnderProcess,
    licensesSanctioned: item.licensesSanctioned,
    licensesRejected: item.licensesRejected,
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
        fileName="LicenseProcessingReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Details of Licenses Processed</div>
              {/* <div className="text-sm font-normal text-gray-600 mt-1">
                Period: {filters.dateFrom || 'Start Date'} to {filters.dateTo || 'End Date'}
              </div> */}
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">{processingRate}% Processed</span>
              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
                {totals.licensesUnderProcess} Under Process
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
                  <TableHead className="text-center">No. of Licenses Received</TableHead>
                  <TableHead className="text-center">No. of Licenses under process</TableHead>
                  <TableHead className="text-center">No. of Licenses Sanctioned</TableHead>
                  <TableHead className="text-center">No. of Licenses Rejected</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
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
                      <TableCell className="text-center">{item.totalApplicationsReceived}</TableCell>
                      <TableCell className="text-center text-yellow-600 font-semibold">
                        {item.licensesUnderProcess}
                      </TableCell>
                      <TableCell className="text-center text-green-600 font-semibold">
                        {item.licensesSanctioned}
                      </TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">
                        {item.licensesRejected}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.totalApplicationsReceived}</TableCell>
                    <TableCell className="text-center text-yellow-600">{totals.licensesUnderProcess}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.licensesSanctioned}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.licensesRejected}</TableCell>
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