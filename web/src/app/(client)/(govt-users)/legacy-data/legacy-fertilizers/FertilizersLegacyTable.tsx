import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { FaSort, FaArrowLeft, FaArrowRight, FaEllipsisV, FaCog, FaSortUp, FaSortDown } from 'react-icons/fa';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Category } from '@/sharedutilities/enum/category';
import * as XLSX from 'xlsx';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { getAllLegacyFertilizer, softDeleteLegacyData } from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { useSession } from 'next-auth/react';
import { formatDateDDMMYYYY, getDistrictName, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';
import { RxCross2 } from 'react-icons/rx';
import { Role } from '@/sharedinterfaces/auth/role.interface';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useRouter } from 'next/navigation';
import { LegacyConfirmModal } from '../LegacyConfirmModal';
import { Filter } from '@/sharedinterfaces/filters/filter.interface';
import { IoClose } from 'react-icons/io5';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface FertilizersLegacyTableProps {
    searchTerm: string;
    filters: Filter;
    clearFilters: () => void;
}

interface ColumnConfig {
    key: string;
    label: string;
    visible: boolean;
}

export default function FertilizersLegacyTable({ searchTerm, filters, clearFilters }: FertilizersLegacyTableProps) {
    const [allData, setAllData] = useState<LegacyFertilizerDetails[]>([]);
    const [filteredData, setFilteredData] = useState<LegacyFertilizerDetails[]>([]);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isLoading, setIsLoading] = useState(false);
    const [totalItems, setTotalItems] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const isAdmin = session?.user?.role === Role.ADMIN;
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<LegacyFertilizerDetails | null>(null);
    const handleApiError = useApiErrorHandler();
    const showSuccessToast = useApiSuccessHandler();
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [columns, setColumns] = useState<ColumnConfig[]>([
        { key: 'oldLicenseNumber', label: 'Old License Number', visible: true },
        { key: 'newLicenseNumber', label: 'New License Number', visible: true },
        { key: 'firmName', label: 'Firm Name', visible: true },
        { key: 'mandal', label: 'Mandal', visible: true },
        { key: 'subDivision', label: 'Sub Division', visible: true },
        { key: 'district', label: 'District', visible: true },
        { key: 'licenseCategory', label: 'License Category', visible: true },
        { key: 'licenseType', label: 'License Type', visible: true },
        { key: 'dateOfLicenseIssue', label: 'License Issued', visible: true },
        { key: 'dateOfValidity', label: 'License Validity', visible: true },
        { key: 'createdTimeStamp', label: 'Input Date', visible: true },
    ]);

    const getSubCategory = (subCategory: string) => {
        if (subCategory === SubCategory.PRIVATE_RETAIL) return 'Private retail license';
        if (subCategory === SubCategory.CO_OPERATIVE_SOCIETY) return 'Cooperative & state marketing federation';
        if (subCategory === SubCategory.FPO) return 'Farmer producer organizations(FPOs)';
        if (subCategory === SubCategory.RSK) return 'RSKs';
        return subCategory;
    };

    const fetchAllData = useCallback(
        async (pageNum: number, append: boolean = false, searchName?: string) => {
            setIsLoading(true);
            try {
                const filter: Filter = {
                    ...filters,
                    firmName: searchName ? searchName : '',
                    page: pageNum,
                    perPage: itemsPerPage,
                };
                const response = await getAllLegacyFertilizer(filter, accessToken);

                setAllData((prev) => (append ? [...prev, ...response.data] : response.data));
                setFilteredData((prev) => (append ? [...prev, ...response.data] : response.data));
                setTotalItems(response.totalItems);
                setTotalPages(response.totalPages);
            } catch (error) {
                handleApiError(error);
                setAllData([]);
                setFilteredData([]);
                setTotalItems(0);
                setTotalPages(1);
            } finally {
                setIsLoading(false);
            }
        },
        [accessToken, filters, itemsPerPage]
    );

    useEffect(() => {
        setAllData([]);
        setFilteredData([]);
        setPage(1);
        fetchAllData(1, false, searchTerm);
    }, [fetchAllData, filters, searchTerm]);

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
                case 'oldLicenseNumber':
                    valA = a.oldLicenseNumber || '';
                    valB = b.oldLicenseNumber || '';
                    break;
                case 'newLicenseNumber':
                    valA = a.licenseNumber || '';
                    valB = b.licenseNumber || '';
                    break;
                case 'firmName':
                    valA = a.formData?.firmDetails?.firmName || '';
                    valB = b.formData?.firmDetails?.firmName || '';
                    break;
                case 'mandal':
                    valA =
                        getMandalName(
                            a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                            a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc
                        ) || '';
                    valB =
                        getMandalName(
                            b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                            b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc
                        ) || '';
                    break;
                case 'subDivision':
                    valA =
                        getSubDivisionName(
                            a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                            a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.subDivision
                        ) || '';
                    valB =
                        getSubDivisionName(
                            b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                            b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.subDivision
                        ) || '';
                    break;
                case 'district':
                    valA = getDistrictName(a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district) || '';
                    valB = getDistrictName(b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district) || '';
                    break;
                case 'licenseCategory':
                    valA = a.category || '';
                    valB = b.category || '';
                    break;
                case 'licenseType':
                    valA = getSubCategory(a.subCategory ?? '') || '';
                    valB = getSubCategory(b.subCategory ?? '') || '';
                    break;
                case 'dateOfLicenseIssue':
                    valA =
                        a.dateOfLicenseIssue instanceof Date
                            ? a.dateOfLicenseIssue
                            : new Date(a.dateOfLicenseIssue ?? '1970-01-01');
                    valB =
                        b.dateOfLicenseIssue instanceof Date
                            ? b.dateOfLicenseIssue
                            : new Date(b.dateOfLicenseIssue ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                case 'dateOfValidity':
                    valA = a.dateOfValidity instanceof Date ? a.dateOfValidity : new Date(a.dateOfValidity ?? '1970-01-01');
                    valB = b.dateOfValidity instanceof Date ? b.dateOfValidity : new Date(b.dateOfValidity ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                case 'createdTimeStamp':
                    valA = a.createdTimeStamp instanceof Date ? a.createdTimeStamp : new Date(a.createdTimeStamp ?? '1970-01-01');
                    valB = b.createdTimeStamp instanceof Date ? b.createdTimeStamp : new Date(b.createdTimeStamp ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                default:
                    valA = '';
                    valB = '';
            }

            return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
    }, [filteredData, sortKey, sortAsc]);

    const handleCheckboxChange = (id: string) => {
        setSelectedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    };

    useEffect(() => {
        const startIndex = (page - 1) * itemsPerPage;
        setFilteredData(sortedData.slice(startIndex, startIndex + itemsPerPage));
    }, [sortAsc, sortKey]);

    const handlePrevious = () => {
        if (page > 1) {
            setPage((prev) => prev - 1);
            fetchAllData(page - 1, false);
        }
    };

    const handleNext = () => {
        if (page < totalPages) {
            setPage((prev) => prev + 1);
            fetchAllData(page + 1, false);
        }
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        fetchAllData(newPage, false);
    };

    const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setItemsPerPage(Number(e.target.value));
        setPage(1);
    };

    const router = useRouter();
    const handleUpdate = (item: LegacyFertilizerDetails) => {
        router.push(`/legacy-data/legacy-fertilizers?id=${item.id}`);
    };

    const handleDelete = async (item: LegacyFertilizerDetails) => {
        setItemToDelete(item);
        setIsConfirmModalOpen(true);
    };

    const confirmDelete = async () => {
        if (itemToDelete?.id) {
            try {
                await softDeleteLegacyData(itemToDelete.id ?? '', accessToken);
                showSuccessToast('Record deleted successfully.');
                setAllData([]);
                setFilteredData([]);
                fetchAllData(1, false);
            } catch (error) {
                handleApiError(error);
            } finally {
                setIsConfirmModalOpen(false);
                setItemToDelete(null);
            }
        }
    };

    const cancelDelete = () => {
        setIsConfirmModalOpen(false);
        setItemToDelete(null);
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

    const handleExport = () => {
        const selectedData = filteredData.filter((item) => selectedItems.includes(item?.id || (item?.licenseNumber as string)));

        const exportData = selectedData.map((item) => {
            const data: { [key: string]: any } = {};
            columns.forEach((column) => {
                if (column.visible) {
                    switch (column.key) {
                        case 'oldLicenseNumber':
                            data[column.label] = item.oldLicenseNumber || '';
                            break;
                        case 'newLicenseNumber':
                            data[column.label] = item.licenseNumber || '';
                            break;
                        case 'firmName':
                            data[column.label] = item.formData?.firmDetails?.firmName || '';
                            break;
                        case 'mandal':
                            data[column.label] =
                                getMandalName(
                                    item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                                    item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc
                                ) || '';
                            break;
                        case 'subDivision':
                            data[column.label] =
                                getSubDivisionName(
                                    item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district,
                                    item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.subDivision
                                ) || '';
                            break;
                        case 'district':
                            data[column.label] =
                                getDistrictName(
                                    item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district
                                ) || '';
                            break;
                        case 'licenseCategory':
                            data[column.label] = item.category === Category.RETAIL ? 'Fertilizer Retail' : 'Fertilizer Wholesale';
                            break;
                        case 'licenseType':
                            data[column.label] = item.subCategory || '';
                            break;
                        case 'dateOfLicenseIssue':
                            data[column.label] =
                                item.dateOfLicenseIssue instanceof Date
                                    ? item.dateOfLicenseIssue.toLocaleDateString()
                                    : String(item.dateOfLicenseIssue ?? '');
                            break;
                        case 'dateOfValidity':
                            data[column.label] =
                                item.dateOfValidity instanceof Date
                                    ? item.dateOfValidity.toLocaleDateString()
                                    : String(item.dateOfValidity ?? '');
                            break;
                        case 'createdTimeStamp':
                            data[column.label] =
                                item.createdTimeStamp instanceof Date
                                    ? item.createdTimeStamp.toLocaleDateString()
                                    : String(item.createdTimeStamp ?? '');
                            break;
                    }
                }
            });
            return data;
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Fertilizers');

        XLSX.writeFile(workbook, 'Fertilizers_Legacy_Applications.xlsx');
    };

    const handleUnselectAll = () => {
        setSelectedItems([]);
    };

    const handleColumnToggle = (key: string) => {
        setColumns((prev) => prev.map((col) => (col.key === key ? { ...col, visible: !col.visible } : col)));
    };

    const handleResetColumns = () => {
        setColumns((prevColumns) => prevColumns.map((column) => ({ ...column, visible: true })));
    };

    const activeFilters = Object.entries(filters).filter(([key, value]) => key !== 'page' && key !== 'perPage' && value);

    return (
        <div className="w-full">
            <div className="overflow-auto rounded-[10px] w-full">
                {selectedItems.length > 0 && (
                    <div className="w-full p-4 bg-[#EBFFFD] flex justify-between items-end mb-4 mt-4 rounded-[10px]">
                        <div className="flex items-center">
                            <span className="text-[#2F4859] flex items-center">
                                <RxCross2 onClick={handleUnselectAll} className="cursor-pointer mr-2" />
                                {selectedItems.length} selected
                            </span>
                        </div>
                        <div>
                            <Button className="bg-[#008F83] text-white" onClick={handleExport}>
                                Export
                            </Button>
                        </div>
                    </div>
                )}
                {activeFilters.length > 0 && (
                    <div className="w-full p-4 flex justify-between items-center mb-4 mt-4 rounded-[10px]">
                        <div>
                            <Button
                                className="bg-[#008F83] text-white"
                                onClick={() => {
                                    clearFilters();
                                    setPage(1);
                                }}
                            >
                                Clear Filters
                            </Button>
                        </div>
                    </div>
                )}
                <Table className="w-full min-w-[1200px]">
                    <TableHeader className="bg-[#008F83] text-white">
                        <TableRow>
                            <TableHead className="p-4 w-[50px]">
                                <Checkbox
                                    checked={
                                        filteredData.length > 0 &&
                                        filteredData.every((item) =>
                                            selectedItems.includes(item.id || (item.licenseNumber as string))
                                        )
                                    }
                                    onCheckedChange={() => {
                                        if (
                                            filteredData.every((item) =>
                                                selectedItems.includes(item.id || (item.licenseNumber as string))
                                            )
                                        ) {
                                            setSelectedItems((prev) =>
                                                prev.filter(
                                                    (id) => !filteredData.some((item) => (item.id || item.licenseNumber) === id)
                                                )
                                            );
                                        } else {
                                            setSelectedItems((prev: any) => [
                                                ...prev,
                                                ...filteredData
                                                    .filter((item) => !prev.includes(item.id || item.licenseNumber))
                                                    .map((item) => item.id || item.licenseNumber),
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
                                        className="cursor-pointer p-4 whitespace-nowrap"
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
                            {isAdmin && <TableHead className="p-4 whitespace-nowrap">Actions</TableHead>}
                            <TableHead className="p-4 whitespace-nowrap">
                                <FaCog className="cursor-pointer" onClick={() => setIsColumnModalOpen(true)} />
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.filter((col) => col.visible).length + (isAdmin ? 3 : 2)}
                                    className="text-center p-4"
                                >
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : filteredData.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.filter((col) => col.visible).length + (isAdmin ? 3 : 2)}
                                    className="text-center p-4"
                                >
                                    No data found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredData.map((item: LegacyFertilizerDetails, index: number) => (
                                <TableRow key={index} className="hover:bg-gray-100">
                                    <TableCell className="p-4">
                                        <Checkbox
                                            checked={selectedItems.includes(item.id || (item.licenseNumber as string))}
                                            onCheckedChange={() =>
                                                handleCheckboxChange(item.id || (item.licenseNumber as string))
                                            }
                                        />
                                    </TableCell>
                                    {columns.map((column) =>
                                        column.visible ? (
                                            <TableCell key={column.key} className="p-4 whitespace-nowrap">
                                                {column.key === 'oldLicenseNumber' && (item.oldLicenseNumber || '')}
                                                {column.key === 'newLicenseNumber' && (item.licenseNumber || '')}
                                                {column.key === 'firmName' && (item.formData?.firmDetails?.firmName || '')}
                                                {column.key === 'mandal' &&
                                                    (getMandalName(
                                                        item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises
                                                            ?.district,
                                                        item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises
                                                            ?.mmc
                                                    ) ||
                                                        '')}
                                                {column.key === 'subDivision' &&
                                                    (toTitleCase(
                                                        getSubDivisionName(
                                                            item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises
                                                                ?.district,
                                                            item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises
                                                                ?.subDivision
                                                        )
                                                    ) ||
                                                        '')}
                                                {column.key === 'district' &&
                                                    (getDistrictName(
                                                        item.formData?.fertilizersQualificationPremisesInfo?.applicantPremises
                                                            ?.district
                                                    ) ||
                                                        '')}
                                                {column.key === 'licenseCategory' && (item.category || '')}
                                                {column.key === 'licenseType' && (getSubCategory(item.subCategory ?? '') || '')}
                                                {column.key === 'dateOfLicenseIssue' &&
                                                    formatDateDDMMYYYY(item.dateOfLicenseIssue)}
                                                {column.key === 'dateOfValidity' && formatDateDDMMYYYY(item.dateOfValidity)}
                                                {column.key === 'createdTimeStamp' && formatDateDDMMYYYY(item.createdTimeStamp)}
                                            </TableCell>
                                        ) : null
                                    )}
                                    {isAdmin && (
                                        <TableCell className="p-4 whitespace-nowrap">
                                            <Popover>
                                                <PopoverTrigger>
                                                    <FaEllipsisV className="cursor-pointer" />
                                                </PopoverTrigger>
                                                <PopoverContent className="w-32">
                                                    <div className="flex flex-col space-y-2">
                                                        <Button
                                                            variant="ghost"
                                                            className="justify-start"
                                                            onClick={() => handleUpdate(item)}
                                                        >
                                                            Update
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            className="justify-start text-red-600"
                                                            onClick={() => handleDelete(item)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {totalItems > 0 && (
                <div className="flex justify-between items-center mt-4 p-2 border-t border-gray-200">
                    <div className="text-sm">
                        Showing {Math.min((page - 1) * itemsPerPage + 1, totalItems)} to{' '}
                        {Math.min(page * itemsPerPage, totalItems)} of {totalItems} entries
                        <select value={itemsPerPage} onChange={handleItemsPerPageChange} className="ml-2 p-1 border rounded">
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

            <LegacyConfirmModal
                open={isConfirmModalOpen}
                onOpenChange={setIsConfirmModalOpen}
                title="Confirm Deletion"
                message={`Are you sure you want to delete this license ${itemToDelete?.licenseNumber}?`}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmText="Delete"
                cancelText="Cancel"
            />

            <Dialog open={isColumnModalOpen} onOpenChange={setIsColumnModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Manage Columns</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        {columns.map((column) => (
                            <div key={column.key} className="flex items-center space-x-2 mb-2">
                                <Checkbox checked={column.visible} onCheckedChange={() => handleColumnToggle(column.key)} />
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
