import React, { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { Check, ChevronDown, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { FormControl, FormItem, FormMessage } from '@/components/ui/form';

interface DropdownItem {
    value: string;
    label: string;
    index?: number; //added for uniqueness in elements and for backword compatibility
}

interface MultiSelectDropdownProps {
    control: any;
    name: string;
    label: string;
    items: DropdownItem[];
    placeholder?: string;
    onChange?: (value: string[]) => void;
    onSelectOrDeselect?: (item: DropdownItem) => void;
    disable?: boolean;
    defaultValue?: string[];
}

export function OLMSMultiSelectDropdown({
    control,
    name,
    label,
    items,
    placeholder = 'Name of the Crop',
    onChange: externalOnChange,
    disable,
    defaultValue,
    onSelectOrDeselect,
}: MultiSelectDropdownProps) {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <Controller
            name={name}
            control={control}
            render={({ field: { value, onChange }, fieldState }) => {
                const selectedValues = Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [];

                useEffect(() => {
                    if (Array.isArray(defaultValue) && !value) {
                        onChange(defaultValue);
                        if (externalOnChange) externalOnChange(defaultValue);
                    }
                }, [defaultValue, onChange, externalOnChange, value]);

                const handleRemove = (e: React.MouseEvent, removedItem: DropdownItem) => {
                    e.stopPropagation();
                    const newValue = selectedValues.filter((v) => v !== removedItem.value);
                    onChange(newValue);
                    if (externalOnChange) externalOnChange(newValue);
                    if (onSelectOrDeselect) onSelectOrDeselect(removedItem);
                };

                const filteredItems = items
                    .map((item, index) => ({ item, index }))
                    .filter(({ item }) => item?.label?.toLowerCase().includes(searchQuery.toLowerCase()));

                return (
                    <FormItem>
                        <FormControl>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <div
                                        className={`w-full h-auto flex flex-wrap justify-between items-center px-4 py-[12px] rounded-[8px] bg-white shadow-sm transition-all duration-200
                                                           ${
                                                               fieldState.error
                                                                   ? 'border-olms-secondary-red border-[1.5px]'
                                                                   : selectedValues.length
                                                                     ? 'border-[#4BBA5C] border-[1.5px]'
                                                                     : 'border-[#B4B4B4] border-[1.5px] h-18'
                                                           }
                                                focus-within:border-[#4BBA5C] focus-within:border-2`}
                                    >
                                        <div className="flex flex-wrap gap-2 w-[90%]">
                                            {selectedValues.length > 0 ? (
                                                selectedValues.map((selected: string) => {
                                                    const selectedItem = items.find((item) => item.value === selected);
                                                    return (
                                                        <span
                                                            key={selected}
                                                            className="p-2 bg-gradient-to-r from-[#008F83] to-[#4BBA5C] text-white font-bold rounded-xl flex items-center text-sm"
                                                        >
                                                            {selectedItem?.label || selected}
                                                            <X
                                                                className="ml-1 cursor-pointer hover:text-gray-200"
                                                                size={14}
                                                                onMouseDown={(e) => handleRemove(e, selectedItem!)}
                                                            />
                                                        </span>
                                                    );
                                                })
                                            ) : (
                                                <span className="text-gray-400">{placeholder}</span>
                                            )}
                                        </div>
                                        <ChevronDown className="ml-2 text-gray-500" size={20} />
                                    </div>
                                </PopoverTrigger>
                                <PopoverContent
                                    align="start"
                                    className="w-[var(--radix-popover-trigger-width)] bg-white shadow-md border border-gray-200 rounded-md"
                                >
                                    <Command>
                                        <CommandInput
                                            placeholder="Search..."
                                            value={searchQuery}
                                            onValueChange={setSearchQuery}
                                            className="border-b border-gray-200"
                                        />
                                        <CommandList className="max-h-60 overflow-auto">
                                            <CommandGroup>
                                                {filteredItems.length > 0 ? (
                                                    filteredItems.map((item, index) => (
                                                        <CommandItem
                                                            key={item.item.value}
                                                            disabled={disable}
                                                            onSelect={() => {
                                                                const newValue = selectedValues.includes(item.item.value)
                                                                    ? selectedValues.filter((v) => v !== item.item.value)
                                                                    : [...selectedValues, item.item.value];
                                                                onChange(newValue);
                                                                if (externalOnChange) externalOnChange(newValue);
                                                                if (onSelectOrDeselect) onSelectOrDeselect(item.item);
                                                            }}
                                                            className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-gray-100"
                                                        >
                                                            {item.item.label}
                                                            {selectedValues.includes(item.item.value) && (
                                                                <Check className="text-[#4BBA5C]" size={16} />
                                                            )}
                                                        </CommandItem>
                                                    ))
                                                ) : (
                                                    <CommandItem disabled>No items found</CommandItem>
                                                )}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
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
