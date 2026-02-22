import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { UseFormReturn, Controller, FieldValues, Path, Control } from "react-hook-form";
import { DropdownMenuSearch } from "./ui/dropdownmenu-search";

interface DropdownItem {
  value: string;
  label: string;
}

interface FormDropdownProps<T extends FieldValues> {
    control: any;
    name: Path<T>;
    label: string;
    items: DropdownItem[];
    placeholder?: string;
    disable?: boolean;
    onChange?: (value: string) => void;
}

export function FertilizerOlmsDropdownField<T extends FieldValues>({
  control,
  name,
  label,
  items,
  placeholder = "Select an option",
  disable,
  onChange,
}: FormDropdownProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormControl>
            <DropdownMenuSearch
              {...field}
              label={label}
              items={items}
              placeholder={placeholder}
              disabled={disable}
              className={`rounded-[8px]  focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none ${fieldState.error ? "border-olms-secondary-red" : ""}`}
              onChange={(value) => {
                field.onChange(value);
                if (onChange) {
                    onChange(value);
                  }
              }}
            />
          </FormControl>
          {fieldState.error && <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>}
        </FormItem>
      )}
    />
  );
}