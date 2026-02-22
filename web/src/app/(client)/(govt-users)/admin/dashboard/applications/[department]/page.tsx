'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Department, ApplicationDetail } from '../../../../../../../actions/dashboard/types';
import { getApplicationDetails } from '../../../../../../../actions/dashboard/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search, Download, ArrowLeft, Loader2, Eye, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getDistrictName } from '@/components/utils/helpers';
import * as XLSX from 'xlsx';
import { districtLicenseCodes } from '@/sharedlocations/districtLicenseCodes.json';
import { useSession } from 'next-auth/react';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { FaSort, FaSortUp, FaSortDown, FaCog } from 'react-icons/fa';
import { RxCross2 } from 'react-icons/rx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'APPROVED':
            return 'text-green-800';
        case 'IN_PROGRESS':
            return 'text-yellow-800';
        case 'REJECTED':
            return 'text-red-800';
        case 'RETURNED':
            return 'text-purple-800';
        default:
            return 'text-gray-800';
    }
};

const getDepartmentTitle = (dept: string) => {
    switch (dept.toUpperCase()) {
        case 'SEEDS':
            return 'Seeds';
        case 'FERTILIZERS':
            return 'Fertilizers';
        case 'PESTICIDES':
            return 'Pesticides';
        default:
            return 'All';
    }
};

interface ColumnConfig {
    key: string;
    label: string;
    visible: boolean;
}

export default function ApplicationsPage() {
    const params = useParams();
    const router = useRouter();
    const department = params.department as string;
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [districtFilter, setDistrictFilter] = useState('ALL');
    const [applications, setApplications] = useState<ApplicationDetail[]>([]);
    const [filteredData, setFilteredData] = useState<ApplicationDetail[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>({
        referenceNo: true,
        companyName: true,
        productName: true,
        category: true,
        status: true,
        officer: true,
        district: true,
        daysInProcess: true,
        applicationDate: true,
        lastUpdated: true,
    });

    const columns: ColumnConfig[] = useMemo(
        () => [
            { key: 'referenceNo', label: 'Application ID', visible: columnVisibility.referenceNo },
            { key: 'companyName', label: 'Company Name', visible: columnVisibility.companyName },
            { key: 'productName', label: 'Form Type', visible: columnVisibility.productName },
            { key: 'category', label: 'Category', visible: columnVisibility.category },
            { key: 'status', label: 'Status', visible: columnVisibility.status },
            { key: 'officer', label: 'Officer', visible: columnVisibility.officer },
            { key: 'district', label: 'District', visible: columnVisibility.district },
            { key: 'daysInProcess', label: 'Days in Process', visible: columnVisibility.daysInProcess },
            { key: 'applicationDate', label: 'Application Date', visible: columnVisibility.applicationDate },
            { key: 'lastUpdated', label: 'Last Updated', visible: columnVisibility.lastUpdated },
        ],
        [columnVisibility]
    );

    const getDepartmentEnum = (dept: string): Department => {
        switch (dept.toUpperCase()) {
            case 'SEEDS':
                return Department.SEEDS;
            case 'FERTILIZERS':
                return Department.FERTILIZERS;
            case 'PESTICIDES':
                return Department.PESTICIDES;
            default:
                return Department.ALL;
        }
    };

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        try {
            const deptEnum = getDepartmentEnum(department);
            const backendStatus =
                statusFilter === 'ALL' ? undefined : statusFilter === 'IN_PROGRESS' ? 'SUBMITTED' : statusFilter;
            const data = await getApplicationDetails(deptEnum, backendStatus as any, undefined, accessToken);

            setApplications(data);
            setTotalItems(data.length);
            setTotalPages(Math.ceil(data.length / itemsPerPage));
            setFilteredData(data.slice(0, itemsPerPage));
        } catch (error) {
            console.error('Error fetching application details:', error);
            setApplications([]);
            setFilteredData([]);
            setTotalItems(0);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [department, statusFilter, itemsPerPage, accessToken]);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedData = useMemo(() => {
        if (!sortKey) return filteredData;

        return [...filteredData].sort((a, b) => {
            let valA: any;
            let valB: any;

            switch (sortKey) {
                case 'referenceNo':
                    valA = a.referenceNo || '';
                    valB = b.referenceNo || '';
                    break;
                case 'companyName':
                    valA = a.companyName || '';
                    valB = b.companyName || '';
                    break;
                case 'productName':
                    valA = a.productName || '';
                    valB = b.productName || '';
                    break;
                case 'category':
                    valA = a.category || '';
                    valB = b.category || '';
                    break;
                case 'status':
                    valA = a.status || '';
                    valB = b.status || '';
                    break;
                case 'officer':
                    valA = a.officer || '';
                    valB = b.officer || '';
                    break;
                case 'district':
                    valA = getDistrictName(a.district) || '';
                    valB = getDistrictName(b.district) || '';
                    break;
                case 'daysInProcess':
                    valA = a.daysInProcess || 0;
                    valB = b.daysInProcess || 0;
                    return sortAsc ? valA - valB : valB - valA;
                case 'applicationDate':
                    valA = new Date(a.applicationDate || '1970-01-01');
                    valB = new Date(b.applicationDate || '1970-01-01');
                    return sortAsc ? valA.getTime() - valB.getTime() : valB.getTime() - valA.getTime();
                case 'lastUpdated':
                    valA = new Date(a.lastUpdated || '1970-01-01');
                    valB = new Date(b.lastUpdated || '1970-01-01');
                    return sortAsc ? valA.getTime() - valB.getTime() : valB.getTime() - valA.getTime();
                default:
                    valA = '';
                    valB = '';
            }

            return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
    }, [filteredData, sortKey, sortAsc]);

    useEffect(() => {
        let tempData = applications;

        if (districtFilter !== 'ALL') {
            tempData = tempData.filter((app) => getDistrictName(app.district) === districtFilter);
        }

        if (searchTerm.length >= 2) {
            tempData = tempData.filter((app) =>
                columns
                    .filter((col) => col.visible)
                    .some((col) => {
                        const value = (() => {
                            switch (col.key) {
                                case 'referenceNo':
                                    return app.referenceNo || '';
                                case 'companyName':
                                    return app.companyName || '';
                                case 'productName':
                                    return app.productName || '';
                                case 'category':
                                    return app.category || '';
                                case 'status':
                                    return app.status === 'SUBMITTED' ? 'In Progress' : app.status.replace('_', ' ');
                                case 'officer':
                                    return app.officer || '';
                                case 'district':
                                    return getDistrictName(app.district) || '';
                                case 'daysInProcess':
                                    return app.daysInProcess?.toString() || '';
                                case 'applicationDate':
                                    return app.applicationDate || '';
                                case 'lastUpdated':
                                    return app.lastUpdated || '';
                                default:
                                    return '';
                            }
                        })();
                        return value.toLowerCase().includes(searchTerm.toLowerCase());
                    })
            );
        }

        setTotalItems(tempData.length);
        setTotalPages(Math.ceil(tempData.length / itemsPerPage));
        const startIndex = (page - 1) * itemsPerPage;
        setFilteredData(tempData.slice(startIndex, startIndex + itemsPerPage));
    }, [applications, districtFilter, searchTerm, page, itemsPerPage, columns]);

    const handleCheckboxChange = (id: string) => {
        setSelectedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    };

    const handleUnselectAll = () => {
        setSelectedItems([]);
    };

    const handlePrevious = () => {
        if (page > 1) {
            setPage((prev) => prev - 1);
        }
    };

    const handleNext = () => {
        if (page < totalPages) {
            setPage((prev) => prev + 1);
        }
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setItemsPerPage(Number(e.target.value));
        setPage(1);
    };

    const handleViewDetails = (applicationId: string) => {
        router.push(`/admin/dashboard/application-details/${applicationId}`);
    };

    const exportToExcel = () => {
        const exportData =
            selectedItems.length > 0
                ? filteredData
                      .filter((app) => selectedItems.includes(app.id))
                      .map((app) => ({
                          'Application ID': app.referenceNo,
                          'Company Name': app.companyName,
                          'Form Type': app.productName,
                          Category: app.category,
                          Status: app.status.replace('_', ' '),
                          Officer: app.officer,
                          District: getDistrictName(app.district),
                          'Days in Process': app.daysInProcess,
                          'Application Date': app.applicationDate,
                          'Last Updated': app.lastUpdated,
                      }))
                : filteredData.map((app) => ({
                      'Application ID': app.referenceNo,
                      'Company Name': app.companyName,
                      'Form Type': app.productName,
                      Category: app.category,
                      Status: app.status.replace('_', ' '),
                      Officer: app.officer,
                      District: getDistrictName(app.district),
                      'Days in Process': app.daysInProcess,
                      'Application Date': app.applicationDate,
                      'Last Updated': app.lastUpdated,
                  }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');
        XLSX.writeFile(workbook, `${getDepartmentTitle(department)}_Applications_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handleColumnToggle = (key: string) => {
        setColumnVisibility((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleResetColumns = () => {
        setColumnVisibility({
            referenceNo: true,
            companyName: true,
            productName: true,
            category: true,
            status: true,
            officer: true,
            district: true,
            daysInProcess: true,
            applicationDate: true,
            lastUpdated: true,
        });
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        let startPage = Math.max(1, page - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(
                <Button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`mx-1 px-3 py-1 rounded ${page === i ? 'bg-[#008F83] text-white' : 'bg-white text-black border'}`}
                    disabled={page === i}
                >
                    {i}
                </Button>
            );
        }

        return pageNumbers;
    };

    const districts = ['ALL', ...districtLicenseCodes.map((d) => d.district)];
    const statuses = ['ALL', 'APPROVED', 'IN_PROGRESS', 'REJECTED', 'RETURNED'];

    return (
        <div className="mt-20">
            <Card style={{ backgroundColor: '#ffffff' }}>
                <CardHeader>
                   <div className='flex grid grid-cols-2'>
                     <div className="flex items-center justify-start">
                        <Button variant="ghost" size="sm" onClick={() => router.back()} className="flex items-center">
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </Button>
                        <span className='justify-start font-semibold'>{getDepartmentTitle(department)} Applications Details</span>
                      
                    </div>
                     <div className='flex justify-end'>
                          {(statusFilter !== 'ALL' || districtFilter !== 'ALL' || searchTerm.length >= 2) && (
                             
                                 
                                        <Button
                                            className="bg-[#008F83] text-white"
                                            onClick={() => {
                                                setStatusFilter('ALL');
                                                setDistrictFilter('ALL');
                                                setSearchTerm('');
                                                setPage(1);
                                            }}
                                        >
                                            Clear Filters
                                        </Button>
                                
                            )}
                          <Badge variant="default" className="text-sm">
                            {filteredData.length} applications
                        </Badge>

                    </div>
                   </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="flex items-center space-x-2">
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span>Loading application details...</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Filters and Selected Items */}
                            {selectedItems.length > 0 && (
                                <div className="w-full p-4 bg-[#EBFFFD] flex justify-between items-end mb-4 mt-4 rounded-[10px]">
                                    <div className="flex items-center">
                                        <span className="text-[#2F4859] flex items-center">
                                            <RxCross2 onClick={handleUnselectAll} className="cursor-pointer mr-2" />
                                            {selectedItems.length} selected
                                        </span>
                                    </div>
                                    <div>
                                        <Button className="bg-[#008F83] text-white" onClick={exportToExcel}>
                                            Export
                                        </Button>
                                    </div>
                                </div>
                            )}
                          

                            {/* Filters */}
                            <div className="flex flex-wrap gap-4 mb-6">
                                <div className="flex items-center space-x-2">
                                    <Search className="w-4 h-4 text-gray-500" />
                                    <Input
                                        placeholder="Search applications (2+ chars)..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-64 h-10"
                                    />
                                </div>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-40 h-10">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white">
                                        {statuses.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {status === 'ALL' ? 'All Status' : status.replace('_', ' ')}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={districtFilter} onValueChange={setDistrictFilter}>
                                    <SelectTrigger className="w-40 h-10">
                                        <SelectValue placeholder="District" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {districts.map((district) => (
                                            <SelectItem key={district} value={district}>
                                                {district === 'ALL' ? 'All Districts' : district}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Table */}
                            <div className="overflow-auto rounded-[10px] w-full">
                                <Table className="w-full min-w-[1200px]">
                                    <TableHeader className="bg-[#008F83] text-white text-xs">
                                        <TableRow>
                                            <TableHead className="p-2 w-[50px]">
                                                <Checkbox
                                                    checked={
                                                        filteredData.length > 0 &&
                                                        filteredData.every((app) => selectedItems.includes(app.id))
                                                    }
                                                    onCheckedChange={() => {
                                                        if (filteredData.every((app) => selectedItems.includes(app.id))) {
                                                            setSelectedItems((prev) =>
                                                                prev.filter((id) => !filteredData.some((app) => app.id === id))
                                                            );
                                                        } else {
                                                            setSelectedItems((prev) => [
                                                                ...prev,
                                                                ...filteredData
                                                                    .filter((app) => !prev.includes(app.id))
                                                                    .map((app) => app.id),
                                                            ]);
                                                        }
                                                    }}
                                                />
                                            </TableHead>
                                            {columns.map((column) =>
                                                column.visible ? (
                                                    <TableHead
                                                        key={column.key}
                                                        onClick={() => handleSort(column.key)}
                                                        className="cursor-pointer p-2 whitespace-nowrap"
                                                    >
                                                        <div className="flex items-center gap-1">
                                                            {column.label}
                                                            {sortKey === column.key ? (
                                                                sortAsc ? (
                                                                    <FaSortUp size={20} />
                                                                ) : (
                                                                    <FaSortDown size={20} />
                                                                )
                                                            ) : (
                                                                <FaSort size={20} />
                                                            )}
                                                        </div>
                                                    </TableHead>
                                                ) : null
                                            )}
                                            <TableHead className="p-2 whitespace-nowrap">Actions</TableHead>
                                            <TableHead className="p-2 whitespace-nowrap">
                                                <FaCog className="cursor-pointer" onClick={() => setIsColumnModalOpen(true)} />
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody className='text-xs'>
                                        {filteredData.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={columns.filter((col) => col.visible).length + 2}
                                                    className="text-center"
                                                >
                                                    No applications found matching the current filters.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredData.map((app, index) => (
                                                <TableRow key={app.id} className="hover:bg-gray-100">
                                                    <TableCell className="p-2">
                                                        <Checkbox
                                                            checked={selectedItems.includes(app.id)}
                                                            onCheckedChange={() => handleCheckboxChange(app.id)}
                                                        />
                                                    </TableCell>
                                                    {columns.map((column) =>
                                                        column.visible ? (
                                                            <TableCell
                                                                key={column.key}
                                                                className="p-2 whitespace-nowrap justify-center items-center"
                                                            >
                                                                {column.key === 'referenceNo' && (
                                                                    <span className="font-medium text-blue-600">
                                                                        {app.referenceNo}
                                                                    </span>
                                                                )}
                                                                {column.key === 'companyName' && (
                                                                    <span className="text-gray-900">{app.companyName}</span>
                                                                )}
                                                                {column.key === 'productName' && (
                                                                    <span className="text-gray-900">{app.productName}</span>
                                                                )}
                                                                {column.key === 'category' && (
                                                                    <span className="text-gray-600">{app.category}</span>
                                                                )}
                                                                {column.key === 'status' && (
                                                                    <span
                                                                        className={getStatusColor(
                                                                            app.status === 'SUBMITTED'
                                                                                ? 'IN_PROGRESS'
                                                                                : app.status
                                                                        )}
                                                                    >
                                                                        {app.status === 'SUBMITTED'
                                                                            ? 'In Progress'
                                                                            : app.status
                                                                                  .replace(/_/g, ' ')
                                                                                  .toLowerCase()
                                                                                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                                                                    </span>
                                                                )}
                                                                {column.key === 'officer' && (
                                                                    <span className="text-gray-900">{app.officer}</span>
                                                                )}
                                                                {column.key === 'district' && (
                                                                    <span className="text-gray-600">
                                                                        {getDistrictName(app.district)}
                                                                    </span>
                                                                )}
                                                                {column.key === 'daysInProcess' && (
                                                                    <span
                                                                        className={`font-medium ${
                                                                            app.daysInProcess > 30
                                                                                ? 'text-red-600'
                                                                                : app.daysInProcess > 15
                                                                                  ? 'text-yellow-600'
                                                                                  : 'text-green-600'
                                                                        }`}
                                                                    >
                                                                        {app.daysInProcess}
                                                                    </span>
                                                                )}
                                                                {column.key === 'applicationDate' && (
                                                                    <span className="text-gray-600">{app.applicationDate}</span>
                                                                )}
                                                                {column.key === 'lastUpdated' && (
                                                                    <span className="text-gray-600">{app.lastUpdated}</span>
                                                                )}
                                                            </TableCell>
                                                        ) : null
                                                    )}
                                                    <TableCell className="p-4 whitespace-nowrap">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleViewDetails(app.id)}
                                                            className="hover:bg-blue-50"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {totalItems > 0 && (
                                <div className="flex justify-between items-center mt-4 p-2 border-t border-gray-200">
                                    <div className="text-sm">
                                        Showing {Math.min((page - 1) * itemsPerPage + 1, totalItems)} to{' '}
                                        {Math.min(page * itemsPerPage, totalItems)} of {totalItems} entries
                                        <select
                                            value={itemsPerPage}
                                            onChange={handleItemsPerPageChange}
                                            className="ml-2 p-1 border rounded"
                                        >
                                            <option value={10}>10</option>
                                            <option value={20}>20</option>
                                            <option value={30}>30</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Button
                                            onClick={handlePrevious}
                                            disabled={page === 1 || loading}
                                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                                        >
                                            <ArrowLeft />
                                        </Button>
                                        {renderPageNumbers()}
                                        <Button
                                            onClick={handleNext}
                                            disabled={page === totalPages || loading}
                                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 flex justify-end items-center text-sm text-gray-600">
                                <span>• Last updated: {new Date().toLocaleTimeString()}</span>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Column Management Dialog */}
            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Manage Columns</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        {columns.map((column) => (
                            <div key={column.key} className="flex items-center space-x-2 mb-2">
                                <Checkbox
                                    checked={columnVisibility[column.key]}
                                    onCheckedChange={() => handleColumnToggle(column.key)}
                                />
                                <span>{column.label}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-end gap-6">
                        <Button onClick={handleResetColumns}>Reset</Button>
                        <Button onClick={() => setIsColumnModalOpen(false)}>Done</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}