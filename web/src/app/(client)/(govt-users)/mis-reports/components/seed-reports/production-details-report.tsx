
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getProductionPlanRecords } from '@/actions/misReports/seedsMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface ProductionDetailsData {
  sno: number;
  district: string;
  subDivision: string;
  mandal: string;
  crop: string;
  variety: string;
  totalAreaUnderProduction: number;
  totalQuantityAvailable: number;
}

interface ProductionDetailsReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function ProductionDetailsReport({ userRole }: ProductionDetailsReportProps) {
  const [data, setData] = useState<ProductionDetailsData[]>([]);
  const [filteredData, setFilteredData] = useState<ProductionDetailsData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  // CHANGED: Use 'search' instead of 'crop' to match ReportFilters
  const [filters, setFilters] = useState({
    district: 'all',
    subDivision: 'all',
    mandal: 'all',
    search: '',  // <-- Renamed from 'crop'
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getProductionPlanRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: ProductionDetailsData[] = result.map((item: any) => ({
          sno: sno++,
          district: String(item.district),
          subDivision: String(item.subDivision),
          mandal: String(item.mandal),
          crop: item.crop,
          variety: item.variety,
          totalAreaUnderProduction: Number(item.totalAreaUnderProduction) || 0,
          totalQuantityAvailable: Number(item.totalQuantityAvailable) || 0,
        }));

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching production details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFilterChange = (newFilters: any) => {
    // CHANGED: Update 'search' instead of 'crop'
    setFilters((prev) => ({
      ...prev,
      district: newFilters.district ?? prev.district,
      subDivision: newFilters.subDivision ?? prev.subDivision,
      mandal: newFilters.mandal ?? prev.mandal,
      search: newFilters.search ?? prev.search,  // <-- Renamed from 'crop'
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

    // CHANGED: Use 'search' instead of 'crop', and check for non-empty string (no 'all' needed for free-text)
    if (newFilters.search && newFilters.search.trim() !== '') {
      console.log('new filters', newFilters.search);
      filtered = filtered.filter((item) => 
        item.crop.toLowerCase().includes(newFilters.search.toLowerCase().trim())
      );
      console.log('Data after crop search filter:', filtered.length);
    }

    setFilteredData(filtered);
    console.log('Final filtered data count:', filtered.length);
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      totalAreaUnderProduction: acc.totalAreaUnderProduction + item.totalAreaUnderProduction,
      totalQuantityAvailable: acc.totalQuantityAvailable + item.totalQuantityAvailable,
    }),
    { totalAreaUnderProduction: 0, totalQuantityAvailable: 0 }
  );

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'District' },
    { key: 'subDivision', label: 'Sub-division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'crop', label: 'Crop' },
    { key: 'variety', label: 'Variety' },
    { key: 'totalAreaUnderProduction', label: 'Total area under production' },
    { key: 'totalQuantityAvailable', label: 'Total quantity available' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district) ?? item.district,
    subDivision: getSubDivisionName(item.district, item.subDivision) ?? item.subDivision,
    mandal: getMandalName(item.district, item.mandal) ?? item.mandal,
    crop: item.crop,
    variety: item.variety,
    totalAreaUnderProduction: `${item.totalAreaUnderProduction} acres`,
    totalQuantityAvailable: `${item.totalQuantityAvailable} qtls`,
  }));

  // CHANGED: Use 'search' in filter metadata
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Sub-division', Value: filters.subDivision === 'all' ? 'All Sub-divisions' : getSubDivisionName(filters.district, filters.subDivision) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Crop', Value: filters.search || 'All Crops' },  // <-- Renamed from 'crop'
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        searchText="Search by crop"
        data={exportData}
        columns={columns}
        fileName="ProductionDetailsReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Production Details</span>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                {totals.totalAreaUnderProduction.toLocaleString()} Acres
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                {totals.totalQuantityAvailable.toLocaleString()} Qtls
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
                  <TableHead>Crop</TableHead>
                  <TableHead>Variety</TableHead>
                  <TableHead className="text-center">Total area under production</TableHead>
                  <TableHead className="text-center">Total quantity available</TableHead>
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
                    <TableRow key={`${item.district}-${item.subDivision}-${item.mandal}-${item.crop}-${item.variety}`}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district) ?? item.district}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.subDivision) ?? item.subDivision}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal) ?? item.mandal}</TableCell>
                      <TableCell className="font-medium">{item.crop}</TableCell>
                      <TableCell>
                        <span className="bg-green-50 text-green-700 px-2 py-1 rounded text-sm">
                          {item.variety}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.totalAreaUnderProduction.toLocaleString()} acres
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {item.totalQuantityAvailable.toLocaleString()} qtls
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-gray-50 font-semibold">
                    <TableCell colSpan={6} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">
                      {totals.totalAreaUnderProduction.toLocaleString()} acres
                    </TableCell>
                    <TableCell className="text-center">
                      {totals.totalQuantityAvailable.toLocaleString()} qtls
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