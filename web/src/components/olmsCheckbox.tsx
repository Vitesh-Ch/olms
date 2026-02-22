import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { UseFormReturn } from "react-hook-form";
import { FieldValues, Controller, Path } from "react-hook-form";

interface FormCheckboxProps<T extends FieldValues> {
  control?: UseFormReturn<T>["control"];
  name: Path<T>;
  label: React.ReactNode;
  disable?: boolean;
  onChanged?: (value: boolean) => void;
}

export function OlmsCheckbox<T extends FieldValues>({
  control,
  name,
  label,
  disable,
  onChanged,
}: FormCheckboxProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormItem>
          <div className="flex items-center space-x-2">
            <FormControl>
              <Checkbox
                id={name as string}
                checked={field.value || false} // Ensures it always has a boolean value
                onCheckedChange={(checked) => {
                  if (onChanged) {
                    onChanged(checked as boolean);
                  }
                  field.onChange(checked)
                }}
                disabled={disable}
                className={`h-6 w-6 border-2 border-[#707070] border-solid ${fieldState.error ? "border-olms-secondary-red" : ""} ${field.value === true ? "border-[#4BBA5C]" :""}`}
              />
            </FormControl>
            <Label htmlFor={name as string}>{label}</Label>
          </div>
          {fieldState?.error && (
            <FormMessage className="text-red-500">{fieldState.error.message}</FormMessage>
          )}
        </FormItem>
      )}
    />
  );
}
