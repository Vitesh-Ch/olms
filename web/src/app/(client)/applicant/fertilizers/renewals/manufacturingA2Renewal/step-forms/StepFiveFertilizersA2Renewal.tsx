import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DetailsOfChemist } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { chemistValidation } from '@/sharedvalidation/validation-schema';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerChemistPreview } from '@/actions/pdf-forms/fertilisers/FertilizerChemistPreview';
import ChemistPreview from '../../../ChemistPreview';
import ChemistForm from '../../../applicant-form/ChemistForm';
import { FertilizerManufacturingFLicenseRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';

export function StepFiveFertilizersA2Renewal({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
    selectedType,
}: {
    applicationId?: string;
    accessToken?: string;
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: FertilizerManufacturingA2LicenseApplication;
}) {
    const [selectedPerson, setSelectedPerson] = useState<DetailsOfChemist | null>(null);
    const [showModal, setShowModal] = useState(false);

    const defaultChemist = {
        detailsOfChemist: {
            name: '',
            fatherName: '',
            age: undefined,
            mobileNumber: '',
            designation: '',
            qualification: '',
            email: '',
        },
        presentChemistAddress: {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            subDivision: '',
            district: '',
            state: 'Andhra Pradesh',
            pinCode: '',
            jurisdiction: undefined,
            coordinates: '',
            isOutsideAp: false,
        },
        permanentChemistAddress: {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            subDivision: '',
            district: '',
            state: 'Andhra Pradesh',
            pinCode: '',
            jurisdiction: undefined,
            coordinates: '',
            isOutsideAp: false,
        },
    };

    const chemistDetails: DetailsOfChemist[] =
        Array.isArray(applicationData?.renewalData?.renewalFormData?.chemistDetails) &&
        applicationData.renewalData.renewalFormData.chemistDetails.length > 0
            ? applicationData.renewalData.renewalFormData.chemistDetails
            : Array.isArray(applicationData?.formData?.chemistDetails)
              ? applicationData.formData.chemistDetails.map((person) => ({
                    ...person,
                }))
              : [defaultChemist];

    const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
        chemistDetails: chemistDetails,
    };

    const form = useForm({
        resolver: zodResolver(chemistValidation),
        mode: 'onChange',
        defaultValues: _defaultValues,
    });

    const {
        handleSubmit,
        control,
        watch,
        formState: { isValid },
        reset,
    } = form;

    const watchedPersons = watch('chemistDetails') || [];

    const lastPersonIndex = watchedPersons.length - 1;
    const lastPersonEntry = watchedPersons[lastPersonIndex] || {};

    const qualification = lastPersonEntry.detailsOfChemist || {};
    const present = lastPersonEntry.presentChemistAddress || {};
    const permanent = lastPersonEntry.permanentChemistAddress || {};

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [chemistDetails, qualification, present, permanent, reset]);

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

    const onSubmit = async (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {
        console.log('Submitted data:', data);
        onNext(data);
    };

    const { remove, replace } = useFieldArray({
        control,
        name: 'chemistDetails',
    });

    const handlePreview = (index: number) => {
        const selected = watchedPersons[index];
        if (selected) {
            setSelectedPerson(selected);
            setShowModal(true);
        }
    };

    const generatePdfForPerson = useCallback(
        (person: DetailsOfChemist) => {
            return generateFertilizerChemistPreview(person);
        },
        [applicationData?.renewalData?.renewalFormData]
    );

    const memoizedGeneratePdf = useCallback(
        () => generatePdfForPerson(selectedPerson as DetailsOfChemist),
        [generatePdfForPerson, selectedPerson]
    );

    const fromRenewal = useMemo(
        () =>
            Array.isArray(applicationData.renewalData?.renewalFormData?.chemistDetails) &&
            applicationData.renewalData?.renewalFormData.chemistDetails.length > 0,
        [applicationData]
    );

    const initialChemistsBase = useMemo(
        () =>
            fromRenewal
                ? (applicationData.renewalData?.renewalFormData?.chemistDetails as any[]) || []
                : (applicationData.formData?.chemistDetails as any[]) || [],
        [fromRenewal, applicationData]
    );

    const isOriginalFlag = !fromRenewal;

    const initialChemists = useMemo(
        () =>
            initialChemistsBase.length > 0
                ? initialChemistsBase.map((p: any) => ({ ...p, isOriginal: isOriginalFlag }))
                : [defaultChemist],
        [initialChemistsBase, isOriginalFlag]
    );

    useEffect(() => {
        replace(initialChemists);
    }, [applicationData, replace, initialChemists]);

    const handleRemove = (index: number) => {
        remove(index);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Errors', errors);
    };

    return (
        <div>
            {showModal && selectedPerson && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={selectedPerson.detailsOfChemist.name || 'document'}
                />
            )}
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of chemist
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <DynamicArrayInput
                            form={form}
                            name="chemistDetails"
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
                                        name={`chemistDetails.${index}`}
                                        accessToken={accessToken}
                                        applicationId={applicationId}
                                        readonlyForUpdates={watchedPersons[index]?.isOriginal || false}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>

                    <ChemistPreview chemistDetails={watchedPersons} onPreview={handlePreview} />

                    <div className="mb-52 flex justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{
                                backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
