'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedRetailLicenses } from '@/actions/misReports/fertilizersMISReports';
import { getMandalName, getDistrictName, getSubDivisionName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';

interface FertilizerRetailData {
    sno: number;
    district: string;
    division: string;
    mandal: string;
    privateOutlets: number;
    societies: number;
    rsks: number;
    fpos: number;
    total: number;
}

interface FertilizerRetailReportProps {
    userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function FertilizerRetailReport({ userRole }: FertilizerRetailReportProps) {
    const [data, setData] = useState<FertilizerRetailData[]>([]);
    const [filteredData, setFilteredData] = useState<FertilizerRetailData[]>([]);
    const [isLoading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [filters, setFilters] = useState({ district: 'all', division: 'all', mandal: 'all' });

    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await getGroupedRetailLicenses();
                console.log('Raw result:', result);

                let sno = 1;
                const flattened: FertilizerRetailData[] = [];

                for (const district in result) {
                    for (const division in result[district]) {
                        for (const mandal in result[district][division]) {
                            const lic = result[district][division][mandal];

                            const privateOutlets = lic.PRIVATE_RETAIL || 0;
                            const societies = lic.CO_OPERATIVE_SOCIETY || 0;
                            const fpos = lic.FARMER_PRODUCER_ORGANIZATIONS || 0;
                            const rsks = lic.RSK || 0;
                            const total = privateOutlets + societies + fpos + rsks;

                            flattened.push({
                                sno: sno++,
                                district,
                                division,
                                mandal,
                                privateOutlets,
                                societies,
                                rsks,
                                fpos,
                                total,
                            });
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
        setFilters(newFilters);
        let filtered = data;

        if (newFilters.district && newFilters.district !== 'all') {
            const district = districts.find((d) => d.code === newFilters.district);
            if (district) {
                filtered = filtered.filter((item) => item.district === district.code);
            }
        }

        if (newFilters.division && newFilters.division !== 'all') {
            const division = districts.flatMap((d) => d.subdivisions).find((s) => s.code === newFilters.division);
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

        setFilteredData(filtered);
    };

    const totals = filteredData.reduce(
        (acc, item) => ({
            privateOutlets: acc.privateOutlets + item.privateOutlets,
            societies: acc.societies + item.societies,
            rsks: acc.rsks + item.rsks,
            fpos: acc.fpos + item.fpos,
            total: acc.total + item.total,
        }),
        { privateOutlets: 0, societies: 0, rsks: 0, fpos: 0, total: 0 }
    );

    // Define columns for export
    const columns = [
        { key: 'sno', label: 'S.No' },
        { key: 'district', label: 'Name of the District' },
        { key: 'division', label: 'Division' },
        { key: 'mandal', label: 'Mandal' },
        { key: 'privateOutlets', label: 'Private outlets' },
        { key: 'societies', label: 'Societies (PACS / DCMS)' },
        { key: 'rsks', label: 'RSKs' },
        { key: 'fpos', label: 'FPOs' },
        { key: 'total', label: 'Total' },
    ];

    // Prepare export data with human-readable names
    const exportData = filteredData.map((item) => ({
        sno: item.sno,
        district: getDistrictName(item.district),
        division: getSubDivisionName(item.district, item.division),
        mandal: getMandalName(item.district, item.mandal),
        privateOutlets: item.privateOutlets,
        societies: item.societies,
        rsks: item.rsks,
        fpos: item.fpos,
        total: item.total,
    }));

    // Define filter metadata for export
    const filterMetadata = [
        { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
        {
            'Filter Applied': 'Division',
            Value: filters.division === 'all' ? 'All Divisions' : getSubDivisionName(filters.district, filters.division),
        },
        {
            'Filter Applied': 'Mandal',
            Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal),
        },
    ];

    return (
        <div>
            <ReportFilters
                userRole={userRole}
                onFilterChange={handleFilterChange}
                showDistrict={true}
                data={exportData}
                columns={columns}
                fileName="FertilizerRetailReport"
                filterMetadata={filterMetadata}
            />
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Details of Retail Licenses</span>
                        <span className="text-sm font-normal bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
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
                                    <TableHead>Name of the District</TableHead>
                                    <TableHead>Division</TableHead>
                                    <TableHead>Mandal</TableHead>
                                    <TableHead className="text-center">Private outlets</TableHead>
                                    <TableHead className="text-center">Societies (PACS / DCMS)</TableHead>
                                    <TableHead className="text-center">RSKs</TableHead>
                                    <TableHead className="text-center">FPOs</TableHead>
                                    <TableHead className="text-center">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                            Loading...
                                        </TableCell>
                                    </TableRow>
                                ) : currentRows.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                            No data found matching the selected filters
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    currentRows.map((item) => (
                                        <TableRow key={item.sno}>
                                            <TableCell className="font-medium">{item.sno}</TableCell>
                                            <TableCell>{getDistrictName(item.district)}</TableCell>
                                            <TableCell>{getSubDivisionName(item.district, item.division)}</TableCell>
                                            <TableCell>{getMandalName(item.district, item.mandal)}</TableCell>
                                            <TableCell className="text-center">{item.privateOutlets}</TableCell>
                                            <TableCell className="text-center">{item.societies}</TableCell>
                                            <TableCell className="text-center">{item.rsks}</TableCell>
                                            <TableCell className="text-center">{item.fpos}</TableCell>
                                            <TableCell className="text-center font-semibold">{item.total}</TableCell>
                                        </TableRow>
                                    ))
                                )}
                                {filteredData.length > 0 && (
                                    <TableRow className="bg-orange-50 font-semibold">
                                        <TableCell colSpan={4} className="text-right">
                                            Total:
                                        </TableCell>
                                        <TableCell className="text-center">{totals.privateOutlets}</TableCell>
                                        <TableCell className="text-center">{totals.societies}</TableCell>
                                        <TableCell className="text-center">{totals.rsks}</TableCell>
                                        <TableCell className="text-center">{totals.fpos}</TableCell>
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
