import { FertilizerApplicationDataType, FertilizersFormDataTypeForAmendmentType } from '@/sharedinterfaces/seeds/seedsTypes';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { DetailsOfChemist } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import ChemistForm from '../../../../applicant/fertilizers/applicant-form/ChemistForm';
import { useFieldArray } from 'react-hook-form';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerChemistPreview } from '@/actions/pdf-forms/fertilisers/FertilizerChemistPreview';

export function ChangeInChemist({
    amendmentApplication,
    form,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    form: UseFormReturn<any>;
}) {
    const { control, watch } = useFormContext();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [showModal, setShowModal] = useState(false);
    const [selectedChemist, setSelectedChemist] = useState<DetailsOfChemist | null>(null);

    const watchedPersons = watch('changeInChemistDetails.newChemist') || [];

    const lastPersonIndes = watchedPersons.length - 1;
    const lastPersonEntry = watchedPersons[lastPersonIndes] || {};

    const qualification = lastPersonEntry.detailsOfChemist || {};
    const present = lastPersonEntry.presentChemistAddress || {};
    const permanent = lastPersonEntry.permanentChemistAddress || {};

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

    const { replace, remove } = useFieldArray({
        control,
        name: 'changeInChemistDetails.newChemist',
    });

    const defaultChemist = {
        detailsOfChemist: {
            name: '',
            fatherName: '',
            designation: '',
            qualification: '',
            age: '',
            mobileNumber: '',
            email: '',
        },
        presentChemistAddress: {
            doorNo: '',
            vtc: '',
            mmc: '',
            coordinates: '',
            district: '',
            pinCode: '',
            subDivision: '',
            state: '',
            location: '',
        },
        permanentChemistAddress: {
            doorNo: '',
            vtc: '',
            mmc: '',
            coordinates: '',
            district: '',
            pinCode: '',
            subDivision: '',
            state: '',
            location: '',
        },
        isOriginal: false,
    };

    const fromAmendment = useMemo(
        () =>
            Array.isArray(amendmentApplication?.amendmentData?.changeInChemistDetails?.newChemist) &&
            amendmentApplication.amendmentData.changeInChemistDetails?.newChemist.length > 0,
        [amendmentApplication]
    );

    const initialPersonsBase = useMemo(
        () =>
            fromAmendment
                ? (amendmentApplication.amendmentData?.changeInChemistDetails?.newChemist as any[]) || []
                : ((amendmentApplication.formData as FertilizersFormDataTypeForAmendmentType)?.chemistDetails as any[]) || [],
        [fromAmendment, amendmentApplication]
    );

    const isOriginalFlag = !fromAmendment;

    const initialPersons = useMemo(
        () =>
            initialPersonsBase.length > 0
                ? initialPersonsBase.map((p: any) => ({ ...p, isOriginal: isOriginalFlag }))
                : [defaultChemist],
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
        async (data: DetailsOfChemist) => {
            return await generateFertilizerChemistPreview(data);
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
                    name="changeInChemistDetails.newChemist"
                    defaultValue={defaultChemist}
                    addButton={<span className="text-white">+ Add Chemist</span>}
                    disable={!isLastChemistValid}
                    title="Chemist"
                    onRemove={handleRemove}
                >
                    {(index: number) => (
                        <div>
                            <Text className="mb-6 text-left font-medium text-black">Chemist details {index + 1}</Text>
                            <ChemistForm
                                control={control}
                                name={`changeInChemistDetails.newChemist.${index}`}
                                accessToken={accessToken}
                                applicationId={amendmentApplication?.id || ''}
                                // readonlyForUpdates={watchedPersons[index]?.isOriginal || false}
                            />
                        </div>
                    )}
                </DynamicArrayInput>
            </div>
            <div className="mt-4 space-y-4">
                {watchedPersons.map((_: any, index: number) => (
                    <PreviewModal key={index} label={`Preview Chemist ${index + 1}`} onPreview={() => handlePreview(index)} />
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
