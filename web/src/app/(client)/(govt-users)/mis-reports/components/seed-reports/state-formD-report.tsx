'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getSeedsStateFormDReportDetails } from '@/actions/misReports/seedsMISReports';

interface StateSalesData {
  sno: number;
  month: string;
  cropName: string;
  variety: string;
  classOfSeed: string;
  openingStock: string;
  quantityPurchased: string;
  totalQuantityImported: string;
  totalStock: string;
  totalQuantitySold: string;
  totalQuantityExported: string;
  closingStock: string;
}

interface StateSalesReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function StateFormDReport({ userRole }: StateSalesReportProps) {
  const [data, setData] = useState<StateSalesData[]>([]);
  const [filteredData, setFilteredData] = useState<StateSalesData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    year: '',
    month: '',
    crop: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await getSeedsStateFormDReportDetails();
        console.log('Raw result:', response);

        let sno = 1;
        const flattened: StateSalesData[] = [];

        for (const year in response) {
          for (const subKey in response[year]) {
            for (const subSubKey in response[year][subKey]) {
              for (const month in response[year][subKey][subSubKey]) {
                for (const crop in response[year][subKey][subSubKey][month]) {
                  for (const variety in response[year][subKey][subSubKey][month][crop]) {
                    const data = response[year][subKey][subSubKey][month][crop][variety];
                    flattened.push({
                      sno: sno++,
                      month,
                      cropName: crop,
                      variety,
                      classOfSeed: '', // Adjust if classOfSeed is available
                      openingStock: String(data.openingStock),
                      quantityPurchased: String(data.quantityPurchased),
                      totalQuantityImported: String(data.totalQuantityImported),
                      totalStock: String(data.totalStock),
                      totalQuantitySold: String(data.totalSale),
                      totalQuantityExported: String(data.totalQuantityExported),
                      closingStock: String(data.closingStock),
                    });
                  }
                }
              }
            }
          }
        }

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
      year: newFilters.year ?? prev.year,
      month: newFilters.month ?? prev.month,
      crop: newFilters.crop ?? prev.crop,
    }));

    let filtered = data;

    if (newFilters.year && newFilters.year !== 'all') {
      filtered = filtered.filter((item) => item.month.includes(newFilters.year));
    }

    if (newFilters.month && newFilters.month !== 'all') {
      filtered = filtered.filter((item) => item.month.toLowerCase().includes(newFilters.month.toLowerCase()));
    }

    if (newFilters.search && newFilters.search.trim() !== '') {
      filtered = filtered.filter((item) => 
        item.cropName.toLowerCase().includes(newFilters.search.toLowerCase().trim())
      );
    }

    setFilteredData(filtered);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      openingStock: acc.openingStock + parseFloat(item.openingStock || '0'),
      quantityPurchased: acc.quantityPurchased + parseFloat(item.quantityPurchased || '0'),
      totalQuantityImported: acc.totalQuantityImported + parseFloat(item.totalQuantityImported || '0'),
      totalStock: acc.totalStock + parseFloat(item.totalStock || '0'),
      totalQuantitySold: acc.totalQuantitySold + parseFloat(item.totalQuantitySold || '0'),
      totalQuantityExported: acc.totalQuantityExported + parseFloat(item.totalQuantityExported || '0'),
      closingStock: acc.closingStock + parseFloat(item.closingStock || '0'),
    }),
    {
      openingStock: 0,
      quantityPurchased: 0,
      totalQuantityImported: 0,
      totalStock: 0,
      totalQuantitySold: 0,
      totalQuantityExported: 0,
      closingStock: 0,
    }
  );

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'month', label: 'Month' },
    { key: 'cropName', label: 'Name of the Crop' },
    { key: 'variety', label: 'Variety' },
    { key: 'classOfSeed', label: 'Class of Seed' },
    { key: 'openingStock', label: 'Opening Stock on the first day of the month' },
    { key: 'quantityPurchased', label: 'Quantity purchased during the month' },
    { key: 'totalQuantityImported', label: 'Total quantity imported' },
    { key: 'totalStock', label: 'Total Stock' },
    { key: 'totalQuantitySold', label: 'Total quantity sold' },
    { key: 'totalQuantityExported', label: 'Total quantity exported' },
    { key: 'closingStock', label: 'Closing Stock on the last day of the month' },
  ];

  // Prepare export data
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    month: item.month,
    cropName: item.cropName,
    variety: item.variety,
    classOfSeed: item.classOfSeed || 'N/A',
    openingStock: item.openingStock,
    quantityPurchased: item.quantityPurchased,
    totalQuantityImported: item.totalQuantityImported,
    totalStock: item.totalStock,
    totalQuantitySold: item.totalQuantitySold,
    totalQuantityExported: item.totalQuantityExported,
    closingStock: item.closingStock,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'Year', Value: filters.year || 'All Years' },
    { 'Filter Applied': 'Month', Value: filters.month || 'All Months' },
    { 'Filter Applied': 'Crop', Value: filters.crop || 'All Crops' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showYear={true}
        showMonth={true}
        searchText='Search by crop'
        data={exportData}
        columns={columns}
        fileName="StateFormDReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Form-D: State Sales Report</span>
            <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Total Records: {filteredData.length}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Sl.No</TableHead>
                  <TableHead>Month</TableHead>
                  <TableHead>Name of the Crop</TableHead>
                  <TableHead>Variety</TableHead>
                  <TableHead>Class of Seed</TableHead>
                  <TableHead className="text-center">Opening Stock on the first day of the month</TableHead>
                  <TableHead className="text-center">Quantity purchased during the month</TableHead>
                  <TableHead className="text-center">Total quantity imported</TableHead>
                  <TableHead className="text-center">Total Stock</TableHead>
                  <TableHead className="text-center">Total quantity sold</TableHead>
                  <TableHead className="text-center">Total quantity exported</TableHead>
                  <TableHead className="text-center">Closing Stock on the last day of the month</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={`${item.month}-${item.cropName}-${item.variety}`}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{item.month}</TableCell>
                      <TableCell className="font-medium">{item.cropName}</TableCell>
                      <TableCell>{item.variety}</TableCell>
                      <TableCell>
                        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-sm">
                          {item.classOfSeed || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">{parseFloat(item.openingStock).toLocaleString()}</TableCell>
                      <TableCell className="text-center">{parseFloat(item.quantityPurchased).toLocaleString()}</TableCell>
                      <TableCell className="text-center">{parseFloat(item.totalQuantityImported).toLocaleString()}</TableCell>
                      <TableCell className="text-center font-semibold">{parseFloat(item.totalStock).toLocaleString()}</TableCell>
                      <TableCell className="text-center text-green-600">{parseFloat(item.totalQuantitySold).toLocaleString()}</TableCell>
                      <TableCell className="text-center">{parseFloat(item.totalQuantityExported).toLocaleString()}</TableCell>
                      <TableCell className="text-center font-semibold">{parseFloat(item.closingStock).toLocaleString()}</TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={5} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.openingStock.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{totals.quantityPurchased.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{totals.totalQuantityImported.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{totals.totalStock.toLocaleString()}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.totalQuantitySold.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{totals.totalQuantityExported.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{totals.closingStock.toLocaleString()}</TableCell>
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