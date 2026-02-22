'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getTotalFertilizersLicensesRecords } from '@/actions/misReports/fertilizersMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface TotalLicensesData {
  sno: number;
  district: string;
  division: string;
  mandal: string;
  mfgFormF: number;
  mfgFormA2: number;
  stateWholesale: number;
  districtWholesale: number;
  divisionalWholesale: number;
  retail: number;
}

interface TotalLicensesReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function TotalLicensesReport({ userRole }: TotalLicensesReportProps) {
  const [data, setData] = useState<TotalLicensesData[]>([]);
  const [filteredData, setFilteredData] = useState<TotalLicensesData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ district: 'all', division: 'all', mandal: 'all' });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getTotalFertilizersLicensesRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: TotalLicensesData[] = [];

        result.forEach((districtItem: any) => {
          districtItem.divisions.forEach((divisionItem: any) => {
            divisionItem.mandals.forEach((mandalItem: any) => {
              flattened.push({
                sno: sno++,
                district: districtItem.district,
                division: divisionItem.division,
                mandal: mandalItem.mandal,
                mfgFormF: mandalItem.manufacturingFormFLicenses,
                mfgFormA2: mandalItem.manufacturingFormA2Licenses,
                stateWholesale: mandalItem.stateWholesaleLicenses,
                districtWholesale: mandalItem.districtWholesaleLicenses,
                divisionalWholesale: mandalItem.divisionalWholesaleLicenses,
                retail: mandalItem.retailLicenses,
              });
            });
          });
        });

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
    setFilters(newFilters);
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

  const totals = filteredData.reduce(
    (acc, item) => ({
      mfgFormF: acc.mfgFormF + item.mfgFormF,
      mfgFormA2: acc.mfgFormA2 + item.mfgFormA2,
      stateWholesale: acc.stateWholesale + item.stateWholesale,
      districtWholesale: acc.districtWholesale + item.districtWholesale,
      divisionalWholesale: acc.divisionalWholesale + item.divisionalWholesale,
      retail: acc.retail + item.retail,
    }),
    { mfgFormF: 0, mfgFormA2: 0, stateWholesale: 0, districtWholesale: 0, divisionalWholesale: 0, retail: 0 }
  );

  const grandTotal = Object.values(totals).reduce((sum, val) => sum + val, 0);

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'S. No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'division', label: 'Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'mfgFormF', label: 'No. of Manufacturing Form F Licenses' },
    { key: 'mfgFormA2', label: 'No. of Manufacturing Form A2 Licenses' },
    { key: 'stateWholesale', label: 'No. of State Wholesale Licenses' },
    { key: 'districtWholesale', label: 'No. of District Wholesale Licenses' },
    { key: 'divisionalWholesale', label: 'No. of Divisional Wholesale Licenses' },
    { key: 'retail', label: 'No. of Retail Licenses' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    division: getSubDivisionName(item.district, item.division),
    mandal: getMandalName(item.district, item.mandal),
    mfgFormF: item.mfgFormF,
    mfgFormA2: item.mfgFormA2,
    stateWholesale: item.stateWholesale,
    districtWholesale: item.districtWholesale,
    divisionalWholesale: item.divisionalWholesale,
    retail: item.retail,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Division', Value: filters.division === 'all' ? 'All Divisions' : getSubDivisionName(filters.district, filters.division) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        data={exportData}
        columns={columns}
        fileName="TotalLicensesReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Total Number of Licenses</span>
            <span className="text-sm font-normal bg-green-100 text-green-800 px-3 py-1 rounded-full">
              Grand Total: {grandTotal} Licenses
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S. No</TableHead>
                  <TableHead>Name of the District</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">No. of Manufacturing Form F Licenses</TableHead>
                  <TableHead className="text-center">No. of Manufacturing Form A2 Licenses</TableHead>
                  <TableHead className="text-center">No. of State Wholesale Licenses</TableHead>
                  <TableHead className="text-center">No. of District Wholesale Licenses</TableHead>
                  <TableHead className="text-center">No. of Divisional Wholesale Licenses</TableHead>
                  <TableHead className="text-center">No. of Retail Licenses</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length > 0 ? (
                  currentRows.map((item) => (
                    <TableRow key={item.sno}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                      <TableCell className="text-center">{item.mfgFormF}</TableCell>
                      <TableCell className="text-center">{item.mfgFormA2}</TableCell>
                      <TableCell className="text-center">{item.stateWholesale}</TableCell>
                      <TableCell className="text-center">{item.districtWholesale}</TableCell>
                      <TableCell className="text-center">{item.divisionalWholesale}</TableCell>
                      <TableCell className="text-center font-semibold">{item.retail}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-green-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">Total:</TableCell>
                    <TableCell className="text-center">{totals.mfgFormF}</TableCell>
                    <TableCell className="text-center">{totals.mfgFormA2}</TableCell>
                    <TableCell className="text-center">{totals.stateWholesale}</TableCell>
                    <TableCell className="text-center">{totals.districtWholesale}</TableCell>
                    <TableCell className="text-center">{totals.divisionalWholesale}</TableCell>
                    <TableCell className="text-center">{totals.retail}</TableCell>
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