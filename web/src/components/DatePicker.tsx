import * as React from "react";
import { useEffect, useState } from "react";
import { Controller, FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AiOutlineClose } from "react-icons/ai";
import dayjs, { Dayjs } from "dayjs";
import { FormMessage } from "./ui/form";
import { Button } from "./ui/button";

const formatDateDDMMYYYY = (date: Date | Dayjs | null) => {
  if (!date) return "";
  return dayjs(date).format("DD.MM.YYYY");
};

interface DatePickerProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  placeHolder?: string;
  disabled?: boolean;
  startingDate?: Date | string;
  hideFutureDates?: boolean;
  hidePastDates?: boolean;
  views?: ("year" | "month" | "day")[];
}

export function DatePickerViews<T extends FieldValues>({
  control,
  name,
  label,
  placeHolder,
  disabled = false,
  startingDate,
  hideFutureDates = false,
  hidePastDates = false,
  views = ["year", "month", "day"],
}: DatePickerProps<T>) {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [open, setOpen] = useState(false);
  const [tempDate, setTempDate] = useState<Dayjs | null>(null);
  const [isDone, setDoneClick] = useState<boolean>(false);

  let minDate: Dayjs | undefined;
  let maxDate: Dayjs | undefined;

  if (startingDate) {
    const startDate = dayjs(startingDate);
    minDate = startDate;
  } else {
    const today = dayjs();
    if (hidePastDates) minDate = today;
    if (hideFutureDates) maxDate = today;
  }

  const handleOpenPicker = () => {
    if (!disabled) {
      setTempDate(selectedDate); 
      setOpen(true);
    }
  };

   useEffect(() => {
    if (isDone) {
      setOpen(false);
    }
    setDoneClick(false)
  }, [isDone]);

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
            setSelectedDate(dayjs(cleanedValue));
          } else {
            setSelectedDate(null);
          }
        }, [field.value]);

        return (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="relative w-full">
              <div
                className={cn(
                  "relative h-14 w-full flex border-1.5 border-[#B4B4B4] items-center rounded-[8px] text-left font-normal opacity-100 shadow-sm transition-all bg-white",
                  fieldState.error
                    ? "border-red-500"
                    : field.value
                    ? "border-green-500"
                    : "focus-within:border-[#4BBA5C] focus-within:ring-1 focus-within:ring-[#4BBA5C]",
                  disabled && "cursor-not-allowed opacity-50",
                  "cursor-pointer"
                )}
                onClick={handleOpenPicker}
              >
                <CalendarIcon className="h-5 w-5 absolute left-4 top-7 -translate-y-1/2 text-gray-500" />
                <div className="flex items-center w-full relative pl-12 pr-10">
                  <DatePicker
                    disabled={disabled}
                    value={selectedDate}
                    onChange={(newValue) => {
                      setSelectedDate(newValue);
                      if (newValue) {
                        // Store exactly what user picked, without timezone shift
                        const localDateTime = newValue.format("YYYY-MM-DDTHH:mm:ss");
                        field.onChange(`${localDateTime}Z`);
                      } else {
                        field.onChange(null);
                      }
                      if (newValue && views.includes("day")) {
                        setOpen(false);
                      }
                    }}
                    minDate={minDate}
                    maxDate={maxDate}
                    open={open}
                    onClose={() => setOpen(false)}
                    views={views}
                    slotProps={{
                      day: {
                        sx: {
                             fontSize: "14px",
                          "&.Mui-selected": {
                            backgroundColor: "#008F83 !important",
                            color: "white",
                            fontSize: "16px"
                          },
                        },
                      },
                      textField: {
                        placeholder: placeHolder,
                        className: cn(
                          "absolute inset-0 w-full h-full opacity-0",
                          disabled && "cursor-not-allowed"
                        ),
                        InputProps: {
                          className: "cursor-pointer",
                          readOnly: true,
                        },
                      },
                      popper: {
                        sx: {
                          "& .MuiDayCalendar-weekContainer": {
                            marginBottom: "2px",
                          },
                          "& .MuiPickersYear-yearButton.Mui-selected": {
                            backgroundColor: "#008F83 !important",
                            color: "white",
                          },
                          "& .MuiPickersMonth-monthButton.Mui-selected": {
                            backgroundColor: "#008F83 !important",
                            color: "white",
                          },
                          "& .MuiPaper-root": {
                            padding: "12px",
                            paddingBottom: "40px !important",
                            borderRadius: "8px",
                          },
                        },
                      },
                      actionBar: {
                        actions: [],  
                      },
                      toolbar: {
                        hidden: true, 
                      },
                    }}
                    slots={{
                      actionBar: () => (
                        <div className="absolute flex justify-end gap-2 p-3 mt-[92%] ml-[65%]">
                          <Button 
                            className={`${!selectedDate ? "bg-[#DB2D50]" : "bg-[#008F83]"} text-white`}
                            onClick={() => {
                              setDoneClick(true)
                            }}
                            disabled={!selectedDate}
                          >
                            Done
                          </Button>
                        </div>
                      ),
                    }}
                  />
                  <span
                    className={cn(
                      "absolute text-xs text-[#BABABA] top-3 -translate-y-1/2 left-4"
                    )}
                  >
                    {selectedDate ? label : ""}
                  </span>
                    <span
                    className={cn(
                      "text-sm absolute top-5",
                      !selectedDate && "text-gray-400"
                    )}
                  >
                    {selectedDate
                      ? formatDateDDMMYYYY(selectedDate)
                      : placeHolder}
                  </span>
                </div>
                {!disabled && selectedDate && (
                  <AiOutlineClose
                    className="h-5 w-5 absolute right-4 top-7 -translate-y-1/2 text-gray-500 cursor-pointer hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDate(null);
                      field.onChange(null);
                    }}
                  />
                )}
              </div>

              {fieldState.error && (
                <FormMessage className="text-olms-secondary-red mt-2">
                  {fieldState.error.message}
                </FormMessage>
              )}
            </div>
          </LocalizationProvider>
        );
      }}
    />
  );
}