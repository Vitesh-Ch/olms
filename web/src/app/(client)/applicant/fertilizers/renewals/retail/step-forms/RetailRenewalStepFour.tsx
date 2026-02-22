'use client';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { generateFertilizerResponsiblePersonPreview } from '@/actions/pdf-forms/fertilisers/FertilizerResponsiblePersonPreivew';
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import ResponsibleFertilizerForm from '../../../ResponsibleFertilizerForm';
import ResponsiblePersonPreviews from '../../../ResponsiblePersonPreviews';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { CommonDialog } from '../../../applicant-form/CommonDialog';
import { FertilizersRetailRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizersResponsiblePersonSchema, RetailRenewalStepFourSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { FertilizersWholesaleRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { useShowMessageToast } from '@/components/shared/toasts';
import z from 'zod';

export function RetailRenewalStepFour({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
    accessToken,
    isLateFee,
}: {
    onNext: (data: Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerRetailApplication | FertilizersWholesaleApplication;
    selectedType: 'wholesale' | 'retail'
    accessToken?: string;
    isLateFee?: boolean;
}) {
    const proposedResponsibleData =
        applicationData.renewalData?.renewalFormData?.praposedData?.responsiblePerson ?? applicationData.formData?.responsiblePerson ?? ([] as PersonResponsibleDetails[]);
    const retailLicenseType = applicationData?.renewalData?.renewalFormData?.exsistingData?.retailLicenseType;
    const isPrefillLicenseType = retailLicenseType === RetailLicenseType.PRIVATE_RETAIL;

    const applicantDetails = applicationData.renewalData?.renewalFormData?.applicantDetails;
    const applicantAddress = applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress && applicationData?.formData?.applicantAddress;

    const [selectedPerson, setSelectedPerson] = useState<PersonResponsibleDetails | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [showChallanAlert, setShowChallanAlert] = useState(false);
    const [pendingData, setPendingData] = useState<
        Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData> | null
    >(null);
    const { showMessageToast } = useShowMessageToast();

    const FertilizerRetailRenewalStepFourSchema = z.object({
        praposedData: z.object({
            responsiblePerson: z.array(FertilizersResponsiblePersonSchema),
        }),
    });

    const selectedSchema =
        retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY
            ? RetailRenewalStepFourSchema
            : FertilizerRetailRenewalStepFourSchema;

    const form = useForm<Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>>({
        resolver: zodResolver(selectedSchema),
        mode: 'all',
        defaultValues: {
            praposedData: {
                responsiblePerson: [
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
                        toApplyCertificate: undefined,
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
                        },
                    },
                ],
            },
        },
    });

    const {
        handleSubmit,
        watch,
        formState: { isValid },
        reset,
    } = form;

    useEffect(() => {
        console.log('applicationData', applicationData)
        if (applicationData) {
            reset({
                praposedData: {
                    responsiblePerson:
                        proposedResponsibleData && proposedResponsibleData.length > 0
                            ? proposedResponsibleData
                            : [
                                {
                                    personResponsibleDetails: {
                                        name: isPrefillLicenseType && applicantDetails ? applicantDetails.fullName || '' : '',
                                        fatherName: isPrefillLicenseType && applicantDetails ? applicantDetails.fatherName || '' : '',
                                        age: isPrefillLicenseType && applicantDetails ? applicantDetails.age || undefined : undefined,
                                        mobileNumber: isPrefillLicenseType && applicantDetails ? applicantDetails.mobileNumber || '' : '',
                                        designation: isPrefillLicenseType && applicantDetails ? applicantDetails.designation || '' : '',
                                        qualification: '',
                                        email: isPrefillLicenseType && applicantDetails ? applicantDetails.emailID || '' : '',
                                    },
                                    toApplyCertificate: undefined,
                                    presentAddressOfResponsiblePerson: {
                                        doorNo: isPrefillLicenseType && applicantAddress ? applicantAddress.doorNo || '' : '',
                                        location: isPrefillLicenseType && applicantAddress ? applicantAddress.location || '' : '',
                                        vtc: isPrefillLicenseType && applicantAddress ? applicantAddress.vtc || '' : '',
                                        mmc: isPrefillLicenseType && applicantAddress ? applicantAddress.mmc || '' : '',
                                        subDivision: isPrefillLicenseType && applicantAddress ? applicantAddress.subDivision || '' : '',
                                        district: isPrefillLicenseType && applicantAddress ? applicantAddress.district || '' : '',
                                        state: isPrefillLicenseType && applicantAddress ? applicantAddress.state || 'Andhra Pradesh' : 'Andhra Pradesh',
                                        pinCode: isPrefillLicenseType && applicantAddress ? applicantAddress.pinCode || '' : '',
                                        coordinates: isPrefillLicenseType && applicantAddress ? applicantAddress.coordinates || '' : '',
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
                                    },
                                },
                            ],
                },
            });
        }
    }, [applicationData, reset]);

    const watchedPersons = watch('praposedData.responsiblePerson') || [];

    const hasNoApplyFor = watchedPersons.some(
        (person) => retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY && person.toApplyCertificate === false
    );

    useEffect(() => {
        if (hasNoApplyFor) {
            showMessageToast("Co-operative and State Marketing federation can't apply without the certificate");
        }
    }, [hasNoApplyFor]);

    const onSubmit = async (data: Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>) => {
        console.log('Submitted data for A2 step four', data);
        setPendingData(data);
        setShowChallanAlert(true);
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
            <CommonDialog
                open={showChallanAlert}
                onClose={() => setShowChallanAlert(false)}
                titleTop="Click to pay the challan of"
                titleBottom={selectedType === 'wholesale' ? (isLateFee === true ? 'Rs.11,000/-' : 'Rs.9,000/-') : (isLateFee === true ? 'Rs.6,000/-' : 'Rs.5,000/-')}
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
                    Details of Person responsible for Legal matters as per FCO 1985{' '}
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.responsiblePerson"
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
                                toApplyCertificate: undefined,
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
                                },
                            }}
                            addButton={
                                retailLicenseType === RetailLicenseType.PRIVATE_RETAIL ? (
                                    ''
                                ) : (
                                    <span className="text-white">+ Add responsible person</span>
                                )
                            }
                            disable={!isValid}
                            title='Responsible Person'
                        >
                            {(index: number) => (
                                <div>
                                    <Text className="mb-6 text-left font-medium text-black">Person Responsible {index + 1}</Text>
                                    <ResponsibleFertilizerForm
                                        name={`praposedData.responsiblePerson.${index}`}
                                        accessToken={accessToken}
                                        applicationId={applicationData.id}
                                        form={form}
                                        licenseType={retailLicenseType}
                                        disabled={isPrefillLicenseType}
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
                            <span className="flex-grow text-center">Pay challan</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
