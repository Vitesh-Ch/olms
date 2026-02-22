import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { PathValue, useFormContext, UseFormReturn } from 'react-hook-form';
import { FieldValues, Controller, Path } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useEffect } from 'react';

interface OlmsStringRadioFieldProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    options: { label: string; value: string }[];
    disabled?: boolean;
}

export function OlmsStringRadioField<T extends FieldValues>({
  control,
  name,
  options,
  disabled,
}: OlmsStringRadioFieldProps<T>) {
  const { getValues } = useFormContext()
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {

        useEffect(() => {
            field.value = undefined as PathValue<T, Path<T>>;
        }, [getValues(name) === undefined]);

      return (
        <FormItem>
          <FormControl>
            <RadioGroup
              value={field.value}
              onValueChange={(value) => field.onChange(value)}
              className="flex space-x-4 mt-6"
            >
              {options.map((option) => (
                <Label
                  key={option.value}
                  className="cursor-pointer flex h-[40px] p-5 justify-center items-center rounded-[5px] border border-[#008F83] bg-[#F8FFFE] opacity-100"
                >
                  <RadioGroupItem
                    disabled={disabled}
                    value={option.value}
                    className="mr-2 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                  />
                  <span>{option.label}</span>
                </Label>
              ))}
            </RadioGroup>
          </FormControl>
          {fieldState.error && (
            <FormMessage className="text-olms-secondary-red">
              {fieldState.error.message}
            </FormMessage>
          )}
        </FormItem>
       )}
      }
    />
  );
}
