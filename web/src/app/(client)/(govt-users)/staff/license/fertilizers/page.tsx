"use client";

import React from "react";
import { Text } from "@/components/ui/typography";
import { FertilizersList } from "./FertilizersList";

export default function LicensesScreen() {
  return (
    <div className="min-h-screen py-24">
      <Text className="text-[#0B5F72] font-bold opacity-[100%] mb-4">
        Fertilizers License list
      </Text>

      <div className="p-4 bg-white border border-[#EAEAEA] rounded-[10px]">
        <FertilizersList />
      </div>
    </div>
  );
}
