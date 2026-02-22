'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedPesticidesManufacturingReports } from '@/actions/misReports/pesticidesMISReports';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface ManufacturingStockData {
  sno: number;
  district: string;
  mandal: string;
  totalFirms: number;
  reportsSubmitted: number;
  reportsNotSubmitted: number;
}

interface ManufacturingStockReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function ManufacturingStockReport({ userRole }: ManufacturingStockReportProps) {
  const [data, setData] = useState<ManufacturingStockData[]>([]);
  const [filteredData, setFilteredData] = useState<ManufacturingStockData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ district: 'all', mandal: 'all', month: '' });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedPesticidesManufacturingReports();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: ManufacturingStockData[] = [];

        for (const district in result) {
          for (const mandal in result[district]) {
            const lic = result[district][mandal];
            flattened.push({
              sno: sno++,
              district,
              mandal,
              totalFirms: lic.noOfStocksSubmitted + lic.noOfStocksNotSubmitted,
              reportsSubmitted: lic.noOfStocksSubmitted,
              reportsNotSubmitted: lic.noOfStocksNotSubmitted,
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
    setFilters(newFilters);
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

    // Note: Month filter is not applied to data as the API does not provide month-specific fields
    setFilteredData(filtered);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalFirms: acc.totalFirms + item.totalFirms,
      reportsSubmitted: acc.reportsSubmitted + item.reportsSubmitted,
      reportsNotSubmitted: acc.reportsNotSubmitted + item.reportsNotSubmitted,
    }),
    { totalFirms: 0, reportsSubmitted: 0, reportsNotSubmitted: 0 }
  );

  const submissionRate = totals.totalFirms > 0 ? ((totals.reportsSubmitted / totals.totalFirms) * 100).toFixed(1) : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalFirms', label: 'Total No. of Firms' },
    { key: 'reportsSubmitted', label: 'Stock Report Submitted' },
    { key: 'reportsNotSubmitted', label: 'Total No. of Firms Stock Report Not Submitted' },
  ];

  // Prepare export data with human-readable district and mandal names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    mandal: getMandalName(item.district, item.mandal),
    totalFirms: item.totalFirms,
    reportsSubmitted: item.reportsSubmitted,
    reportsNotSubmitted: item.reportsNotSubmitted,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Month', Value: filters.month || 'All Months' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        showMonth={true}
        data={exportData}
        columns={columns}
        fileName="ManufacturingStockReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of Submission of Stock Report of Manufacturing Units</div>
              {/* <div className="text-sm font-normal text-gray-600 mt-1">
                Month: {filters.month || 'All Months'} | Units in Kgs/Litres
              </div> */}
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">{submissionRate}% Submitted</span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">{totals.reportsNotSubmitted} Pending</span>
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
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">Total No. of Firms</TableHead>
                  <TableHead className="text-center">Stock Report Submitted</TableHead>
                  <TableHead className="text-center">Total No. of Firms Stock Report Not Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length > 0 ? (
                  currentRows.map((item) => (
                    <TableRow key={item.sno}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                      <TableCell className="text-center">{item.totalFirms}</TableCell>
                      <TableCell className="text-center text-green-600 font-semibold">{item.reportsSubmitted}</TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">{item.reportsNotSubmitted}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={3} className="text-right">Total:</TableCell>
                    <TableCell className="text-center">{totals.totalFirms}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.reportsSubmitted}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.reportsNotSubmitted}</TableCell>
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