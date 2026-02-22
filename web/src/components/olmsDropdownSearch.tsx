import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { Controller, FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { DropdownMenuSearch } from './ui/dropdownmenu-search';

export interface DropdownItem {
    value: string;
    label: string;
    index?: number;
}

interface FormDropdownProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    label: string;
    items: DropdownItem[];
    placeholder?: string;
    disable?: boolean;
    onChange?: (e: { target: { value: string } }) => void; // onChange should receive event object
    onSelectOrDeselect?: (item: DropdownItem) => void;
}

export function OlmsDropdownField<T extends FieldValues>({
    control,
    name,
    label,
    items,
    placeholder,
    disable,
    onChange,
    onSelectOrDeselect,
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
                            className={`rounded-[8px]  focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none ${fieldState.error ? 'border-olms-secondary-red' : ''}`}
                            onChange={(value) => {
                                field.onChange(value);
                                if (onChange) {
                                    onChange({ target: { value } });
                                }
                            }}
                            onSelectOrDeselect={onSelectOrDeselect}
                        />
                    </FormControl>
                    {fieldState.error && (
                        <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>
                    )}
                </FormItem>
            )}
        />
    );
}
