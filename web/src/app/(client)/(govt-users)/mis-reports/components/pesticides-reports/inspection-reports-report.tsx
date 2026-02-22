'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { getGroupedPesticidesManufacturingApplications } from '@/actions/misReports/pesticidesMISReports';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface InspectionReportData {
  sno: number;
  district: string;
  mandal: string;
  totalManufacturingUnits: number;
  halfYearlyReportSubmitted: number;
  halfYearlyReportNotSubmitted: number;
}

interface InspectionReportsReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function InspectionReportsReport({ userRole }: InspectionReportsReportProps) {
  const [data, setData] = useState<InspectionReportData[]>([]);
  const [filteredData, setFilteredData] = useState<InspectionReportData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({ district: 'all', mandal: 'all', period: 'Jan-Jun' });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedPesticidesManufacturingApplications();

        let sno = 1;
        const flattened: InspectionReportData[] = [];

        for (const district in result) {
          for (const mandal in result[district]) {
            const lic = result[district][mandal];
            flattened.push({
              sno: sno++,
              district,
              mandal,
              totalManufacturingUnits: lic.totalManufacturingUnits,
              halfYearlyReportSubmitted: filters.period === 'Jan-Jun' ? lic.completedJanJune : lic.completedJulDec,
              halfYearlyReportNotSubmitted: filters.period === 'Jan-Jun' ? lic.pendingJanJune : lic.pendingJulDec,
            });
          }
        }

        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters.period]);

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

    setFilteredData(filtered);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalManufacturingUnits: acc.totalManufacturingUnits + item.totalManufacturingUnits,
      halfYearlyReportSubmitted: acc.halfYearlyReportSubmitted + item.halfYearlyReportSubmitted,
      halfYearlyReportNotSubmitted: acc.halfYearlyReportNotSubmitted + item.halfYearlyReportNotSubmitted,
    }),
    { totalManufacturingUnits: 0, halfYearlyReportSubmitted: 0, halfYearlyReportNotSubmitted: 0 }
  );

  const submissionRate =
    totals.totalManufacturingUnits > 0
      ? ((totals.halfYearlyReportSubmitted / totals.totalManufacturingUnits) * 100).toFixed(1)
      : '0';

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'Name of the District' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'totalManufacturingUnits', label: 'Total No. of Manufacturing Units' },
    { key: 'halfYearlyReportSubmitted', label: 'No. of Units for which Half Yearly Inspection Report Submitted' },
    { key: 'halfYearlyReportNotSubmitted', label: 'No. of Units for which Half Yearly Inspection Report Not Submitted' },
  ];

  // Prepare export data with human-readable district and mandal names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    mandal: getMandalName(item.district, item.mandal),
    totalManufacturingUnits: item.totalManufacturingUnits,
    halfYearlyReportSubmitted: item.halfYearlyReportSubmitted,
    halfYearlyReportNotSubmitted: item.halfYearlyReportNotSubmitted,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Period', Value: filters.period },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        showPeriod={true}
        data={exportData}
        columns={columns}
        fileName="InspectionReportsReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div>
              <div>Status of Submission of Half Yearly Inspection Reports of Manufacturing Units</div>
              <div className="text-sm font-normal text-gray-600 mt-1">
                Period: {filters.period}
              </div>
            </div>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                {submissionRate}% Submitted
              </span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full">
                {totals.halfYearlyReportNotSubmitted} Pending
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
                  <TableHead>Mandal</TableHead>
                  <TableHead className="text-center">Total No. of Manufacturing Units</TableHead>
                  <TableHead className="text-center">No. of Units for which Half Yearly Inspection Report Submitted</TableHead>
                  <TableHead className="text-center">No. of Units for which Half Yearly Inspection Report Not Submitted</TableHead>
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
                      <TableCell className="text-center">{item.totalManufacturingUnits}</TableCell>
                      <TableCell className="text-center text-green-600 font-semibold">
                        {item.halfYearlyReportSubmitted}
                      </TableCell>
                      <TableCell className="text-center text-red-600 font-semibold">
                        {item.halfYearlyReportNotSubmitted}
                      </TableCell>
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
                    <TableCell colSpan={3} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.totalManufacturingUnits}</TableCell>
                    <TableCell className="text-center text-green-600">{totals.halfYearlyReportSubmitted}</TableCell>
                    <TableCell className="text-center text-red-600">{totals.halfYearlyReportNotSubmitted}</TableCell>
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