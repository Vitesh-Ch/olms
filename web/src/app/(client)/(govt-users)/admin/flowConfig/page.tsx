"use client";

import React from "react";
import { Text } from "@/components/ui/typography";
import { FlowConfigList } from "./FlowConfigList";
import { Department } from "@/sharedutilities/enum/department";
import { useSearchParams } from "next/navigation";

export default function FlowConfigPage() {
  const searchParams = useSearchParams();
  const department = searchParams.get("department") as Department;
  return (
    <div className="min-h-screen py-24">
      <Text className="text-[#0B5F72] font-bold opacity-[100%] mb-4">
        Application Work Flow list
      </Text>
      <div className="p-4 bg-white border border-[#EAEAEA] rounded-[10px]">
        <FlowConfigList department={department} />
      </div>
    </div>
  );
}