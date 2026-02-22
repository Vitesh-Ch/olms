
import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { UseFormReturn } from "react-hook-form";
import { FieldValues, Controller, Path } from "react-hook-form";

interface FormTextareaProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxlength?: number;
}

export function OlmsFormTextarea<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  className,
  disabled = false,
  maxlength,
}: FormTextareaProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormControl>
            <div className="relative">
              <label
                htmlFor={name.toString()}
                className="absolute left-4 mt-1 text-sm text-olms-primary-argent transition-all duration-200 pointer-events-none z-10"
              >
                {label}
              </label>
              <Textarea
                {...field}
                id={name.toString()}
                className={`h-40 flex-grow pt-6 border-1.5 border-[#B4B4B4] rounded bg-white rounded-[5px] opacity-100 shadow-sm ${className} ${!fieldState.error ? "focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C]" : ""} focus:outline-none ${fieldState.error ? "border-olms-secondary-red" : ""}`}
                disabled={disabled}
                placeholder={placeholder}
                maxLength={maxlength}
              />
            </div>
          </FormControl>
          {maxlength && (
            <div className="text-sm text-gray-500 mt-1 text-right">
              {field.value?.length || 0}/{maxlength} characters
            </div>
          )}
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