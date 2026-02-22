import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { useEffect, useState } from 'react';
import { FieldValues, Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import {
    FandA2InspectionReportData,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import { findSubcatogoriesAndGradesbyApplicationId } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersGrade, FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';

type StockFCOProps<T extends FieldValues> = {
    name: Path<T>;
    form: UseFormReturn<T>;
    index: number;
    applicationData: ApplicationStatus;
};

const StockFCO = <T extends FieldValues>({ name, form, index, applicationData }: StockFCOProps<T>) => {
    const [subcategories, setSubcategories] = useState<FertilizersSubcategory[]>([]);

    useEffect(() => {
        const fetchSubcategories = async () => {
            if (applicationData.application?.id) {
                const data = await findSubcatogoriesAndGradesbyApplicationId(applicationData.application.id);
                setSubcategories(data);
            }
        };
        fetchSubcategories();
    }, [applicationData.application?.id]);

    const { watch, setValue } = useFormContext<T>();

    const category = watch(`${name}.category` as Path<T>);

    // Clear gradeAndComposition when category changes
    useEffect(() => {
        if (
            category ===
            (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.stocksFCO?.[index]
                ?.category
        ) {
            setValue(
                `${name}.gradeAndComposition` as Path<T>,
                (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.stocksFCO?.[
                    index
                ]?.gradeAndComposition as any
            );
            setValue(
                `${name}.value` as Path<T>,
                (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.stocksFCO?.[
                    index
                ]?.value as any
            );
        } else {
            setValue(`${name}.gradeAndComposition` as Path<T>, [] as any);
            setValue(`${name}.value` as Path<T>, '' as any);
        }
    }, [category, setValue, name, applicationData]);

    const categoryItems = subcategories.map((subcat) => ({
        label: subcat.name,
        value: subcat.name,
    }));

    const gradeItems = category
        ? subcategories
            .find((subcat) => subcat.name === category)
            ?.grades?.map((grade: FertilizersGrade) => ({
                label: grade.name,
                value: grade.id,
            })) || []
        : [];

    return (
        <div>
            <Text className="text-[#000000] text-lg font-semibold mb-4">
                Fertilizer {index + 1}
            </Text>
            <div className="mt-4 w-full p-6 bg-olms-white-smoke gap-x-8 grid grid-cols-2 gap-y-8">
                <OlmsDropdownField
                    control={form.control}
                    name={`${name}.category` as Path<T>}
                    label="Choose Category"
                    placeholder="Choose Category"
                    items={categoryItems}
                />
                {category && (
                    <>
                        <OLMSMultiSelectDropdown
                            control={form.control}
                            name={`${name}.gradeAndComposition`}
                            label="Grade & Composition"
                            items={gradeItems}
                            placeholder="Select Grades"
                        />
                        <OlmsFormInput
                            control={form.control}
                            name={`${name}.value` as Path<T>}
                            type='number'
                            label="Quantity"
                            placeholder="Quantity"
                        />
                        <OlmsDropdownField
                            control={form.control}
                            name={`${name}.units` as Path<T>}
                            label="Units"
                            items={[
                                { label: 'Metric tonnes', value: 'tons' },
                                { label: 'Kilograms', value: 'kg' },
                                { label: 'Quintas', value: 'quintas' },
                                { label: 'Litres', value: 'litres' },
                            ]}
                            placeholder="Select Units"
                        />
                        <OlmsFormTextarea control={form.control} name={`${name}.reasons` as Path<T>} label="Reasons for detension / seizer" />
                    </>
                )}
            </div>
        </div>
    );
};

export default StockFCO;
