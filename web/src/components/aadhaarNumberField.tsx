'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Controller, FieldValues, Path, PathValue, UseFormReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { decryptAadhaar, maskAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

interface AadhaarFieldProps<T extends FieldValues> {
    form: UseFormReturn<T>;
    name: Path<T>;
    disable?: boolean;
    initialValue?: string;
    readOnly?: boolean;
    autocomplete?: string;
    label?: string;
}

export function OlmsAadhaarField<T extends FieldValues>({
    form,
    name,
    disable = false,
    initialValue,
    readOnly = false,
    autocomplete="off",
    label = "Aadhaar Number"
}: AadhaarFieldProps<T>) {
    const { control, watch, setValue, trigger } = form;
    const [displayValue, setDisplayValue] = useState('');
    const lastProcessedRef = useRef<string | null>(null);

    const aadhaarValue = watch(name) as string | undefined;
    useEffect(() => {
        if (initialValue && initialValue !== lastProcessedRef.current && initialValue.includes(':')) {
            const decrypted = decryptAadhaar(initialValue);
            if (/^\d{12}$/.test(decrypted ?? "")) {
                setDisplayValue(maskAadhaar(decrypted ?? ""));
                setValue(name, initialValue as PathValue<T, Path<T>>);
                lastProcessedRef.current = initialValue;
            }
        }
    }, [initialValue, name, setValue]);

    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (!aadhaarValue) {
            setDisplayValue('');
            lastProcessedRef.current = null;
            return;
        }

        if (aadhaarValue.includes(':')) {
            const decrypted = decryptAadhaar(aadhaarValue);
            if (/^\d{12}$/.test(decrypted ?? "")) {
                setDisplayValue(maskAadhaar(decrypted ?? ""));
                lastProcessedRef.current = aadhaarValue;
            } else {
                setDisplayValue('');
                lastProcessedRef.current = null;
            }
        } else {
            setDisplayValue(aadhaarValue.length === 12 ? maskAadhaar(aadhaarValue) : aadhaarValue);
            lastProcessedRef.current = aadhaarValue;
        }
    }, [aadhaarValue]);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FormItem>
                    <FormControl>
                        <div className="relative w-full">
                            <Input
                                type="text"
                                maxLength={12}
                                placeholder={label}
                                label={label}
                                value={isFocused ? decryptAadhaar(aadhaarValue ?? "") : displayValue}
                                onFocus={() => setIsFocused(true)}
                                autoComplete={autocomplete}
                                onBlur={() => {
                                    setIsFocused(false);
                                    if (aadhaarValue?.length === 12) {
                                        setDisplayValue(maskAadhaar(aadhaarValue));
                                    }
                                    trigger(name)
                                }}
                                onChange={(e) => {
                                    const cleanInput = e.target.value.replace(/\D/g, '').slice(0, 12);
                                    setValue(name, cleanInput as PathValue<T, Path<T>>);
                                }}
                                className={`rounded-[8px] border-1.5 border-solid focus:ring-2 focus:ring-[#4BBA5C] focus:border-[#4BBA5C] focus:outline-none ${fieldState.error ? 'border-olms-secondary-red' : ''}`}
                                disabled={disable}
                                readOnly={readOnly}
                            />
                        </div>
                    </FormControl>
                    {fieldState.error && (
                        <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>
                    )}
                </FormItem>
            )}
        />
    );
}

export default OlmsAadhaarField;
