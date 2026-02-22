"use client";

import { useState, useRef } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DropdownItem {
  value: string;
  label: string;
}

interface FormDropdownProps {
  label?: string;
  items: DropdownItem[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function DropdownFilter({
  label,
  items,
  value,
  placeholder = "Select an option",
  disabled,
  className,
  onChange,
}: FormDropdownProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div className={cn("w-full relative", className)}>
      {label && (
        <label
          className={cn(
            "absolute left-4 text-sm text-olms-primary-argent transition-all duration-200 pointer-events-none",
            value
              ? "top-1 text-olms-primary-argent text-[10px]"
              : "top-1/2 transform -translate-y-1/2",
            "z-10"
          )}
        >
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={triggerRef}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            disabled={disabled}
            className={cn(
              "w-full justify-between bg-olms-primary-white text-olms-primary-red p-4 rounded-[8px] border-1.5 border-solid h-[45px] pt-4 relative border-[#B4B4B4]",
              disabled && "opacity-50 cursor-not-allowed",
              className
            )}
          >
            <span className="text-left truncate whitespace-normal break-words pr-2">
              {value
                ? items.find(({ value: itemValue }) => itemValue === value)
                    ?.label
                : ""}
            </span>
            <ChevronDown
              style={{ width: "25px", height: "25px" }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none w-8 h-8"
            />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-auto rounded-[8px] border-2 border-solid border-olms-primary-argent"
          style={{
            width: triggerRef.current
              ? `${triggerRef.current.offsetWidth}px`
              : "auto",
          }}
        >
          <Command
            className="w-auto"
            filter={(value, search) => {
              return value.toLowerCase().startsWith(search.toLowerCase())
                ? 1
                : 0;
            }}
          >
            {items.length >= 10 && (
              <CommandInput
                placeholder={placeholder}
                className="text-olms-primary-argent"
              />
            )}
            <CommandList>
              <CommandEmpty>No options found</CommandEmpty>
              <CommandGroup>
                {items.map((item, index) => (
                  <CommandItem
                    key={
                      item.value ? item.value.toString() : `fallback-${index}`
                    }
                    value={item.label}
                    onSelect={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className="hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer px-3 py-2 rounded-md transition"
                  >
                    {item.label}
                    <Check
                      className={cn(
                        "ml-auto",
                        value === item.value ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
