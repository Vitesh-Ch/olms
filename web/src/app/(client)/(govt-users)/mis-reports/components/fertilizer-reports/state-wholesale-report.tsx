'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedWholesaleLicenses } from '@/actions/misReports/fertilizersMISReports';
import { getMandalName, getDistrictName, getSubDivisionName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface StateWholesaleData {
  sno: number;
  district: string;
  division: string;
  mandal: string;
  WHOLESALE_STATE: number;
  WHOLESALE_DISTRICT: number;
  WHOLESALE_DIVISIONAL: number;
}

interface StateWholesaleReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function StateWholesaleReport({ userRole }: StateWholesaleReportProps) {
  const [data, setData] = useState<StateWholesaleData[]>([]);
  const [filteredData, setFilteredData] = useState<StateWholesaleData[]>([]);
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
        const result = await getGroupedWholesaleLicenses();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: StateWholesaleData[] = [];

        Object.entries(result).forEach(([districtKey, districtObj]: [string, any]) => {
          Object.entries(districtObj).forEach(([divisionKey, divisionObj]: [string, any]) => {
            Object.entries(divisionObj).forEach(([mandalKey, mandalObj]: [string, any]) => {
              flattened.push({
                sno: sno++,
                district: districtKey,
                division: divisionKey,
                mandal: mandalKey,
                WHOLESALE_STATE: mandalObj.WHOLESALE_STATE || 0,
                WHOLESALE_DISTRICT: mandalObj.WHOLESALE_DISTRICT || 0,
                WHOLESALE_DIVISIONAL: mandalObj.WHOLESALE_DIVISIONAL || 0,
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
      WHOLESALE_STATE: acc.WHOLESALE_STATE + item.WHOLESALE_STATE,
      WHOLESALE_DISTRICT: acc.WHOLESALE_DISTRICT + item.WHOLESALE_DISTRICT,
      WHOLESALE_DIVISIONAL: acc.WHOLESALE_DIVISIONAL + item.WHOLESALE_DIVISIONAL,
    }),
    { WHOLESALE_STATE: 0, WHOLESALE_DISTRICT: 0, WHOLESALE_DIVISIONAL: 0 }
  );

  const grandTotal = Object.values(totals).reduce((sum, val) => sum + val, 0);

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'S.No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'division', label: 'Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'WHOLESALE_STATE', label: 'State' },
    { key: 'WHOLESALE_DIVISIONAL', label: 'Divisional' },
    { key: 'WHOLESALE_DISTRICT', label: 'District' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    division: getSubDivisionName(item.district, item.division),
    mandal: getMandalName(item.district, item.mandal),
    WHOLESALE_STATE: item.WHOLESALE_STATE,
    WHOLESALE_DIVISIONAL: item.WHOLESALE_DIVISIONAL,
    WHOLESALE_DISTRICT: item.WHOLESALE_DISTRICT,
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
        fileName="StateWholesaleReport"
        filterMetadata={filterMetadata}
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Details of Fertilizers Wholesale Licenses</span>
            <span className="text-sm font-normal bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
              Total: {grandTotal} Fertilizers Wholesale Licenses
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
                  <TableHead>Division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">State</TableHead>
                  <TableHead className="text-center">Divisional</TableHead>
                  <TableHead className="text-center">District</TableHead>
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
                    <TableRow key={item.sno}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                      <TableCell className="text-center">{item.WHOLESALE_STATE}</TableCell>
                      <TableCell className="text-center">{item.WHOLESALE_DIVISIONAL}</TableCell>
                      <TableCell className="text-center">{item.WHOLESALE_DISTRICT}</TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-indigo-50 font-semibold">
                    <TableCell colSpan={4} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.WHOLESALE_STATE}</TableCell>
                    <TableCell className="text-center">{totals.WHOLESALE_DIVISIONAL}</TableCell>
                    <TableCell className="text-center">{totals.WHOLESALE_DISTRICT}</TableCell>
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