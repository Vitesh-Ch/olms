import { Button } from '@/components/ui/button';
import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { FertilizerOlmsDropdownField } from '@/components/fertilizerOlmsSelect';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { LegacyConfirmModal } from '@/app/(client)/(govt-users)/legacy-data/LegacyConfirmModal';

interface Props<T extends FieldValues> {
    index: number;
    title: string;
    control: Control<T>;
    options: { label: string; value: string }[];
    subOptionsMap: Record<string, { label: string; value: string }[]>;
    selectedCategory: string;
    selectedSubOptions: string[];
    onCategorySelect: (value: string, index: number) => void;
    onSubOptionsSelect: (values: string[], index: number) => void;
    onAddPress?: () => void;
    isAddVisible?: boolean;
    namePrefix: Path<T>;
    errors?: FieldErrors<T>;
    onRemove: (index: number) => void;
    isChangeColor?: boolean;
    totalCount: number;
}

const DynamicProductCard = <T extends FieldValues>({
    index,
    title,
    control,
    options,
    subOptionsMap,
    selectedCategory,
    selectedSubOptions,
    onCategorySelect,
    onSubOptionsSelect,
    onAddPress,
    isAddVisible = false,
    isChangeColor = false,
    namePrefix,
    errors,
    onRemove,
    totalCount,
}: Props<T>) => {
    const categoryFilled = !!selectedCategory;
    const subOptionsFilled = selectedSubOptions && selectedSubOptions.length > 0;
    const isFilled = categoryFilled && subOptionsFilled;
    const [showConfirm, setShowConfirm] = useState(false);

    const handleDelete = () => {
        onRemove(index);
        setShowConfirm(false);
    };

    return (
        <>
            <div className="bg-gray-100 p-4 rounded-lg border border-gray-300 mb-4">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold">{`${title} ${index + 1}`}</h3>
                    {totalCount > 1 && (
                        <button type="button" onClick={() => setShowConfirm(true)} className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                </div>

                <FertilizerOlmsDropdownField
                    control={control}
                    label="Choose Fertilizer Category"
                    items={options}
                    name={`${namePrefix}.category` as Path<T>}
                    onChange={(val) => onCategorySelect(val, index)}
                />

                <div className="mt-4" />

                <OLMSMultiSelectDropdown
                    label="Choose grade & composition"
                    placeholder="Choose grade & composition"
                    items={subOptionsMap[selectedCategory] || []}
                    control={control}
                    name={`${namePrefix}.gradeAndComposition` as Path<T>}
                    onChange={(vals) => onSubOptionsSelect(vals, index)}
                />

                {isAddVisible && (
                    <div className="flex justify-end mt-4">
                        <Button
                            type="button"
                            onClick={onAddPress}
                            className={`border rounded-md px-4 py-2 font-medium transition ${
                                isChangeColor
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-red-600 text-white hover:bg-red-700'
                            }`}
                        >
                            + Add Product
                        </Button>
                    </div>
                )}
            </div>

            <LegacyConfirmModal
                open={showConfirm}
                onOpenChange={setShowConfirm}
                message={`Are you sure you want to delete product ${index + 1}?`}
                onConfirm={handleDelete}
                onCancel={() => setShowConfirm(false)}
                confirmText="Delete"
                cancelText="Cancel"
            />
        </>
    );
};

export default DynamicProductCard;
