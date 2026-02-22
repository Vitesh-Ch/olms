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
import { PersonResponsibleDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
    FertilizerRetailStepFourSchema,
    FertilizersResponsiblePersonSchema,
} from '@/sharedvalidation/fertilizers-license-schemas';
import ResponsibleFertilizerForm from '../../../ResponsibleFertilizerForm';
import ResponsiblePersonPreviews from '../../../ResponsiblePersonPreviews';
import {
    FertilizersRetailFormData,
    RetailLicenseType,
} from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { CommonDialog } from '../../CommonDialog';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { useShowMessageToast } from '@/components/shared/toasts';
import { FertilizerFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import z from 'zod';

interface RetailWholesaleStepFourProps {
    onNext: (
        data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData | Partial<FertilizerFormDataType>>
    ) => void;
    onPrevious: () => void;
    applicationData: FertilizerRetailApplication | FertilizersWholesaleApplication | LegacyFertilizerDetails;
    accessToken?: string;
    isFromLegacy?: boolean;
    isRetail?: boolean;
}

export function RetailWholesaleStepFour({
    onNext,
    onPrevious,
    applicationData,
    accessToken,
    isFromLegacy,
    isRetail,
}: RetailWholesaleStepFourProps) {
    const [selectedPerson, setSelectedPerson] = useState<PersonResponsibleDetails | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [showChallanAlert, setShowChallanAlert] = useState(false);
    const [pendingData, setPendingData] = useState<
        Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData> | Partial<FertilizerFormDataType> | null
    >(null);

    const applicantDetails = applicationData?.formData?.applicantDetails || {};
    const applicantAddress = (applicationData?.formData as (FertilizersRetailFormData | FertilizersWholesaleFormData))?.applicantAddress || {};
    const retailLicenseType = (applicationData?.formData as FertilizersRetailFormData)?.retailLicenseType;

    const { showMessageToast } = useShowMessageToast();

    const isPrefillLicenseType = retailLicenseType === RetailLicenseType.PRIVATE_RETAIL;

    const FertilizersRetailOptionsSchema = z.object({
        responsiblePerson: z.array(
            FertilizersResponsiblePersonSchema.refine((data) => data.toApplyCertificate === true, {
                message: "Can't apply without the certificate",
                path: ['toApplyCertificate'],
            })
        ),
    });

    const selectedSchema =
        retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY
            ? FertilizersRetailOptionsSchema
            : FertilizerRetailStepFourSchema;

    const form = useForm<FertilizersRetailFormData | FertilizersWholesaleFormData | FertilizerFormDataType>({
        resolver: zodResolver(selectedSchema),
        mode: 'all',
        defaultValues: {
            responsiblePerson:
                applicationData?.formData?.responsiblePerson?.length > 0
                    ? applicationData.formData.responsiblePerson
                    : [
                          {
                              personResponsibleDetails: {
                                  name: isPrefillLicenseType ? applicantDetails.fullName || '' : '',
                                  fatherName: isPrefillLicenseType ? applicantDetails.fatherName || '' : '',
                                  age: isPrefillLicenseType ? applicantDetails.age || undefined : undefined,
                                  mobileNumber: isPrefillLicenseType ? applicantDetails.mobileNumber || '' : '',
                                  designation: isPrefillLicenseType ? applicantDetails.designation || '' : '',
                                  qualification: '',
                                  email: isPrefillLicenseType ? applicantDetails.emailID || '' : '',
                              },
                              toApplyCertificate: undefined,
                              presentAddressOfResponsiblePerson: {
                                  doorNo: isPrefillLicenseType ? applicantAddress.doorNo || '' : '',
                                  location: isPrefillLicenseType ? applicantAddress.location || '' : '',
                                  vtc: isPrefillLicenseType ? applicantAddress.vtc || '' : '',
                                  mmc: isPrefillLicenseType ? applicantAddress.mmc || '' : '',
                                  subDivision: isPrefillLicenseType ? applicantAddress.subDivision || '' : '',
                                  district: isPrefillLicenseType ? applicantAddress.district || '' : '',
                                  state: isPrefillLicenseType ? applicantAddress.state || 'Andhra Pradesh' : 'Andhra Pradesh',
                                  pinCode: isPrefillLicenseType ? applicantAddress.pinCode || '' : '',
                                  coordinates: isPrefillLicenseType ? applicantAddress.coordinates || '' : '',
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

    const {
        handleSubmit,
        control,
        watch,
        formState: { isValid },
        reset,
    } = form;

    useEffect(() => {
        console.log('applicationDatavapplicationData', applicationData)
        // Reset form when retailLicenseType or applicationData changes
        const responsiblePersonData =
            applicationData?.formData?.responsiblePerson?.length > 0
                ? applicationData.formData.responsiblePerson
                : [
                      {
                          personResponsibleDetails: {
                              name: isPrefillLicenseType ? applicantDetails.fullName || '' : '',
                              fatherName: isPrefillLicenseType ? applicantDetails.fatherName || '' : '',
                              age: isPrefillLicenseType ? applicantDetails.age || undefined : undefined,
                              mobileNumber: isPrefillLicenseType ? applicantDetails.mobileNumber || '' : '',
                              designation: isPrefillLicenseType ? applicantDetails.designation || '' : '',
                              qualification: '',
                              email: isPrefillLicenseType ? applicantDetails.emailID || '' : '',
                          },
                          toApplyCertificate: undefined,
                          presentAddressOfResponsiblePerson: {
                              doorNo: isPrefillLicenseType ? applicantAddress.doorNo || '' : '',
                              location: isPrefillLicenseType ? applicantAddress.location || '' : '',
                              vtc: isPrefillLicenseType ? applicantAddress.vtc || '' : '',
                              mmc: isPrefillLicenseType ? applicantAddress.mmc || '' : '',
                              subDivision: isPrefillLicenseType ? applicantAddress.subDivision || '' : '',
                              district: isPrefillLicenseType ? applicantAddress.district || '' : '',
                              state: isPrefillLicenseType ? applicantAddress.state || 'Andhra Pradesh' : 'Andhra Pradesh',
                              pinCode: isPrefillLicenseType ? applicantAddress.pinCode || '' : '',
                              coordinates: isPrefillLicenseType ? applicantAddress.coordinates || '' : '',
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
                  ];

        reset({
            responsiblePerson: responsiblePersonData,
        });
    }, [applicationData, reset]);

    const watchedPersons = watch('responsiblePerson') || [];

    // Check if any responsible person has toApplyCertificate set to false
    const hasNoApplyFor = watchedPersons.some(
        (person) => retailLicenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY && person.toApplyCertificate === false
    );

    const onSubmit = async (
        data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData> | Partial<FertilizerFormDataType>
    ) => {
        if (isFromLegacy) {
            onNext(data);
        } else {
            setPendingData(data);
            setShowChallanAlert(true);
        }
    };

    const handleErrors = (errors: unknown) => {
        console.log('Errors', errors);
    };

    const { fields } = useFieldArray({
        control,
        name: 'responsiblePerson',
    });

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

    useEffect(() => {
        if (hasNoApplyFor) {
            showMessageToast("Co-operative and State Marketing federation can't apply without the certificate");
        }
    }, [hasNoApplyFor]);

    // Debug form validity
    useEffect(() => {
        console.log('Form isValid:', isValid);
        console.log('Form errors:', form.formState.errors);
    }, [isValid, form.formState.errors]);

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
                titleBottom={isRetail ? 'Rs.5,000/-' : '9,000/-'}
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
                            name="responsiblePerson"
                            defaultValue={{
                                personResponsibleDetails: {
                                    name: isPrefillLicenseType ? applicantDetails.fullName || '' : '',
                                    fatherName: isPrefillLicenseType ? applicantDetails.fatherName || '' : '',
                                    age: isPrefillLicenseType ? applicantDetails.age || undefined : undefined,
                                    mobileNumber: isPrefillLicenseType ? applicantDetails.mobileNumber || '' : '',
                                    designation: isPrefillLicenseType ? applicantDetails.designation || '' : '',
                                    qualification: '',
                                    email: isPrefillLicenseType ? applicantDetails.emailID || '' : '',
                                },
                                toApplyCertificate: undefined,
                                presentAddressOfResponsiblePerson: {
                                    doorNo: isPrefillLicenseType ? applicantAddress.doorNo || '' : '',
                                    location: isPrefillLicenseType ? applicantAddress.location || '' : '',
                                    vtc: isPrefillLicenseType ? applicantAddress.vtc || '' : '',
                                    mmc: isPrefillLicenseType ? applicantAddress.mmc || '' : '',
                                    subDivision: isPrefillLicenseType ? applicantAddress.subDivision || '' : '',
                                    district: isPrefillLicenseType ? applicantAddress.district || '' : '',
                                    state: isPrefillLicenseType ? applicantAddress.state || 'Andhra Pradesh' : 'Andhra Pradesh',
                                    pinCode: isPrefillLicenseType ? applicantAddress.pinCode || '' : '',
                                    coordinates: isPrefillLicenseType ? applicantAddress.coordinates || '' : '',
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
                            title="Responsible Person"
                        >
                            {(index: number) => (
                                <div>
                                    <Text className="mb-6 text-left font-medium text-black">Person Responsible {index + 1}</Text>
                                    <ResponsibleFertilizerForm
                                        name={`responsiblePerson.${index}`}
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
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
