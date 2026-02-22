"use client";

import React from "react";
import { Text } from "@/components/ui/typography";
import LicenseTable from "./DataTable";

export default function HomeScreen() {

  return (
    <div className="min-h-screen py-24 max-w-[100%] overflow-hidden">
      <Text className="text-[#0B5F72] font-bold mb-4 text-xl ml-6 mt-2">
       Legacy data list
      </Text>

      <div className="bg-white border border-[#EAEAEA] rounded-[10px]  max-w-[100%] overflow-hidden">
        <LicenseTable />
      </div>
    </div>
  );
}