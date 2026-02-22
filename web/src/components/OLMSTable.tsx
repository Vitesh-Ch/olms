import React, { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

import { FaSort } from "react-icons/fa";

interface Column<T> {
  key: string;
  label: string;
  isSortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

interface SharedTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchTerm?: string;
  onRowClick?: (item: T) => void;
  headerClassName?: string;
  defaultSortKey?: string;
  customSortIcons?: {
    asc: React.ReactNode;
    desc: React.ReactNode;
  };
  actionIcon?: React.ReactNode;
  onActionClick?: (item: T) => void;
}

export function OLMSTable<T>({
  data,
  columns,
  searchTerm = "",
  onRowClick,
  headerClassName = "bg-[#008F83] text-white justify-center",
  defaultSortKey,
  actionIcon,
  onActionClick,
}: SharedTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey || null);
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (key: string) => {
    const column = columns.find((col) => col.key === key);
    if (column?.isSortable) {
      if (sortKey === key) {
        setSortAsc(!sortAsc);
      } else {
        setSortKey(key);
        setSortAsc(true);
      }
    }
  };

  const getValue = (item: T, key: string): string => {
    const value = key
      .split(".")
      .reduce((obj, part) => obj?.[part as keyof typeof obj], item as any);
  
    if (value instanceof Date) {
      return value.toLocaleDateString(); // Or toISOString() or whatever format you want
    }
  
    return value?.toString?.() || "";
  };
  
  
  const filteredData = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    let result = data;

    if (searchTerm) {
      result = data.filter((item) =>
        Object.values(item as object).some((value) => {
          if (typeof value === "string") {
            return value.toLowerCase().includes(lowerSearch);
          } else if (value && typeof value === "object") {
            return Object.values(value).some(
              (v) =>
                typeof v === "string" && v.toLowerCase().includes(lowerSearch)
            );
          }
          return false;
        })
      );
    }

    if (sortKey) {
      result = [...result].sort((a, b) => {
        const valA = getValue(a, sortKey);
        const valB = getValue(b, sortKey);
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      });
    }

    return result;
  }, [data, searchTerm, sortKey, sortAsc]);

  return (
    <div className="overflow-auto rounded-[10px] w-full">
      <Table className="min-w-full">
        <TableHeader className={headerClassName}>
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                onClick={() => col.isSortable && handleSort(col.key)}
                className={`cursor-${col.isSortable ? "pointer" : "default"} select-none p-4`}
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  {col.isSortable && <FaSort size={20} />}
                </div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData?.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center p-4">
                No data found.
              </TableCell>
            </TableRow>
          ) : (
            (filteredData ?? []).map((item, index) => (
              <TableRow
                key={index}
                onClick={() => onRowClick?.(item)}
                className="hover:bg-gray-100"
              >
                {columns.map((col) => (
                  <TableCell key={col.key} className="pl-4">
                    {col.key === "actions" && actionIcon && onActionClick ? (
                      <span
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent row click from firing
                          onActionClick(item);
                        }}
                        className="cursor-pointer"
                      >
                        {actionIcon}
                      </span>
                    ) : col.render ? (
                      col.render(item)
                    ) : (
                      getValue(item, col.key)
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}