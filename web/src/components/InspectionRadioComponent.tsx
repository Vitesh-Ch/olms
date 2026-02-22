import {
    FormControl,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Controller, FieldValues, Path, UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/typography";

interface InspectionRadioComponentProps<T extends FieldValues> {
    control: UseFormReturn<T>["control"];
    name: Path<T>;
    title: string;
    trueLabel?: string;
    falseLabel?: string;
    disabled?: boolean;
}

export function InspectionRadioComponent<T extends FieldValues>({
    control,
    name,
    title,
    trueLabel = "Yes",
    falseLabel = "No",
    disabled,
}: InspectionRadioComponentProps<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FormItem>
                    <FormControl>
                        <div className="flex items-center justify-between space-x-4 my-2">
                            <Text className="w-1/2">{title}</Text>
                            <RadioGroup
                                value={String(field.value)}
                                onValueChange={(value) =>
                                    field.onChange(value === "true" ? true : false)
                                }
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
                        <FormMessage className="text-olms-secondary-red">
                            {fieldState.error.message}
                        </FormMessage>
                    )}
                </FormItem>
            )}
        />
    );
}
