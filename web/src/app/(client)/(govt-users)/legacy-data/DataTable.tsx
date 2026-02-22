"use client";

import React, { useMemo, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Privilege, Role } from "@/sharedinterfaces/auth/role.interface";
import SeedsLegacyTable from "./legacy-seeds/SeedsLegacyTable";
import PesticidesLegacyTable from "./legacy-pesticides/PesticidesLegacyTable";
import FertilizersLegacyTable from "./legacy-fertilizers/FertilizersLegacyTable";
import LicenseNumberModal from "./legacy-fertilizers/legacy-form/LicenseNumberModal";
import { getLegacyFertilizer } from "@/actions/legacy/fertilizers/fertilizersLegacyApplication";
import { useSession } from "next-auth/react";
import LegacySeedsTypeSelector from "./legacy-seeds/LegacySeedsTypeSelector";
import LegacyPesticidesTypeSelector from "./legacy-pesticides/LegacyPesticidesTypeSelector";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setSelectedTab } from "@/redux/slices/stepSlice";
import DuplicateLicensesModal from "./legacy-fertilizers/DuplicateLicensesModal";
import { Filter } from "@/sharedinterfaces/filters/filter.interface";
import FilterModal from "./legacy-fertilizers/FilterModal";

const seedsPrivilegesForCreate = [
  Privilege.SEEDS_LEGACY_CREATE,
  Privilege.SEEDS_LEGACY,
  Privilege.LEGACY_WRITE,
];

const seedsPrivilegesForUpdate = [
  Privilege.SEEDS_LEGACY_UPDATE,
  Privilege.SEEDS_LEGACY,
  Privilege.LEGACY_WRITE,
];

const seedsPrivilegesForDelete = [
  Privilege.SEEDS_LEGACY_DELETE,
  Privilege.SEEDS_LEGACY,
  Privilege.LEGACY_WRITE,
];

const seedsPrivilegesForRead = [
  ...seedsPrivilegesForCreate,
  ...seedsPrivilegesForUpdate,
  ...seedsPrivilegesForDelete,
  Privilege.LEGACY_READ,
];

const pesticidesPrivilegesForWrite = [
  Privilege.PESTICIDES_LEGACY_DISTRICT_WRITE,
  Privilege.PESTICIDES_LEGACY_STATE_WRITE,
  Privilege.PESTICIDES_LEGACY,
  Privilege.LEGACY_WRITE,
];

const pesticidesPrivilegesForRead = [
  ...pesticidesPrivilegesForWrite,
  Privilege.PESTICIDES_LEGACY_READ,
  Privilege.LEGACY_READ,
];

const fertilizersPrivilegesForCreate = [
  Privilege.FERTILIZERS_LEGACY_CREATE,
  Privilege.FERTILIZERS_LEGACY,
  Privilege.LEGACY_WRITE,
];

const fertilizersPrivilegesForRead = [
  ...fertilizersPrivilegesForCreate,
  Privilege.FERTILIZERS_LEGACY_READ,
  Privilege.LEGACY_READ,
];

type DuplicateLicense = {
  licenseNumber: string;
};

type DuplicatesMap = {
  [oldLicenseNumber: string]: DuplicateLicense[];
};

export default function LicenseTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSeedModelOpen, setIsSeedModelOpen] = useState(false);
  const [isPesticidesModelOpen, setIsPesticidesModelOpen] = useState(false);
  const [isPesticidesFilterModelOpen, setIsPesticidesFilterModelOpen] = useState(false);
  const [isFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<Filter>({ page: 1, perPage: 10 });
  const [pesticidesFilters, setPesticidesFilters] = useState<Filter>({ page: 1, perPage: 10 });
  const { data: session } = useSession();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [duplicateLicenses, setDuplicateLicenses] = useState<DuplicatesMap>({});
  const userPrivileges = session?.user?.privileges || [];

  const dispatch = useDispatch();
  const componentId = "licenseTable";
  const type = useSelector(
    (state: RootState) => state.step.selectedTab[componentId] || "seeds"
  ) as "seeds" | "pesticides" | "Fertilizers";

  // Determine accessible tabs based on privileges
  const accessibleTabs = useMemo(() => {
    const tabs: (keyof typeof legacyConfig)[] = [];
    if (userPrivileges.some((privilege) => seedsPrivilegesForRead.includes(privilege))) {
      tabs.push("seeds");
    }
    if (userPrivileges.some((privilege) => pesticidesPrivilegesForRead.includes(privilege))) {
      tabs.push("pesticides");
    }
    if (userPrivileges.some((privilege) => fertilizersPrivilegesForRead.includes(privilege))) {
      tabs.push("Fertilizers");
    }
    return tabs;
  }, [userPrivileges]);

  // Set default tab to the first accessible tab if the current type is not accessible
  useMemo(() => {
    if (!accessibleTabs.includes(type) && accessibleTabs.length > 0) {
      dispatch(setSelectedTab({ componentId, tab: accessibleTabs[0] }));
    }
  }, [accessibleTabs, type, dispatch, componentId]);

  const checkPrivilege = (privileges: Privilege[]) => {
    if (type === "seeds") {
      return privileges.some((privilege) =>
        seedsPrivilegesForCreate.includes(privilege)
      );
    }
    if (type === "pesticides") {
      return privileges.some((privilege) =>
        pesticidesPrivilegesForWrite.includes(privilege)
      );
    }
    if (type === "Fertilizers") {
      return privileges.some((privilege) =>
        fertilizersPrivilegesForCreate.includes(privilege)
      );
    }
    return false;
  };

  const legacyConfig = useMemo(
    () => ({
      seeds: {
        privilege: checkPrivilege(userPrivileges),
        label: "Add New Seed Legacy Data",
      },
      pesticides: {
        privilege: checkPrivilege(userPrivileges),
        label: "Add New Pesticide Legacy Data",
      },
      Fertilizers: {
        privilege: checkPrivilege(userPrivileges),
        label: "Add New Fertilizer Legacy Data",
      },
    }),
    [type, userPrivileges]
  );

  const handleLegacyLicenseType = () => {
    if (
      userPrivileges.some((privilege) =>
        seedsPrivilegesForCreate.includes(privilege)
      ) &&
      type === "seeds"
    ) {
      setIsSeedModelOpen(true);
    } else if (
      userPrivileges.some((privilege) =>
        pesticidesPrivilegesForWrite.includes(privilege)
      ) &&
      type === "pesticides"
    ) {
      setIsPesticidesModelOpen(true);
    } else if (
      userPrivileges.some((privilege) =>
        fertilizersPrivilegesForCreate.includes(privilege)
      ) &&
      type === "Fertilizers"
    ) {
      setIsFertilizerModelOpen(true);
    }
  };

  const clearFilters = useCallback(() => {
    setFilters({ page: 1, perPage: 10 });
  }, []);

  const clearPesticidesFilters = useCallback(() => {
    setPesticidesFilters({ page: 1, perPage: 10 });
  }, []);

  const availableColumns: {
    key: keyof Omit<Filter, "page" | "perPage">;
    label: string;
  }[] = [
    { key: "district", label: "District" },
    { key: "division", label: "Sub Division" },
    { key: "mandal", label: "Mandal" },
    { key: "category", label: "License Category" },
    { key: "subCategory", label: "License Type" },
  ];

  function getFilteredColumns() {
    if (!session) {
      return [];
    }
    if (session.user.role === Role.ADMIN) {
      return availableColumns;
    }

    if (session.user.designation === "MAO") {
      return availableColumns.filter(
        (column) => column.key === "category" || column.key === "subCategory"
      );
    }

    if (session.user.designation === "DAO") {
      return availableColumns.filter((column) => column.key !== "district");
    }

    if (session.user.designation === "ADA (Regular)") {
      return availableColumns.filter(
        (column) => column.key !== "district" && column.key !== "division"
      );
    }

    return availableColumns;
  }

  const columnsToDisplay = getFilteredColumns();

  const renderTable = () => {
    if (
      type === "seeds" &&
      userPrivileges.some((privilege) =>
        seedsPrivilegesForRead.includes(privilege)
      )
    ) {
      return <SeedsLegacyTable searchTerm={searchTerm} />;
    }
    if (
      type === "pesticides" &&
      userPrivileges.some((privilege) =>
        pesticidesPrivilegesForRead.includes(privilege)
      )
    ) {
      return (
        <PesticidesLegacyTable
          searchTerm={searchTerm}
          filters={pesticidesFilters}
          clearFilters={clearPesticidesFilters}
        />
      );
    }
    if (
      type === "Fertilizers" &&
      userPrivileges.some((privilege) =>
        fertilizersPrivilegesForRead.includes(privilege)
      )
    ) {
      return (
        <FertilizersLegacyTable
          searchTerm={searchTerm}
          filters={filters}
          clearFilters={clearFilters}
        />
      );
    }
    return (
      <div className="text-red-500 text-center">
        No valid privilege found for selected category.
      </div>
    );
  };
  const accessToken = session?.accessToken ?? "";

  const handleDuplicates = async () => {
    try {
      const res = await getLegacyFertilizer(accessToken);
      setDuplicateLicenses(res.duplicatesHashmap);
      setIsModalOpen(true);
    } catch (error) {
      console.error("Error finding duplicates:", error);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setDuplicateLicenses({});
  };

  // If no tabs are accessible, render a message
  if (accessibleTabs.length === 0) {
    return (
      <div className="p-4">
        <div className="text-red-500 text-center">
          You do not have sufficient privileges to view any license categories.
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
        <div className=" bg-white rounded-md overflow-hidden p-1">
          <Tabs
            className="w-[500px] h-[48px] bg-white  rounded-[5px] opacity-100 p-1"
            value={type}
            onValueChange={(value) => {
              dispatch(setSelectedTab({ componentId, tab: value }));
            }}
          >
            <TabsList className="w-full align-start justify-start">
              {accessibleTabs.map((t) => (
                <TabsTrigger
                  key={t}
                  value={t}
                  className="w-36 h-[35px] text-sm font-medium items-center justify-center transition-all duration-200 rounded-[5px] 
                   data-[state=active]:bg-[#008F83] 
                   data-[state=active]:text-white 
                   data-[state=active]:shadow-[3px_5px_6px_#00000034]"
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      <div className="w-full">

        <div className="flex flex-row justify-between gap-4 ">
          <div className="relative flex-1 w-full">
            <Search
              className="absolute left-3 top-1/2 z-10 translate-y-[-50%] text-black"
              size={18}
            />
            <Input
              placeholder={type === 'seeds' ? "Search by Firm Name or License Number or Status" : 'Search by Firm Name'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 h-12"
            />
          </div>
          {type === "Fertilizers" && accessibleTabs.includes("Fertilizers") && (
            <div>
              <Button
                className="w-full rounded-md bg-[#0B5F72] px-4 py-6 text-base text-white hover:bg-[#0B5F72] hover:opacity-80 sm:w-auto"
                onClick={handleDuplicates}
              >
                Find Duplicates
              </Button>
              <Button
                className="w-full rounded-md bg-[#0B5F72] px-4 py-6 ml-4 text-base text-white hover:bg-[#0B5F72] hover:opacity-80 sm:w-auto"
                onClick={() => setIsFilterModalOpen(true)}
              >
                Filter
              </Button>
            </div>
          )}
          {type === "pesticides" && accessibleTabs.includes("pesticides") && (
            <Button
              className="w-full rounded-md bg-[#0B5F72] px-4 py-6  text-base text-white hover:bg-[#0B5F72] hover:opacity-80 sm:w-auto"
              onClick={() => setIsPesticidesFilterModelOpen(true)}
            >
              Filter
            </Button>
          )}
          {legacyConfig[type].privilege && accessibleTabs.includes(type) && (
            <Button
              className="rounded-md bg-[#0B5F72] px-4 py-6 text-base text-white w-full sm:w-auto hover:bg-[#0B5F72] hover:opacity-80"
              onClick={handleLegacyLicenseType}
            >
              {legacyConfig[type].label}
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">{renderTable()}</div>
      {type === "seeds" && accessibleTabs.includes("seeds") && (
        <LegacySeedsTypeSelector
          isOpen={isSeedModelOpen}
          onClose={() => setIsSeedModelOpen(false)}
        />
      )}
      {type === "pesticides" && accessibleTabs.includes("pesticides") && (
        <>
          <LegacyPesticidesTypeSelector
            isOpen={isPesticidesModelOpen ?? false}
            onContinue={() => setIsPesticidesModelOpen?.(false)}
            onClose={() => setIsPesticidesModelOpen?.(false)}
          />
          <FilterModal
            isOpen={isPesticidesFilterModelOpen}
            onClose={() => setIsPesticidesFilterModelOpen(false)}
            onApply={setPesticidesFilters}
            availableColumns={columnsToDisplay}
            resetFilters={clearPesticidesFilters}
            initialFilters={pesticidesFilters}
            type="pesticides"
          />
        </>
      )}
      {type === "Fertilizers" && accessibleTabs.includes("Fertilizers") && (
        <>
          <LicenseNumberModal
            isOpen={isFertilizerModelOpen ?? false}
            onContinue={() => setIsFertilizerModelOpen?.(false)}
            onClose={() => setIsFertilizerModelOpen?.(false)}
          />
          <FilterModal
            isOpen={isFilterModalOpen}
            onClose={() => setIsFilterModalOpen(false)}
            onApply={setFilters}
            availableColumns={columnsToDisplay}
            resetFilters={clearFilters}
            initialFilters={filters}
            type="Fertilizers"
          />
        </>
      )}
      <DuplicateLicensesModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        duplicateLicenses={duplicateLicenses}
      />
    </div>
  );
}