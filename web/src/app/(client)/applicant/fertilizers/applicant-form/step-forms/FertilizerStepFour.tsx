import { useCallback, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import ChemistPreview from '../../ChemistPreview';
import { generateFertilizerChemistPreview } from '@/actions/pdf-forms/fertilisers/FertilizerChemistPreview';
import ChemistForm from '../ChemistForm';
import { chemistValidation } from '@/sharedvalidation/validation-schema';
import {
    DetailsOfChemist,
    FertilizersManufacturingFLicenseFormData,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export function FertilizerStepFour({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
}: {
    applicationId?: string;
    accessToken?: string;
    onNext: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
}) {
    const [selectedPerson, setSelectedPerson] = useState<DetailsOfChemist | null>(null);
    const [showModal, setShowModal] = useState(false);

    const chemistDetails: DetailsOfChemist[] =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails?.length > 0
            ? (applicationData.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails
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
                  },
              ];

    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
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
        setValue,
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
    }, [chemistDetails, qualification, present, permanent, reset]);

    const onSubmit = async (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form errors:', errors);
    };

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
        [(applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.firmDetails?.firmName]
    );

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
                            defaultValue={{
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
                            }}
                            addButton={<span className="text-white">+ Add Chemist</span>}
                            disable={!isValid}
                            title="Chemist "
                            // canDeleteFirstItem={true}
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
