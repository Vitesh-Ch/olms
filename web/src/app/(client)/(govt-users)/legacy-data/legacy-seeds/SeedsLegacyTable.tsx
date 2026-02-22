import React, { useEffect, useState, useMemo, useRef } from 'react';
import { FaSort, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { RxCross2 } from 'react-icons/rx';
import { getAllLegacySeeds, softDeleteLegacyData } from '@/actions/legacy/seeds/seedsLegacyApplication';
import { LegacySeedsDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { PiDotsThreeOutlineVerticalBold } from 'react-icons/pi';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '../../../../../components/ui/popover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { redirect } from 'next/navigation';
import { Level } from '@/sharedutilities/enum/level';
import { SubCategory } from '@/sharedutilities/enum/type';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { LegacyConfirmModal } from '../LegacyConfirmModal';
import { useSession } from 'next-auth/react';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';
import * as XLSX from 'xlsx';
import { getDistrictName, getMandal, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';

interface SeedsLegacyTableProps {
    searchTerm: string;
}

const seedsPrivilegesForDelete = [Privilege.SEEDS_LEGACY_DELETE, Privilege.SEEDS_LEGACY, Privilege.LEGACY_WRITE];
const seedsPrivilegesForUpdate = [Privilege.SEEDS_LEGACY_UPDATE, Privilege.LEGACY_READ];

export default function SeedsLegacyTable({ searchTerm }: SeedsLegacyTableProps) {
    const [licenseData, setLicenseData] = useState<LegacySeedsDetails[]>([]);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<LegacySeedsDetails | null>(null);

    const handleApiError = useApiErrorHandler();
    const showSuccessToast = useApiSuccessHandler();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const privileges = session?.user?.privileges ?? [];
    const hasDeletePrivilege = privileges.some((privilege) => seedsPrivilegesForDelete.includes(privilege));
    const hasUpdatePrivilege = privileges.some((privilege) => seedsPrivilegesForUpdate.includes(privilege));

    const fetchSeedsData = async (
        page: number,
        itemsPerPage: number,
        searchTerm?: string
    ): Promise<{ data: LegacySeedsDetails[]; totalItems: number }> => {
        try {
            let response;
            if (searchTerm && searchTerm.length >= 3) {
                response = await getAllLegacySeeds(page, itemsPerPage, accessToken, searchTerm);
            } else {
                response = await getAllLegacySeeds(page, itemsPerPage, accessToken, '');
            }
            return {
                data: response.data || [],
                totalItems: response.totalItems || 0,
            };
        } catch (error) {
            console.error('Error fetching seeds data:', error);
            return { data: [], totalItems: 0 };
        }
    };

    const prevSearchTerm = useRef(searchTerm);

    useEffect(() => {
        if (prevSearchTerm.current !== searchTerm) {
            setPage(1);
            prevSearchTerm.current = searchTerm;
        }
    }, [searchTerm]);

    useEffect(() => {
        const getData = async () => {
            setIsLoading(true);
            try {
                const { data, totalItems } = await fetchSeedsData(page, itemsPerPage, searchTerm);
                setLicenseData(data);
                setTotalItems(totalItems);
                setSelectedItems([]);
            } catch (error) {
                handleApiError(error);
                setLicenseData([]);
                setTotalItems(0);
            } finally {
                setIsLoading(false);
            }
        };
        getData();
    }, [page, itemsPerPage, searchTerm, accessToken]);

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedData = useMemo(() => {
        if (!sortKey || licenseData.length === 0) return licenseData;

        return [...licenseData].sort((a, b) => {
            let valA: string = '';
            let valB: string = '';

                switch (sortKey) {
                    case 'level':
                        valA = a.level || '';
                        valB = b.level || '';
                        break;
                    case 'firmName':
                        valA = a.licenseData?.firmDetails?.firmName || '';
                        valB = b.licenseData?.firmDetails?.firmName || '';
                        break;
                    case 'licenseNumber':
                        valA = a.licenseNumber || '';
                        valB = b.licenseNumber || '';
                        break;
                    case 'status':
                        valA = a.status || '';
                        valB = b.status || '';
                        break;
                    case 'dateOfLicenseIssue':
                        valA =
                            a.dateOfLicenseIssue instanceof Date
                                ? a.dateOfLicenseIssue.toLocaleDateString()
                                : String(a.dateOfLicenseIssue ?? '');
                        valB =
                            b.dateOfLicenseIssue instanceof Date
                                ? b.dateOfLicenseIssue.toLocaleDateString()
                                : String(b.dateOfLicenseIssue ?? '');
                        break;
                    case 'dateOfValidity':
                        valA =
                            a.dateOfValidity instanceof Date ? a.dateOfValidity.toLocaleDateString() : String(a.dateOfValidity ?? '');
                        valB =
                            b.dateOfValidity instanceof Date ? b.dateOfValidity.toLocaleDateString() : String(b.dateOfValidity ?? '');
                        break;
                    case 'createdTimeStamp':
                        valA =
                            a.createdTimeStamp instanceof Date
                                ? a.createdTimeStamp.toLocaleDateString()
                                : String(a.createdTimeStamp ?? '');
                        valB =
                            b.createdTimeStamp instanceof Date
                                ? b.createdTimeStamp.toLocaleDateString()
                                : String(b.createdTimeStamp ?? '');
                        break;

                case 'district':
                    valA = getDistrictName(a.licenseData?.saleAddress?.district) || '';
                    valB = getDistrictName(b.licenseData?.saleAddress?.district) || '';
                    break;
                case 'subDivision':
                    valA =
                        getSubDivisionName(a.licenseData?.saleAddress?.district ?? '', a.licenseData?.saleAddress?.subDivision) ||
                        '';
                    valB =
                        getSubDivisionName(b.licenseData?.saleAddress?.district ?? '', b.licenseData?.saleAddress?.subDivision) ||
                        '';
                    break;
                case 'mandal':
                    valA = getMandalName(a.licenseData?.saleAddress?.district ?? '', a.licenseData?.saleAddress?.mmc ?? '') || '';
                    valB = getMandalName(b.licenseData?.saleAddress?.district ?? '', b.licenseData?.saleAddress?.mmc ?? '') || '';
                    break;

                    default:
                        valA = '';
                        valB = '';
                }

            if (valA === '' && valB === '') return 0;
            if (valA === '') return sortAsc ? 1 : -1;
            if (valB === '') return sortAsc ? -1 : 1;

            return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
    }, [licenseData, sortKey, sortAsc]);

    const handleCheckboxChange = (id: string) => {
        setSelectedItems((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    };

    const handleDelete = (item: LegacySeedsDetails) => {
        setItemToDelete(item);
        setIsConfirmModalOpen(true);
    };

    const confirmDelete = async () => {
        if (itemToDelete?.id) {
            try {
                await softDeleteLegacyData(itemToDelete.id, accessToken);
                showSuccessToast('Record deleted successfully.');
                const { data, totalItems } = await fetchSeedsData(page, itemsPerPage, searchTerm);
                setLicenseData(data);
                setTotalItems(totalItems);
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

    const handleView = (item: LegacySeedsDetails, isUpdate = false) => {
        const encodedId = encodeURIComponent(btoa(item.id ?? ''));
        // Store in localStorage
        localStorage.setItem('legacy-seeds-id', encodedId);
        if (item.level === Level.DISTRICT) {
            redirect(`/legacy-data/legacy-seeds/legacy-seeds-district?isSubmit=submit&icon=true&isUpdate=${isUpdate}`);
        }
        if (item.level === Level.STATE) {
            if (item.subCategory === SubCategory.NOTIFIED) {
                redirect(
                    `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-notified?isSubmit=${'submit'}&icon=true&isUpdate=${isUpdate}`
                );
            } else if (item.subCategory === SubCategory.NON_NOTIFIED) {
                redirect(
                    `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-non-notified?isSubmit=${'submit'}&icon=true&isUpdate=${isUpdate}`
                );
            } else {
                redirect(
                    `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-both?isSubmit=${'submit'}&icon=true&isUpdate=${isUpdate}`
                );
            }
        }
    };

    const totalPages = Math.ceil(totalItems / itemsPerPage);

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
        const newItemsPerPage = Number(e.target.value);
        setItemsPerPage(newItemsPerPage);
        setPage(1); // Reset to first page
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
        const selectedData = sortedData.filter((item) => selectedItems.includes(item.id || (item.licenseNumber as string)));

        const exportData = selectedData.map((item) => ({
            'License Number': item.licenseNumber || '',
            'License Level': item.level || '',
            'Firm Name': item.licenseData?.firmDetails?.firmName || '',
            District: getDistrictName(item.licenseData?.saleAddress?.district) || item.licenseData?.saleAddress?.district || '',
            'Sub Division':
                getSubDivisionName(item.licenseData?.saleAddress?.district ?? '', item.licenseData?.saleAddress?.subDivision) ||
                item.licenseData?.saleAddress?.subDivision ||
                '',
            Mandal:
                getMandal(
                    item.licenseData?.saleAddress?.district ?? '',
                    item.licenseData?.saleAddress?.subDivision ?? '',
                    item.licenseData?.saleAddress?.mmc ?? ''
                ) ||
                item.licenseData?.saleAddress?.mmc ||
                '',
            'License Issued':
                item.dateOfLicenseIssue instanceof Date
                    ? item.dateOfLicenseIssue.toLocaleDateString()
                    : String(item.dateOfLicenseIssue ?? ''),
            'License Validity':
                item.dateOfValidity instanceof Date
                    ? item.dateOfValidity.toLocaleDateString()
                    : String(item.dateOfValidity ?? ''),
            'Created Date':
                item.createdTimeStamp instanceof Date
                    ? item.createdTimeStamp.toLocaleDateString()
                    : String(item.createdTimeStamp ?? ''),
            Status: item.status || '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Seeds');

        XLSX.writeFile(workbook, 'Seeds_Legacy_Applications.xlsx');
    };

    const handleUnselectAll = () => {
        setSelectedItems([]);
    };

    const handleRowClick = (item: LegacySeedsDetails) => {
        if (hasUpdatePrivilege) {
            handleView(item, item.status === LegacyStatus.COMPLETED ? false : true);
        }
    };

    const columnCount = 11 + (hasUpdatePrivilege ? 1 : 0);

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
                <Table className="min-w-full">
                    <TableHeader className="bg-[#008F83] text-white justify-center">
                        <TableRow>
                            <TableHead className="p-4 w-[50px]">
                                <Checkbox
                                    checked={
                                        licenseData.length > 0 &&
                                        licenseData.every((item) =>
                                            selectedItems.includes(item.id || (item.licenseNumber as string))
                                        )
                                    }
                                    onCheckedChange={() => {
                                        if (
                                            licenseData.every((item) =>
                                                selectedItems.includes(item.id || (item.licenseNumber as string))
                                            )
                                        ) {
                                            setSelectedItems((prev) =>
                                                prev.filter(
                                                    (id) => !licenseData.some((item) => (item.id || item.licenseNumber) === id)
                                                )
                                            );
                                        } else {
                                            setSelectedItems((prev: any) => [
                                                ...prev,
                                                ...licenseData
                                                    .filter((item) => !prev.includes(item.id || item.licenseNumber))
                                                    .map((item) => item.id || item.licenseNumber),
                                            ]);
                                        }
                                    }}
                                />
                            </TableHead>
                            <TableHead onClick={() => handleSort('licenseNumber')} className="cursor-pointer select-none p-4">
                                <div className="flex items-center gap-1">
                                    License Number
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('level')} className="cursor-pointer select-none p-4">
                                <div className="flex items-center gap-1">
                                    License Level
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('firmName')} className="cursor-pointer select-none p-4">
                                <div className="flex items-center gap-1">
                                    Firm Name
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('mandal')} className="cursor-pointer select-none p-4">
                                <div className="flex items-center gap-1">
                                    Mandal
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('subDivision')} className="cursor-pointer p-4 whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                    Sub Division
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('district')} className="cursor-pointer p-4 whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                    District
                                    <FaSort size={20} />
                                </div>
                            </TableHead>

                            <TableHead
                                onClick={() => handleSort('dateOfLicenseIssue')}
                                className="cursor-pointer select-none p-4"
                            >
                                <div className="flex items-center gap-1">
                                    License Issued
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort('dateOfValidity')} className="cursor-pointer select-none p-4">
                                <div className="flex items-center gap-1">
                                    License Validity
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                            {/* {hasUpdatePrivilege && ( */}
                                <TableHead onClick={() => handleSort('status')} className="cursor-pointer select-none p-4">
                                    <div className="flex items-center gap-1">
                                        Status
                                        <FaSort size={20} />
                                    </div>
                                </TableHead>
                            {/* )} */}
                            <TableHead className="cursor-default select-none p-4">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={columnCount} className="text-center p-4">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : sortedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columnCount} className="text-center p-4">
                                    No data found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((item, index) => (
                                <TableRow key={index} className={`hover:bg-gray-100`}>
                                    <TableCell className="p-4">
                                        <Checkbox
                                            checked={selectedItems.includes(item.id || (item.licenseNumber as string))}
                                            onCheckedChange={() =>
                                                handleCheckboxChange(item.id || (item.licenseNumber as string))
                                            }
                                        />
                                    </TableCell>
                                    <TableCell className="pl-4">{item.licenseNumber || ''}</TableCell>
                                    <TableCell className="pl-4">{item.level || ''}</TableCell>
                                    <TableCell className="pl-4">{item.licenseData?.firmDetails?.firmName || ''}</TableCell>

                                    <TableCell className="p-4 whitespace-nowrap">
                                        {getMandalName(
                                            (item.licenseData as any)?.saleAddress?.district,
                                            (item.licenseData as any)?.saleAddress?.mmc
                                        ) || ''}
                                    </TableCell>

                                    <TableCell className="p-4 whitespace-nowrap">
                                        {toTitleCase(
                                            getSubDivisionName(
                                                (item.licenseData as any)?.saleAddress?.district,
                                                (item.licenseData as any)?.saleAddress?.subDivision
                                            ) || ''
                                        )}
                                    </TableCell>
                                    <TableCell className="p-4 whitespace-nowrap">
                                        {getDistrictName((item.licenseData as any)?.saleAddress?.district) || ''}
                                    </TableCell>

                                    <TableCell className="pl-4">
                                        {item.dateOfLicenseIssue instanceof Date
                                            ? item.dateOfLicenseIssue.toLocaleDateString()
                                            : String(item.dateOfLicenseIssue ?? '')}
                                    </TableCell>
                                    <TableCell className="pl-4">
                                        {item.dateOfValidity instanceof Date
                                            ? item.dateOfValidity.toLocaleDateString()
                                            : String(item.dateOfValidity ?? '')}
                                    </TableCell>
                                    {/* {hasUpdatePrivilege && ( */}
                                        <TableCell
                                            className={`pl-4 ${item.status === LegacyStatus.COMPLETED ? 'text-[#169000]' : 'text-[#FF8900]'}`}
                                        >
                                            {item.status === LegacyStatus.COMPLETED ? 'Approved' : 'Pending'}
                                        </TableCell>
                                    {/* )} */}
                                    <TableCell className="pl-4">
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <span className="cursor-pointer">
                                                    <PiDotsThreeOutlineVerticalBold size={20} />
                                                </span>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-32 bg-white border rounded-md shadow-lg p-2">
                                                <div className="flex flex-col">
                                                    <button
                                                        onClick={() => handleView(item, false)}
                                                        className={`text-left px-2 py-1 ${
                                                            hasUpdatePrivilege && item.status === LegacyStatus.PENDING
                                                                ? ''
                                                                : 'hover:bg-gray-100'
                                                        } rounded`}
                                                        disabled={
                                                            hasUpdatePrivilege && item.status === LegacyStatus.PENDING
                                                                ? true
                                                                : false
                                                        }
                                                    >
                                                        View
                                                    </button>
                                                    {hasUpdatePrivilege && (
                                                        <button
                                                            onClick={() => handleView(item, true)}
                                                            className={`text-left px-2 py-1 ${
                                                                hasUpdatePrivilege && item.status === LegacyStatus.COMPLETED
                                                                    ? ''
                                                                    : 'hover:bg-gray-100'
                                                            } rounded text-red-600`}
                                                            disabled={item.status === LegacyStatus.COMPLETED ? true : false}
                                                        >
                                                            Update
                                                        </button>
                                                    )}
                                                    {hasDeletePrivilege && (
                                                        <button
                                                            onClick={() => handleDelete(item)}
                                                            className="text-left px-2 py-1 hover:bg-gray-100 rounded text-red-600"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {totalItems > 0 && (
                <div className="flex justify-between items-center mt-4 p-2 border-t border-gray-200">
                    <div className="text-sm">
                        Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, totalItems)} of {totalItems}{' '}
                        entries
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
                            disabled={page >= totalPages || isLoading}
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
        </div>
    );
}
