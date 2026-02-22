import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { useFormContext, UseFormReturn, PathValue } from 'react-hook-form';
import { FieldValues, Controller, Path } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useEffect } from 'react';

interface OlmsRadioFieldProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    options: { label: string; value: string | boolean }[];
    disabled?: boolean;
    isDeselect?: boolean;
}

export function OlmsRadioField<T extends FieldValues>({
    control,
    name,
    options,
    disabled,
    isDeselect = false,
}: OlmsRadioFieldProps<T>) {
    const { getValues, setValue } = useFormContext();
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const handleValueChange = (value: string) => {
                    if (isDeselect && value === String(field.value)) {
                        field.onChange(undefined);
                    } else {
                        field.onChange(value === 'true' ? true : value === 'false' ? false : value);
                    }
                };

                const handleDoubleClick = (e: React.MouseEvent) => {
                    if (disabled) return;

                    if (isDeselect) {
                        field.onChange(undefined);
                        field.value = undefined as PathValue<T, Path<T>>;
                        console.log('getvalue', getValues(name));
                        console.log('field.Value', field.value);
                        setValue(name, getValues(name));
                    }
                };

                useEffect(() => {
                    // console.log('rerendering', getValues(name));
                }, [getValues(name) === undefined]);

                return (
                    <FormItem>
                        <FormControl>
                            <RadioGroup
                                value={field.value !== undefined ? String(field.value) : ''}
                                onValueChange={handleValueChange}
                                onDoubleClick={handleDoubleClick}
                                className="flex space-x-4"
                            >
                                {options.map((option) => (
                                    <Label
                                        key={String(option.value)}
                                        className={`cursor-pointer flex h-[40px] p-5 justify-center items-center rounded-[5px] border border-[#008F83] bg-[#F8FFFE] opacity-100 ${
                                            disabled ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                    >
                                        <RadioGroupItem
                                            disabled={disabled}
                                            value={String(option.value)}
                                            checked={field.value === option.value}
                                            onClick={(e) => {
                                                if (isDeselect && field.value === option.value) {
                                                    e.preventDefault();
                                                    field.onChange(undefined);
                                                }
                                            }}
                                            className="mr-2 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                                        />
                                        <span>{option.label}</span>
                                    </Label>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        {fieldState.error && (
                            <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>
                        )}
                    </FormItem>
                );
            }}
        />
    );
}
