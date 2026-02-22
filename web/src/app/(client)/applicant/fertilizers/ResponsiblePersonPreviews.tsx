import React from 'react';
import { Text } from '@/components/ui/typography';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

interface ResponsiblePersonProps {
    onPreview: (index: number) => void;
    responsiblePerson: PersonResponsibleDetails[];
}

export default function ResponsiblePersonPreviews({ onPreview, responsiblePerson }: ResponsiblePersonProps) {
    const hasValidDocument = responsiblePerson.some(
        (person) => String(person?.permanentAddressOfresponsiblePersons?.pinCode).length === 6
    );
    return (
        <div>
            {hasValidDocument && (
                <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                    Must download document(s) <span className="text-olms-secondary-red">*</span>
                </Text>
            )}

            <div className="mr-96 mt-6">
                {responsiblePerson.map(
                    (person, index) =>
                        String(person?.permanentAddressOfresponsiblePersons?.pinCode).length === 6 && (
                            <PreviewModal
                                key={index}
                                label={`Download Person Responsible document for ${person?.personResponsibleDetails?.name}`}
                                onPreview={() => onPreview(index)}
                            />
                        )
                )}
            </div>
        </div>
    );
}
