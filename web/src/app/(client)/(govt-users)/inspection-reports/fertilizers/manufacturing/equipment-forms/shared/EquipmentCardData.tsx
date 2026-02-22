import { FormControl, FormItem, FormMessage } from '@/components/ui/form';
import { Controller, FieldValues, Path, PathValue, useFormContext, UseFormReturn } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { useEffect } from 'react';

interface EquipmentCardDataProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    title: string;
    specification?: boolean;
    trueLabel?: string;
    falseLabel?: string;
    disabled?: boolean;
}

export function EquipmentCardData<T extends FieldValues>({
    control,
    name,
    title,
    specification,
    trueLabel = 'Yes',
    falseLabel = 'No',
    disabled,
}: EquipmentCardDataProps<T>) {
    const { getValues, setValue } = useFormContext<T>();

    useEffect(() => {
        if (title) {
            const currentData = getValues(name) || {};

            const updatedData = {
                ...currentData,
                title,
            };
            setValue(`${name}.title` as Path<T>, updatedData as PathValue<T, Path<T>>, {
                shouldValidate: false,
                shouldDirty: true,
            });
        }
    }, [title, name, setValue, getValues]);

    return (
        <div>
            <div>
                <Text className="mt-4 mr-3 ml-3 text-2xl font-semibold text-olms-primary-dark-blue mt-5 mb-3">
                    {title} <span className="text-olms-secondary-red"> *</span>
                </Text>
            </div>
            <div className="flex flex-row">
                {specification && (
                    <div className="mb-5 mr-2 ml-2">
                        <OlmsFormInput
                            control={control}
                            name={`${name}.specification` as Path<T>}
                            label="Specifications"
                            placeholder="Specifications"
                            disable
                        />
                    </div>
                )}
                <div className="mb-5 mr-2 ml-2">
                    <OlmsFormInput
                        control={control}
                        name={`${name}.numberOfEquip` as Path<T>}
                        label="No of Units"
                        placeholder="No of Units"
                        type="number"
                    />
                </div>
                <Controller
                    name={`${name}.workingCondition` as Path<T>}
                    control={control}
                    render={({ field, fieldState }) => (
                        <FormItem>
                            <FormControl>
                                <div className="flex items-center justify-start space-x-2 my-2">
                                    <Text className=" mr-3 ml-3">Working Condition</Text>
                                    <RadioGroup
                                        value={String(field.value)}
                                        onValueChange={(value) => field.onChange(value === 'true' ? true : false)}
                                        className="flex space-x-6"
                                    >
                                        <Label className="flex items-center space-x-2 cursor-pointer">
                                            <RadioGroupItem
                                                value="false"
                                                checked={field.value === false}
                                                disabled={disabled}
                                                className="w-5 h-5 border-2 border-[#008F83] rounded-full"
                                            />
                                            <span>{falseLabel}</span>
                                        </Label>
                                        <Label className="flex items-center space-x-2 cursor-pointer">
                                            <RadioGroupItem
                                                value="true"
                                                checked={field.value === true}
                                                disabled={disabled}
                                                className="w-5 h-5 border-2 border-[#008F83] rounded-full"
                                            />
                                            <span>{trueLabel}</span>
                                        </Label>
                                    </RadioGroup>
                                </div>
                            </FormControl>
                            {fieldState.error && (
                                <FormMessage className="text-olms-secondary-red">{fieldState.error.message}</FormMessage>
                            )}
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}
