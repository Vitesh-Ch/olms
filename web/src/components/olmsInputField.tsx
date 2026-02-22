import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FieldValues, Controller, Path } from 'react-hook-form';
import { Eye, EyeOff } from "lucide-react";

interface FormInputProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    label?: string;
    placeholder?: string;
    type?: string;
    maxLength?: number;
    minLength?: number;
    disable?: boolean;
    icon?: React.ReactNode;
    onHandleClick?: () => void;
    isCaseSensitive?: boolean;
    isUpperCase?: boolean;
    className?: string;
    readOnly?: boolean;
    autocomplete?: string;
}

export function OlmsFormInput<T extends FieldValues>({
    control,
    name,
    label,
    placeholder,
    type = 'text',
    maxLength,
    minLength,
    disable,
    icon,
    onHandleClick,
    isCaseSensitive = false,
    isUpperCase = false,
    className,
    readOnly = false,
    autocomplete = 'off',
}: FormInputProps<T>) {
    const [showPassword, setShowPassword] = React.useState(false);
    const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const handleChange = (e: { target: { value: string } }) => {
                    const value = isCaseSensitive ? e.target.value : e.target.value.toUpperCase();
                    field.onChange(value);
                };

                return (
                    <FormItem>
                        <FormControl>
                            <div className="relative w-full">
                                <Input
                                    isCaseSensitive={isCaseSensitive}
                                    minLength={minLength}
                                    maxLength={maxLength}
                                    {...field}
                                    type={type === "password" && showPassword ? "text" : type}
                                    label={label}
                                    placeholder={placeholder}
                                    value={field.value ?? ''}
                                    onClick={onHandleClick}
                                    className={`rounded-[8px] border-1.5 border-solid focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none ${fieldState.error ? 'border-olms-secondary-red' : ''} ${className}`}
                                    disabled={disable}
                                    readOnly={readOnly}
                                    onChange={isUpperCase ? handleChange : field.onChange}
                                    autoComplete={autocomplete}
                                    step="any"
                                />
                                {type === 'password' ? (
                                    <span
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 cursor-pointer"
                                        onClick={togglePasswordVisibility}
                                    >
                                        {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                                    </span>
                                ) : (
                                    icon && (
                                        <span
                                            className={`absolute right-2 top-1/2 -translate-y-1/2 cursor-${disable ? 'not-allowed' : 'pointer'} inline-flex items-center`}
                                            onClick={disable ? undefined : onHandleClick}
                                            aria-disabled={disable}
                                        >
                                            {icon}
                                        </span>
                                    )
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
}
