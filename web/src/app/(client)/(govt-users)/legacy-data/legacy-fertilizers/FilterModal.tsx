"use client";

import React, { useState, useEffect, useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Filter } from "@/sharedinterfaces/filters/filter.interface";
import { getJurisdictionsDataByStaffId } from "@/actions/staff/staffDesignation";
import { useSession } from "next-auth/react";
import { getDistrictName, getMandal, getSubDivisionName, toTitleCase } from "@/components/utils/helpers";
import { useApiErrorHandler } from "@/components/utils/error-handles";

interface JurisdictionRecord {
  id: string;
  stateCode: string;
  districtCode: string;
  divisionCode: string | null;
  mandalCode: string | null;
  isDeleted: boolean;
  createdTimeStamp: string;
  updatedTimeStamp: string | null;
}

interface JurisdictionData {
  districts: string[];
  divisions: { [districtCode: string]: string[] };
  mandals: { [divisionCode: string]: string[] };
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: Filter) => void;
  availableColumns: {
    key: keyof Omit<Filter, "page" | "perPage">;
    label: string;
  }[];
  resetFilters: () => void;
  initialFilters?: Filter;
  type: string;
}

function FilterModal({
  isOpen,
  onClose,
  onApply,
  availableColumns,
  resetFilters,
  initialFilters = { page: 1, perPage: 10 },
  type
}: FilterModalProps) {
  const [selectedColumns, setSelectedColumns] = useState<{
    [key in keyof Omit<Filter, "page" | "perPage">]?: boolean;
  }>({});
  const [filterValues, setFilterValues] = useState<Filter>(initialFilters);
  const [typeAheadSuggestions, setTypeAheadSuggestions] = useState<{
    [key in keyof Omit<Filter, "page" | "perPage">]?: {
      label: string;
      value: string;
    }[];
  }>({});
  const [jurisdictionData, setJurisdictionData] = useState<JurisdictionData>({
    districts: [],
    divisions: {},
    mandals: {},
  });
  const [jurisdictions, setJurisdictions] = useState<JurisdictionRecord[]>([]);

  const { data: session } = useSession();
  const handleApiError = useApiErrorHandler();

  const typeAheadRefs = useRef<{
    [key in keyof Omit<Filter, "page" | "perPage">]?: HTMLDivElement;
  }>({});

  useEffect(() => {
    if (isOpen) {
      const initialSelectedColumns: {
        [key in keyof Omit<Filter, "page" | "perPage">]?: boolean;
      } = {};
      availableColumns.forEach((column) => {
        if (initialFilters[column.key]) {
          initialSelectedColumns[column.key] = true;
        }
      });
      setSelectedColumns(initialSelectedColumns);
      setFilterValues(initialFilters);
    }
  }, [isOpen, initialFilters, availableColumns]);

  useEffect(() => {
    const fetchJurisdictions = async () => {
      if (session?.user.id && session?.accessToken) {
        try {
          const jurisdictionsData: any[] =
            await getJurisdictionsDataByStaffId(
              session.user.id,
              type,
              session.accessToken
            ) || {} as JurisdictionRecord[];
          if (!jurisdictionsData) {
            return;
          }

          setJurisdictions(jurisdictionsData);

          // Process the data
          const districts = [
            ...new Set(jurisdictionsData.map((j) => j.districtCode)),
          ];
          const divisions: { [districtCode: string]: string[] } = {};
          const mandals: { [divisionCode: string]: string[] } = {};

          // Populate divisions per district
          districts.forEach((district) => {
            const districtDivisions = [
              ...new Set(
                jurisdictionsData
                  .filter(
                    (j) => j.districtCode === district && j.divisionCode !== null
                  )
                  .map((j) => j.divisionCode!)
              ),
            ];
            divisions[district] = districtDivisions;
          });

          // Populate mandals per division
          const allDivisions = [
            ...new Set(
              jurisdictionsData
                .filter((j) => j.divisionCode !== null)
                .map((j) => j.divisionCode!)
            ),
          ];
          allDivisions.forEach((division) => {
            const divisionMandals = [
              ...new Set(
                jurisdictionsData
                  .filter(
                    (j) => j.divisionCode === division && j.mandalCode !== null
                  )
                  .map((j) => j.mandalCode!)
              ),
            ];
            mandals[division] = divisionMandals;
          });

          setJurisdictionData({
            districts,
            divisions,
            mandals,
          });
        } catch (error) {
          handleApiError(error);
        }
      }
    };

    fetchJurisdictions();
  }, [session]);

  // Handle clicks outside typeahead to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const clickedOutsideAll = Object.keys(typeAheadRefs.current).every(
        (column) => {
          const ref = typeAheadRefs.current[
            column as keyof Omit<Filter, "page" | "perPage">
          ];
          return ref && !ref.contains(event.target as Node);
        }
      );

      if (clickedOutsideAll && Object.keys(typeAheadSuggestions).length > 0) {
        setTypeAheadSuggestions({});
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [typeAheadSuggestions]);

  // Find the division and district for a given mandal
  const findDivisionAndDistrictForMandal = (
    mandal: string
  ): { division?: string; district?: string } => {
    const record = jurisdictions.find((j) => j.mandalCode === mandal);
    return {
      division: record?.divisionCode ?? "",
      district: record?.districtCode ?? "",
    };
  };

  // Find the district for a given division
  const findDistrictForDivision = (
    division: string
  ): { district?: string } => {
    const record = jurisdictions.find((j) => j.divisionCode === division);
    return {
      district: record?.districtCode ?? "",
    };
  };

  // Generate suggestions for each column
  const getSuggestionsForColumn = (
    column: keyof Omit<Filter, "page" | "perPage">
  ): { label: string; value: string }[] => {
    switch (column) {
      case "district":
        return jurisdictionData.districts.map((district) => ({
          label: getDistrictName(district) ?? district,
          value: district,
        }));
      case "division":
        // Show all divisions if no district is selected, otherwise filter by district
        const allDivisions = filterValues.district
          ? jurisdictionData.divisions[filterValues.district] || []
          : [...new Set(Object.values(jurisdictionData.divisions).flat())];
        return allDivisions.map((division) => {
          const district = filterValues.district || findDistrictForDivision(division).district || "";
          return {
            label: toTitleCase(getSubDivisionName(district, division)) ?? division,
            value: division,
          };
        });
      case "mandal":
        if (filterValues.division) {
          const mandals = jurisdictionData.mandals[filterValues.division] || [];
          const district = filterValues.district || findDistrictForDivision(filterValues.division).district || "";
          return mandals.map((mandal) => ({
            label: getMandal(district, filterValues.division ?? "", mandal) ?? mandal,
            value: mandal,
          }));
        } else {
          // Show all mandals, looking up district and division for each
          const allMandals = [...new Set(Object.values(jurisdictionData.mandals).flat())];
          return allMandals
            .map((mandal) => {
              const { district, division } = findDivisionAndDistrictForMandal(mandal);
              if (district && division) {
                return {
                  label: getMandal(district, division, mandal) ?? mandal,
                  value: mandal,
                };
              }
              return null;
            })
            .filter((item): item is { label: string; value: string } => item !== null);
        }
      case "category":
        return []; // Replace with actual category suggestions if available
      case "subCategory":
        return []; // Replace with actual subcategory suggestions if available
      default:
        return [];
    }
  };

  const handleCheckboxChange = (
    column: keyof Omit<Filter, "page" | "perPage">
  ) => {
    setSelectedColumns((prev) => {
      const newState = { ...prev, [column]: !prev[column] };
      if (!newState[column]) {
        const newFilterValues = { ...filterValues };
        delete newFilterValues[column];
        setFilterValues(newFilterValues);
        setTypeAheadSuggestions((prev) => {
          const newSuggestions = { ...prev };
          delete newSuggestions[column];
          return newSuggestions;
        });
      } else {
        // Clear suggestions for all other columns to close their typeaheads
        setTypeAheadSuggestions((prev) => {
          const newSuggestions: typeof prev = {};
          newSuggestions[column] = getSuggestionsForColumn(column);
          return newSuggestions;
        });
      }
      return newState;
    });
  };

  const handleTypeAheadChange = (
    column: keyof Omit<Filter, "page" | "perPage">,
    value: string
  ) => {
    setFilterValues((prev) => ({ ...prev, [column]: value }));
    const allSuggestions = getSuggestionsForColumn(column);
    const filteredSuggestions = allSuggestions.filter((item) =>
      item.label.toLowerCase().includes(value.toLowerCase())
    );
    setTypeAheadSuggestions((prev) => ({
      ...prev,
      [column]: filteredSuggestions,
    }));
  };

  const handleTypeAheadClick = (
    column: keyof Omit<Filter, "page" | "perPage">
  ) => {
    if (selectedColumns[column]) {
      setTypeAheadSuggestions((prev) => ({
        ...prev,
        [column]: getSuggestionsForColumn(column),
      }));
    }
  };

  const handleSuggestionSelect = (
    column: keyof Omit<Filter, "page" | "perPage">,
    value: string
  ) => {
    setFilterValues((prev) => {
      const newValues = { ...prev, [column]: value };
      
      // Reset dependent fields when their parent changes
      if (column === "district") {
        newValues.division = "";
        newValues.mandal = "";
      } else if (column === "division") {
        newValues.mandal = "";
      } else if (column === "mandal") {
        const { district, division } = findDivisionAndDistrictForMandal(value);
        if (district) newValues.district = district;
        if (division) newValues.division = division;
      }
      
      return newValues;
    });
  
    setTypeAheadSuggestions({});
  };

  const handleApply = () => {
    onApply(filterValues);
    onClose();
  };

  const handleClear = () => {
    resetFilters();
    setSelectedColumns({});
    setFilterValues({ page: 1, perPage: 10 });
    setTypeAheadSuggestions({});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] bg-white rounded-lg shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-gray-800">Filter Options</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 p-4">
          {availableColumns.map((column) => (
            <div key={column.key} className="flex flex-col">
              <div className="flex items-center">
                <Checkbox
                  checked={selectedColumns[column.key] || false}
                  onCheckedChange={() => handleCheckboxChange(column.key)}
                  className="h-5 w-5"
                />
                <span className="ml-3 text-gray-700 font-medium">{column.label}</span>
              </div>
              {selectedColumns[column.key] && (
                <div
                  className="ml-8 mt-3 relative"
                  ref={(el) => {
                    typeAheadRefs.current[column.key] = el!;
                  }}
                >
                  <Input
                    placeholder={`Search ${column.label}`}
                    value={
                      filterValues[column.key]
                        ? getSuggestionsForColumn(column.key).find(
                            (item) => item.value === filterValues[column.key]
                          )?.label || filterValues[column.key] || ""
                        : ""
                    }
                    onChange={(e) =>
                      handleTypeAheadChange(column.key, e.target.value)
                    }
                    onClick={() => handleTypeAheadClick(column.key)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#008F83] focus:border-transparent transition-all"
                  />
                  {typeAheadSuggestions[column.key] && typeAheadSuggestions[column.key]!.length > 0 && (
                    <div className="absolute z-20 w-full bg-white border border-gray-200 rounded-lg mt-2 max-h-48 overflow-y-auto shadow-lg">
                      {typeAheadSuggestions[column.key]!.map(
                        (suggestion: { label: string; value: string }, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 hover:bg-gray-50 cursor-pointer text-gray-700 transition-colors duration-150"
                            onClick={() =>
                              handleSuggestionSelect(column.key, suggestion.value)
                            }
                          >
                            {suggestion.label}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <DialogFooter className="flex justify-end space-x-3 p-4 border-t border-gray-200">
          <Button
            className="bg-gray-200 text-gray-800 hover:bg-gray-300 px-4 py-2 rounded-lg transition-colors"
            onClick={handleClear}
          >
            Clear
          </Button>
          <Button
            className="bg-gray-200 text-gray-800 hover:bg-gray-300 px-4 py-2 rounded-lg transition-colors"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="bg-[#008F83] text-white hover:bg-[#007770] px-4 py-2 rounded-lg transition-colors"
            onClick={handleApply}
          >
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default FilterModal;