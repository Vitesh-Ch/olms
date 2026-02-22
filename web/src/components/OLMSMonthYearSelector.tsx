import { Controller, FieldValues, Path, UseFormReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

interface OlmsMonthYearSelectorProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  onlyMonths?: boolean;
  onlyYears?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  className?: string;
}

export function OlmsMonthYearSelector<T extends FieldValues>({
  control,
  name,
  label,
  onlyMonths = false,
  onlyYears = false,
  disabled = false,
  defaultValue,
  className,
}: OlmsMonthYearSelectorProps<T>) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const currentYear = new Date().getFullYear();
  const initialYears = Array.from(
    { length: currentYear - 1500 + 1 },
    (_, i) => currentYear - i
  );

  const [displayedYears, setDisplayedYears] = useState<number[]>(initialYears);

  useEffect(() => {
    if (searchValue && onlyYears) {
      const searchNum = parseInt(searchValue);
      if (!isNaN(searchNum) && searchNum >= 1500) {
        const newYears = Array.from(
          { length: 21 },
          (_, i) => searchNum - i
        ).filter((year) => year >= 1500);
        setDisplayedYears(newYears);
      } else {
        setDisplayedYears(initialYears);
      }
    } else {
      setDisplayedYears(initialYears);
    }
  }, [searchValue, onlyYears]);

  const getDisplayValue = (val: string | undefined) => {
    if (!val) return "";
    return val;
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue as any}
      render={({ field, fieldState }) => (
        <FormItem className={cn("w-full", className)}>
          <FormControl>
            {onlyYears ? (
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    disabled={disabled}
                    className={cn(
                      "w-full h-14 justify-between",
                      fieldState.error
                        ? "border-olms-secondary-red"
                        : field.value
                          ? "border-green-500"
                          : "border-[#B4B4B4] focus:border-[#4BBA5C] focus:ring-1 focus:ring-[#4BBA5C]"
                    )}
                  >
                    {field.value
                      ? getDisplayValue(field.value)
                      : label || "Select year"}{" "}
                    <ChevronDown />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] bg-white shadow-md border border-gray-200 rounded-md">
                  <Command>
                    <CommandInput
                      placeholder="Search year..."
                      value={searchValue}
                      onValueChange={setSearchValue}
                    />
                    <CommandEmpty>No year found.</CommandEmpty>
                    <CommandGroup className="max-h-64 overflow-auto">
                      {displayedYears.map((year) => (
                        <CommandItem
                          key={year}
                          value={year.toString()}
                          onSelect={(currentValue) => {
                            field.onChange(currentValue);
                            setOpen(false);
                          }}
                        >
                          {year}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            ) : (
              <Select
                value={field.value || ""}
                onValueChange={(newValue) => {
                  field.onChange(newValue);
                }}
                disabled={disabled}
              >
                <SelectTrigger
                  className={cn(
                    "w-full h-14 justify-between",
                    fieldState.error
                      ? "border-olms-secondary-red"
                      : field.value
                        ? "border-green-500"
                        : "border-[#B4B4B4] focus:border-[#4BBA5C] focus:ring-1 focus:ring-[#4BBA5C]"
                  )}
                >
                  <SelectValue placeholder={label || "Select month"} />
                </SelectTrigger>
                <SelectContent className="z-10 bg-white">
                  {months.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormControl>
          {fieldState.error && (
            <FormMessage className="text-olms-secondary-red">
              {fieldState.error.message}
            </FormMessage>
          )}
        </FormItem>
      )}
    />
  );
}