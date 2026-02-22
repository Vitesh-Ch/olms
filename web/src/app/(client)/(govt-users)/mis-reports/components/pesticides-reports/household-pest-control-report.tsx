'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { getGroupedHouseHoldLicenses } from '@/actions/misReports/pesticidesMISReports';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { Pagination } from '@/components/pagination';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface HouseholdPestControlData {
  sno: number;
  district: string;
  mandal: string;
  totalHouseholdPCOLicenses: number;
}

interface HouseholdPestControlReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function HouseholdPestControlReport({ userRole }: HouseholdPestControlReportProps) {
  const [data, setData] = useState<HouseholdPestControlData[]>([]);
  const [filteredData, setFilteredData] = useState<HouseholdPestControlData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ district: 'all', mandal: 'all' }); // Store filters for export

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedHouseHoldLicenses();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: HouseholdPestControlData[] = [];

        for (const district in result) {
          for (const mandal in result[district]) {
            const lic = result[district][mandal];

            flattened.push({
              sno: sno++,
              district,
              mandal,
              totalHouseholdPCOLicenses: lic.totalLicensesCount,
            });
          }
        }

        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching license list data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters); // Update filters state
    let filtered = data;

    if (newFilters.district && newFilters.district !== 'all') {
      const district = districts.find((d) => d.code === newFilters.district);
      if (district) {
        filtered = filtered.filter((item) => item.district === district.code);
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

  const totalLicenses = filteredData.reduce((sum, item) => sum + item.totalHouseholdPCOLicenses, 0);

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalHouseholdPCOLicenses', label: 'Total Number Pest Control Operations (Household) Licenses' },
  ];

  // Prepare export data with human-readable district and mandal names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    mandal: getMandalName(item.district, item.mandal),
    totalHouseholdPCOLicenses: item.totalHouseholdPCOLicenses,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        showMandals={true}
        data={exportData}
        columns={columns}
        fileName="HouseholdPestControlReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Pest Control Operations (Household)</span>
            <span className="text-sm font-normal bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
              Total: {totalLicenses} Household PCO Licenses
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>Name of the District</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">Total Number Pest Control Operations (Household) Licenses</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentRows.map((item) => (
                  <TableRow key={item.sno}>
                    <TableCell className="font-medium">{item.sno}</TableCell>
                    <TableCell>{getDistrictName(item.district)}</TableCell>
                    <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                    <TableCell className="text-center font-semibold">{item.totalHouseholdPCOLicenses}</TableCell>
                  </TableRow>
                ))}
                {filteredData.length > 0 && (
                  <TableRow className="bg-purple-50 font-semibold">
                    <TableCell colSpan={3} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totalLicenses}</TableCell>
                  </TableRow>
                )}
                {filteredData.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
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