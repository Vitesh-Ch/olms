import React, { useState, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FormControl, FormItem, FormMessage } from '@/components/ui/form';

interface SearchableInputProps {
    control: any;
    name: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    readOnly?: boolean;
    className?: string;
    fetchOptions: (query: string) => Promise<{ label: string; value: string }[]>;
}

const OlmsSearchableInput: React.FC<SearchableInputProps> = ({
    control,
    name,
    label,
    placeholder,
    disabled,
    readOnly,
    className,
    fetchOptions,
}) => {
    const [options, setOptions] = useState<{ label: string; value: string }[]>([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
                    const value = e.target.value;
                    field.onChange(value);

                    if (!value) {
                        setOptions([]);
                        setShowDropdown(false);
                        return;
                    }

                    setLoading(true);
                    try {
                        const result = await fetchOptions(value);
                        setOptions(result);
                        setShowDropdown(true);
                    } catch (error) {
                        console.error('Error fetching options', error);
                        setOptions([]);
                    } finally {
                        setLoading(false);
                    }
                };

                const handleOptionClick = (optionValue: string) => {
                    field.onChange(optionValue);
                    setShowDropdown(false);
                };

                return (
                    <FormItem ref={dropdownRef}>
                        <FormControl>
                            <div className="relative w-full">
                                <Input
                                    {...field}
                                    label={label}
                                    placeholder={placeholder}
                                    value={field.value ?? ''}
                                    onChange={handleChange}
                                    onFocus={() => field.value && setShowDropdown(true)}
                                    disabled={disabled}
                                    readOnly={readOnly}
                                    className={`rounded-[8px] border-1.5 border-solid focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none ${
                                        fieldState.error ? 'border-olms-secondary-red' : ''
                                    } ${className}`}
                                />

                                {showDropdown && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                        {loading ? (
                                            <div className="p-2 text-sm text-gray-500">Searching...</div>
                                        ) : options.length > 0 ? (
                                            options.map((option, idx) => (
                                                <div
                                                    key={idx}
                                                    className="p-2 cursor-pointer hover:bg-gray-100"
                                                    onClick={() => handleOptionClick(option.value)}
                                                >
                                                    {option.label}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-2 text-sm text-gray-500">No results found</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </FormControl>
                        {fieldState.error && (
                            <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>
                        )}
                    </FormItem>
                );
            }}
        />
    );
};

export default OlmsSearchableInput;
