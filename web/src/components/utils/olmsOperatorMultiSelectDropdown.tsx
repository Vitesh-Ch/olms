import React, { useState } from "react";
import { Controller } from "react-hook-form";
import { Check, ChevronDown, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandInput,
} from "@/components/ui/command";
import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { OperatorTrainingDetails } from "@/sharedinterfaces/pesticides/Fumigation/OperatorTrainingDetails";

interface OperatorMultiSelectDropdownProps {
  control: any;
  name: string;
  label: string;
  items: OperatorTrainingDetails[];
  disable?: boolean;
  placeholder?: string;
  onChange?: (value: OperatorTrainingDetails[]) => void;
}

export function OLMSOperatorMultiSelectDropdown({
  control,
  name,
  label,
  items,
  disable,
  placeholder = "Select operators",
  onChange: externalOnChange,
}: OperatorMultiSelectDropdownProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value = [], onChange }, fieldState }) => {
        const selectedOperators: OperatorTrainingDetails[] = Array.isArray(
          value
        )
          ? value
          : [];

        const handleRemove = (
          e: React.MouseEvent,
          selected: OperatorTrainingDetails
        ) => {
          e.stopPropagation();
          const newValue = selectedOperators.filter(
            (op) => op.nameOfOperator !== selected.nameOfOperator
          );
          onChange(newValue);
          if (externalOnChange) externalOnChange(newValue);
        };

        const filteredItems = items.filter((item) =>
          item.nameOfOperator?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        return (
          <FormItem>
            <FormControl>
              <Popover>
                <PopoverTrigger asChild>
                  <div
                    className={`w-full h-auto flex flex-wrap justify-between items-center px-4 py-[12px] rounded-[8px] bg-white shadow-sm transition-all duration-200
                      ${
                        fieldState.error
                          ? "border-[#E63946] border-[1.5px]"
                          : selectedOperators.length
                            ? "border-[#4BBA5C] border-[1.5px]"
                            : "border-[#B4B4B4] border-[1.5px] h-18"
                      }
                      focus-within:border-[#4BBA5C] focus-within:border-2`}
                  >
                    <div className="flex flex-wrap gap-2 w-[90%]">
                      {selectedOperators.length > 0 ? (
                        selectedOperators.map((operator) => (
                          <span
                            key={operator.nameOfOperator}
                            className="p-2 bg-gradient-to-r from-[#008F83] to-[#4BBA5C] text-white font-bold rounded-xl flex items-center text-sm"
                          >
                            {operator.nameOfOperator}
                            <X
                              className="ml-1 cursor-pointer hover:text-gray-200"
                              size={14}
                              onMouseDown={(e) => handleRemove(e, operator)}
                            />
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400">{placeholder}</span>
                      )}
                    </div>
                    <ChevronDown className="ml-2 text-gray-500" size={20} />
                  </div>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-[var(--radix-popover-trigger-width)] bg-white shadow-md border border-gray-200 rounded-md"
                >
                  <Command>
                    <CommandInput
                      placeholder="Search operators..."
                      value={searchQuery}
                      onValueChange={setSearchQuery}
                      className="border-b border-gray-200"
                    />
                    <CommandList className="max-h-60 overflow-auto">
                      <CommandGroup>
                        {filteredItems.length > 0 ? (
                          filteredItems.map((item) => (
                            <CommandItem
                              key={item.nameOfOperator}
                              disabled={disable}
                              onSelect={() => {
                                const isSelected = selectedOperators.some(
                                  (op) =>
                                    op.nameOfOperator === item.nameOfOperator
                                );
                                const newValue = isSelected
                                  ? selectedOperators.filter(
                                      (op) =>
                                        op.nameOfOperator !==
                                        item.nameOfOperator
                                    )
                                  : [...selectedOperators, item];
                                onChange(newValue);
                                if (externalOnChange)
                                  externalOnChange(newValue);
                              }}
                              className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-gray-100"
                            >
                              {item.nameOfOperator}
                              {selectedOperators.some(
                                (op) =>
                                  op.nameOfOperator === item.nameOfOperator
                              ) && (
                                <Check className="text-[#4BBA5C]" size={16} />
                              )}
                            </CommandItem>
                          ))
                        ) : (
                          <CommandItem disabled>No operators found</CommandItem>
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </FormControl>
            {fieldState.error && (
              <FormMessage className="text-[#E63946]">
                {fieldState.error.message}
              </FormMessage>
            )}
          </FormItem>
        );
      }}
    />
  );
}
