'use client';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerResponsiblePersonPreview } from '@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import ResponsibleFertilizerForm from '../../../../ResponsibleFertilizerForm';
import ResponsiblePersonPreviews from '../../../../ResponsiblePersonPreviews';
import { FertilizerA2StepFourSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export function A2LicenseStepFour({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
}: {
    onNext: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
    applicationId?: string;
    accessToken?: string;
}) {
    const [selectedPerson, setSelectedPerson] = useState<PersonResponsibleDetails | null>(null);
    const [showModal, setShowModal] = useState(false);

    const _defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = {
        responsiblePerson:
            applicationData?.formData?.responsiblePerson?.length > 0
                ? applicationData.formData.responsiblePerson
                : [
                      {
                          personResponsibleDetails: {
                              name: '',
                              fatherName: '',
                              age: undefined,
                              mobileNumber: '',
                              designation: '',
                              qualification: '',
                              email: '',
                          },
                          presentAddressOfResponsiblePerson: {
                              doorNo: '',
                              location: '',
                              vtc: '',
                              mmc: '',
                              subDivision: '',
                              district: '',
                              state: 'Andhra Pradesh',
                              pinCode: '',
                              coordinates: '',
                          },
                          permanentAddressOfresponsiblePersons: {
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
        resolver: zodResolver(FertilizerA2StepFourSchema as any),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        handleSubmit,
        control,
        watch,
        formState: { errors, isValid },
        reset,
    } = form;

    const watchedPersons = watch('responsiblePerson') || [];

    const lastPersonIndes = watchedPersons.length - 1;
    const lastPersonEntry = watchedPersons[lastPersonIndes] || {};

    const qualification = lastPersonEntry.personResponsibleDetails || {};
    const present = lastPersonEntry.presentAddressOfResponsiblePerson || {};
    const permanent = lastPersonEntry.permanentAddressOfresponsiblePersons || {};

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [applicationData, reset]);

    const isLastPersonResponsibleValid =
        qualification?.name?.trim() &&
        qualification?.fatherName?.trim() &&
        qualification?.designation?.trim() &&
        qualification?.qualification?.trim() &&
        qualification?.email?.trim() &&
        qualification?.age &&
        qualification?.mobileNumber?.trim()?.length === 10 &&
        present?.doorNo?.trim() &&
        present?.location?.trim() &&
        present?.vtc?.trim() &&
        present?.mmc?.trim() &&
        present?.district?.trim() &&
        present?.pinCode?.trim()?.length === 6 &&
        permanent?.doorNo?.trim() &&
        permanent?.location?.trim() &&
        (permanent?.isOutsideAp ? true : permanent?.vtc?.trim()) &&
        (permanent?.isOutsideAp ? true : permanent?.mmc?.trim()) &&
        (permanent?.isOutsideAp ? true : permanent?.district?.trim()) &&
        permanent?.pinCode?.trim()?.length === 6;

    const onSubmit = async (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        console.log('Submitted data for A2 step four', data);
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Errors', errors);
    };

    const handlePreview = (index: number) => {
        const selected = watchedPersons[index];
        if (selected) {
            setSelectedPerson(selected);
            setShowModal(true);
        }
    };

    const generatePdfForPerson = useCallback((person: PersonResponsibleDetails) => {
        return generateFertilizerResponsiblePersonPreview(person);
    }, []);

    const memoizedGeneratePdf = useCallback(
        () => generatePdfForPerson(selectedPerson as PersonResponsibleDetails),
        [generatePdfForPerson, selectedPerson]
    );

    return (
        <div>
            {showModal && selectedPerson && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={selectedPerson.personResponsibleDetails.name || 'document'}
                />
            )}
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of Person responsible for Legal matters as per FCO 1985{' '}
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <DynamicArrayInput
                            form={form}
                            name="responsiblePerson"
                            defaultValue={_defaultValues}
                            addButton={<span className="text-white">+ Add responsible person</span>}
                            disable={!isLastPersonResponsibleValid}
                            title="Responsible person"
                        >
                            {(index: number) => (
                                <div>
                                    <Text className="mb-6 text-left font-medium text-black">Person Responsible {index + 1}</Text>
                                    <ResponsibleFertilizerForm
                                        name={`responsiblePerson.${index}`}
                                        accessToken={accessToken}
                                        applicationId={applicationId}
                                        form={form}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>

                    <ResponsiblePersonPreviews responsiblePerson={watchedPersons} onPreview={handlePreview} />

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
