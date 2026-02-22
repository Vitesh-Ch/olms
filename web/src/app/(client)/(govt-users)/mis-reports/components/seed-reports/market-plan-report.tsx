'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedMarketPlanReports } from '@/actions/misReports/seedsMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface MarketPlanData {
  sno: number;
  district: string;
  subDivision: string;
  mandal: string;
  totalLicenses: number;
  dealersSubmittedMarketPlan: number;
  dealersNotSubmittedMarketPlan: number;
}

interface MarketPlanReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function MarketPlanReport({ userRole }: MarketPlanReportProps) {
  const [data, setData] = useState<MarketPlanData[]>([]);
  const [filteredData, setFilteredData] = useState<MarketPlanData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    subDivision: 'all',
    mandal: 'all',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedMarketPlanReports();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: MarketPlanData[] = [];

        for (const district in result) {
          for (const subDivision in result[district]) {
            for (const mandal in result[district][subDivision]) {
              const group = result[district][subDivision][mandal];
              flattened.push({
                sno: sno++,
                district: String(district),
                subDivision: String(subDivision),
                mandal: String(mandal),
                totalLicenses: group.noOfLicenses,
                dealersSubmittedMarketPlan: group.submittedCount,
                dealersNotSubmittedMarketPlan: group.notSubmittedCount,
              });
            }
          }
        }

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching market plan data:', error);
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
      subDivision: newFilters.subDivision ?? prev.subDivision,
      mandal: newFilters.mandal ?? prev.mandal,
    }));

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
        filtered = filtered.filter((item) => String(item.subDivision) === String(subDivision.code));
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

    setFilteredData(filtered);
    console.log('Final filtered data count:', filtered.length);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalLicenses: acc.totalLicenses + item.totalLicenses,
      dealersSubmittedMarketPlan: acc.dealersSubmittedMarketPlan + item.dealersSubmittedMarketPlan,
      dealersNotSubmittedMarketPlan: acc.dealersNotSubmittedMarketPlan + item.dealersNotSubmittedMarketPlan,
    }),
    { totalLicenses: 0, dealersSubmittedMarketPlan: 0, dealersNotSubmittedMarketPlan: 0 }
  );

  const submissionRate =
    totals.totalLicenses > 0
      ? ((totals.dealersSubmittedMarketPlan / totals.totalLicenses) * 100).toFixed(1)
      : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'District' },
    { key: 'subDivision', label: 'Sub-division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalLicenses', label: 'No of Licenses' },
    { key: 'dealersSubmittedMarketPlan', label: 'No of dealers submitted market plan' },
    { key: 'dealersNotSubmittedMarketPlan', label: 'No of dealers not submitted market plan' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district) ?? item.district,
    subDivision: getSubDivisionName(item.district, item.subDivision) ?? item.subDivision,
    mandal: getMandalName(item.district, item.mandal) ?? item.mandal,
    totalLicenses: item.totalLicenses,
    dealersSubmittedMarketPlan: item.dealersSubmittedMarketPlan,
    dealersNotSubmittedMarketPlan: item.dealersNotSubmittedMarketPlan,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Sub-division', Value: filters.subDivision === 'all' ? 'All Sub-divisions' : getSubDivisionName(filters.district, filters.subDivision) },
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
        fileName="MarketPlanReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Market Plan: Receipts Report</span>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                {submissionRate}% Submitted
              </span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">
                {totals.dealersNotSubmittedMarketPlan} Pending
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Sl.No.</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Sub-division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">No.of Licenses</TableHead>
                  <TableHead className="text-center">No.of dealers submitted market plan</TableHead>
                  <TableHead className="text-center">No.of dealers not submitted market plan</TableHead>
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
                  <>
                    {currentRows.map((item) => (
                      <TableRow key={`${item.district}-${item.subDivision}-${item.mandal}`}>
                        <TableCell className="font-medium">{item.sno}</TableCell>
                        <TableCell>{getDistrictName(item.district) ?? item.district}</TableCell>
                        <TableCell>{getSubDivisionName(item.district, item.subDivision) ?? item.subDivision}</TableCell>
                        <TableCell>{getMandalName(item.district, item.mandal) ?? item.mandal}</TableCell>
                        <TableCell className="text-center">{item.totalLicenses}</TableCell>
                        <TableCell className="text-center text-green-600 font-semibold">
                          {item.dealersSubmittedMarketPlan}
                        </TableCell>
                        <TableCell className="text-center text-red-600 font-semibold">
                          {item.dealersNotSubmittedMarketPlan}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50 font-semibold">
                      <TableCell colSpan={4} className="text-right">
                        Total:
                      </TableCell>
                      <TableCell className="text-center">{totals.totalLicenses}</TableCell>
                      <TableCell className="text-center text-green-600">
                        {totals.dealersSubmittedMarketPlan}
                      </TableCell>
                      <TableCell className="text-center text-red-600">
                        {totals.dealersNotSubmittedMarketPlan}
                      </TableCell>
                    </TableRow>
                  </>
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