"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AiOutlineClose } from "react-icons/ai";
import dayjs, { Dayjs } from "dayjs";

interface DatePickerWithRangeProps extends React.HTMLAttributes<HTMLDivElement> {
    date: DateRange | undefined
    setDate: (date: DateRange | undefined) => void
}

const formatDateDDMMYYYY = (date: Date | Dayjs | null) => {
    if (!date) return "";
    return dayjs(date).format("DD.MM.YYYY");
};

interface SingleDatePickerProps {
    value: Date | undefined;
    onChange: (date: Date | undefined) => void;
    minDate?: Date;
    maxDate?: Date;
    placeholder?: string;
    disabled?: boolean;
}

function SingleCustomDatePicker({ value, onChange, minDate, maxDate, placeholder = "Pick a date", disabled = false }: SingleDatePickerProps) {
    const [selectedDate, setSelectedDate] = useState<Dayjs | null>(value ? dayjs(value) : null);
    const [open, setOpen] = useState(false);
    const [isDone, setDoneClick] = useState<boolean>(false);

    useEffect(() => {
        if (value) {
            setSelectedDate(dayjs(value));
        } else {
            setSelectedDate(null);
        }
    }, [value]);

    useEffect(() => {
        if (isDone) {
            setOpen(false);
            setDoneClick(false);
        }
    }, [isDone]);

    const handleOpenPicker = () => {
        if (!disabled) {
            setOpen(true);
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="relative w-[150px]">
                <div
                    className={cn(
                        "relative h-10 w-full flex border items-center rounded-md text-left font-normal bg-background transition-all",
                        selectedDate ? "border-green-500" : "border-[#B4B4B4]",
                        disabled && "cursor-not-allowed opacity-50",
                        "cursor-pointer"
                    )}
                    onClick={handleOpenPicker}
                >
                    <div className="absolute inset-0 opacity-0 pointer-events-none">
                        <DatePicker
                            value={selectedDate}
                            onChange={(newValue) => {
                                setSelectedDate(newValue);
                                if (newValue) {
                                    onChange(newValue.toDate());
                                } else {
                                    onChange(undefined);
                                }
                            }}
                            open={open}
                            onClose={() => setOpen(false)}
                            minDate={minDate ? dayjs(minDate) : undefined}
                            maxDate={maxDate ? dayjs(maxDate) : undefined}
                            views={["year", "month", "day"]}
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
                                    placeholder: placeholder,
                                    className: "w-full h-full",
                                    InputProps: { className: "h-full", readOnly: true },
                                },
                                popper: {
                                    sx: {
                                        "& .MuiDayCalendar-weekContainer": { marginBottom: "2px" },
                                        "& .MuiPickersYear-yearButton.Mui-selected": { backgroundColor: "#008F83 !important", color: "white" },
                                        "& .MuiPickersMonth-monthButton.Mui-selected": { backgroundColor: "#008F83 !important", color: "white" },
                                        "& .MuiPaper-root": { padding: "12px", paddingBottom: "40px !important", borderRadius: "8px" },
                                    },
                                },
                                actionBar: { actions: [] },
                                toolbar: { hidden: true },
                            }}
                            slots={{
                                actionBar: () => (
                                    <div className="absolute flex justify-end gap-2 p-3 mt-[92%] ml-[65%]">
                                        <Button
                                            className={`${!selectedDate ? "bg-[#DB2D50]" : "bg-[#008F83]"} text-white h-8 text-xs`}
                                            onClick={(e) => { e.stopPropagation(); setDoneClick(true); }}
                                            disabled={!selectedDate}
                                        >
                                            Done
                                        </Button>
                                    </div>
                                ),
                            }}
                        />
                    </div>
                    <CalendarIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <div className="flex items-center w-full relative pl-9 pr-8 overflow-hidden pointer-events-none">
                        <span className={cn("text-sm truncate", !selectedDate && "text-muted-foreground")}>
                            {selectedDate ? formatDateDDMMYYYY(selectedDate) : placeholder}
                        </span>
                    </div>
                    {/* {!disabled && selectedDate && (
                        <AiOutlineClose
                            className="h-4 w-4 absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer hover:text-red-500 z-10"
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDate(null);
                                onChange(undefined);
                            }}
                        />
                    )} */}
                </div>
            </div>
        </LocalizationProvider>
    )
}

export function DatePickerWithRange({ className, date, setDate }: DatePickerWithRangeProps) {
    return (
        <div className={cn("flex items-center gap-4", className)}>
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">From</span>
                <SingleCustomDatePicker
                    value={date?.from}
                    onChange={(d) => setDate({ from: d, to: date?.to })}
                    maxDate={date?.to}
                    placeholder="Pick a date"
                />
            </div>
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">To</span>
                <SingleCustomDatePicker
                    value={date?.to}
                    onChange={(d) => setDate({ from: date?.from, to: d })}
                    minDate={date?.from}
                    placeholder="Pick a date"
                />
            </div>
        </div>
    )
}
