import {
    FertilizersManufacturingFLicenseFormData,
    PersonResponsibleDetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personResponsibleValidation } from '@/sharedvalidation/validation-schema';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import ResponsibleFertilizerForm from '../../ResponsibleFertilizerForm';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ResponsiblePersonPreviews from '../../ResponsiblePersonPreviews';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerResponsiblePersonPreview } from '@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export function FertilizerStepThree({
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
    const [selectedPerson, setSelectedPerson] = useState<PersonResponsibleDetails | null>(null);
    const [showModal, setShowModal] = useState(false);

    const responsiblePerson: PersonResponsibleDetails[] =
        Array.isArray(applicationData?.formData?.responsiblePerson) && applicationData.formData.responsiblePerson.length > 0
            ? applicationData.formData.responsiblePerson
            : [
                {
                    personResponsibleDetails: {
                        name: '',
                        fatherName: '',
                        age: null,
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
                        jurisdiction: undefined,
                        coordinates: '',
                        isOutsideAp: false,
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
                        jurisdiction: undefined,
                        coordinates: '',
                        isOutsideAp: false,
                    },
                },
            ];

    const form = useForm<Partial<FertilizersManufacturingFLicenseFormData>>({
        resolver: zodResolver(personResponsibleValidation),
        mode: 'all',
        defaultValues: {
            responsiblePerson: responsiblePerson,
        },
    });

    const {
        handleSubmit,
        watch,
        formState: { isValid },
        reset,
    } = form;

    const watchedPersons = watch('responsiblePerson') || [];

    useEffect(() => {
        if (applicationData) {
            reset({
                responsiblePerson: responsiblePerson,
            });
        }
    }, [applicationData, reset]);

    const onSubmit = async (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        console.log('Submitted data', data);
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form errors', errors);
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
                            defaultValue={{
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
                                    jurisdiction: undefined,
                                    coordinates: '',
                                    isOutsideAp: false,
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
                                    jurisdiction: undefined,
                                    coordinates: '',
                                    isOutsideAp: false,
                                },
                            }}
                            addButton={<span className="text-white">+ Add responsible person</span>}
                            disable={!isValid}
                            title="Responsible Person"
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
