import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import {
  UseFormReturn,
  Controller,
  FieldValues,
  Path,
  useFormContext,
} from "react-hook-form";
import { FormControl, FormItem, FormMessage } from "@/components/ui/form"; 
import { machineryEquipmentFields } from "@/app/(client)/applicant/pesticides/fieldNames";

interface NestedValues {
  label: string;
  value: string;
}

export interface NestedItem {
  value: string;
  label: string;
  children?: NestedValues[];
}

interface OlmsNestedMultiselectProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  items: NestedItem[];
  placeholder?: string;
  disabled?: boolean;
  selectedValues?: any;
}

export function OlmsNestedMultiselect<T extends FieldValues>({
  control,
  name,
  items,
  placeholder,
  disabled = false,
  selectedValues,
}: OlmsNestedMultiselectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { getValues } = useFormContext();

  const checkBoxCSS =
    "h-6 w-6 relative appearance-none border-2 border-[#C1C1C1] rounded bg-white checked:bg-white checked:after:content-[''] checked:after:absolute checked:after:top-1/2 checked:after:left-1/2 checked:after:h-4 checked:after:w-4 checked:after:bg-[#169C78] checked:after:-translate-x-1/2 checked:after:-translate-y-1/2";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        // Format display text: e.g. "Solid DP, WG WGG, Liquid EC"
        const formatDisplayText = useMemo(() => {
          return items
            .map((item) => {
              const parentKey = item.value; // Use `value` (e.g., "solid", "liquid", "wg")
              const baseLabel = item.label.split(" (")[0];

              if (!field.value?.[parentKey]) return null;

              if (item.children) {
                const selectedChildren = item.children
                  .filter((child) => field.value[parentKey]?.[child.value])
                  .map((child) => child.label || child.value.toUpperCase());

                if (selectedChildren.length === 0) return null;

                return selectedChildren
                  .map((childLabel) => `${baseLabel} ${childLabel}`)
                  .join(", ");
              }

              return baseLabel;
            })
            .filter(Boolean)
            .join(", ");
        }, [field.value, items]);

        const handleChildChange = useCallback(
          (parent: NestedItem, child: NestedValues, checked: boolean) => {
            const parentKey = parent.value; // e.g., "solid", "liquid", "wg"
            const currentFormValues = getValues(name) || {};
            const baseValue = { ...selectedValues, ...currentFormValues };

            const fieldKey = name.split(".").slice(-1)[0];
            const machineryField = machineryEquipmentFields.find(
              (f) => f.key === fieldKey
            );
            const title = machineryField?.title || "";

            let newValue: any = { ...baseValue, title };

            // Initialize parent object if not exists
            if (!newValue[parentKey]) {
              newValue[parentKey] = {};
            }

            if (checked) {
              newValue[parentKey][child.value] = {
                isAvailability: newValue[parentKey][child.value]?.isAvailability ?? undefined,
                count: newValue[parentKey][child.value]?.count ?? "",
              };
            } else {
              delete newValue[parentKey][child.value];
              // Clean up empty parent
              if (Object.keys(newValue[parentKey]).length === 0) {
                delete newValue[parentKey];
              }
            }

            // Optional: Clean up entirely if no formulations selected
            const hasAnyFormulation =
              newValue.solid || newValue.liquid || newValue.wg;

            if (!hasAnyFormulation) {
              newValue = { title };
            }

            field.onChange(newValue);
          },
          [field, name, selectedValues, getValues]
        );

        return (
          <FormItem>
            <FormControl>
              <div className="relative" ref={dropdownRef}>
                <div
                  className={`border w-2/3 rounded p-4 cursor-pointer bg-white focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none rounded-[8px] border-1.5 border-solid h-[55px] flex items-center border-[#B4B4B4] ${
                    fieldState.error ? "border-red-500" : "border-gray-300"
                  } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                  onClick={() => !disabled && setIsOpen((prev) => !prev)}
                >
                  {formatDisplayText ? (
                    <span>{formatDisplayText}</span>
                  ) : (
                    <span className="text-sm text-[#BABABA]">
                      {placeholder || "Select formulations"}
                    </span>
                  )}
                </div>

                {isOpen && (
                  <div className="absolute z-10 w-2/3 mt-1 bg-white border rounded shadow-lg p-4 w-full max-h-96 overflow-y-auto">
                    {items.map((item) => (
                      <div key={item.value} className="mb-6">
                        <div className="font-medium text-gray-700 mb-3">
                          {item.label}
                        </div>
                        {item.children && item.children.length > 0 ? (
                          <div className="ml-4 space-y-3">
                            {item.children.map((child) => {
                              const parentKey = item.value;
                              const isChecked = Boolean(
                                field.value?.[parentKey]?.[child.value]
                              );

                              return (
                                <label
                                  key={child.value}
                                  className="flex items-center gap-3 cursor-pointer select-none"
                                >
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) =>
                                      handleChildChange(
                                        item,
                                        child,
                                        e.target.checked
                                      )
                                    }
                                    className={checkBoxCSS}
                                    disabled={disabled}
                                  />
                                  <span>{child.label}</span>
                                </label>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </FormControl>

            {fieldState.error && (
              <FormMessage className="text-red-500">
                Please select at least one formulation and complete the required fields.
              </FormMessage>
            )}
          </FormItem>
        );
      }}
    />
  );
}