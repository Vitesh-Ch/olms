'use client';
import { DetailsOfChemist } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerChemistPreview } from '@/actions/pdf-forms/fertilisers/FertilizerChemistPreview';
import ChemistPreview from '../../../../ChemistPreview';
import ChemistForm from '../../../ChemistForm';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizerA2StepFiveSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { CommonDialog } from '../../../CommonDialog';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export function A2LicenseStepFive({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
    isLegacy,
}: {
    onNext: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
    applicationId?: string;
    accessToken?: string;
    isLegacy?: boolean;
}) {
    const [selectedPerson, setSelectedPerson] = useState<DetailsOfChemist | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [showChallanAlert, setShowChallanAlert] = useState(false);
    const [pendingData, setPendingData] = useState<Partial<FertilizersManufacturingA2LicenseFormData> | null>(null);

    const _defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = {
        chemistDetails:
            (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails?.length > 0
                ? (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails
                : [
                      {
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
                              coordinates: '',
                              isOutsideAp: false,
                          },
                      },
                  ],
    };

    const form = useForm({
        resolver: zodResolver(FertilizerA2StepFiveSchema as any),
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

    const lastPersonIndes = watchedPersons.length - 1;
    const lastPersonEntry = watchedPersons[lastPersonIndes] || {};

    const qualification = lastPersonEntry.detailsOfChemist || {};
    const present = lastPersonEntry.presentChemistAddress || {};
    const permanent = lastPersonEntry.permanentChemistAddress || {};

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [applicationData, reset]);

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
        (permanent?.isOutsideAp ? true : permanent?.district?.trim()) &&
        permanent?.coordinates?.trim() &&
        permanent?.pinCode?.trim()?.length === 6;

    const onSubmit = async (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        if (isLegacy) {
            onNext(data);
        } else {
            setPendingData(data);
            setShowChallanAlert(true);
        }
    };

    const handleErrors = (errors: unknown) => {
        console.log(errors);
    };

    const { fields } = useFieldArray({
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

    const generatePdfForPerson = useCallback((person: DetailsOfChemist) => {
        return generateFertilizerChemistPreview(person);
    }, []);

    const memoizedGeneratePdf = useCallback(
        () => generatePdfForPerson(selectedPerson as DetailsOfChemist),
        [generatePdfForPerson, selectedPerson]
    );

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
            <CommonDialog
                open={showChallanAlert}
                onClose={() => setShowChallanAlert(false)}
                titleTop="Click to pay the challan of"
                titleBottom="Rs.9,000/-"
                imageSrc="/api/image?name=challan.svg"
                imageAlt="Pay Challan"
                buttonText="Pay challan now"
                onButtonClick={() => {
                    if (pendingData) {
                        onNext(pendingData);
                    }
                    setShowChallanAlert(false);
                    setPendingData(null);
                }}
            />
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
                            defaultValue={_defaultValues}
                            addButton={<span className="text-white">+ Add Chemist</span>}
                            disable={!isLastChemistValid}
                            title="Chemist"
                        >
                            {(index: number) => (
                                <div>
                                    <Text className="mb-6 text-left font-medium text-black">Chemist details {index + 1}</Text>
                                    <ChemistForm
                                        control={control}
                                        name={`chemistDetails.${index}`}
                                        accessToken={accessToken}
                                        applicationId={applicationId}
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
