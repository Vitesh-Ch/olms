import {
  Controller,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { formatDateDDMMYYYY } from "./utils/helpers";

interface DatePickerProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  placeHolder: string;
  disabled?: boolean;
  startingDate?: Date | string;
  hideFutureDates?: boolean;
  hidePastDates?: boolean;
}

export function OlmsNewDatePicker<T extends FieldValues>({
  control,
  name,
  label,
  placeHolder,
  disabled = false,
  startingDate,
  hideFutureDates = false,
  hidePastDates = false,
}: DatePickerProps<T>) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    startingDate ? new Date(startingDate) : undefined
  );
  const inputRef = useRef<HTMLInputElement>(null);

  let minDate: string | undefined;
  let maxDate: string | undefined;

  if (startingDate) {
    const startDate = new Date(startingDate);
    startDate.setDate(startDate.getDate() - 1)
    minDate = startDate.toISOString().split("T")[0];
  } else {
    const today = new Date();
    if (hidePastDates) minDate = today.toISOString().split("T")[0];
    if (hideFutureDates) maxDate = today.toISOString().split("T")[0];
  }

  const openDatePicker = () => {
    if (inputRef.current && !disabled) {
      inputRef.current.showPicker();
    }
  };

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
            <div
              className={cn(
                "relative p-4 h-14 w-full flex border-1.5 border-[#B4B4B4] items-center justify-between rounded-[8px] text-left font-normal opacity-100 shadow-sm transition-all bg-olms-primary-white cursor-pointer",
                fieldState.error
                  ? "border-olms-secondary-red"
                  : field.value
                  ? "border-green-500"
                  : "focus-within:border-[#4BBA5C] focus-within:ring-1 focus-within:ring-[#4BBA5C]",
                disabled && "cursor-not-allowed opacity-50"
              )}
              onClick={openDatePicker}
            >
              <CalendarIcon className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <div className="flex items-center gap-2 w-full relative">
                <input
                  ref={inputRef}
                  type="date"
                  disabled={disabled}
                  value={
                    selectedDate
                      ? selectedDate.toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) => {
                    const date = e.target.value
                      ? new Date(e.target.value)
                      : undefined;
                    setSelectedDate(date);
                    field.onChange(date);
                  }}
                  min={minDate}
                  max={maxDate}
                  className={cn(
                    "absolute inset-0 w-full h-full opacity-0 appearance-none cursor-pointer",
                    disabled && "cursor-not-allowed"
                  )}
                />

                <span
                  className={cn(
                    "text-sm pl-12 pr-10 w-full truncate",
                    !selectedDate && "text-gray-400"
                  )}
                >
                  {selectedDate
                    ? formatDateDDMMYYYY(selectedDate)
                    : placeHolder}
                </span>
              </div>
            </div>

            {!disabled && selectedDate && (
              <AiOutlineClose
                className="h-5 w-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer hover:text-red-500"
                onClick={() => {
                  setSelectedDate(undefined);
                  field.onChange(null);
                }}
              />
            )}

            {fieldState.error && (
              <div className="text-olms-secondary-red text-sm mt-1">
                {fieldState.error.message}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}


 