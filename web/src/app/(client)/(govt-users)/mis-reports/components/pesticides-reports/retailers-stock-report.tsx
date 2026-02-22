'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getPesticidesRetailDealersReports } from '@/actions/misReports/pesticidesMISReports';
import { getDistrictName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface RetailersStockData {
  sno: number;
  district: string;
  totalRetailerLicensesCount: number;
  totalSubmitted: number;
  totalNonSubmitted: number;
}

interface RetailersStockReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function RetailersStockReport({ userRole }: RetailersStockReportProps) {
  const [data, setData] = useState<RetailersStockData[]>([]);
  const [filteredData, setFilteredData] = useState<RetailersStockData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ district: 'all', month: '' });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getPesticidesRetailDealersReports();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: RetailersStockData[] = [];

        for (const districtId in result) {
          const entry = result[districtId];
          flattened.push({
            sno: sno++,
            district: districtId,
            totalRetailerLicensesCount: entry.totalRetailerLicensesCount,
            totalSubmitted: entry.totalSubmitted,
            totalNonSubmitted: entry.totalNonSubmitted,
          });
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

    // Note: Month filter is not applied to data as the API does not provide month-specific fields
    setFilteredData(filtered);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalRetailerLicensesCount: acc.totalRetailerLicensesCount + item.totalRetailerLicensesCount,
      totalSubmitted: acc.totalSubmitted + item.totalSubmitted,
      totalNonSubmitted: acc.totalNonSubmitted + item.totalNonSubmitted,
    }),
    { totalRetailerLicensesCount: 0, totalSubmitted: 0, totalNonSubmitted: 0 }
  );

  const submissionRate =
    totals.totalRetailerLicensesCount > 0
      ? ((totals.totalSubmitted / totals.totalRetailerLicensesCount) * 100).toFixed(1)
      : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'totalRetailerLicensesCount', label: 'Total No. of Retailer Dealers' },
    { key: 'totalSubmitted', label: 'Total No. of Retailer Dealers Stock Report Submitted' },
    { key: 'totalNonSubmitted', label: 'Total No. of Retailer Dealers Stock Report Not Submitted' },
  ];

  // Prepare export data with human-readable district names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    totalRetailerLicensesCount: item.totalRetailerLicensesCount,
    totalSubmitted: item.totalSubmitted,
    totalNonSubmitted: item.totalNonSubmitted,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Month', Value: filters.month || 'All Months' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showMonth={true}
        showDistrict={true}
        data={exportData}
        columns={columns}
        fileName="RetailersStockReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of Submission of Stock Report of Retailer Dealers</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Month: {filters.month || 'All Months'} | Units in Kgs/Litres
              </div>
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">{submissionRate}% Submitted</span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">{totals.totalNonSubmitted} Pending</span>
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
                  <TableHead className="text-center">Total No. of Retailer Dealers</TableHead>
                  <TableHead className="text-center">Total No. of Retailer Dealers Stock Report Submitted</TableHead>
                  <TableHead className="text-center">Total No. of Retailer Dealers Stock Report Not Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length > 0 ? (
                  currentRows.map((item) => (
                    <TableRow key={item.sno}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell className="text-center">{item.totalRetailerLicensesCount}</TableCell>
                      <TableCell className="text-center text-green-600 font-semibold">{item.totalSubmitted}</TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">{item.totalNonSubmitted}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={2} className="text-right">Total:</TableCell>
                    <TableCell className="text-center">{totals.totalRetailerLicensesCount}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.totalSubmitted}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.totalNonSubmitted}</TableCell>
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