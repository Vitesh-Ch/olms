
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedDistrictFirmCrops } from '@/actions/misReports/seedsMISReports';
import { getDistrictName, formatCropName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface CropwiseLicenseData {
  sno: number;
  district: string;
  firmName: string;
  crop: string;
}

interface CropwiseLicenseReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function CropwiseLicenseReport({ userRole }: CropwiseLicenseReportProps) {
  const [data, setData] = useState<CropwiseLicenseData[]>([]);
  const [filteredData, setFilteredData] = useState<CropwiseLicenseData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    district: 'all',
    search: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedDistrictFirmCrops();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: CropwiseLicenseData[] = [];

        for (const district in result) {
          for (const firm in result[district]) {
            const crops = result[district][firm];
            flattened.push({
              sno: sno++,
              district: district,
              firmName: firm,
              crop: crops.map((crop) => formatCropName(crop)).join(', '),
            });
          }
        }

        console.log('Flattened data:', flattened);
        setData(flattened);
        setFilteredData(flattened);
      } catch (error) {
        console.error('Error fetching cropwise license data:', error);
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
      search: newFilters.search ?? prev.search,
    }));

    let filtered = data;

    // District filter
    if (newFilters.district && newFilters.district !== 'all') {
      const district = districts.find((d) => d.code === newFilters.district);
      if (district) {
        filtered = filtered.filter((item) => item.district === district.code);
      }
    }

    // Crop search filter
    if (newFilters.search && newFilters.search.trim().length > 0) {
      const searchTerm = newFilters.search.trim().toLowerCase();
      filtered = filtered.filter((item) =>
        item.crop
          .split(', ')
          .map((c) => c.trim().toLowerCase())
          .some((crop) => crop.includes(searchTerm))
      );
    }

    setFilteredData(filtered);
  };

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'District' },
    { key: 'firmName', label: 'Firm Name' },
    { key: 'crop', label: 'Crop' },
  ];

  // Prepare export data with human-readable district names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district) ?? item.district,
    firmName: item.firmName,
    crop: item.crop,
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Crop', Value: filters.search || 'All Crops' },
  ];

  // Get unique crops for statistics
  const uniqueCrops = [...new Set(filteredData.flatMap((item) => item.crop.split(', ').map((c) => c.trim())))];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        searchText="Search by crop"
        data={exportData}
        columns={columns}
        fileName="CropwiseLicenseReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Crop wise CSL license holders</span>
            <div className="flex space-x-2 text-sm font-normal">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                {filteredData.length} Firms
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">{uniqueCrops.length} Crops</span>
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                {filteredData.length} Licenses
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Sl.No</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Firm Name</TableHead>
                  <TableHead>Crop</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : currentRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={`${item.district}-${item.firmName}`}>
                      <TableCell className="font-medium">{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district) ?? item.district}</TableCell>
                      <TableCell className="font-medium">{item.firmName}</TableCell>
                      <TableCell>
                        {item.crop.split(', ').map((c, idx) => (
                          <span
                            key={idx}
                            className="bg-green-50 text-green-700 px-2 py-1 m-1 inline-block rounded text-sm"
                          >
                            {c.trim()}
                          </span>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))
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