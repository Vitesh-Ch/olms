'use client';

import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Controller, useFormContext } from 'react-hook-form';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { FormControl, FormItem } from '@/components/ui/form';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface DropdownItem<T extends string | number> {
    value: T;
    label: string;
    index?: number;
}

interface DropdownMenuSearchProps<T extends string | number> {
    name: string;
    label: string;
    items: DropdownItem<T>[];
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    onChange?: (value: T) => void;
    onSelectOrDeselect?: (item: DropdownItem<T>) => void;
}

const DropdownMenuSearch = <T extends string | number>({
    name,
    label,
    items,
    onChange,
    placeholder = 'Select option',
    className,
    disabled = false,
    onSelectOrDeselect,
}: DropdownMenuSearchProps<T>) => {
    const { control } = useFormContext();
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const [open, setOpen] = React.useState(false);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field: { onChange: onFieldChange, value } }) => (
                <FormItem className={cn('relative w-full', className)}>
                    <FormControl>
                        <Popover open={open} onOpenChange={setOpen}>
                            <div className="relative w-full">
                                {/* <label
                                    className={cn(
                                        'absolute left-4 text-sm text-olms-primary-argent transition-all duration-200 pointer-events-none',
                                        value
                                            ? 'top-1 text-olms-primary-argent text-[10px]'
                                            : 'top-1/2 transform -translate-y-1/2',
                                        'z-10'
                                    )}
                                >
                                    {label}
                                </label> */}
                                {value && (
                                <label
                                    className="absolute left-4 top-1 text-[10px] text-olms-primary-argent z-10"
                                >
                                    {label}
                                </label>
                                )}


                                <PopoverTrigger asChild>
                                    <Button
                                        ref={triggerRef}
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={open}
                                        aria-haspopup="listbox"
                                        disabled={disabled}
                                        className={cn(
                                            `w-full justify-between bg-olms-primary-white text-olms-primary-red p-4 rounded-[8px] border-1.5  border-solid h-[55px] pt-6 relative border-[#B4B4B4]`,
                                            disabled && 'opacity-50 cursor-not-allowed',
                                            value
                                                ? 'border-green-500'
                                                : 'focus:border-[#4BBA5C] focus:ring-1 focus:ring-[#4BBA5C]',
                                            className
                                        )}
                                    >
                                        {/* <span className="text-left truncate whitespace-normal break-words pr-2 pt-1">
                                            {value ? items.find(({ value: itemValue }) => itemValue === value)?.label : ''}
                                        </span> */}
                                        <span className={cn(
                                        'text-left truncate whitespace-normal break-words pr-2',
                                        !value && 'text-gray-400'
                                        )}>
                                        {value
                                            ? items.find(({ value: itemValue }) => itemValue === value)?.label
                                            : placeholder}
                                        </span>

                                        <ChevronDown
                                            style={{ width: '25px', height: '25px' }}
                                            className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none w-8 h-8"
                                        />
                                    </Button>
                                </PopoverTrigger>
                            </div>

                            <PopoverContent
                                align="start"
                                className="w-auto rounded-[8px] border-2 border-solid border-olms-primary-argent"
                                style={{ width: triggerRef.current ? `${triggerRef.current.offsetWidth}px` : 'auto' }}
                            >
                                <Command
                                    className="w-auto"
                                    filter={(value, search) => {
                                        return value.toLowerCase().startsWith(search.toLowerCase()) ? 1 : 0;
                                    }}
                                >
                                    {items.length >= 10 && (
                                        <CommandInput placeholder={placeholder} className="text-olms-primary-argent" />
                                    )}
                                    <CommandList>
                                        <CommandEmpty>No options found</CommandEmpty>
                                        <CommandGroup>
                                            {items.map((item, index) => (
                                                <CommandItem
                                                    key={item.value ? item.value.toString() : `fallback-${index}`}
                                                    value={item.label?.toString()}
                                                    onSelect={() => {
                                                        onSelectOrDeselect?.(item);
                                                        onFieldChange(item.value);
                                                        onChange?.(item.value);
                                                        setOpen(false); // Close popover on selection
                                                    }}
                                                    className="hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer px-3 py-2 rounded-md transition"
                                                >
                                                    {item.label}
                                                    <Check
                                                        className={cn(
                                                            'ml-auto',
                                                            value === item.value ? 'opacity-100' : 'opacity-0'
                                                        )}
                                                    />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </FormControl>
                </FormItem>
            )}
        />
    );
};

DropdownMenuSearch.displayName = 'DropdownMenuSearch';

export { DropdownMenuSearch };
