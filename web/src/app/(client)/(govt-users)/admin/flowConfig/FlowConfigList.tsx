"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, Search, Eye } from "lucide-react";
import { ApplicationForm } from "@/sharedinterfaces/applicationForm/applicationForm.interface";
import { useRouter } from "next/navigation";
import { findApplicationForms } from "@/actions/applicationForm/applicationForm";
import { useSession } from "next-auth/react";
import { Department } from "@/sharedutilities/enum/department";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setSelectedTab } from "@/redux/slices/stepSlice";
import { useLoading } from "@/hooks/use-loading";
import { useShowErrorToast } from "@/components/shared/toasts";

export function FlowConfigList({ department }: { department: Department }) {
  const [applicationFormData, setApplicationFormData] = useState<ApplicationForm[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<keyof ApplicationForm | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const router = useRouter();
  const dispatch = useDispatch();
  const componentId = "flowConfigList";
  const { data: session } = useSession();
    const { showErrorToast } = useShowErrorToast();
    const { showLoading, hideLoading } = useLoading()

  const selectedTab = useSelector(
    (state: RootState) => state.step.selectedTab[componentId] || "New"
  ) as "New" | "Renewal" | "Amendment" | "Reports";

  if (!session?.accessToken) {
    return null;
  }

  useEffect(() => {
    try{
      showLoading()
      const getData = async () => {
        const data = await findApplicationForms(department, session.accessToken);
        setApplicationFormData(data);
      };
      getData();
    }catch (error: Error | any) {
      showErrorToast(error.message);
    }finally {
      hideLoading()
    }
  }, [department, session.accessToken]);

  const handleSort = (key: keyof ApplicationForm) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const filteredData = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    let filtered = applicationFormData.filter((item) =>
      item.type.toLowerCase() === selectedTab.toLowerCase()
    );

    filtered = filtered.filter((item) =>
      [item.name, item.department, item.category, item.level, item.subCategory, item.type].some((value) =>
        value.toLowerCase().includes(lowerSearch)
      )
    );

    if (!sortKey) return filtered;

    return [...filtered].sort((a, b) => {
      const valA = a[sortKey] || "";
      const valB = b[sortKey] || "";
      if (sortKey === "createdTimeStamp" || sortKey === "updatedTimeStamp") {
        const dateA = valA instanceof Date ? valA : new Date(valA as string);
        const dateB = valB instanceof Date ? valB : new Date(valB as string);
        return sortAsc ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
      }
      return sortAsc ? valA.toString().localeCompare(valB.toString()) : valB.toString().localeCompare(valA.toString());
    });
  }, [applicationFormData, searchTerm, sortKey, sortAsc, selectedTab]);

  const handleEditClick = (id: string) => {
    router.push(`/admin/flowConfig/AddFlowConfig/${id}`);
  };

  const tabTypes: ("New" | "Renewal" | "Amendment" | "Reports")[] = [
    "New",
    "Renewal",
    "Amendment",
    // "Reports",
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex bg-white rounded-md overflow-hidden p-1">
          <Tabs
            className="w-full sm:w-[500px] h-[48px] bg-white border border-[#EAEAEA] rounded-[5px] opacity-100 p-1"
            value={selectedTab}
            onValueChange={(value) => {
              dispatch(setSelectedTab({ componentId, tab: value }));
            }}
          >
            <TabsList className="flex w-full justify-evenly">
              {tabTypes.map((t) => (
                <TabsTrigger
                  key={t}
                  value={t}
                  className="flex-1 h-[35px] text-sm font-medium flex items-center justify-center transition-all duration-200 rounded-[5px] 
                   data-[state=active]:bg-[#008F83] 
                   data-[state=active]:text-white 
                   data-[state=active]:shadow-[3px_5px_6px_#00000034]"
                >
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="relative max-w-sm w-full">
          <Search
            className="absolute left-3 top-1/2 z-10 translate-y-[-50%] text-black"
            size={18}
          />
          <Input
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 h-12"
          />
        </div>
      </div>

      <div className="overflow-auto rounded-[10px]">
        <Table className="min-w-full">
          <TableHeader className="bg-[#008F83] text-white">
            <TableRow>
              {[
                { key: "name", label: "Name" },
                { key: "department", label: "Department" },
                { key: "category", label: "Category" },
                { key: "level", label: "Level" },
                { key: "subCategory", label: "Sub Category" },
                { key: "type", label: "Type" },
                { key: "actions", label: "Actions" },
              ].map((col) => (
                <TableHead
                  key={col.key}
                  onClick={col.key !== "actions" ? () => handleSort(col.key as keyof ApplicationForm) : undefined}
                  className={col.key !== "actions" ? "cursor-pointer select-none" : ""}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {sortKey === col.key &&
                      col.key !== "actions" as string &&
                      (sortAsc ? (
                        <ArrowUp size={16} />
                      ) : (
                        <ArrowDown size={16} />
                      ))}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  No data found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.department}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.level}</TableCell>
                  <TableCell>{item.subCategory}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>
                    <Button variant="link" onClick={() => handleEditClick(item?.id)}>
                      <Eye />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}