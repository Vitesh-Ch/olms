import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { useEffect, useState } from 'react';
import { FieldValues, Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import {
    FandA2InspectionReportData,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { FertilizersGrade, FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { findSubcatogoriesAndGradesbyApplicationId } from '@/actions/fertilizers/products/fertilizersProducts';
import { OlmsFormInput } from '@/components/olmsInputField';

type SampleItemProps<T extends FieldValues> = {
    name: Path<T>;
    form: UseFormReturn<T>;
    index: number;
    applicationData: ApplicationStatus;
};

const SampleItem = <T extends FieldValues>({ name, form, index, applicationData }: SampleItemProps<T>) => {
    const [subcategories, setSubcategories] = useState<FertilizersSubcategory[]>([]);

    useEffect(() => {
        const fetchSubcategories = async () => {
            if (applicationData.application?.id) {
                const data = await findSubcatogoriesAndGradesbyApplicationId(applicationData.applicationId);
                console.log('data', data)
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
            (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.samplesInspection?.[index]
                ?.category
        ) {
            setValue(
                `${name}.gradeAndComposition` as Path<T>,
                (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.samplesInspection?.[
                    index
                ]?.gradeAndComposition as any
            );
            setValue(
                `${name}.noOfSamples` as Path<T>,
                (applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData)?.samplesInspection?.[
                    index
                ]?.noOfSamples as any
            );
        } else {
            setValue(`${name}.gradeAndComposition` as Path<T>, [] as any);
            setValue(`${name}.noOfSamples` as Path<T>, '' as any);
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
            <Text className="text-[#000000] text-lg font-semibold mb-4">Sample {index + 1}</Text>
            <div className="mt-4 w-full p-6 bg-olms-white-smoke gap-x-8 grid grid-cols-2 gap-x-8 gap-y-8">
                <OlmsDropdownField
                    control={form.control}
                    name={`${name}.category` as Path<T>}
                    label="Choose Category"
                    placeholder="Choose Category"
                    items={categoryItems}
                />
                <OLMSMultiSelectDropdown
                    control={form.control}
                    name={`${name}.gradeAndComposition` as Path<T>}
                    label="Grade & Composition"
                    items={gradeItems}
                    placeholder="Select Grades"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.noOfSamples` as Path<T>}
                    type='number'
                    label="Number of Samples"
                    placeholder="Number of samples"
                />
            </div>
        </div>
    );
};

export default SampleItem;