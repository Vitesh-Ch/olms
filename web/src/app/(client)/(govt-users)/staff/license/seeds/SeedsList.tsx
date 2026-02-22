"use client";

import React, { useEffect, useState } from "react";
import { FaSort, FaArrowLeft, FaArrowRight } from "react-icons/fa";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { findApplicationsForStaff } from "@/actions/applicationStatus/applicationStatus";
import { useLoading } from "@/hooks/use-loading";
import { ApplicationStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface";
import { DropdownFilter } from "@/components/dropdownFilter";
import { Department } from "@/sharedutilities/enum/department";
import { SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { ApplicationFilter } from "@/sharedutilities/enum/formStatus";
import { getDistrictName, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';

export function SeedsList() {
  const [allApplicationData, setAllApplicationData] = useState<
    ApplicationStatus[]
  >([]);
  const [filteredData, setFilteredData] = useState<ApplicationStatus[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<keyof ApplicationStatus | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedOption, setSelectedOption] = useState(ApplicationFilter.ALL);

  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const handleApiError = useApiErrorHandler();
  const router = useRouter();

  const { showLoading, hideLoading } = useLoading();

  useEffect(() => {
    if (accessToken) {
      fetchAllApplications();
    }
  }, [accessToken, page, itemsPerPage, session?.user.id, selectedOption]);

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
        Department.SEEDS,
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
  
  const seedsColumns = [
      { key: 'referenceNo', label: 'Application ID', getValue: (item: ApplicationStatus) => item.application?.referenceNo || '' },
      {
          key: 'firmName',
          label: 'Firm Name',
          getValue: (item: ApplicationStatus) => (item.application?.formData as SeedsFormDataType)?.firmDetails?.firmName || '',
      },
      {
          key: 'mandal',
          label: 'Mandal',
          getValue: (item: ApplicationStatus) =>
              getMandalName(
                  (item.application?.formData as any)?.saleAddress?.district,
                  (item.application?.formData as any)?.saleAddress?.mmc
              ) || '',
      },
      {
          key: 'subDivision',
          label: 'Sub Division',
          getValue: (item: ApplicationStatus) =>
              toTitleCase(
                  getSubDivisionName(
                      (item.application?.formData as any)?.saleAddress?.district,
                      (item.application?.formData as any)?.saleAddress?.subDivision
                  ) || ''
              ),
      },
      {
          key: 'district',
          label: 'District',
          getValue: (item: ApplicationStatus) =>
              getDistrictName((item.application?.formData as any)?.saleAddress?.district) || '',
      },
      {
          key: 'date',
          label: 'Submitted Date',
          getValue: (item: ApplicationStatus) => item.application?.updatedTimeStamp || new Date(0),
      },
      { key: 'level', label: 'Level', getValue: (item: ApplicationStatus) => item.application?.applicationForm?.level || '' },
      { key: 'type', label: 'Type', getValue: (item: ApplicationStatus) => item.application?.applicationForm?.type || '' },
      {
          key: 'status',
          label: 'Status',
          getValue: (item: ApplicationStatus) => item.actionTaken.status?.replaceAll('_', ' ').toUpperCase() || '',
      },
  ];
  // const fetchSubmitted = async () => {
  //   return allApplicationData.filter(
  //     (item) => item.application?.department?.toLowerCase() === "seeds"
  //   );
  // };

  // const fetchReturn = async () => {
  //   return allApplicationData.filter(
  //     (item) => item.application?.department?.toLowerCase() === "pesticides"
  //   );
  // };

  // const fetchRejected = async () => {
  //   return allApplicationData.filter(
  //     (item) => item.application?.department?.toLowerCase() === "fertilizers"
  //   );
  // };

  // const tabs = [
  //   { value: "All", label: "All", fetch: async () => allApplicationData },
  //   { value: "Submitted", label: "Submitted", fetch: fetchSubmitted },
  //   { value: "Return", label: "Return", fetch: fetchReturn },
  //   { value: "Rejected", label: "Rejected", fetch: fetchRejected },
  // ];

  const filterItems = [
    { value: ApplicationFilter.ALL, label: "All" },
    { value: ApplicationFilter.INSPECTION_PENDING, label: "Inspection Pending" },
    { value: ApplicationFilter.PENDING, label: "Pending" },
    { value: ApplicationFilter.FORWARDED, label: "Forward" },
    { value: ApplicationFilter.APPROVED, label: "Approved" },
    { value: ApplicationFilter.RETURNED, label: "Return to Applicant" },
    { value: ApplicationFilter.RETURN_TO_MAO, label: "Return to MAO" },
    { value: ApplicationFilter.REJECTED, label: "Rejected" },
  ];

  // Update filtered data when dependencies update
  useEffect(() => {
    const updateFilteredData = () => {
      setIsLoading(true);
      let result = allApplicationData;

      const lowerSearch = searchTerm.toLowerCase().trim();

      if (lowerSearch) {
        result = result.filter((item) => {
          // Search in referenceNo
          if (item.application?.referenceNo?.toLowerCase().includes(lowerSearch)) return true;

          // Search in firm name
          const firmName = (item.application?.formData as SeedsFormDataType)?.firmDetails?.firmName;
          if (firmName?.toLowerCase().includes(lowerSearch)) return true;

          // Search in district, mandal, subDivision (display names)
          const district = getDistrictName((item.application?.formData as any)?.saleAddress?.district);
          if (district?.toLowerCase().includes(lowerSearch)) return true;

          const mandal = getMandalName(
            (item.application?.formData as any)?.saleAddress?.district,
            (item.application?.formData as any)?.saleAddress?.mmc
          );
          if (mandal?.toLowerCase().includes(lowerSearch)) return true;

          const subDivision = getSubDivisionName(
            (item.application?.formData as any)?.saleAddress?.district,
            (item.application?.formData as any)?.saleAddress?.subDivision
          );
          if (subDivision?.toLowerCase().includes(lowerSearch)) return true;

          // Search in status
          if (item.actionTaken.status?.toLowerCase().replaceAll('_', ' ').includes(lowerSearch)) return true;

          // Search in level and type
          if (item.application?.applicationForm?.level?.toLowerCase().includes(lowerSearch)) return true;
          if (item.application?.applicationForm?.type?.toLowerCase().includes(lowerSearch)) return true;

          return false;
        });
      }

      // Apply sorting
      if (sortKey) {
      const column = seedsColumns.find(c => c.key === sortKey);
      if (column) {
        result = [...result].sort((a, b) => {
          const valA = column.getValue(a);
          const valB = column.getValue(b);

          // Handle dates separately
          if (valA instanceof Date && valB instanceof Date) {
            return sortAsc ? valA.getTime() - valB.getTime() : valB.getTime() - valA.getTime();
          }

          const strA = String(valA).toLowerCase();
          const strB = String(valB).toLowerCase();
          return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
        });
      }
    }

      setFilteredData(result);
      setIsLoading(false);
    };

    updateFilteredData();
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

  const handleItemsPerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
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
          className={`mx-1 px-3 py-1 rounded ${
            page === i
              ? "bg-[#008F83] text-white"
              : "bg-white text-black border"
          }`}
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
            <Search
              className="absolute left-3 top-1/2 z-10 translate-y-[-50%] text-black"
              size={18}
            />
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 h-10 bg-white"
            />
          </div>
        </div>
      </div>
      <Table className="min-w-full">
        <TableHeader className="bg-[#008F83] text-white justify-center">
          <TableRow>
            {seedsColumns.map((col) => (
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
                onClick={() => router.push(`/staff/license/seeds/${item.id}`)}
                className="hover:bg-gray-100 cursor-pointer"
              >
                <TableCell className="pl-4">
                  {item.application?.referenceNo}
                </TableCell>
                <TableCell className="pl-4">
                  {(item.application?.formData as SeedsFormDataType)?.firmDetails?.firmName}
                </TableCell>
                <TableCell className="py-3 px-4 text-sm">
                  {getMandalName(
                    (item.application?.formData as any)?.saleAddress?.district,
                    (item.application?.formData as any)?.saleAddress?.mmc
                  ) ||
                    'N/A'}
                </TableCell>
                <TableCell className="py-3 px-4 text-sm">
                  {toTitleCase(
                    getSubDivisionName(
                      (item.application?.formData as any)?.saleAddress?.district,
                      (item.application?.formData as any)?.saleAddress?.subDivision
                    ) ||
                    'N/A'
                  )}
                </TableCell>
                <TableCell className="py-3 px-4 text-sm">
                  {getDistrictName((item.application?.formData as any)?.saleAddress?.district) ||
                    'N/A'}
                </TableCell>
                <TableCell className="pl-4">
                  {item.application?.updatedTimeStamp?.toDateString()}
                </TableCell>
                <TableCell className="pl-4">
                  {item.application?.applicationForm?.level}
                </TableCell>
                <TableCell className="pl-4">
                  {item.application?.applicationForm?.type}
                </TableCell>
                <TableCell className="pl-4">
                  {item.actionTaken.status?.replaceAll('_', ' ').toUpperCase()}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {totalItems > 0 && (
        <div className="flex justify-between items-center mt-4 p-2 border-t border-gray-200">
          <div className="text-sm">
            Showing {(page - 1) * itemsPerPage + 1} to{" "}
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
