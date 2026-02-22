import {
  Controller,
  FieldValues,
  Path,
  PathValue,
  UseFormReturn,
} from "react-hook-form";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DayPicker, Matcher } from "react-day-picker";
import "react-day-picker/dist/style.css";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { FormMessage } from "./ui/form";

interface DatePickerProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  disabled?: boolean;
  defaultValue?: Date | string;
  hideFutureDates?: boolean;
  hidePastDates?: boolean;
  minDate?: Date;
}

export function OlmsDatePicker<T extends FieldValues>({
  control,
  name,
  label,
  disabled = false,
  defaultValue,
  hideFutureDates = false,
  hidePastDates = false,
  minDate,
}: DatePickerProps<T>) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    defaultValue ? new Date(defaultValue) : undefined
  );
  const [open, setOpen] = useState(false);

  const disabledDays: Matcher[] = [];
  if (hideFutureDates) {
    disabledDays.push({
      from: new Date(new Date().setDate(new Date().getDate() + 1)),
      to: new Date(9999, 11, 31),
    });
  }
  if (hidePastDates) {
    disabledDays.push({
      from: new Date(0),
      to: new Date(new Date().setDate(new Date().getDate() - 1)),
    });
  }

  // Disable dates before minDate
  const minDateDisabled = minDate
    ? [{ from: new Date(0), to: new Date(minDate.getTime() - 1) }]
    : [];

  useEffect(() => {
    if (minDate && selectedDate && selectedDate < minDate) {
      setSelectedDate(minDate); // Ensure selectedDate is not before minDate
    }
  }, [minDate, selectedDate]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        useEffect(() => {
          if (field.value) {
            const cleanedValue =
              typeof field.value === "string" && field.value.startsWith("$D")
                ? field.value.replace("$D", "")
                : field.value;
            setSelectedDate(new Date(cleanedValue));
          } else {
            setSelectedDate(undefined);
          }
        }, [field.value]);

        return (
          <div className="relative w-full">
            <div className="pb-2">
              <Popover
                open={open && !disabled}
                onOpenChange={disabled ? () => {} : setOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => !disabled && setOpen(true)}
                    disabled={disabled}
                    className={cn(
                      "relative p-4 h-14 w-full flex border-1.5 border-[#B4B4B4] items-center justify-between rounded-[8px] text-left font-normal opacity-100 shadow-sm transition-all bg-olms-primary-white",
                      fieldState.error
                        ? "border-olms-secondary-red"
                        : field.value
                          ? "border-green-500"
                          : "focus:border-[#4BBA5C] focus:ring-1 focus:ring-[#4BBA5C]"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute transition-all",
                        field.value
                          ? "text-xs text-[#BABABA] duration-200 top-1"
                          : "text-[#BABABA] left-12 top-1/2 -translate-y-1/2 text-sm"
                      )}
                    >
                      {label}
                    </span>

                    <div className="flex items-center gap-2 w-full pt-2">
                      <CalendarIcon className="h-5 w-5 absolute left-4 top-7 -translate-y-1/2 text-gray-500" />
                      {selectedDate && (
                        <span className="text-sm pl-7">
                          {format(selectedDate, "PPP")}
                        </span>
                      )}
                    </div>
                  </Button>
                </PopoverTrigger>
                {!disabled && selectedDate && (
                  <AiOutlineClose
                    className="h-5 w-5 absolute right-4 top-5 -translate-y-1/2 text-gray-500 cursor-pointer hover:text-red-500"
                    onClick={() => {
                      setSelectedDate(undefined);
                      field.onChange(null);
                      setOpen(false);
                    }}
                  />
                )}
                <PopoverContent className="w-auto p-0">
                  <DayPicker
                    mode="single"
                    className="w-auto p-4"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date);
                        field.onChange(date);
                        setOpen(false);
                      }
                    }}
                    disabled={[...disabledDays, ...minDateDisabled]} // Disable dates before minDate
                  />
                </PopoverContent>
              </Popover>
            </div>
            {fieldState.error && (
              <FormMessage className="text-olms-secondary-red">
                {fieldState.error.message}
              </FormMessage>
            )}
          </div>
        );
      }}
    />
  );
}
