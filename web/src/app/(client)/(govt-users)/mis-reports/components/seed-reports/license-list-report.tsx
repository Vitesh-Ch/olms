'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedLicenses } from '@/actions/misReports/seedsMISReports';
import { getDistrictName, getSubDivisionName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';
import { findLicenseByLicenseNumber } from '@/actions/license/license';
import LicenseDoc from '../../../staff/shared/LicenseDoc';

interface LicenseListData {
  sno: number;
  district: string;
  subDivision: string;
  mandal: string;
  firmName: string;
  licenseNumber: string;
  issueDate: Date | null;
  validUpto: Date | null;
  id: string; // Added for LicenseDoc modal
  firmMailId?: string;
  saleAddress?: string;
  storageAddress?: string;
  packingAddress?: string;
  proprietorContact?: string;
  personResponsibleLegal?: string;
  personResponsibleDayToDay?: string;
  contactNumber?: string;
}

interface LicenseData {
  licenseData: {
    snapShot: {
      id: string;
      url: string;
      name: string;
    };
    [key: string]: any;
  };
  [key: string]: any;
}

interface LicenseListReportProps {
  userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function LicenseListReport({ userRole }: LicenseListReportProps) {
  const [data, setData] = useState<LicenseListData[]>([]);
  const [filteredData, setFilteredData] = useState<LicenseListData[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [licenseDocModal, setLicenseDocModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedLicenseId, setSelectedLicenseId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    district: 'all',
    subDivision: 'all',
    mandal: 'all',
    search: '',
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await getGroupedLicenses();
        console.log('Raw result:', result);

        let sno = 1;
        const flattened: LicenseListData[] = [];

        for (const district in result) {
          for (const subDivision in result[district]) {
            for (const mandal in result[district][subDivision]) {
              const licenses = result[district][subDivision][mandal];
              licenses.forEach((lic: any) => {
                flattened.push({
                  sno: sno++,
                  district: String(district),
                  subDivision: String(subDivision),
                  mandal: String(mandal),
                  firmName: lic.firmName,
                  licenseNumber: lic.licenseNumber,
                  issueDate: lic.issueDate ? new Date(lic.issueDate) : null,
                  validUpto: lic.validity ? new Date(lic.validity) : null,
                  id: lic.id || lic.licenseNumber, // Use id if available, fallback to licenseNumber
                  firmMailId: lic.firmMailId,
                  saleAddress: lic.saleAddress,
                  storageAddress: lic.storageAddress,
                  packingAddress: lic.packingAddress,
                  proprietorContact: lic.proprietorContact,
                  personResponsibleLegal: lic.personResponsibleLegal,
                  personResponsibleDayToDay: lic.personResponsibleDayToDay,
                  contactNumber: lic.contactNumber,
                });
              });
            }
          }
        }

        console.log('Flattened data:', flattened);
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
    setFilters((prev) => ({
      ...prev,
      district: newFilters.district ?? prev.district,
      subDivision: newFilters.subDivision ?? prev.subDivision,
      mandal: newFilters.mandal ?? prev.mandal,
      search: newFilters.search ?? prev.search,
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

    if (newFilters.search && newFilters.search.length >= 3) {
      filtered = filtered.filter((item) =>
        item.firmName?.toLowerCase().includes(newFilters.search.toLowerCase())
      );
      console.log('Data after search filter:', filtered.length);
    }

    setFilteredData(filtered);
    console.log('Final filtered data count:', filtered.length);
  };

  const showlicenseDetails = async (licenseNumber: string): Promise<string | null> => {
    if (!licenseNumber) {
      console.error('License number is required');
      return null;
    }

    try {
      const fetchLicenseData: any = await findLicenseByLicenseNumber(licenseNumber);
      const previewUrl = fetchLicenseData?.licenseData?.snapShot?.url;

      if (!previewUrl) {
        console.error('Snapshot URL not found in license data');
        return null;
      }
      return previewUrl;
    } catch (error) {
      console.error('Error fetching license data:', error);
      return null;
    }
  };

  const handleRowClick = async (licenseNumber?: string, id?: string) => {
    if (!licenseNumber) return;

    const url = await showlicenseDetails(licenseNumber);
    if (url) {
      setPreviewUrl(url);
      setSelectedLicenseId(id || null);
      setLicenseDocModal(true);
    }
  };

  // Define columns for export
  const columns = [
    { key: 'sno', label: 'Sl No' },
    { key: 'district', label: 'District' },
    { key: 'subDivision', label: 'Sub-division' },
    { key: 'mandal', label: 'Mandal' },
    { key: 'firmName', label: 'Name of the firm' },
    { key: 'licenseNumber', label: 'License number' },
    { key: 'issueDate', label: 'Issue date' },
    { key: 'validUpto', label: 'Valid upto' },
  ];

  // Prepare export data with human-readable names
  const exportData = filteredData.map((item) => ({
    sno: item.sno,
    district: getDistrictName(item.district) ?? item.district,
    subDivision: getSubDivisionName(item.district, item.subDivision) ?? item.subDivision,
    mandal: getMandalName(item.district, item.mandal) ?? item.mandal,
    firmName: item.firmName,
    licenseNumber: item.licenseNumber,
    issueDate: item.issueDate ? new Date(item.issueDate).toLocaleDateString() : '-',
    validUpto: item.validUpto ? new Date(item.validUpto).toLocaleDateString() : '-',
  }));

  // Define filter metadata for export
  const filterMetadata = [
    { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    { 'Filter Applied': 'Sub-division', Value: filters.subDivision === 'all' ? 'All Sub-divisions' : getSubDivisionName(filters.district, filters.subDivision) },
    { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
    { 'Filter Applied': 'Search Term', Value: filters.search || 'None' },
  ];

  return (
    <div>
      <ReportFilters
        userRole={userRole}
        onFilterChange={handleFilterChange}
        showDistrict={true}
        searchText="Search by firm"
        data={exportData}
        columns={columns}
        fileName="LicenseListReport"
        filterMetadata={filterMetadata}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>List of Licenses CSLs & DSLs</span>
            <span className="text-sm font-normal bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
              Total: {filteredData.length} Licenses
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Sl No</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Sub-division</TableHead>
                  <TableHead>Mandal</TableHead>
                  <TableHead>Name of the firm</TableHead>
                  <TableHead>License number</TableHead>
                  <TableHead>Issue date</TableHead>
                  <TableHead>Valid upto</TableHead>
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
                    <TableRow
                      key={item.licenseNumber}
                      onClick={() => handleRowClick(item.licenseNumber, item.id)}
                      className="cursor-pointer"
                    >
                      <TableCell>{item.sno}</TableCell>
                      <TableCell>{getDistrictName(item.district) ?? item.district}</TableCell>
                      <TableCell>{getSubDivisionName(item.district, item.subDivision) ?? item.subDivision}</TableCell>
                      <TableCell>{getMandalName(item.district, item.mandal) ?? item.mandal}</TableCell>
                      <TableCell>{item.firmName}</TableCell>
                      <TableCell>{item.licenseNumber}</TableCell>
                      <TableCell>
                        {item.issueDate ? new Date(item.issueDate).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        {item.validUpto ? new Date(item.validUpto).toLocaleDateString() : '-'}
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

      {licenseDocModal && (
        <LicenseDoc
          isOpen={licenseDocModal}
          onClose={() => {
            setLicenseDocModal(false);
            setPreviewUrl(null);
            setSelectedLicenseId(null);
          }}
          fileName={previewUrl || ''}
        />
      )}
    </div>
  );
}