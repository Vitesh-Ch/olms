
import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { UseFormReturn } from 'react-hook-form';
import { FieldValues, Controller, Path } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface YesOrNoFieldProps<T extends FieldValues> {
  control: UseFormReturn<T>['control'];
  name: Path<T>;
  disabled?: boolean;
  // Add onChange callback prop
  onChange?: (value: boolean | null) => void;
}

export function OlmsYesOrNoField<T extends FieldValues>({
  control,
  name,
  disabled = false,
  onChange,
}: YesOrNoFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormControl>
            <RadioGroup
              value={field.value === true ? 'yes' : field.value === false ? 'no' : undefined}
              onValueChange={(value) => {
                const boolValue = value === 'yes' ? true : value === 'no' ? false : null;
                field.onChange(boolValue);
                // Call the onChange callback if provided
                if (onChange) {
                  onChange(boolValue);
                }
              }}
              disabled={disabled}
              className="flex space-x-4"
            >
              <Label className="cursor-pointer flex h-[40px] w-[160px] justify-center items-center rounded-[5px] border border-[#008F83] bg-[#F8FFFE] opacity-100">
                <RadioGroupItem value="yes" className="mr-2 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full" />
                <span>Yes</span>
              </Label>

              <Label className="cursor-pointer flex h-[40px] w-[160px] justify-center items-center rounded-[5px] border border-[#008F83] bg-[#F8FFFE] opacity-100">
                <RadioGroupItem value="no" className="mr-2 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"/>
                <span>No</span>
              </Label>
            </RadioGroup>
          </FormControl>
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