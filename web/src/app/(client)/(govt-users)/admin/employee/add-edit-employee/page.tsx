"use client";

import { Text } from "@/components/ui/typography";
import React from "react";
import { AddEmployeeForm } from "../components/AddEmployeeForm";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AddNewEmployee() {
  const router = useRouter();
  return (
    <div className="min-h-screen py-24">
      <div className="flex items-center space-x-2">
        <ArrowLeft
          className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
          onClick={() => router.back()}
        />
        <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100">
          Back
        </Text>
      </div>
      <Text className="text-left font-semibold text-xl leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100 mb-4">
        New employee details
      </Text>
      <AddEmployeeForm />
    </div>
  );
}
