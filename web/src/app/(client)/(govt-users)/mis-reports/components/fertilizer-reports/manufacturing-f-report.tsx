'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getManufacturingFLicensesRecords } from '@/actions/misReports/fertilizersMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface EnumValue {
  enumName: string;
  count: number;
}

interface ManufacturingFData {
  sno: number;
  district: string;
  division: string;
  mandal: string;
  categoryType: string;
  enumValues: EnumValue[];
  totalLicenses: number;
}

interface ManufacturingFReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function ManufacturingFReport({ userRole }: ManufacturingFReportProps) {
  const [data, setData] = useState<ManufacturingFData[]>([]);
  const [filteredData, setFilteredData] = useState<ManufacturingFData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [filters, setFilters] = useState({ district: 'all', division: 'all', mandal: 'all', category: 'NPKGranulatedMixtureFertilizer' });

  const defaultCategory = 'NPKGranulatedMixtureFertilizer';

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getManufacturingFLicensesRecords();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: ManufacturingFData[] = [];

        result.forEach((districtItem: any) => {
          districtItem.divisions.forEach((divisionItem: any) => {
            divisionItem.mandals.forEach((mandalItem: any) => {
              mandalItem.categoryTypes.forEach((category: any) => {
                const totalCount = category.enumValues.reduce((sum: number, ev: any) => sum + ev.count, 0);
                flattened.push({
                  sno: sno++,
                  district: districtItem.district,
                  division: divisionItem.division,
                  mandal: mandalItem.mandal,
                  categoryType: category.categoryType,
                  enumValues: category.enumValues,
                  totalLicenses: totalCount,
                });
              });
            });
          });
        });

        console.log('Flattened data:', flattened);
        setData(flattened);
        // Apply default category filter
        const initiallyFilteredData = flattened
          .filter(
            (item) =>
              item.categoryType === defaultCategory ||
              item.enumValues.some((ev) => `OtherStateFormulations:${ev.enumName}` === defaultCategory)
          )
          .map((item, index) => ({
            ...item,
            sno: index + 1,
            categoryType: defaultCategory.includes(':') ? defaultCategory.split(':')[1] : item.categoryType,
          }));
        setFilteredData(initiallyFilteredData);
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

    if (newFilters.category && newFilters.category !== 'all') {
      if (newFilters.category.includes(':')) {
        const [categoryType, enumName] = newFilters.category.split(':');
        filtered = filtered
          .filter((item) => item.categoryType === categoryType && item.enumValues.some((ev) => ev.enumName === enumName))
          .map((item) => ({
            ...item,
            categoryType: enumName,
          }));
      } else {
        filtered = filtered.filter((item) => item.categoryType === newFilters.category);
      }
    } else {
      // Apply default category filter
      filtered = filtered
        .filter(
          (item) =>
            item.categoryType === defaultCategory ||
            item.enumValues.some((ev) => `OtherStateFormulations:${ev.enumName}` === defaultCategory)
        )
        .map((item) => ({
          ...item,
          categoryType: defaultCategory.includes(':') ? defaultCategory.split(':')[1] : item.categoryType,
        }));
    }

    // Reset sno to start from 1 for filtered data
    filtered = filtered.map((item, index) => ({
      ...item,
      sno: index + 1,
    }));

    setFilteredData(filtered);
  };

  const getCountForItem = (item: ManufacturingFData) => {
    if (filters.category === 'all') {
      return item.totalLicenses;
    }
    if (filters.category.includes(':')) {
      const [, enumName] = filters.category.split(':');
      const enumValue = item.enumValues.find((ev) => ev.enumName === enumName);
      return enumValue ? enumValue.count : 0;
    }
    return item.totalLicenses;
  };

  const totals = filteredData.reduce(
    (acc, item) => ({
      total: acc.total + getCountForItem(item),
    }),
    { total: 0 }
  );

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'S.No' },
    { key: 'district', label: 'District' },
    { key: 'division', label: 'Division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'categoryType', label: 'Category' },
    { key: 'count', label: 'Count' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district),
    division: getSubDivisionName(item.district, item.division),
    mandal: getMandalName(item.district, item.mandal),
    categoryType: item.categoryType,
    count: getCountForItem(item),
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Division', Value: filters.division === 'all' ? 'All Divisions' : getSubDivisionName(filters.district, filters.division) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Category', Value: filters.category === 'all' ? 'All Categories' : filters.category.includes(':') ? filters.category.split(':')[1] : filters.category },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showMfgFlicenseCategory={true}
        showDistrict={true}
        defaultCategory={defaultCategory}
        data={exportData}
        columns={columns}
        fileName="ManufacturingFReport"
        filterMetadata={filterMetadata}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Details of Manufacturing F Licenses</CardTitle>
            <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Total: {totals.total} Form F Licenses
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">S.No</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-center">Count</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      No data found matching the selected filters
                    </TableCell>
                  </TableRow>
                ) : (
                  currentRows.map((item) => (
                    <TableRow key={`${item.district}-${item.division}-${item.mandal}-${item.categoryType}`}>
                      <TableCell>{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district)}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                      <TableCell>{item.categoryType}</TableCell>
                      <TableCell className="text-center">{getCountForItem(item)}</TableCell>
                    </TableRow>
                  ))
                )}
                {filteredData.length > 0 && (
                  <TableRow className="bg-blue-50 font-semibold">
                    <TableCell colSpan={5} className="text-right">
                      Total:
                    </TableCell>
                    <TableCell className="text-center">{totals.total}</TableCell>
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