import { OlmsRadioField } from '@/components/OlmsRadioField';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';

interface QuestionBlockProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    question: string;
    className?: string;
    isRequired?: boolean;
}

export function QuestionBlock<T extends FieldValues>({
    control,
    name,
    question,
    className,
    isRequired = true,
}: QuestionBlockProps<T>) {
    return (
        <div className="mt-4">
            <Text className={`text-[#000000] text-lg font-semibold mb-2 ${className}`}>
                {question}
                {isRequired && <span className="text-olms-secondary-red">*</span>}
            </Text>
            <OlmsRadioField
                control={control}
                name={name}
                options={[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false },
                ]}
            />
        </div>
    );
}
export function OptionsBlock<T extends FieldValues>({
    control,
    name,
    question,
    className,
    isRequired = true,
}: QuestionBlockProps<T>) {
    return (
        <div className="mt-4">
            <Text className={`text-[#000000] text-lg font-semibold mb-2 ${className}`}>
                {question}
                {isRequired && <span className="text-olms-secondary-red">*</span>}
            </Text>
            <OlmsRadioField
                control={control}
                name={name}
                options={[
                    { label: 'Yes', value: true },
                    { label: 'No', value: false },
                    { label: 'Not Applicable', value: 'NA' },
                ]}
            />
        </div>
    );
}
