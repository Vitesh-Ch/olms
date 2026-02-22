import React, { useEffect, useState, useMemo } from 'react';
import { FaSort, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Staff, Status } from '@/sharedinterfaces/staff/staff.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { getDistrictName, getMandal, getSubDivisionName, toTitle } from '@/components/utils/helpers';

interface StaffTableProps {
    searchTerm: string;
    fetchData: () => Promise<Staff[]>;
    isActive: boolean;
}

const columns = [
    { key: 'empId', label: 'Emp.ID' },
    { key: 'name', label: 'Employee Name', isSortable: true },
    {
        key: 'staffDesignations.designation',
        label: 'Designation',
        isSortable: true,
    },
    {
        key: 'username',
        label: 'User Name',
        isSortable: true,
    },
    {
        key: 'staffDesignations.department',
        label: 'Department',
        isSortable: true,
    },
    {
        key: 'staffDesignations.jurisdiction.districtCode',
        label: 'District',
        isSortable: true,
    },
    {
        key: 'staffDesignations.jurisdiction.divisionCode',
        label: 'Division',
        isSortable: true,
    },
    {
        key: 'staffDesignations.jurisdiction.mandalCode',
        label: 'Mandal',
        isSortable: true,
    },
    {
        key: 'status',
        label: 'Status',
        isSortable: true,
        render: (item: Staff) => (
            <span className={item.status === Status.ACTIVE ? 'text-[#4BBA5C]' : 'text-[#FE6347]'}>
                {item.status === Status.ACTIVE ? 'Active' : 'Inactive'}
            </span>
        ),
    },
    {
        key: 'view',
        label: 'View',
        isSortable: false,
    },
];

export default function StaffTable({ searchTerm, fetchData, isActive }: StaffTableProps) {
    const [staffData, setStaffData] = useState<Staff[]>([]);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const handleApiError = useApiErrorHandler();
    const router = useRouter();

    useEffect(() => {
        // if (!isActive) return;
console.log('Fetching staff data for isActive:', isActive);
        const getData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchData();
                setStaffData(data || []);
                setTotalItems(data?.length || 0);
            } catch (error) {
                handleApiError(error);
                setStaffData([]);
                setTotalItems(0);
            } finally {
                setIsLoading(false);
            }
        };
        getData();
    }, [fetchData, isActive]);

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const filteredData = useMemo(() => {
        const lowerSearch = searchTerm.toLowerCase();
        let result = staffData;

        if (searchTerm) {
            result = staffData.filter((item) =>
                [
                    item.empId?.toLowerCase(),
                    item.name?.toLowerCase(),
                    ...(item.staffDesignations?.map((sd) => sd.designation?.designation?.toLowerCase()) || []),
                    ...(item.staffDesignations?.map((sd) => sd.designation?.department?.toLowerCase()) || []),
                    ...(item.staffDesignations?.map((sd) =>
                        sd.jurisdiction?.districtCode
                            ? getDistrictName(sd.jurisdiction?.districtCode)?.toLowerCase() || 'n/a'
                            : 'n/a'
                    ) || []),
                    ...(item.staffDesignations?.map((sd) =>
                        sd.jurisdiction?.divisionCode
                            ? getSubDivisionName(
                                  sd.jurisdiction?.districtCode ?? '',
                                  sd.jurisdiction?.divisionCode
                              )?.toLowerCase() || 'n/a'
                            : 'n/a'
                    ) || []),
                    ...(item.staffDesignations?.map((sd) =>
                        sd.jurisdiction?.mandalCode
                            ? getMandal(
                                  sd.jurisdiction?.districtCode ?? '',
                                  sd.jurisdiction?.divisionCode ?? '',
                                  sd.jurisdiction?.mandalCode
                              )?.toLowerCase() || 'n/a'
                            : 'n/a'
                    ) || []),
                    item.status?.toLowerCase(),
                ].some((value) => value?.includes(lowerSearch))
            );
        }

        if (sortKey) {
            result = [...result].sort((a, b) => {
                let valA: string = '';
                let valB: string = '';

                switch (sortKey) {
                    case 'empId':
                        valA = a.empId || '';
                        valB = b.empId || '';
                        break;
                    case 'name':
                        valA = a.name || '';
                        valB = b.name || '';
                        break;
                    case 'staffDesignations.designation':
                        valA = a.staffDesignations?.map((sd) => sd.designation?.designation || '').join(', ') || '';
                        valB = b.staffDesignations?.map((sd) => sd.designation?.designation || '').join(', ') || '';
                        break;
                    case 'username':
                        valA = a.username || '';
                        valB = b.username || '';
                        break;
                    case 'staffDesignations.department':
                        valA = a.staffDesignations?.map((sd) => sd.designation?.department || '').join(', ') || '';
                        valB = b.staffDesignations?.map((sd) => sd.designation?.department || '').join(', ') || '';
                        break;
                    case 'staffDesignations.jurisdiction.districtCode':
                        valA =
                            a.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.districtCode ? getDistrictName(sd.jurisdiction.districtCode) : 'N/A'
                                )
                                .join(', ') || '';
                        valB =
                            b.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.districtCode ? getDistrictName(sd.jurisdiction.districtCode) : 'N/A'
                                )
                                .join(', ') || '';
                        break;
                    case 'staffDesignations.jurisdiction.divisionCode':
                        valA =
                            a.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.divisionCode
                                        ? getSubDivisionName(sd.jurisdiction.districtCode ?? '', sd.jurisdiction.divisionCode)
                                        : 'N/A'
                                )
                                .join(', ') || '';
                        valB =
                            b.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.divisionCode
                                        ? getSubDivisionName(sd.jurisdiction.districtCode ?? '', sd.jurisdiction.divisionCode)
                                        : 'N/A'
                                )
                                .join(', ') || '';
                        break;
                    case 'staffDesignations.jurisdiction.mandalCode':
                        valA =
                            a.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.mandalCode
                                        ? getMandal(
                                              sd.jurisdiction.districtCode ?? '',
                                              sd.jurisdiction.divisionCode ?? '',
                                              sd.jurisdiction.mandalCode
                                          )
                                        : 'N/A'
                                )
                                .join(', ') || '';
                        valB =
                            b.staffDesignations
                                ?.map((sd) =>
                                    sd.jurisdiction?.mandalCode
                                        ? getMandal(
                                              sd.jurisdiction.districtCode ?? '',
                                              sd.jurisdiction.divisionCode ?? '',
                                              sd.jurisdiction.mandalCode
                                          )
                                        : 'N/A'
                                )
                                .join(', ') || '';
                        break;
                    case 'status':
                        valA = a.status || '';
                        valB = b.status || '';
                        break;
                }

                return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
            });
        }

        return result;
    }, [staffData, searchTerm, sortKey, sortAsc]);

    const handleView = (item: Staff) => {
        router.push(`/admin/employee/add-edit-employee?id=${item.id}&isEdit=true`);
    };

    const handlePrevious = () => {
        if (page > 1) setPage(page - 1);
    };

    const handleNext = () => {
        if (page < totalPages) setPage(page + 1);
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setItemsPerPage(Number(e.target.value));
        setPage(1);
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

    const getNestedValue = (obj: any, path: string): string => {
        if (path.startsWith('staffDesignations.')) {
            const field = path.split('.')[1];
            if (field === 'designation') {
                return (
                    obj.staffDesignations
                        ?.map((sd: any) => sd.designation?.designation || '')
                        .filter(Boolean)
                        .join(', ') || ''
                );
            } else if (field === 'department') {
                return (
                    obj.staffDesignations
                        ?.map((sd: any) => sd.designation?.department || '')
                        .filter(Boolean)
                        .join(', ') || ''
                );
            } else if (field === 'jurisdiction') {
                const subField = path.split('.')[2];
                const values =
                    obj.staffDesignations
                        ?.map((sd: any) => {
                            if (subField === 'districtCode') {
                                return sd.jurisdiction?.districtCode
                                    ? getDistrictName(sd.jurisdiction.districtCode) || 'N/A'
                                    : 'N/A';
                            } else if (subField === 'divisionCode') {
                                return sd.jurisdiction?.divisionCode
                                    ? toTitle(
                                          getSubDivisionName(sd.jurisdiction.districtCode ?? '', sd.jurisdiction.divisionCode)
                                      ) || 'N/A'
                                    : 'N/A';
                            } else if (subField === 'mandalCode') {
                                return sd.jurisdiction?.mandalCode
                                    ? getMandal(
                                          sd.jurisdiction.districtCode ?? '',
                                          sd.jurisdiction.divisionCode ?? '',
                                          sd.jurisdiction.mandalCode
                                      ) || 'N/A'
                                    : 'N/A';
                            }
                            return '';
                        })
                        .filter(Boolean) || [];
                return [...new Set(values)].join(', ') || '';
            }
        }
        return path.split('.').reduce((current, key) => (current ? current[key] : ''), obj) || '';
    };

    const totalPages = Math.ceil(totalItems / itemsPerPage);

    return (
        <div className="overflow-auto rounded-[10px] w-full">
            <Table className="min-w-full">
                <TableHeader className="bg-[#008F83] text-white justify-center">
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead
                                key={column.key}
                                onClick={() => column.isSortable && handleSort(column.key)}
                                className={`cursor-${column.isSortable ? 'pointer' : 'default'} select-none p-4`}
                            >
                                <div className="flex items-center gap-1">
                                    {column.label}
                                    {column.isSortable && <FaSort size={20} />}
                                </div>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="text-center p-4">
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : filteredData?.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="text-center p-4">
                                No data found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage).map((item, index) => (
                            <TableRow key={index} className="hover:bg-gray-100">
                                {columns.map((column) => (
                                    <TableCell key={column.key} className="pl-4">
                                        {column.key === 'view' ? (
                                            <button onClick={() => handleView(item)} className="text-blue-600 hover:underline">
                                                View
                                            </button>
                                        ) : column.render ? (
                                            column.render(item)
                                        ) : (
                                            getNestedValue(item, column.key)
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {totalItems > 0 && (
                <div className="flex justify-between items-center mt-4 p-2 border-t border-gray-200">
                    <div className="text-sm">
                        Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, totalItems)} of {totalItems}{' '}
                        entries
                        <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="ml-2 p-1 border rounded">
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={30}>30</option>
                        </select>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            onClick={handlePrevious}
                            disabled={page === 1 || isLoading}
                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                        >
                            <FaArrowLeft />
                        </Button>
                        {renderPageNumbers()}
                        <Button
                            onClick={handleNext}
                            disabled={page === totalPages || isLoading}
                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                        >
                            <FaArrowRight />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
