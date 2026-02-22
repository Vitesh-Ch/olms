'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getMarketPlanRecords } from '@/actions/misReports/seedsMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface MarketingDetailsData {
  sno: number;
  district: string;
  subDivision: string;
  mandal: string;
  crop: string;
  variety: string;
  totalQuantityToBeMarketed: number;
}

interface MarketingDetailsReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function MarketingDetailsReport({ userRole }: MarketingDetailsReportProps) {
  const [data, setData] = useState<MarketingDetailsData[]>([]);
  const [filteredData, setFilteredData] = useState<MarketingDetailsData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    subDivision: 'all',
    mandal: 'all',
    crop: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getMarketPlanRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: MarketingDetailsData[] = result.map((item: any) => ({
          sno: sno++,
          district: String(item.district),
          subDivision: String(item.subDivision),
          mandal: String(item.mandal),
          crop: item.crop,
          variety: item.variety,
          totalQuantityToBeMarketed: Number(item.totalQuantityToBeMarketed) || 0,
        }));

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching marketing details:', error);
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
      crop: newFilters.crop ?? prev.crop,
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

    if (newFilters.search && newFilters.search.trim() !== '') {
      filtered = filtered.filter((item) => 
        item.crop.toLowerCase().includes(newFilters.search.toLowerCase().trim())
      );
    }

    setFilteredData(filtered);
    console.log('Final filtered data count:', filtered.length);
  };

  const totalQuantity = filteredData.reduce((sum, item) => sum + item.totalQuantityToBeMarketed, 0);

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'District' },
    { key: 'subDivision', label: 'Sub-division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'crop', label: 'Crop' },
    { key: 'variety', label: 'Variety' },
    { key: 'totalQuantityToBeMarketed', label: 'Total Quantity to be Marketed' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district) ?? item.district,
    subDivision: getSubDivisionName(item.district, item.subDivision) ?? item.subDivision,
    mandal: getMandalName(item.district, item.mandal) ?? item.mandal,
    crop: item.crop,
    variety: item.variety,
    totalQuantityToBeMarketed: `${item.totalQuantityToBeMarketed} qtls`,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Sub-division', Value: filters.subDivision === 'all' ? 'All Sub-divisions' : getSubDivisionName(filters.district, filters.subDivision) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Crop', Value: filters.crop || 'All Crops' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        searchText="Search by Crop"
        data={exportData}
        columns={columns}
        fileName="MarketingDetailsReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Marketing Details</span>
            <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Total: {totalQuantity.toLocaleString()} Qtls to be marketed
            </span>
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
                  <TableHead className="text-center">Total Quantity to be Marketed</TableHead>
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
                        <TableCell className="text-center font-semibold">
                          {item.totalQuantityToBeMarketed.toLocaleString()} qtls
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50 font-semibold">
                      <TableCell colSpan={6} className="text-right">
                        Total:
                      </TableCell>
                      <TableCell className="text-center">{totalQuantity.toLocaleString()} qtls</TableCell>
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