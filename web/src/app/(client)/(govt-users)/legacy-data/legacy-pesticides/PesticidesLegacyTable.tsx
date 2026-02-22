"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { FaSort, FaEllipsisV, FaCog, FaSortUp, FaSortDown, FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  getAllLegacyPesticides,
  softDeletePesticidesLegacyData,
} from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import { PesticidesFormDataWithFirmDetails } from "@/sharedinterfaces/seeds/seedsTypes";
import { useSession } from "next-auth/react";
import { Privilege } from "@/sharedinterfaces/auth/role.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../../components/ui/popover";
import { PiDotsThreeOutlineVerticalBold } from "react-icons/pi";
import { Level } from "@/sharedutilities/enum/level";
import { SubCategory } from "@/sharedutilities/enum/type";
import { redirect } from "next/navigation";
import { LegacyConfirmModal } from "../LegacyConfirmModal";
import {
  useApiErrorHandler,
  useApiSuccessHandler,
} from "@/components/utils/error-handles";
import { Category } from "@/sharedutilities/enum/category";
import { useRouter } from "next/navigation";
import {
  getDistrictName,
  getMandalName,
  getSubDivisionName,
  toTitleCase,
} from "@/components/utils/helpers";
import { Filter } from "@/sharedinterfaces/filters/filter.interface";
import { RxCross2 } from "react-icons/rx";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PesticidesLegacyTableProps {
  searchTerm: string;
  filters: Filter;
  clearFilters: () => void;
}

interface ColumnConfig {
  key: string;
  label: string;
  visible: boolean;
}

const pesticidesPrivilegesForWrite = [
  Privilege.PESTICIDES_LEGACY_DISTRICT_WRITE,
  Privilege.PESTICIDES_LEGACY_STATE_WRITE,
  Privilege.PESTICIDES_LEGACY,
  Privilege.LEGACY_WRITE,
];

export default function PesticidesLegacyTable({
  searchTerm,
  filters,
  clearFilters,
}: PesticidesLegacyTableProps) {
  const router = useRouter();
  const [allData, setAllData] = useState<LegacyPesticidesDetails[]>([]);
  const [filteredData, setFilteredData] = useState<LegacyPesticidesDetails[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<LegacyPesticidesDetails | null>(null);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const userPrivileges = session?.user?.privileges || [];
  const hasDeletePrivilege = userPrivileges.some((privilege: string) =>
    pesticidesPrivilegesForWrite.includes(privilege as Privilege)
  );
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);

  const showSuccessToast = useApiSuccessHandler();
  const handleApiError = useApiErrorHandler();

  const [columns, setColumns] = useState<ColumnConfig[]>([
    { key: "level", label: "License Type", visible: true },
    { key: "licenseCategory", label: "License Category", visible: true },
    { key: "licenseSubCategory", label: "License Sub-Category", visible: true },
    { key: "firmName", label: "Firm Name", visible: true },
    { key: "licenseNumber", label: "License Number", visible: true },
    { key: "mandal", label: "Mandal", visible: true },
    { key: "subDivision", label: "Sub Division", visible: true },
    { key: "district", label: "District", visible: true },
    { key: "dateOfLicenseIssue", label: "License Issued", visible: true },
    { key: "dateOfValidity", label: "License Validity", visible: true },
    { key: "status", label: "Status", visible: true },
  ]);

  const fetchAllData = useCallback(
    async (pageNum: number, searchName?: string) => {
      setIsLoading(true);
      try {
        const filter: Filter = {
          ...filters,
          firmName: searchName || "",
          page: pageNum,
          perPage: itemsPerPage,
        };
        const response = await getAllLegacyPesticides(filter, accessToken);
        setAllData(response.data);
        setFilteredData(response.data);
        setTotalItems(response.totalItems);
        setTotalPages(Math.ceil(response.totalItems / itemsPerPage));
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
    setSelectedItems([]);
    fetchAllData(page, searchTerm);
  }, [fetchAllData, page, searchTerm, itemsPerPage, filters]);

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
        case "level":
          valA = a.level || "";
          valB = b.level || "";
          break;
        case "licenseCategory":
          valA = a.category || "";
          valB = b.category || "";
          break;
        case "licenseSubCategory":
          valA = a.subCategory || "";
          valB = b.subCategory || "";
          break;
        case "firmName":
          valA = (a.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName || "";
          valB = (b.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName || "";
          break;
        case "licenseNumber":
          valA = a.licenseNumber || "";
          valB = b.licenseNumber || "";
          break;
        case "mandal":
          valA = getMandalName(
            (a.licenseData as any)?.salePointAddress?.address?.district,
            (a.licenseData as any)?.salePointAddress?.address?.mmc
          ) || getMandalName(
            (a.licenseData as any)?.manufacturingAddress?.address?.district,
            (a.licenseData as any)?.manufacturingAddress?.address?.mmc
          ) || "";
          valB = getMandalName(
            (b.licenseData as any)?.salePointAddress?.address?.district,
            (b.licenseData as any)?.salePointAddress?.address?.mmc
          ) || getMandalName(
            (b.licenseData as any)?.manufacturingAddress?.address?.district,
            (b.licenseData as any)?.manufacturingAddress?.address?.mmc
          ) || "";
          break;
        case "subDivision":
          valA = getSubDivisionName(
            (a.licenseData as any)?.salePointAddress?.address?.district,
            (a.licenseData as any)?.salePointAddress?.address?.subDivision
          ) || getSubDivisionName(
            (a.licenseData as any)?.manufacturingAddress?.address?.district,
            (a.licenseData as any)?.manufacturingAddress?.address?.subDivision
          ) || "";
          valB = getSubDivisionName(
            (b.licenseData as any)?.salePointAddress?.address?.district,
            (b.licenseData as any)?.salePointAddress?.address?.subDivision
          ) || getSubDivisionName(
            (b.licenseData as any)?.manufacturingAddress?.address?.district,
            (b.licenseData as any)?.manufacturingAddress?.address?.subDivision
          ) || "";
          break;
        case "district":
          valA = getDistrictName(
            (a.licenseData as any)?.salePointAddress?.address?.district
          ) || getDistrictName(
            (a.licenseData as any)?.manufacturingAddress?.address?.district
          ) || "";
          valB = getDistrictName(
            (b.licenseData as any)?.salePointAddress?.address?.district
          ) || getDistrictName(
            (b.licenseData as any)?.manufacturingAddress?.address?.district
          ) || "";
          break;
        case "dateOfLicenseIssue":
          valA = a.dateOfLicenseIssue instanceof Date
            ? a.dateOfLicenseIssue
            : new Date(a.dateOfLicenseIssue ?? "1970-01-01");
          valB = b.dateOfLicenseIssue instanceof Date
            ? b.dateOfLicenseIssue
            : new Date(b.dateOfLicenseIssue ?? "1970-01-01");
          return sortAsc
            ? valB.getTime() - valA.getTime()
            : valA.getTime() - valB.getTime();
        case "dateOfValidity":
          valA = a.dateOfValidity instanceof Date
            ? a.dateOfValidity
            : new Date(a.dateOfValidity ?? "1970-01-01");
          valB = b.dateOfValidity instanceof Date
            ? b.dateOfValidity
            : new Date(b.dateOfValidity ?? "1970-01-01");
          return sortAsc
            ? valB.getTime() - valA.getTime()
            : valA.getTime() - valB.getTime();
        case "status":
          valA = a.status || "";
          valB = b.status || "";
          break;
        default:
          valA = "";
          valB = "";
      }

      if (typeof valA === "string") {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });
  }, [filteredData, sortKey, sortAsc]);

  const handleCheckboxChange = (id: string) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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

  const handleItemsPerPageChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setItemsPerPage(Number(e.target.value));
    setPage(1);
  };

  const handleUnselectAll = () => {
    setSelectedItems([]);
  };

  const handleColumnToggle = (key: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.key === key ? { ...col, visible: !col.visible } : col
      )
    );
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

  const handleResetColumns = () => {
    setColumns((prevColumns) =>
      prevColumns.map((column) => ({ ...column, visible: true }))
    );
  };

  const handleExport = () => {
    const selectedData = sortedData.filter((item) =>
      selectedItems.includes(item.id || (item.licenseNumber as string))
    );

    const exportData = selectedData.map((item) => {
      const data: { [key: string]: any } = {};
      columns.forEach((column) => {
        if (column.visible) {
          switch (column.key) {
            case "level":
              data[column.label] = item.level || "";
              break;
            case "licenseCategory":
              data[column.label] = item.category.replace(/_/g, " ") || "";
              break;
            case "licenseSubCategory":
              data[column.label] = item.subCategory ? item.subCategory.replace(/_/g, " ") : "N/A";
              break;
            case "firmName":
              data[column.label] = (item.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName ||
                (item.licenseData as any)?.nonFumigationFirmDetails?.firmName ||
                (item.licenseData as any)?.insecticideFirmDetails?.firmName || "";
              break;
            case "licenseNumber":
              data[column.label] = item.licenseNumber || "";
              break;
            case "mandal":
              data[column.label] = getMandalName(
                (item.licenseData as any)?.salePointAddress?.address?.district,
                (item.licenseData as any)?.salePointAddress?.address?.mmc
              ) || getMandalName(
                (item.licenseData as any)?.saleAddress?.[0]?.district,
                (item.licenseData as any)?.saleAddress?.[0]?.mmc
              ) || getMandalName(
                (item.licenseData as any)?.manufacturingAddress?.district,
                (item.licenseData as any)?.manufacturingAddress?.mmc
              ) || "";
              break;
            case "subDivision":
              data[column.label] = toTitleCase(
                getSubDivisionName(
                  (item.licenseData as any)?.salePointAddress?.address?.district,
                  (item.licenseData as any)?.salePointAddress?.address?.subDivision
                ) || getSubDivisionName(
                  (item.licenseData as any)?.saleAddress?.[0]?.district,
                  (item.licenseData as any)?.saleAddress?.[0]?.subDivision
                ) || getSubDivisionName(
                  (item.licenseData as any)?.manufacturingAddress?.district,
                  (item.licenseData as any)?.manufacturingAddress?.subDivision
                ) || ""
              );
              break;
            case "district":
              data[column.label] = getDistrictName(
                (item.licenseData as any)?.salePointAddress?.address?.district
              ) || getDistrictName(
                (item.licenseData as any)?.saleAddress?.[0]?.district
              ) || getDistrictName(
                (item.licenseData as any)?.manufacturingAddress?.district
              ) || "";
              break;
            case "dateOfLicenseIssue":
              data[column.label] = item.dateOfLicenseIssue instanceof Date
                ? item.dateOfLicenseIssue.toLocaleDateString()
                : String(item.dateOfLicenseIssue ?? "");
              break;
            case "dateOfValidity":
              data[column.label] = item.dateOfValidity instanceof Date
                ? item.dateOfValidity.toLocaleDateString()
                : String(item.dateOfValidity ?? "");
              break;
            case "status":
              data[column.label] = item.status || "";
              break;
          }
        }
      });
      return data;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pesticides");
    XLSX.writeFile(workbook, "Pesticides_Legacy_Applications.xlsx");
  };

  const handleView = (item: LegacyPesticidesDetails, type: string) => {
    // const encodedId = encodeURIComponent(btoa(item.id ?? ""));

  // Store in localStorage
  // localStorage.setItem("legacy-pesticides-id", encodedId);
    console.log("Item ID:", item.id);
    if (item.level === Level.DISTRICT) {
      if (item.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
        router.push(
          `/legacy-data/legacy-pesticides?isSubmit=${"submit"}&icon=true&id=${item.id}&selectedType=pesticide-household&option=${type}`
        );
      } else if (item.category === Category.INSECTICIDE_LICENSE) {
        router.push(
          `/legacy-data/legacy-pesticides?isSubmit=${"submit"}&icon=true&id=${item.id}&selectedType=pesticide-retail&option=${type}`
        );
      }
    }
    if (item.level === Level.STATE) {
      if (item.category === Category.MANUFACTURING) {
        const {
          MANUFACTURING_PESTICIDE_FORMULATIONS,
          MANUFACTURING_PESTICIDE_TECHNICALS,
          BOTH_FORMULATIONS_AND_TECHNICALS,
          LEAVE_LICENSE,
        } = SubCategory;

        if (
          item.subCategory &&
          [
            MANUFACTURING_PESTICIDE_FORMULATIONS,
            MANUFACTURING_PESTICIDE_TECHNICALS,
            BOTH_FORMULATIONS_AND_TECHNICALS,
            LEAVE_LICENSE,
          ].includes(item.subCategory)
        ) {
          if (item.status === "COMPLETED") {
            redirect(
              `/legacy-data/legacy-pesticides/legacy-state/manufacturing/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
            );
          } else {
            redirect(
              `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
            );
          }
        }
      } else if (item.category === Category.MARKETING) {
        if (item.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
          if (item.status === "COMPLETED") {
            redirect(
              `/legacy-data/legacy-pesticides/legacy-state/marketing/withInAp/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
            );
          } else {
            redirect(
              `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
            );
          }
        } else if (
          item.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP
        ) {
          if (item.status === "COMPLETED") {
            redirect(
              `/legacy-data/legacy-pesticides/legacy-state/marketing/otherAp/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
            );
          } else {
            redirect(
              `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
            );
          }
        } else if (
          item.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING
        ) {
          if (item.status === "COMPLETED") {
            redirect(
              `/legacy-data/legacy-pesticides/legacy-state/marketing/coMarketing/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
            );
          } else {
            redirect(
              `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
            );
          }
        } else if (
          item.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS
        ) {
          if (item.status === "COMPLETED") {
            redirect(
              `/legacy-data/legacy-pesticides/legacy-state/marketing/marketingByOthers/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
            );
          } else {
            redirect(
              `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
            );
          }
        }
      } else if (item.category === Category.PCO) {
        if (item.status === "COMPLETED") {
          redirect(
            `/legacy-data/legacy-pesticides/legacy-state/pco/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}`
          );
        } else {
          redirect(
            `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
          );
        }
      } else if (item.category === Category.BIO_PESTICIDES) {
        if (item.status === "COMPLETED") {
          redirect(
            `/legacy-data/legacy-pesticides/legacy-state/bio-pesticides/${item.id}?isSubmit=submit&licenceNumber=${item.licenseNumber}`
          );
        } else {
          redirect(
            `/legacy-data/legacy-staff/${item.id}?isSubmit=submit&icon=true&licenceNumber=${item.licenseNumber}&level=${item.level}&option=${type}`
          );
        }
      }
    }
  };

// const handleView = (item: LegacyPesticidesDetails, type: string) => {
//   // Store in localStorage
//   localStorage.setItem("legacy-pesticides-id", encodeURIComponent(btoa(item.id ?? "")));
//   localStorage.setItem("legacy-pesticides-licenseNumber", item.licenseNumber ?? "");
//   localStorage.setItem("legacy-pesticides-level", item.level ?? "");
//   localStorage.setItem("legacy-pesticides-option", type); // Store type in localStorage

//   if (item.level === Level.DISTRICT) {
//     if (item.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
//       router.push(
//         `/legacy-data/legacy-pesticides?isSubmit=submit&icon=true&selectedType=pesticide-household`
//       );
//     } else if (item.category === Category.INSECTICIDE_LICENSE) {
//       router.push(
//         `/legacy-data/legacy-pesticides?isSubmit=submit&icon=true&selectedType=pesticide-retail`
//       );
//     }
//   }
//   if (item.level === Level.STATE) {
//     if (item.category === Category.MANUFACTURING) {
//       const {
//         MANUFACTURING_PESTICIDE_FORMULATIONS,
//         MANUFACTURING_PESTICIDE_TECHNICALS,
//         BOTH_FORMULATIONS_AND_TECHNICALS,
//         LEAVE_LICENSE,
//       } = SubCategory;

//       if (
//         item.subCategory &&
//         [
//           MANUFACTURING_PESTICIDE_FORMULATIONS,
//           MANUFACTURING_PESTICIDE_TECHNICALS,
//           BOTH_FORMULATIONS_AND_TECHNICALS,
//           LEAVE_LICENSE,
//         ].includes(item.subCategory)
//       ) {
//         if (item.status === "COMPLETED") {
//           redirect(
//             `/legacy-data/legacy-pesticides/legacy-state/manufacturing?isSubmit=submit`
//           );
//         } else {
//           redirect(
//             `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//           );
//         }
//       }
//     } else if (item.category === Category.MARKETING) {
//       if (item.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
//         if (item.status === "COMPLETED") {
//           redirect(
//             `/legacy-data/legacy-pesticides/legacy-state/marketing/withInAp?isSubmit=submit`
//           );
//         } else {
//           redirect(
//             `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//           );
//         }
//       } else if (item.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
//         if (item.status === "COMPLETED") {
//           redirect(
//             `/legacy-data/legacy-pesticides/legacy-state/marketing/otherAp?isSubmit=submit`
//           );
//         } else {
//           redirect(
//             `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//           );
//         }
//       } else if (item.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
//         if (item.status === "COMPLETED") {
//           redirect(
//             `/legacy-data/legacy-pesticides/legacy-state/marketing/coMarketing?isSubmit=submit`
//           );
//         } else {
//           redirect(
//             `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//           );
//         }
//       } else if (item.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
//         if (item.status === "COMPLETED") {
//           redirect(
//             `/legacy-data/legacy-pesticides/legacy-state/marketing/marketingByOthers?isSubmit=submit`
//           );
//         } else {
//           redirect(
//             `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//           );
//         }
//       }
//     } else if (item.category === Category.PCO) {
//       if (item.status === "COMPLETED") {
//         redirect(
//           `/legacy-data/legacy-pesticides/legacy-state/pco?isSubmit=submit&icon=true`
//         );
//       } else {
//         redirect(
//           `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//         );
//       }
//     } else if (item.category === Category.BIO_PESTICIDES) {
//       if (item.status === "COMPLETED") {
//         redirect(
//           `/legacy-data/legacy-pesticides/legacy-state/bio-pesticides?isSubmit=submit`
//         );
//       } else {
//         redirect(
//           `/legacy-data/legacy-staff?isSubmit=submit&icon=true`
//         );
//       }
//     }
//   }
// };


  const handleDelete = (item: LegacyPesticidesDetails) => {
    setItemToDelete(item);
    setIsConfirmModalOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete?.id) {
      try {
        await softDeletePesticidesLegacyData(itemToDelete.id, accessToken);
        showSuccessToast("Record deleted successfully.");
        setPage(1);
        fetchAllData(1, searchTerm);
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

  const activeFilters = Object.entries(filters).filter(
    ([key, value]) => key !== "page" && key !== "perPage" && value
  );

  return (
    <div className="w-full">
      <div className="overflow-auto rounded-[10px] w-full">
        {selectedItems.length > 0 && (
          <div className="w-full p-4 bg-[#EBFFFD] flex justify-between items-end mb-4 mt-4 rounded-[10px]">
            <div className="flex items-center">
              <span className="text-[#2F4859] flex items-center">
                <RxCross2
                  onClick={handleUnselectAll}
                  className="cursor-pointer mr-2"
                />
                {selectedItems.length} selected
              </span>
            </div>
            <div>
              <Button
                className="bg-[#008F83] text-white"
                onClick={handleExport}
              >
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
                    sortedData.length > 0 &&
                    sortedData.every((item) =>
                      selectedItems.includes(item.id || (item.licenseNumber as string))
                    )
                  }
                  onCheckedChange={() => {
                    if (
                      sortedData.every((item) =>
                        selectedItems.includes(item.id || (item.licenseNumber as string))
                      )
                    ) {
                      setSelectedItems((prev) =>
                        prev.filter(
                          (id) =>
                            !sortedData.some(
                              (item) => (item.id || item.licenseNumber) === id
                            )
                        )
                      );
                    } else {
                      setSelectedItems((prev: any) => [
                        ...prev,
                        ...sortedData
                          .filter(
                            (item) =>
                              !prev.includes(item.id || item.licenseNumber)
                          )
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
              <TableHead className="p-4 whitespace-nowrap">
                <FaCog
                  className="cursor-pointer"
                  onClick={() => setIsColumnModalOpen(true)}
                />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.filter((col) => col.visible).length + 2}
                  className="text-center p-4"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : sortedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.filter((col) => col.visible).length + 2}
                  className="text-center p-4"
                >
                  No data found.
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((item, index) => (
                <TableRow key={index} className="hover:bg-gray-100">
                  <TableCell className="p-4">
                    <Checkbox
                      checked={selectedItems.includes(item.id || (item.licenseNumber as string))}
                      onCheckedChange={() => handleCheckboxChange(item.id || (item.licenseNumber as string))}
                    />
                  </TableCell>
                  {columns.map((column) =>
                    column.visible ? (
                      <TableCell key={column.key} className="p-4 whitespace-nowrap">
                        {column.key === "level" && (item.level || "")}
                        {column.key === "licenseCategory" && (item.category.replace(/_/g, " ") || "")}
                        {column.key === "licenseSubCategory" && (item.subCategory ? item.subCategory.replace(/_/g, " ") : "N/A")}
                        {column.key === "firmName" && (
                          (item.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName ||
                          (item.licenseData as any)?.nonFumigationFirmDetails?.firmName ||
                          (item.licenseData as any)?.insecticideFirmDetails?.firmName || ""
                        )}
                        {column.key === "licenseNumber" && (item.licenseNumber || "")}
                        {column.key === "mandal" && (
                          getMandalName(
                            (item.licenseData as any)?.salePointAddress?.address?.district,
                            (item.licenseData as any)?.salePointAddress?.address?.mmc
                          ) ||
                          getMandalName(
                            (item.licenseData as any)?.saleAddress?.[0]?.district,
                            (item.licenseData as any)?.saleAddress?.[0]?.mmc
                          ) ||
                          getMandalName(
                            (item.licenseData as any)?.manufacturingAddress?.district,
                            (item.licenseData as any)?.manufacturingAddress?.mmc
                          ) || ""
                        )}
                        {column.key === "subDivision" && (
                          toTitleCase(
                            getSubDivisionName(
                              (item.licenseData as any)?.salePointAddress?.address?.district,
                              (item.licenseData as any)?.salePointAddress?.address?.subDivision
                            ) ||
                            getSubDivisionName(
                              (item.licenseData as any)?.saleAddress?.[0]?.district,
                              (item.licenseData as any)?.saleAddress?.[0]?.subDivision
                            ) ||
                            getSubDivisionName(
                              (item.licenseData as any)?.manufacturingAddress?.district,
                              (item.licenseData as any)?.manufacturingAddress?.subDivision
                            ) || ""
                          )
                        )}
                        {column.key === "district" && (
                          getDistrictName(
                            (item.licenseData as any)?.salePointAddress?.address?.district
                          ) ||
                          getDistrictName(
                            (item.licenseData as any)?.saleAddress?.[0]?.district
                          ) ||
                          getDistrictName(
                            (item.licenseData as any)?.manufacturingAddress?.district
                          ) || ""
                        )}
                        {column.key === "dateOfLicenseIssue" && (
                          item.dateOfLicenseIssue instanceof Date
                            ? item.dateOfLicenseIssue.toLocaleDateString()
                            : String(item.dateOfLicenseIssue ?? "")
                        )}
                        {column.key === "dateOfValidity" && (
                          item.dateOfValidity instanceof Date
                            ? item.dateOfValidity.toLocaleDateString()
                            : String(item.dateOfValidity ?? "")
                        )}
                        {column.key === "status" && (
                          <span
                            className={`font-semibold ${item.status === "PENDING"
                              ? "text-red-500"
                              : item.status === "COMPLETED"
                                ? "text-green-600"
                                : ""
                              }`}
                          >
                            {item.status || ""}
                          </span>
                        )}
                      </TableCell>
                    ) : null
                  )}
                  <TableCell className="p-4 whitespace-nowrap">
                    <Popover>
                      <PopoverTrigger>
                        <PiDotsThreeOutlineVerticalBold className="cursor-pointer" size={20} />
                      </PopoverTrigger>
                      <PopoverContent className="w-32">
                        <div className="flex flex-col space-y-2">
                          <Button
                            variant="ghost"
                            className="justify-start"
                            onClick={() => handleView(item, "VIEW")}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            className="justify-start"
                            onClick={() => handleView(item, "EDIT")}
                          >
                            Edit
                          </Button>
                          {hasDeletePrivilege && (
                            <Button
                              variant="ghost"
                              className="justify-start text-red-600"
                              onClick={() => handleDelete(item)}
                            >
                              Delete
                            </Button>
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
              <div
                key={column.key}
                className="flex items-center space-x-2 mb-2"
              >
                <Checkbox
                  checked={column.visible}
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