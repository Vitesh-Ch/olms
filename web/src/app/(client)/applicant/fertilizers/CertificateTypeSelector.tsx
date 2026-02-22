import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Text } from "@/components/ui/typography";

interface CertificateTypeSelectorProps {
  selectedOption?: "No" | "Yes";
  onOptionChange: (value: "No" | "Yes") => void;
}

export default function CertificateTypeSelector({ selectedOption, onOptionChange }: CertificateTypeSelectorProps) {
  return (
    <RadioGroup value={selectedOption} onValueChange={onOptionChange}>
      <div className="flex justify-center gap-10 mb-4 mt-4">
        <label className="flex h-[50px] gap-6 items-center justify-center border border-[#008F83] hover:bg-green-100 rounded-[5px] cursor-pointer px-4">
          <RadioGroupItem value="legalAndDayToDay" id="legalandday" className="cursor-pointer w-5 h-5 border-2 border-[#008F83] rounded-full checked:bg-[#008F83]" />
          <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72]">No</Text>
        </label>
        <label className="flex h-[50px] w-40 cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100 px-4">
          <RadioGroupItem value="both" id="both" className="cursor-pointer w-5 h-5 border-2 border-[#008F83] rounded-full checked:bg-[#008F83]" />
          <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72]">Yes</Text>
        </label>
      </div>
    </RadioGroup>
  );
}