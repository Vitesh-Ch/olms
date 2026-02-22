'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getPesticidesMarketingByOthersReports } from '@/actions/misReports/pesticidesMISReports';

interface MarketersStockData {
  sno: number;
  firmName: string;
  totalMarketers: number;
  reportsSubmitted: number;
  reportsNotSubmitted: number;
}

interface MarketersStockReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function MarketersStockReport({ userRole }: MarketersStockReportProps) {
  const [data, setData] = useState<MarketersStockData[]>([]);
  const [filteredData, setFilteredData] = useState<MarketersStockData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ firmName: '', month: '' });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getPesticidesMarketingByOthersReports();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: MarketersStockData[] = [];

        for (const firmName in result) {
          const firm = result[firmName];
          flattened.push({
            sno: sno++,
            firmName,
            totalMarketers: firm.totalMarketers,
            reportsSubmitted: firm.totalNoStockSubmitted,
            reportsNotSubmitted: firm.totalNonSubmitted,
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

    if (newFilters.firmName) {
      filtered = filtered.filter((item) =>
        item.firmName.toLowerCase().includes(newFilters.firmName.toLowerCase())
      );
    }

    // Note: Month filter is not applied to data as the API does not provide month-specific fields
    setFilteredData(filtered);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalMarketers: acc.totalMarketers + item.totalMarketers,
      reportsSubmitted: acc.reportsSubmitted + item.reportsSubmitted,
      reportsNotSubmitted: acc.reportsNotSubmitted + item.reportsNotSubmitted,
    }),
    { totalMarketers: 0, reportsSubmitted: 0, reportsNotSubmitted: 0 }
  );

  const submissionRate = totals.totalMarketers > 0 ? ((totals.reportsSubmitted / totals.totalMarketers) * 100).toFixed(1) : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'firmName', label: 'Firm Name' },
    { key: 'totalMarketers', label: 'Total No. of Marketers' },
    { key: 'reportsSubmitted', label: 'Stock Report Submitted' },
    { key: 'reportsNotSubmitted', label: 'Stock Report Not Submitted' },
  ];

  // Prepare export data
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    firmName: item.firmName,
    totalMarketers: item.totalMarketers,
    reportsSubmitted: item.reportsSubmitted,
    reportsNotSubmitted: item.reportsNotSubmitted,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'Firm Name', Value: filters.firmName || 'All Firms' },
    { 'Filter Applied': 'Month', Value: filters.month || 'All Months' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showMonth={true}
        showDivision={false}
        customFilters={[
          {
            key: 'firmName',
            label: 'Firm Name',
            type: 'input',
          },
        ]}
        data={exportData}
        columns={columns}
        fileName="MarketersStockReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of Submission of Stock Report of Marketers</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Month: {filters.month || 'All Months'} | Units in Kgs/Litres
              </div>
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
                  <TableHead className="text-center">Firm Name</TableHead>
                  <TableHead className="text-center">Total No. of Marketers</TableHead>
                  <TableHead className="text-center">Stock Report Submitted</TableHead>
                  <TableHead className="text-center">Stock Report Not Submitted</TableHead>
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
                      <TableCell className="text-center">{item.firmName}</TableCell>
                      <TableCell className="text-center">{item.totalMarketers}</TableCell>
                      <TableCell className="text-center text-green-600 font-semibold">{item.reportsSubmitted}</TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">{item.reportsNotSubmitted}</TableCell>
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
                    <TableCell className="text-center">{totals.totalMarketers}</TableCell>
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