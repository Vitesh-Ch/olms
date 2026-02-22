import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { useEffect, useState } from 'react';
import { FieldValues, Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { RetailInspectionReportData } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import { findSubcatogoriesAndGradesbyApplicationId } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersGrade, FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';

type stepProps<T extends FieldValues> = {
    name: Path<T>;
    form: UseFormReturn<T>;
    index: number;
    applicationData: ApplicationStatus;
};

const StockFCOForm = <T extends FieldValues>({ name, form, index, applicationData }: stepProps<T>) => {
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

    useEffect(() => {
        if (
            category ===
            (applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData)?.stockSeizedFCO1985?.[index]
                ?.category
        ) {
            setValue(
                `${name}.gradeAndComposition` as Path<T>,
                (applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData)?.stockSeizedFCO1985?.[
                    index
                ]?.gradeAndComposition as any
            );
        } else {
            setValue(`${name}.gradeAndComposition` as Path<T>, [] as any);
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
                            name={`${name}.manufactureCompany` as Path<T>}
                            label="Manufacture company"
                            placeholder="Manufacture company"
                        />
                        <OlmsFormInput
                            control={form.control}
                            name={`${name}.source` as Path<T>}
                            label="Manufacture company"
                            placeholder="Manufacture company"
                        />
                        <OlmsFormInput
                            control={form.control}
                            name={`${name}.quantity` as Path<T>}
                            label="Quantity (in MTs)"
                            placeholder="Quantity (in MTs)"
                        />
                        <OlmsFormInput
                            control={form.control}
                            name={`${name}.value` as Path<T>}
                            label="Value (Rs)"
                            placeholder="Value (Rs)"
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default StockFCOForm;
