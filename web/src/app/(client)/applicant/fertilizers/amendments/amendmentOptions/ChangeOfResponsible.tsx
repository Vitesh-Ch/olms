import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useFieldArray } from 'react-hook-form';
import ResponsibleFertilizerForm from '../../../../applicant/fertilizers/ResponsibleFertilizerForm';
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { generateFertilizerResponsiblePersonPreview } from '@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { Category } from '@/sharedutilities/enum/category';
import {
    FertilizersRetailFormData,
    RetailLicenseType,
} from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';

export function ChangeInResponsible({
    amendmentApplication,
    form,
    category,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
    category: Category;
}) {
    const { control, watch } = useFormContext();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [showModal, setShowModal] = useState(false);
    const [selectedChemist, setSelectedChemist] = useState<PersonResponsibleDetails | null>(null);

    const retailLicenseType = (amendmentApplication?.formData as FertilizersRetailFormData)?.retailLicenseType;
    const isPrefillLicenseType = retailLicenseType === RetailLicenseType.PRIVATE_RETAIL;

    const watchedPersons = watch('changeInResponsiblePerson.newPerson') || [];

    const lastPersonIndes = watchedPersons.length - 1;
    const lastPersonEntry = watchedPersons[lastPersonIndes] || {};

    const qualification = lastPersonEntry.personResponsibleDetails || {};
    const present = lastPersonEntry.presentAddressOfResponsiblePerson || {};
    const permanent = lastPersonEntry.permanentAddressOfresponsiblePersons || {};

    const isLastChemistValid =
        qualification?.name?.trim() &&
        qualification?.fatherName?.trim() &&
        qualification?.designation?.trim() &&
        qualification?.qualification?.trim() &&
        qualification?.email?.trim() &&
        qualification?.mobileNumber?.trim()?.length === 10 &&
        present?.doorNo?.trim() &&
        present?.vtc?.trim() &&
        present?.mmc?.trim() &&
        present?.coordinates?.trim() &&
        present?.district?.trim() &&
        present?.pinCode?.trim()?.length === 6 &&
        permanent?.doorNo?.trim() &&
        (permanent?.isOutsideAp ? true : permanent?.vtc?.trim()) &&
        (permanent?.isOutsideAp ? true : permanent?.mmc?.trim()) &&
        permanent?.coordinates?.trim() &&
        (permanent?.isOutsideAp ? true : permanent?.district?.trim()) &&
        permanent?.pinCode?.trim()?.length === 6;

    const { fields, replace, remove } = useFieldArray({
        control,
        name: 'changeInResponsiblePerson.newPerson',
    });

    const defaultPerson = {
        personResponsibleDetails: {
            name: '',
            fatherName: '',
            designation: '',
            qualification: '',
            age: '',
            mobileNumber: '',
            email: '',
        },
        toApplyCertificate: undefined,
        presentAddressOfResponsiblePerson: {
            doorNo: '',
            vtc: '',
            mmc: '',
            coordinates: '',
            district: '',
            pinCode: '',
            subDivision: '',
            state: 'Andhra Pradesh',
            location: '',
        },
        permanentAddressOfresponsiblePersons: {
            doorNo: '',
            vtc: '',
            mmc: '',
            coordinates: '',
            district: '',
            pinCode: '',
            subDivision: '',
            state: 'Andhra Pradesh',
            location: '',
            isOutsideAp: false,
        },
        isOriginal: false,
    };

    const fromAmendment = useMemo(
        () =>
            Array.isArray(amendmentApplication?.amendmentData?.changeInResponsiblePerson?.newPerson) &&
            amendmentApplication.amendmentData.changeInResponsiblePerson.newPerson.length > 0,
        [amendmentApplication]
    );

    const initialPersonsBase = useMemo(
        () =>
            fromAmendment
                ? (amendmentApplication.amendmentData?.changeInResponsiblePerson?.newPerson as any[]) || []
                : (amendmentApplication.formData?.responsiblePerson as any[]) || [],
        [fromAmendment, amendmentApplication]
    );

    const isOriginalFlag = !fromAmendment;

    const initialPersons = useMemo(
        () =>
            initialPersonsBase.length > 0
                ? initialPersonsBase.map((p: any) => ({ ...p, isOriginal: isOriginalFlag }))
                : [defaultPerson],
        [initialPersonsBase, isOriginalFlag]
    );

    useEffect(() => {
        replace(initialPersons);
    }, [amendmentApplication, replace, initialPersons]);

    const handlePreview = (index: number) => {
        const chemistData = watchedPersons[index];
        if (chemistData) {
            setSelectedChemist(chemistData);
            setShowModal(true);
        }
    };

    const generatePdfFunction = useCallback(
        async (data: PersonResponsibleDetails) => {
            return await generateFertilizerResponsiblePersonPreview(data);
        },
        [accessToken]
    );

    const memoizedGeneratePdf = useCallback(async () => {
        if (!selectedChemist) {
            console.error('No chemist selected');
            return;
        }

        try {
            const result = await generatePdfFunction(selectedChemist);
            return result;
        } catch (error) {
            console.error('Error generating PDF:', error);
        }
    }, [selectedChemist, generatePdfFunction]);

    const handleRemove = (index: number) => {
        remove(index);
    };

    return (
        <div>
            <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                <DynamicArrayInput
                    form={form}
                    name="changeInResponsiblePerson.newPerson"
                    defaultValue={defaultPerson}
                    addButton={
                        category === Category.RETAIL && retailLicenseType === RetailLicenseType.PRIVATE_RETAIL ? (
                            ''
                        ) : (
                            <span className="text-white">+ Add responsible person</span>
                        )
                    }
                    disable={!isLastChemistValid}
                    title="Responsible person"
                    onRemove={handleRemove}
                >
                    {(index: number) => (
                        <div>
                            <Text className="mb-6 text-left font-medium text-black">Person Responsible {index + 1}</Text>
                            <ResponsibleFertilizerForm
                                name={`changeInResponsiblePerson.newPerson.${index}`}
                                accessToken={accessToken}
                                applicationId={amendmentApplication?.id || ''}
                                form={form}
                                licenseType={retailLicenseType}
                                disabled={isPrefillLicenseType}
                            />
                        </div>
                    )}
                </DynamicArrayInput>
            </div>
            <div className="mt-4 space-y-4">
                {watchedPersons.map((_: any, index: number) => (
                    <PreviewModal key={index} label={`Responsible Person ${index + 1}`} onPreview={() => handlePreview(index)} />
                ))}
            </div>

            {showModal && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={'Declaration Document'}
                />
            )}
        </div>
    );
}
