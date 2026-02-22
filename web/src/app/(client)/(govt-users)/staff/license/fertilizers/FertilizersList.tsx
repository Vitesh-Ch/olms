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
import { DropdownFilter } from '@/components/dropdownFilter';
import { Department } from '@/sharedutilities/enum/department';
import { getMandal, getSubDivisionName, getDistrictName } from '@/components/utils/helpers';
import { ApplicationFilter } from '@/sharedutilities/enum/formStatus';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { Type } from '@/sharedutilities/enum/type';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersManufacturingFAmendments } from '@/sharedutilities/enum/amendments';
import { FertilizersManufacturingWholeSaleAmendments } from '@/sharedutilities/enum/amendments';

export function FertilizersList() {
    const [allApplicationData, setAllApplicationData] = useState<ApplicationStatus[]>([]);
    const [filteredData, setFilteredData] = useState<ApplicationStatus[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<keyof ApplicationStatus | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState(ApplicationFilter.PENDING);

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

    useEffect(() => {
        setPage(1);
    }, [searchTerm]);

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
                Department.FERTILIZERS
            );
            if (applications) {
                setAllApplicationData(applications.data || []);
                setTotalItems(applications.totalItems || 0);
            } else {
                setAllApplicationData([]);
                setTotalItems(0);
            }
        } catch (error) {
            handleApiError(error);
            setAllApplicationData([]);
            setTotalItems(0);
        } finally {
            setIsLoading(false);
            hideLoading();
        }
    };

    const filterItems = [
        { value: ApplicationFilter.ALL, label: 'All' },
        // { value: ApplicationFilter.RECEIVED, label: 'Received' },
        { value: ApplicationFilter.INSPECTION_PENDING, label: 'Inspection Pending' },
        { value: ApplicationFilter.PENDING, label: 'Pending' },
        { value: ApplicationFilter.FORWARDED, label: 'Forward' },
        { value: ApplicationFilter.APPROVED, label: 'Approved' },
        { value: ApplicationFilter.RETURNED, label: "Return to Applicant" },
        { value: ApplicationFilter.RETURN_TO_MAO, label: "Return to MAO" },
        { value: ApplicationFilter.REJECTED, label: 'Reject' },
    ];

    const fertilizersColumns = [
        { key: 'referenceNo', label: 'Ref. No.', getValue: (item: ApplicationStatus) => item.application?.referenceNo || '' },
        {
            key: 'date',
            label: 'Applied Date',
            getValue: (item: ApplicationStatus) => item.application?.updatedTimeStamp || new Date(0),
        },
        {
            key: 'applicantName',
            label: "Applicant's Name",
            getValue: (item: ApplicationStatus) => item.application?.formData?.applicantDetails?.fullName || '',
        },
        {
            key: 'firmName',
            label: 'Firm Name',
            getValue: (item: ApplicationStatus) => {
                const app = item.application;
                if (!app) return '';
                let name = '';
                const { applicationForm, formData, renewalData, amendmentData } = app;

                if (renewalData && applicationForm?.type === Type.RENEWAL) {
                    name =
                        (renewalData as any)?.renewalFormData?.exsistingData?.manufacturingUnitName?.trim() ??
                        (renewalData as any)?.renewalFormData?.firmName?.trim() ??
                        ((renewalData as any)?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern || '');
                }
                if (
                    (applicationForm?.type === Type.AMMENDMENT &&
                        (amendmentData as any)?.firmType?.includes(
                            FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT
                        )) ||
                    (amendmentData as any)?.firmType?.includes(
                        FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME
                    )
                ) {
                    name = (amendmentData as any)?.changeInNameOfManufacturingUnit?.existingManufacturingUnit || '';
                }
                if (!name) {
                    name =
                        (formData as any)?.firmName ||
                        (formData as any)?.businessDetails?.nameOfConcern ||
                        (formData as any)?.firmDetails?.firmName ||
                        '';
                }
                return name;
            },
        },
        {
            key: 'mandal',
            label: 'Mandal',
            getValue: (item: ApplicationStatus) => {
                const district =
                    (item.application?.formData as any)?.premisesAddress?.district ||
                    (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                    (item.application?.formData as any)?.saleAddress?.district;
                const mmc =
                    (item.application?.formData as any)?.premisesAddress?.mmc ||
                    (item.application?.formData as any)?.addressOfManufacturingUnit?.mmc ||
                    (item.application?.formData as any)?.saleAddress?.mmc;
                return getMandal(district, '', mmc) || '';
            },
        },
        {
            key: 'subDivision',
            label: 'Sub-Division',
            getValue: (item: ApplicationStatus) => {
                const district =
                    (item.application?.formData as any)?.premisesAddress?.district ||
                    (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                    (item.application?.formData as any)?.saleAddress?.district;
                const subDiv =
                    (item.application?.formData as any)?.premisesAddress?.subDivision ||
                    (item.application?.formData as any)?.addressOfManufacturingUnit?.subDivision ||
                    (item.application?.formData as any)?.saleAddress?.subDivision;
                return getSubDivisionName(district, subDiv) || '';
            },
        },
        {
            key: 'district',
            label: 'District',
            getValue: (item: ApplicationStatus) => {
                const district =
                    (item.application?.formData as any)?.premisesAddress?.district ||
                    (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                    (item.application?.formData as any)?.saleAddress?.district;
                return getDistrictName(district) || '';
            },
        },
        {
            key: 'category',
            label: 'Category',
            getValue: (item: ApplicationStatus) => item.application?.applicationForm?.category || '',
        },
        { key: 'type', label: 'Type', getValue: (item: ApplicationStatus) => item.application?.applicationForm?.type || '' },
    ];

    useEffect(() => {
        let result = allApplicationData;

        const lowerSearch = searchTerm.toLowerCase().trim();

        if (lowerSearch) {
            result = result.filter((item) => {
                const app = item.application;
                if (!app) return false;

                // Reference No
                if (app.referenceNo?.toLowerCase().includes(lowerSearch)) return true;

                // Applicant Name
                if (app.formData?.applicantDetails?.fullName?.toLowerCase().includes(lowerSearch)) return true;

                // Firm Name (complex logic from your render)
                const getFirmName = () => {
                    let name = '';
                    const { applicationForm, formData, renewalData, amendmentData } = app;

                    if (renewalData && applicationForm?.type === Type.RENEWAL) {
                        name =
                            (
                                renewalData as FertilizerManufacturingFLicenseRenewalApplication
                            )?.renewalFormData?.exsistingData?.manufacturingUnitName?.trim() ??
                            (renewalData as any)?.renewalFormData?.firmName?.trim() ??
                            (renewalData as any)?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern;
                    }

                    if (
                        (applicationForm?.type === Type.AMMENDMENT &&
                            (amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                                FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT
                            )) ||
                        (amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                            FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME
                        )
                    ) {
                        name =
                            (amendmentData as FertilizersManufacturingLicenseAmendments)?.changeInNameOfManufacturingUnit
                                ?.existingManufacturingUnit || '';
                    }

                    if (!name) {
                        name =
                            (formData as any)?.firmName ||
                            (formData as any)?.businessDetails?.nameOfConcern ||
                            (formData as any)?.firmDetails?.firmName ||
                            '';
                    }

                    return name;
                };

                if (getFirmName().toLowerCase().includes(lowerSearch)) return true;

                const districtCode =
                    (app.formData as any)?.premisesAddress?.district ||
                    (app.formData as any)?.addressOfManufacturingUnit?.district ||
                    (app.formData as any)?.saleAddress?.district;

                const district = getDistrictName(districtCode);
                if (district?.toLowerCase().includes(lowerSearch)) return true;

                const subDivision = getSubDivisionName(
                    districtCode,
                    (app.formData as any)?.premisesAddress?.subDivision ||
                        (app.formData as any)?.addressOfManufacturingUnit?.subDivision ||
                        (app.formData as any)?.saleAddress?.subDivision
                );
                if (subDivision?.toLowerCase().includes(lowerSearch)) return true;

                const mandal = getMandal(
                    districtCode,
                    (app.formData as any)?.premisesAddress?.subDivision ||
                        (app.formData as any)?.addressOfManufacturingUnit?.subDivision ||
                        (app.formData as any)?.saleAddress?.subDivision,
                    (app.formData as any)?.premisesAddress?.mmc ||
                        (app.formData as any)?.addressOfManufacturingUnit?.mmc ||
                        (app.formData as any)?.saleAddress?.mmc
                );
                if (mandal?.toLowerCase().includes(lowerSearch)) return true;

                if (app.applicationForm?.category?.toLowerCase().includes(lowerSearch)) return true;
                if (app.applicationForm?.type?.toLowerCase().includes(lowerSearch)) return true;

                return false;
            });
        }

        // Sorting
        if (sortKey) {
            const column = fertilizersColumns.find((c) => c.key === sortKey);
            if (column) {
                result = [...result].sort((a, b) => {
                    const valA = column.getValue(a);
                    const valB = column.getValue(b);

                    if (valA instanceof Date && valB instanceof Date) {
                        return sortAsc ? valA.getTime() - valB.getTime() : valB.getTime() - valA.getTime();
                    }

                    const strA = String(valA).toLowerCase();
                    const strB = String(valB).toLowerCase();
                    return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
                });
            }
        }

        console.log('total result', result)

        setFilteredData(result);
        setTotalItems(result.length);
        setIsLoading(false);
    }, [allApplicationData, searchTerm, sortKey, sortAsc]);

    const handleSort = (key: keyof ApplicationStatus) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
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
                            placeholder="Search"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 h-10"
                        />
                    </div>
                </div>
            </div>
            <Table className="min-w-full">
                <TableHeader className="bg-[#008F83] text-white justify-center">
                    <TableRow>
                        {fertilizersColumns.map((col) => (
                            <TableHead
                                key={col.key}
                                onClick={() => handleSort(col.key as keyof ApplicationStatus)}
                                className="cursor-pointer select-none p-4"
                            >
                                <div className="flex items-center gap-1">
                                    {col.label}
                                    <FaSort size={20} />
                                </div>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center p-4">
                                Loading...
                            </TableCell>
                        </TableRow>
                    ) : filteredData.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center p-4">
                                No data found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        filteredData.map((item) => (
                            <TableRow
                                key={item.id}
                                onClick={() => router.push(`/staff/license/fertilizers/${item.id}`)}
                                className="hover:bg-gray-100 cursor-pointer"
                            >
                                <TableCell className="pl-4">{item.application?.referenceNo}</TableCell>
                                <TableCell className="pl-4">{item.application?.updatedTimeStamp?.toDateString()}</TableCell>
                                <TableCell className="pl-4">{item.application?.formData?.applicantDetails?.fullName}</TableCell>
                                <TableCell className="pl-4">
                                    {(() => {
                                        const app = item.application;
                                        if (!app) return '';
                                        let name = '';

                                        const { applicationForm, formData, renewalData, amendmentData } = app;

                                        if (renewalData && applicationForm && applicationForm.type === Type.RENEWAL) {
                                            name = (
                                                renewalData as FertilizerManufacturingFLicenseRenewalApplication
                                            )?.renewalFormData?.exsistingData?.manufacturingUnitName?.trim() ?? (renewalData as any)?.renewalFormData?.firmName?.trim() ?? (renewalData as any)?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern;
                                        } 
                                        if (applicationForm &&
                                            applicationForm.type === Type.AMMENDMENT &&
                                            (amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                                                FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT
                                            ) ||
                                            (amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                                                FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME
                                            )
                                             &&
                                            (amendmentData as FertilizersManufacturingLicenseAmendments)?.changeInNameOfManufacturingUnit?.existingManufacturingUnit
                                        ) {
                                            name = (amendmentData as FertilizersManufacturingLicenseAmendments)
                                                ?.changeInNameOfManufacturingUnit?.existingManufacturingUnit;
                                        } 
                                        if (!name) {
                                            name = (formData as any)?.firmName || (formData as any)?.businessDetails?.nameOfConcern || (formData as any)?.firmDetails?.firmName || ''
                                        }
                                        return name;
                                    })()}
                                </TableCell>
                                <TableCell className="pl-4">
                                    {getMandal(
                                        (item.application?.formData as any)?.premisesAddress?.district ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                                        (item.application?.formData as any)?.saleAddress?.district,
                                        (item.application?.formData as any)?.premisesAddress?.subDivision ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.subDivision ||
                                        (item.application?.formData as any)?.saleAddress?.subDivision ||
                                        '',
                                        (item.application?.formData as any)?.premisesAddress?.mmc ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.mmc ||
                                        (item.application?.formData as any)?.saleAddress?.mmc
                                    ) || 'N/A'}
                                </TableCell>
                                <TableCell className="pl-4">
                                    {getSubDivisionName(
                                        (item.application?.formData as any)?.premisesAddress?.district ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                                        (item.application?.formData as any)?.saleAddress?.district,
                                        (item.application?.formData as any)?.premisesAddress?.subDivision ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.subDivision ||
                                        (item.application?.formData as any)?.saleAddress?.subDivision
                                    ) || 'N/A'}
                                </TableCell>
                                <TableCell className="pl-4">
                                    {getDistrictName(
                                        (item.application?.formData as any)?.premisesAddress?.district ||
                                        (item.application?.formData as any)?.addressOfManufacturingUnit?.district ||
                                        (item.application?.formData as any)?.saleAddress?.district
                                    ) || 'N/A'}
                                </TableCell>
                                <TableCell className="pl-4">{item.application?.applicationForm?.category}</TableCell>
                                <TableCell className="pl-4">{item.application?.applicationForm?.type}</TableCell>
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
                            <FaArrowLeft size={16} />
                        </Button>
                        {renderPageNumbers()}
                        <Button
                            onClick={handleNext}
                            disabled={page === totalPages || isLoading}
                            className="p-2 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50"
                        >
                            <FaArrowRight size={16} />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
