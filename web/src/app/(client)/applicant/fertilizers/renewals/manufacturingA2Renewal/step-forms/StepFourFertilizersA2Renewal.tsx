import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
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

export function StepFourFertilizersA2Renewal({
    onNext,
    onPrevious,
    applicationData,
    applicationId,
    accessToken,
}: {
    applicationId?: string;
    accessToken?: string;
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerManufacturingA2LicenseApplication;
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

    // Map formData.responsiblePerson to renewalData.renewalFormData.responsiblePerson if renewalData is empty
    const responsiblePerson: PersonResponsibleDetails[] =
        Array.isArray(applicationData?.renewalData?.renewalFormData?.responsiblePerson) &&
            applicationData.renewalData.renewalFormData.responsiblePerson.length > 0
            ? applicationData.renewalData.renewalFormData.responsiblePerson
            : Array.isArray(applicationData?.formData?.responsiblePerson)
                ? applicationData.formData.responsiblePerson.map((person) => ({
                    ...person,
                }))
                : [defaultPerson];

    const _defaultValues: Partial<ManufacturingA2RenewalFormData> = {
        responsiblePerson: responsiblePerson,
    };

    const form = useForm({
        resolver: zodResolver(personResponsibleValidation),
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

    const { replace, remove } = useFieldArray({
        control,
        name: 'responsiblePerson',
    });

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
    }, [responsiblePerson, qualification, present, permanent, reset]);

    const isLastPersonResponsibleValid =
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

    const onSubmit = async (data: Partial<ManufacturingA2RenewalFormData>) => {
        console.log('Submitted data', data);
        onNext(data);
    };

    const handlePreview = (index: number) => {
        const selected = watchedPersons[index];
        if (selected) {
            setSelectedPerson(selected);
            setShowModal(true);
        }
    };

    const generatePdfForPerson = useCallback(
        (person: PersonResponsibleDetails) => {
            return generateFertilizerResponsiblePersonPreview(person);
        },
        [applicationData?.renewalData?.renewalFormData]
    );

    const memoizedGeneratePdf = useCallback(
        () => generatePdfForPerson(selectedPerson as PersonResponsibleDetails),
        [generatePdfForPerson, selectedPerson]
    );

    // const disabledIndexes =
    //     Array.isArray(applicationData?.renewalData?.renewalFormData?.responsiblePerson) &&
    //     applicationData.renewalData.renewalFormData.responsiblePerson.length > 0
    //         ? applicationData.renewalData.renewalFormData.responsiblePerson.map((_, index) => index)
    //         : Array.isArray(applicationData?.formData?.responsiblePerson)
    //           ? applicationData.formData.responsiblePerson.map((_, index) => index)
    //           : [];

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
                            disable={!isLastPersonResponsibleValid}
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
