import {
    PersonResponsibleDetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personResponsibleValidation } from '@/sharedvalidation/validation-schema';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerResponsiblePersonPreview } from '@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew';
import ResponsibleFertilizerForm from '../../../ResponsibleFertilizerForm';
import ResponsiblePersonPreviews from '../../../ResponsiblePersonPreviews';
import { FertilizerManufacturingFLicenseRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';

export function StepThreeFFR({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
}: {
    applicationId?: string;
    accessToken?: string;
    onNext: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizersManufacturingFLicenseApplication;
}) {
    const [selectedPerson, setSelectedPerson] = useState<PersonResponsibleDetails | null>(null);
    const [showModal, setShowModal] = useState(false);

    const defaultPerson = {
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
        isOriginal: false,
    };

    const responsiblePerson: PersonResponsibleDetails[] =
        Array.isArray(applicationData?.renewalData?.renewalFormData?.responsiblePerson) &&
        applicationData.renewalData.renewalFormData.responsiblePerson.length > 0
            ? applicationData.renewalData.renewalFormData.responsiblePerson
            : Array.isArray(applicationData?.formData?.responsiblePerson)
              ? applicationData.formData.responsiblePerson
              : [defaultPerson];

              const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
                responsiblePerson: responsiblePerson,
            };

    const form = useForm<Partial<FertilizerManufacturingFLicenseRenewalFormData>>({
        resolver: zodResolver(personResponsibleValidation),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        handleSubmit,
        control,
        watch,
        formState: { isValid },
        reset,
    } = form;

    const watchedPersons = watch('responsiblePerson') || [];

    useEffect(() => {
        if (applicationData) {
            reset(_defaultValues);
        }
    }, [applicationData, reset]);

    const onSubmit = async (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {
        console.log('Submitted data', data);
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log('Form errors', errors);
    };

    const { remove, replace } = useFieldArray({
        control,
        name: 'responsiblePerson',
    });

    const handleRemove = (index: number) => {
        remove(index);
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

    const fromRenewal = useMemo(
        () =>
            Array.isArray(applicationData.renewalData?.renewalFormData?.responsiblePerson) &&
            applicationData.renewalData?.renewalFormData.responsiblePerson.length > 0,
        [applicationData]
    );

    const initialPersonsBase = useMemo(
        () =>
            fromRenewal
                ? (applicationData.renewalData?.renewalFormData?.responsiblePerson as any[]) || []
                : (applicationData.formData?.responsiblePerson as any[]) || [],
        [fromRenewal, applicationData]
    );

    const isOriginalFlag = !fromRenewal;

    const initialPersons = useMemo(
        () =>
            initialPersonsBase.length > 0
                ? initialPersonsBase.map((p: any) => ({ ...p, isOriginal: isOriginalFlag }))
                : [defaultPerson],
        [initialPersonsBase, isOriginalFlag]
    );

    useEffect(() => {
        replace(initialPersons);
    }, [applicationData, replace, initialPersons]);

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
                            defaultValue={defaultPerson}
                            addButton={<span className="text-white">+ Add responsible person</span>}
                            disable={!isValid}
                            title="Responsible Person"
                            onRemove={handleRemove}
                        >
                            {(index: number) => (
                                <div>
                                    <Text className="mb-6 text-left font-medium text-black">Person Responsible {index + 1}</Text>
                                    <ResponsibleFertilizerForm
                                        name={`responsiblePerson.${index}`}
                                        accessToken={accessToken}
                                        applicationId={applicationId}
                                        form={form}
                                        readonlyForUpdates={watchedPersons[index]?.isOriginal || false}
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
