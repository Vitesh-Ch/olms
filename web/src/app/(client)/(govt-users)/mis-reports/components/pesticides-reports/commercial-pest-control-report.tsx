'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ReportFilters } from '../common/report-filters';
import { Pagination } from '@/components/pagination';
import { getGroupedPCOLicenses } from '@/actions/misReports/pesticidesMISReports';
import { getDistrictName, getMandalName } from '@/components/utils/helpers';
import { districts } from '@/sharedlocations/districts-SubDivisions.json';
import React from 'react';

interface CommercialPestControlData {
    sno: number;
    companyName: string;
    district: string;
    mandal: string;
    alpOperations: number;
    mbrOperations: number;
    bothOperations: number;
    totalPCOLicenses: number;
}

interface CommercialPestControlReportProps {
    userRole: 'admin' | 'super-admin' | 'dept-head';
}

export function CommercialPestControlReport({ userRole }: CommercialPestControlReportProps) {
    const [data, setData] = useState<CommercialPestControlData[]>([]);
    const [filteredData, setFilteredData] = useState<CommercialPestControlData[]>([]);
    const [isLoading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [filters, setFilters] = useState({ district: 'all', mandal: 'all', company: '' });

    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const result = await getGroupedPCOLicenses();
                console.log('Raw result:', result);

                let sno = 1;
                const flattened: CommercialPestControlData[] = [];

                for (const district in result) {
                    for (const mandal in result[district]) {
                        const mandalData = result[district][mandal];

                        for (const company in mandalData.companies) {
                            const comp = mandalData.companies[company];

                            flattened.push({
                                sno: sno++,
                                companyName: company,
                                district,
                                mandal,
                                alpOperations: comp.aluminiumPhosphineCount,
                                mbrOperations: comp.methylBromideCount,
                                bothOperations: comp.bothMethylBromideAndAluminiumPhosphineCount,
                                totalPCOLicenses:
                                    comp.aluminiumPhosphineCount +
                                    comp.methylBromideCount +
                                    comp.bothMethylBromideAndAluminiumPhosphineCount,
                            });
                        }
                    }
                }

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

        if (newFilters.company) {
            filtered = filtered.filter((item) =>
                item.companyName.toLowerCase().includes(newFilters.company.toLowerCase())
            );
        }

        setFilteredData(filtered);
    };

    const totals = filteredData.reduce(
        (acc, item) => ({
            alpOperations: acc.alpOperations + item.alpOperations,
            mbrOperations: acc.mbrOperations + item.mbrOperations,
            bothOperations: acc.bothOperations + item.bothOperations,
            totalPCOLicenses: acc.totalPCOLicenses + item.totalPCOLicenses,
        }),
        { alpOperations: 0, mbrOperations: 0, bothOperations: 0, totalPCOLicenses: 0 }
    );

    function calculateMandalTotals(rows: CommercialPestControlData[], mandal: string, district: string) {
        const filtered = rows.filter((r) => r.mandal === mandal && r.district === district);
        return filtered.reduce(
            (acc, item) => ({
                alpOperations: acc.alpOperations + item.alpOperations,
                mbrOperations: acc.mbrOperations + item.mbrOperations,
                bothOperations: acc.bothOperations + item.bothOperations,
                totalPCOLicenses: acc.totalPCOLicenses + item.totalPCOLicenses,
            }),
            { alpOperations: 0, mbrOperations: 0, bothOperations: 0, totalPCOLicenses: 0 }
        );
    }

    function calculateDistrictTotals(rows: CommercialPestControlData[], district: string) {
        const filtered = rows.filter((r) => r.district === district);
        return filtered.reduce(
            (acc, item) => ({
                alpOperations: acc.alpOperations + item.alpOperations,
                mbrOperations: acc.mbrOperations + item.mbrOperations,
                bothOperations: acc.bothOperations + item.bothOperations,
                totalPCOLicenses: acc.totalPCOLicenses + item.totalPCOLicenses,
            }),
            { alpOperations: 0, mbrOperations: 0, bothOperations: 0, totalPCOLicenses: 0 }
        );
    }

    const columns = [
        { key: 'sno', label: 'Sl No' },
        { key: 'companyName', label: 'Name of the Company' },
        { key: 'district', label: 'District' },
        { key: 'mandal', label: 'Mandal' },
        { key: 'alpOperations', label: 'ALP (Aluminum Phosphide) Operations' },
        { key: 'mbrOperations', label: 'MBR (Methyl Bromide) Operations' },
        { key: 'bothOperations', label: 'Both ALP & MBR Operations' },
        { key: 'totalPCOLicenses', label: 'Total Number of PCO Licenses' },
    ];

    const exportData = filteredData.map((item) => ({
        sno: item.sno,
        companyName: item.companyName,
        district: getDistrictName(item.district),
        mandal: getMandalName(item.district, item.mandal),
        alpOperations: item.alpOperations,
        mbrOperations: item.mbrOperations,
        bothOperations: item.bothOperations,
        totalPCOLicenses: item.totalPCOLicenses,
    }));

    const filterMetadata = [
        { 'Filter Applied': 'District', Value: filters.district === 'all' ? 'All Districts' : getDistrictName(filters.district) },
        { 'Filter Applied': 'Mandal', Value: filters.mandal === 'all' ? 'All Mandals' : getMandalName(filters.district, filters.mandal) },
        { 'Filter Applied': 'Company', Value: filters.company || 'None' },
    ];

    return (
        <div>
            <ReportFilters
                userRole={userRole}
                onFilterChange={handleFilterChange}
                showDistrict={true}
                showMandals={true}
                data={exportData}
                columns={columns}
                fileName="CommercialPestControlReport"
                filterMetadata={filterMetadata}
            />

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Commercial Pest Control Operations (Fumigation)</span>
                        <span className="text-sm font-normal bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
                            Total: {totals.totalPCOLicenses} PCO Licenses
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16">S.No</TableHead>
                                    <TableHead>Name of the Company</TableHead>
                                    <TableHead>District</TableHead>
                                    <TableHead>Mandal</TableHead>
                                    <TableHead className="text-center">ALP (Aluminum Phosphide) Operations</TableHead>
                                    <TableHead className="text-center">MBR (Methyl Bromide) Operations</TableHead>
                                    <TableHead className="text-center">Both, ALP&MBR Operations</TableHead>
                                    <TableHead className="text-center">Total Number of PCO (Fumigation) Licenses</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {[...new Set(filteredData.map((r) => r.district))].map((district) => (
                                    <React.Fragment key={district}>
                                        <TableRow key={`district-${district}`} className="bg-gray-100 font-bold">
                                            <TableCell colSpan={8}>District: {getDistrictName(district)}</TableCell>
                                        </TableRow>

                                        {[
                                            ...new Set(filteredData.filter((r) => r.district === district).map((r) => r.mandal)),
                                        ].map((mandal) => (
                                            <React.Fragment key={`${district}-${mandal}`}>
                                                <TableRow
                                                    key={`mandal-${district}-${mandal}`}
                                                    className="bg-gray-50 font-semibold"
                                                >
                                                    <TableCell colSpan={8} className="pl-8">
                                                        Mandal: {getMandalName(district, mandal)}
                                                    </TableCell>
                                                </TableRow>

                                                {filteredData
                                                    .filter((r) => r.district === district && r.mandal === mandal)
                                                    .map((item) => (
                                                        <TableRow key={`company-${item.sno}`}>
                                                            <TableCell>{item.sno}</TableCell>
                                                            <TableCell>{item.companyName}</TableCell>
                                                            <TableCell>{getDistrictName(district)}</TableCell>
                                                            <TableCell>{getMandalName(district, mandal)}</TableCell>
                                                            <TableCell className="text-center">{item.alpOperations}</TableCell>
                                                            <TableCell className="text-center">{item.mbrOperations}</TableCell>
                                                            <TableCell className="text-center">{item.bothOperations}</TableCell>
                                                            <TableCell className="text-center">{item.totalPCOLicenses}</TableCell>
                                                        </TableRow>
                                                    ))}

                                                {(() => {
                                                    const totals = calculateMandalTotals(filteredData, mandal, district);
                                                    return (
                                                        <TableRow
                                                            key={`mandal-total-${district}-${mandal}`}
                                                            className="bg-orange-50 font-semibold"
                                                        >
                                                            <TableCell colSpan={4} className="text-right">
                                                                Mandal Total:
                                                            </TableCell>
                                                            <TableCell className="text-center">{totals.alpOperations}</TableCell>
                                                            <TableCell className="text-center">{totals.mbrOperations}</TableCell>
                                                            <TableCell className="text-center">{totals.bothOperations}</TableCell>
                                                            <TableCell className="text-center">
                                                                {totals.totalPCOLicenses}
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })()}
                                            </React.Fragment>
                                        ))}

                                        {(() => {
                                            const totals = calculateDistrictTotals(filteredData, district);
                                            return (
                                                <TableRow key={`district-total-${district}`} className="bg-green-50 font-bold">
                                                    <TableCell colSpan={4} className="text-right">
                                                        District Total:
                                                    </TableCell>
                                                    <TableCell className="text-center">{totals.alpOperations}</TableCell>
                                                    <TableCell className="text-center">{totals.mbrOperations}</TableCell>
                                                    <TableCell className="text-center">{totals.bothOperations}</TableCell>
                                                    <TableCell className="text-center">{totals.totalPCOLicenses}</TableCell>
                                                </TableRow>
                                            );
                                        })()}
                                    </React.Fragment>
                                ))}

                                {filteredData.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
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