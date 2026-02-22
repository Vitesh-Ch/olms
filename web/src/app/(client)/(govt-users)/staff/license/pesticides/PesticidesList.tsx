'use client';

import React, { useEffect, useState } from 'react';
import { FaSort, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { findApplicationsForStaff } from '@/actions/applicationStatus/applicationStatus';
import { useLoading } from '@/hooks/use-loading';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { Department } from '@/sharedutilities/enum/department';
import { FormDataTypeForSMS } from '@/sharedinterfaces/seeds/seedsTypes';
import { ApplicationFilter } from '@/sharedutilities/enum/formStatus';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory } from '@/sharedutilities/enum/type';
import { getFirmName } from '@/actions/utils/generateRefNumber';
import { DropdownFilter } from '@/components/dropdownFilter';
import { getDistrictName, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';

export function PesticidesList() {
    const [allApplicationData, setAllApplicationData] = useState<ApplicationStatus[]>([]);
    const [filteredData, setFilteredData] = useState<ApplicationStatus[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<keyof ApplicationStatus | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState(ApplicationFilter.ALL);

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const router = useRouter();
    const { showLoading, hideLoading } = useLoading();

    useEffect(() => {
        if (accessToken) {
            fetchAllApplications();
        }
    }, [accessToken, page, itemsPerPage, selectedOption]);

    const fetchAllApplications = async () => {
        setIsLoading(true);
        try {
            showLoading();
            const applications = await findApplicationsForStaff(
                page,
                itemsPerPage,
                accessToken,
                selectedOption,
                session?.user.id,
                Department.PESTICIDES
            );
            setAllApplicationData(applications.data || []);
            setTotalItems(applications.totalItems || 0);
        } catch (error) {
            handleApiError(error);
            setAllApplicationData([]);
            setTotalItems(0);
        } finally {
            setIsLoading(false);
            hideLoading();
        }
    };

    useEffect(() => {
        const updateFilteredData = async () => {
            setIsLoading(true);
            let result = allApplicationData;
            console.log(result, 'resulttttt');
            if (searchTerm) {
                const lowerSearch = searchTerm.toLowerCase();
                result = result.filter((item) => {
                    const firmName =
                        getFirmName(
                            item.application?.department as Department,
                            item.application?.applicationForm?.category as Category,
                            item.application?.applicationForm?.subCategory as SubCategory,
                            item.application?.formData as FormDataTypeForSMS
                        )?.toLowerCase() || '';

                    const regId = item.application?.referenceNo?.toLowerCase() || '';

                    const mandal = (
                        getMandalName(
                            (item.application?.formData as any)?.salePointAddress?.address?.district,
                            (item.application?.formData as any)?.salePointAddress?.address?.mmc
                        ) ||
                        getMandalName(
                            (item.application?.formData as any)?.saleAddress?.[0]?.district,
                            (item.application?.formData as any)?.saleAddress?.[0]?.mmc
                        ) ||
                        getMandalName(
                            (item.application?.formData as any)?.premisesAddress?.district,
                            (item.application?.formData as any)?.premisesAddress?.mmc
                        ) ||
                        getMandalName(
                            (item.application?.formData as any)?.manufacturingAddress?.district,
                            (item.application?.formData as any)?.manufacturingAddress?.mmc
                        ) ||
                        ''
                    ).toLowerCase();

                    const district = (
                        getDistrictName((item.application?.formData as any)?.salePointAddress?.address?.district) ||
                        getDistrictName((item.application?.formData as any)?.premisesAddress?.district) ||
                        getDistrictName((item.application?.formData as any)?.manufacturingAddress?.district) ||
                        ''
                    ).toLowerCase();

                    const subDivision = toTitleCase(
                        getSubDivisionName(
                            (item.application?.formData as any)?.salePointAddress?.address?.district,
                            (item.application?.formData as any)?.salePointAddress?.address?.subDivision
                        ) ||
                            getSubDivisionName(
                                (item.application?.formData as any)?.saleAddress?.[0]?.district,
                                (item.application?.formData as any)?.saleAddress?.[0]?.subDivision
                            ) ||
                            getSubDivisionName(
                                (item.application?.formData as any)?.premisesAddress?.district,
                                (item.application?.formData as any)?.premisesAddress?.subDivision
                            ) ||
                            getSubDivisionName(
                                (item.application?.formData as any)?.manufacturingAddress?.district,
                                (item.application?.formData as any)?.manufacturingAddress?.subDivision
                            ) ||
                            ''
                    ).toLowerCase();

                    const status = item.actionTaken?.status?.toLowerCase().replaceAll('_', ' ') || '';

                    const level = item.application?.applicationForm?.level?.toLowerCase() || '';

                    return (
                        firmName.includes(lowerSearch) ||
                        regId.includes(lowerSearch) ||
                        mandal.includes(lowerSearch) ||
                        district.includes(lowerSearch) ||
                        subDivision.includes(lowerSearch) ||
                        status.includes(lowerSearch) ||
                        level.includes(lowerSearch)
                    );
                });
            }

            if (sortKey) {
                result = [...result].sort((a, b) => {
                    const valA = a[sortKey];
                    const valB = b[sortKey];
                    const strA = valA !== undefined && valA !== null ? String(valA) : '';
                    const strB = valB !== undefined && valB !== null ? String(valB) : '';
                    return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strB);
                });
            }

            setFilteredData(result);
            setIsLoading(false);
        };

        updateFilteredData();
    }, [allApplicationData, searchTerm, sortKey, sortAsc]);

    const handleSort = (key: keyof ApplicationStatus) => {
        setSortKey(key);
        setSortAsc(sortKey === key ? !sortAsc : true);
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
                    className={`mx-1 px-3 py-1 rounded-md text-sm ${
                        page === i ? 'bg-[#008F83] text-white' : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-100'
                    }`}
                    disabled={page === i}
                >
                    {i}
                </Button>
            );
        }
        return pageNumbers;
    };

    const filterItems = [
        { value: ApplicationFilter.ALL, label: 'All' },
        { value: ApplicationFilter.INSPECTION_PENDING, label: 'Inspection Pending' },
        { value: ApplicationFilter.PENDING, label: 'Pending' },
        { value: ApplicationFilter.FORWARDED, label: 'Forward' },
        { value: ApplicationFilter.APPROVED, label: 'Approved' },
        { value: ApplicationFilter.RETURNED, label: "Return to Applicant" },
        { value: ApplicationFilter.RETURN_TO_MAO, label: "Return to MAO" },
        { value: ApplicationFilter.REJECTED, label: 'Reject' },
    ];

    return (
        <div className="overflow-auto rounded-[10px] w-full">
            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
                <div className="w-60">
                    <DropdownFilter
                        items={filterItems}
                        value={selectedOption}
                        onChange={(val) => setSelectedOption(val as ApplicationFilter)}
                    />
                </div>
                <div className="flex items-center justify-end flex-end gap-4 ml-auto">
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 z-10 translate-y-[-50%] text-black" size={18} />
                        <Input
                            placeholder="Type to search...."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 h-10"
                        />
                    </div>
                </div>
            </div>

            <Table className="w-full table-auto">
                <TableHeader className="bg-[#008F83] text-white">
                    <TableRow>
                        {[
                            { key: 'licenseNumber', label: 'Reg ID', visible: true },
                            { key: 'firmName', label: 'Firm Name', visible: true },
                            { key: 'level', label: 'License Type', visible: true },
                            { key: 'licenseCategory', label: 'Category', visible: true },
                            { key: 'licenseSubCategory', label: 'Sub-Category', visible: true },
                            { key: 'mandal', label: 'Mandal', visible: true },
                            { key: 'subDivision', label: 'Sub Division', visible: true },
                            { key: 'district', label: 'District', visible: true },
                            { key: 'type', label: 'Type', visible: true },
                            { key: 'createdTimeStamp', label: 'Submitted Date', visible: true },
                            { key: 'status', label: 'Status', visible: true },
                        ].map((col) => (
                            <TableHead
                                key={col.key}
                                onClick={() => handleSort(col.key as keyof ApplicationStatus)}
                                className="cursor-pointer p-4 text-sm font-medium whitespace-nowrap"
                            >
                                <div className="flex items-center gap-2">
                                    {col.label}
                                    <FaSort size={14} />
                                </div>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : filteredData.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                                No data found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        filteredData.map((item) => (
                            <TableRow
                                key={item.id}
                                onClick={() => router.push(`/staff/license/pesticides/${item.id}`)}
                                className="hover:bg-gray-50 cursor-pointer border-b"
                            >
                                <TableCell className="py-3 px-4 text-sm">{item.application?.referenceNo || 'N/A'}</TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {getFirmName(
                                        item.application?.department as Department,
                                        item.application?.applicationForm?.category as Category,
                                        item.application?.applicationForm?.subCategory as SubCategory,
                                        item.application?.formData as FormDataTypeForSMS
                                    ) || 'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.application?.applicationForm?.level || 'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.application?.applicationForm?.category?.replace(/_/g, ' ') || 'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.application?.applicationForm?.subCategory?.replace(/_/g, ' ') || 'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {getMandalName(
                                        (item.application?.formData as any)?.salePointAddress?.address?.district,
                                        (item.application?.formData as any)?.salePointAddress?.address?.mmc
                                    ) ||
                                        getMandalName(
                                            (item.application?.formData as any)?.saleAddress?.[0]?.district,
                                            (item.application?.formData as any)?.saleAddress?.[0]?.mmc
                                        ) ||
                                        getMandalName(
                                            (item.application?.formData as any)?.premisesAddress?.district,
                                            (item.application?.formData as any)?.premisesAddress?.mmc
                                        ) ||
                                        getMandalName(
                                            (item.application?.formData as any)?.manufacturingAddress?.district,
                                            (item.application?.formData as any)?.manufacturingAddress?.mmc
                                        ) ||
                                        'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {toTitleCase(
                                        getSubDivisionName(
                                            (item.application?.formData as any)?.salePointAddress?.address?.district,
                                            (item.application?.formData as any)?.salePointAddress?.address?.subDivision
                                        ) ||
                                            getSubDivisionName(
                                                (item.application?.formData as any)?.saleAddress?.[0]?.district,
                                                (item.application?.formData as any)?.saleAddress?.[0]?.subDivision
                                            ) ||
                                            getSubDivisionName(
                                                (item.application?.formData as any)?.premisesAddress?.district,
                                                (item.application?.formData as any)?.premisesAddress?.subDivision
                                            ) ||
                                            getSubDivisionName(
                                                (item.application?.formData as any)?.manufacturingAddress?.district,
                                                (item.application?.formData as any)?.manufacturingAddress?.subDivision
                                            ) ||
                                            'N/A'
                                    )}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {getDistrictName((item.application?.formData as any)?.salePointAddress?.address?.district) ||
                                        getDistrictName((item.application?.formData as any)?.premisesAddress?.district) ||
                                        getDistrictName((item.application?.formData as any)?.manufacturingAddress?.district) ||
                                        'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.application?.applicationForm?.type || 'N/A'}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.application?.createdTimeStamp?.toDateString()}
                                </TableCell>
                                <TableCell className="py-3 px-4 text-sm">
                                    {item.actionTaken?.status?.replaceAll('_', ' ').toUpperCase() || 'N/A'}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {totalItems > 0 && (
                <div className="flex flex-col sm:flex-row justify-between items-center mt-4 p-4 bg-white rounded-lg shadow-md">
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4 sm:mb-0">
                        <span>
                            Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, totalItems)} of {totalItems}{' '}
                            entries
                        </span>
                        <select
                            value={itemsPerPage}
                            onChange={handleItemsPerPageChange}
                            className="p-1 border rounded-md focus:ring-[#008F83] focus:border-[#008F83]"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={30}>30</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={handlePrevious}
                            disabled={page === 1 || isLoading}
                            className="p-2 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                        >
                            <FaArrowLeft size={14} />
                        </Button>
                        {renderPageNumbers()}
                        <Button
                            onClick={handleNext}
                            disabled={page === totalPages || isLoading}
                            className="p-2 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                        >
                            <FaArrowRight size={14} />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
