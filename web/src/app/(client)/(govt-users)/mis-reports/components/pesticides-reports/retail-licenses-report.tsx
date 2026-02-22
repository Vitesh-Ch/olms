'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedPesticidesRetailTotalLicenses } from '@/actions/misReports/pesticidesMISReports';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface RetailLicensesData {
    sno: number;
    district: string;
    division: string;
    mandal: string;
    firmNames: string[];
    privateOutlets: number;
    total: number;
}

interface RetailLicensesReportProps {
    userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function RetailLicensesReport({ userRole }: RetailLicensesReportProps) {
    const [data, setRetailLicensesData] = useState<RetailLicensesData[]>([]);
    const [filteredData, setFilteredData] = useState<RetailLicensesData[]>([]);
    const [isLoading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);
    const [filters, setFilters] = useState({ district: 'all', mandal: 'all' }); 

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await getGroupedPesticidesRetailTotalLicenses();
                console.log('Raw result:', result);

                let sno = 1;
                const flattened: RetailLicensesData[] = [];

                for (const district in result) {
                    for (const division in result[district]) {
                        for (const mandal in result[district][division]) {
                            const entry = result[district][division][mandal];

                            flattened.push({
                                sno: sno++,
                                district,
                                division,
                                mandal,
                                firmNames: entry.firmNames,
                                privateOutlets: entry.totalLicenseCount, // treating license count as private outlets
                                total: entry.totalLicenseCount,
                            });
                        }
                    }
                }

                setRetailLicensesData(flattened);
                setFilteredData(flattened);
            } catch (error) {
                console.error('Error fetching license list data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleFilterChange = (filters: any) => {
        let filtered = data;

    if (filters.district && filters.district !== "all") {
      const district = districts.find((d) => d.code === filters.district);
      if (district) {
        filtered = filtered.filter((item) => item.district === district.code);
      }
    }


    if (filters.mandal && filters.mandal !== "all") {
      const mandal = districts
        .flatMap((d) => d.subdivisions)
        .flatMap((s) => s.mandals)
        .find((m) => m.code === filters.mandal);
      if (mandal) {
        filtered = filtered.filter((item) => item.mandal === mandal.code);
      }
    }

        setFilteredData(filtered);
    };

    const totals = filteredData.reduce(
        (acc, item) => ({
            privateOutlets: acc.privateOutlets + item.privateOutlets,
            total: acc.total + item.total,
        }),
        { privateOutlets: 0,total: 0 }
    );

        const columns = [
        { key: 'sno', label: 'Sl No' },
        { key: 'district', label: 'District' },
        { key: 'division', label: 'Division' },
        { key: 'mandal', label: 'Mandal' },
        { key: 'firmNames', label: 'Firm Names' },
        { key: 'privateOutlets', label: 'Private Outlets' },
        { key: 'total', label: 'Total' },
    ];

    // Prepare export data with human-readable district and mandal names
    const exportData = filteredData.map((item) => ({
        sno: item.sno,
        district: getDistrictName(item.district),
        division: item.division, // Assuming division is already human-readable or needs a similar helper
        mandal: getMandalName(item.district, item.mandal),
        firmNames: item.firmNames.join(', '),
        privateOutlets: item.privateOutlets,
        total: item.total,
    }));

    // Define filter metadata for export
    const filterMetadata = [
        { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
    ];

    return (
        <div>
            <ReportFilters userRole={userRole} onFilterChange={handleFilterChange} showDistrict={true}
                data={exportData}
                columns={columns}
                fileName="RetailLicensesReport"
                filterMetadata={filterMetadata}/>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Details of Pesticides Retail Licenses</span>
                        <span className="text-sm font-normal bg-green-100 text-green-800 px-3 py-1 rounded-full">
                            Total: {totals.total} Retail Licenses
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">S.No</TableHead>
                                    <TableHead>District</TableHead>
                                    <TableHead>Mandal</TableHead>
                                    <TableHead>Firm Names</TableHead>
                                    <TableHead className="text-center">Private outlets</TableHead>
                                    <TableHead className="text-center">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentRows.map((item) => (
                                    <TableRow key={item.sno}>
                                        <TableCell>{item.sno}</TableCell>
                                        <TableCell>{getDistrictName(item.district)}</TableCell>
                                        <TableCell>{getMandalName(item.district,item.mandal)}</TableCell>
                                        <TableCell>
                                            {item.firmNames.join(', ')} {/* show firms as comma-separated */}
                                        </TableCell>
                                        <TableCell className="text-center">{item.privateOutlets}</TableCell>
                                        <TableCell className="text-center font-semibold">{item.total}</TableCell>
                                    </TableRow>
                                ))}
                                {filteredData.length > 0 && (
                                    <TableRow className="bg-green-50 font-semibold">
                                        <TableCell colSpan={4} className="text-right">
                                            Total:
                                        </TableCell>
                                        <TableCell className="text-center">{totals.privateOutlets}</TableCell>
                                        <TableCell className="text-center">{totals.total}</TableCell>
                                    </TableRow>
                                )}
                                {filteredData.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                            No data found matching the selected filters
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
