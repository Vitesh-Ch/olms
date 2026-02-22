"use client";

import React, { useEffect, useState } from "react";
import { Text } from "@/components/ui/typography";
import { Search } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getStaff } from "@/actions/staff/staff";
import { Staff, Status } from "@/sharedinterfaces/staff/staff.interface";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import StaffTable from "./components/StaffTable";
import { useLoading } from "@/hooks/use-loading";

export default function EmployeeHomeScreen() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [allStaffData, setAllStaffData] = useState<Staff[]>([] as Staff[]);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ? session.accessToken : "";
  const router = useRouter();
  const handleApiError = useApiErrorHandler();
  const {showLoading, hideLoading} = useLoading()

  useEffect(() => {
    if (accessToken) {
      fetchAllStaff();
    }
  }, [accessToken]);

  const fetchAllStaff = async () => {
    try {
      showLoading()
      const staffData = await getStaff(accessToken);
      if (!staffData) {
        return;
      }
      setAllStaffData(staffData || []);
    } catch (error) {
      handleApiError(error);
    }finally {
      hideLoading()
    }
  };

  const fetchSeeds = async () => {
    return allStaffData.filter((staff) =>
      staff.staffDesignations?.some((sd) =>
        sd.designation?.department?.toLowerCase() === "seeds"
      )
    );
  };

  const fetchPesticides = async () => {
    return allStaffData.filter((staff) =>
      staff.staffDesignations?.some((sd) =>
        sd.designation?.department?.toLowerCase() === "pesticides"
      )
    );
  };

  const fetchFertilizers = async () => {
    return allStaffData.filter((staff) =>
      staff.staffDesignations?.some((sd) =>
        sd.designation?.department?.toLowerCase() === "fertilizers"
      )
    );
  };

  const tabs = [
    { value: "All", label: "All", fetch: async () => allStaffData },
    { value: "Seeds", label: "Seeds", fetch: fetchSeeds },
    { value: "Pesticides", label: "Pesticides", fetch: fetchPesticides },
    { value: "Fertilizers", label: "Fertilizers", fetch: fetchFertilizers },
  ];

  const handleNewEmployee = async () => {
    router.push(`/admin/employee/add-edit-employee`);
  };

  return (
    <div className="min-h-screen py-24">
      <Text className="text-[#0B5F72] font-bold opacity-[100%] mb-4">
        Employee list
      </Text>

      <div className="p-4 bg-white border border-[#EAEAEA] rounded-[10px]">
        <div className="w-full p-4">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <Tabs
              defaultValue="All"
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-[500px] h-[48px] bg-white border border-[#EAEAEA] rounded-[5px] opacity-100 p-1"
            >
              <TabsList className="flex w-full justify-evenly">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="flex-1 h-[35px] text-sm font-medium flex items-center justify-center transition-all duration-200 rounded-[5px] 
                      data-[state=active]:bg-[#008F83] 
                      data-[state=active]:text-white 
                      data-[state=active]:shadow-[3px_5px_6px_#00000034]"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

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
                  className="pl-10 pr-4 py-2 h-10"
                />
              </div>
              <Button
                className="w-[182px] h-[45px] text-white bg-[#008F83] border border-[#CECECE] rounded-[10px] opacity-100"
                onClick={handleNewEmployee}
              >
                New employee
              </Button>
            </div>
          </div>

          <Tabs value={activeTab} className="w-full border-gray-300">
            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <StaffTable
                  fetchData={tab.fetch}
                  searchTerm={searchTerm}
                  isActive={activeTab === tab.value}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}