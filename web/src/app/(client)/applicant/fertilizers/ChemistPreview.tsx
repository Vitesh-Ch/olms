import React from 'react';
import { Text } from '@/components/ui/typography';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import { DetailsOfChemist } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

interface ChemistPreviewProps {
    onPreview: (index: number) => void;
    chemistDetails: DetailsOfChemist[];
}

export default function ChemistPreview({ onPreview, chemistDetails }: ChemistPreviewProps) {
    const hasValidDocument = chemistDetails.some((person) => String(person?.permanentChemistAddress?.pinCode).length === 6);
    return (
        <div>
            {hasValidDocument && (
                <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                    Must download document(s) <span className="text-olms-secondary-red">*</span>
                </Text>
            )}
            <div className="mr-96 mt-6">
                {chemistDetails.map(
                    (person, index) =>
                        String(person?.permanentChemistAddress?.pinCode).length === 6 && (
                            <PreviewModal
                                key={index}
                                label={`Download Chemist document for ${person?.detailsOfChemist?.name}`}
                                onPreview={() => onPreview(index)}
                            />
                        )
                )}
            </div>
        </div>
    );
}
