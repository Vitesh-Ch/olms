'use client';

import React, { FC, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import {
    PesticidesManufacturingReportData,
    PesticidesManufacturingInspectionReport,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticideManufacturingInspectionStepThreeSchema } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFormInput } from '@/components/olmsInputField';
import { DatePickerViews } from '@/components/DatePicker';
import { ChevronLeft } from 'lucide-react';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { IndianStates } from '@/sharedutilities/enum/states';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';

interface StepProps {
    onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
    applicationData: ApplicationStatus;
    onPrev: () => void;
}

const ManufacturingInspectionStepThree: FC<StepProps> = ({ onNext, applicationData, onPrev }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesManufacturingReportData;
    const _defaultValues: Partial<PesticidesManufacturingReportData> = {
        hasUnitAdequate: {
            isSufficientArea: saleData?.hasUnitAdequate?.isSufficientArea ?? undefined,
            isSeparatedSections: saleData?.hasUnitAdequate?.isSeparatedSections ?? undefined,
            isVesselsFitted: saleData?.hasUnitAdequate?.isVesselsFitted ?? undefined,
            packingLines: saleData?.hasUnitAdequate?.packingLines ?? undefined,
            sealingLines: saleData?.hasUnitAdequate?.sealingLines ?? undefined,
            sufficientTechnicalManPower: saleData?.hasUnitAdequate?.sufficientTechnicalManPower ?? undefined,
        },
        howAreContainersStored: saleData?.howAreContainersStored ?? undefined,
        isDrinkingWater: saleData?.isDrinkingWater ?? undefined,
        areWorkersTrained: saleData?.areWorkersTrained ?? undefined,
        hasUnitProvidedClothing: saleData?.hasUnitProvidedClothing ?? undefined,
        protectiveClothingDetails: saleData?.protectiveClothingDetails ?? '',
        hasUnitMadeArrangements: saleData?.hasUnitMadeArrangements ?? undefined,
        hasFirmValidated: saleData?.hasFirmValidated ?? undefined,
        airDateOfValidity: saleData?.airDateOfValidity ?? undefined,
        waterDateOfValidity: saleData?.waterDateOfValidity ?? undefined,
        hazardousWasteDateOfValidity: saleData?.hazardousWasteDateOfValidity ?? undefined,
        hasUnitApplied: {
            registrationOfNewProducts: saleData?.hasUnitApplied?.registrationOfNewProducts ?? undefined,
            applicationNumber: saleData?.hasUnitApplied?.applicationNumber ?? '',
            dateOfValidity: saleData?.hasUnitApplied?.dateOfValidity ?? undefined,
        },
        securingALicense: {
            securingLicense: saleData?.securingALicense?.securingLicense ?? undefined,
            manufacturingState: saleData?.securingALicense?.manufacturingState ?? [],
            sellingState: saleData?.securingALicense?.sellingState ?? [],
        },
        basicDetails: {
            areMedicalFacilities: saleData?.basicDetails?.areMedicalFacilities ?? undefined,
            hasUnitStandard: saleData?.basicDetails?.hasUnitStandard ?? undefined,
            areWorkersExamined: saleData?.basicDetails?.areWorkersExamined ?? undefined,
            atWhatIntervals: saleData?.basicDetails?.atWhatIntervals ?? '',
            isUnitMaintaining: saleData?.basicDetails?.isUnitMaintaining ?? undefined,
            numberOfPersonsAffected: saleData?.basicDetails?.numberOfPersonsAffected ?? '',
            isMedicalExpert: saleData?.basicDetails?.isMedicalExpert ?? undefined,
            detailsOfMedicalOfficer: {
                name: saleData?.basicDetails?.detailsOfMedicalOfficer?.name ?? '',
                qualification: saleData?.basicDetails?.detailsOfMedicalOfficer?.qualification ?? '',
            },
            howClinicSituated: saleData?.basicDetails?.howClinicSituated ?? '',
            arrangements: saleData?.basicDetails?.arrangements ?? '',
            areAntidotesReadily: saleData?.basicDetails?.areAntidotesReadily ?? undefined,
        },
    };

    const form = useForm<PesticidesManufacturingInspectionReport>({
        resolver: zodResolver(PesticideManufacturingInspectionStepThreeSchema),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: _defaultValues,
        },
    });

    const { control, reset, watch } = form;
    const protective = watch('saleInspectionDetails.hasUnitProvidedClothing');
    const hasFirmValidated = watch('saleInspectionDetails.hasFirmValidated');
    const registrationOfNewProducts = watch('saleInspectionDetails.hasUnitApplied.registrationOfNewProducts');
    const securingLicense = watch('saleInspectionDetails.securingALicense.securingLicense');
    const areWorkersExamined = watch('saleInspectionDetails.basicDetails.areWorkersExamined');
    console.log('areWorkersExamined:', areWorkersExamined);
    console.log('protective:', protective);
    console.log('hasFirmValidated:', hasFirmValidated);
    console.log('registrationOfNewProducts:', registrationOfNewProducts);
    console.log('securingLisscense:', securingLicense);

    useEffect(() => {
        console.log('manufacturing inspection form', applicationData);
        reset({
            saleInspectionDetails: _defaultValues,
        });
    }, [applicationData, reset]);
    const indianStatesOptions: { label: string; value: string }[] = Object.values(IndianStates).map((state) => ({
        label: state,
        value: state,
    }));
    const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
        console.log('data', data);

        onNext(data);
    };

    const onerror = (error: unknown) => {
        console.log('error', error);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <Text className="text-[#000000] text-lg font-semibold">
                            18. Has the Unit adequate & proper facilities like
                        </Text>
                        <div className="px-10">
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.isSufficientArea"
                                question="18.1. Sufficient area for formulation & storage"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.isSeparatedSections"
                                question="18.2. Separate sections for liquid/ power/ granules/ herbicides"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.isVesselsFitted"
                                question="18.3. Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation."
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.packingLines"
                                question="18.4. Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders."
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.sealingLines"
                                question="18.5. Filling & sealing line for formulation and granules, granulated plant with accessories."
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitAdequate.sufficientTechnicalManPower"
                                question="18.6. Sufficient technical manpower (Details)."
                            />
                        </div>
                        <div>
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.howAreContainersStored"
                                question="19. How are the used containers/ packing and washing disposed off?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.isDrinkingWater"
                                question="20. Is drinking water facility sufficient for the workers at the factory premises ?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.areWorkersTrained"
                                question="21. Are the workers being trained in safety measures and handling of savory equipments etc?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitProvidedClothing"
                                question="22. Has the Unit provided protective clothing to the workers? Detail of protective clothing & respiratory devices being used."
                            />
                            {protective && (
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.protectiveClothingDetails"
                                    label="protective clothing & respiratory devices"
                                    placeholder="protective clothing & respiratory devices"
                                />
                            )}

                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitMadeArrangements"
                                question="23. Has the Unit made arrangements for adequate power supply (Electricity)?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasFirmValidated"
                                question="24. Has the firm valid Air/Water/Hazardous waste authorisations/consents from Pollution Control Board, Haryana? If so, the dates of their validity?"
                            />
                            {hasFirmValidated && (
                                <div className="grid grid-cols-3 gap-4 my-4">
                                    <DatePickerViews
                                        control={control}
                                        name="saleInspectionDetails.airDateOfValidity"
                                        placeHolder="Date of firm validity for Air"
                                        label="Date of firm validity for Air"
                                    />
                                    <DatePickerViews
                                        control={control}
                                        name="saleInspectionDetails.waterDateOfValidity"
                                        placeHolder="Date of firm validity for Water"
                                        label="Date of firm validity for Water"
                                    />
                                    <DatePickerViews
                                        control={control}
                                        name="saleInspectionDetails.hazardousWasteDateOfValidity"
                                        placeHolder="Date of firm validity for Hazardous waste"
                                        label="Date of firm validity for Hazardous waste"
                                    />
                                </div>
                            )}
                        </div>
                        <Text className="text-[#000000] text-lg font-semibold">25. Has the Unit applied for</Text>
                        <div className="px-10">
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.hasUnitApplied.registrationOfNewProducts"
                                question="25.1. Registration of new products to the Registration Committee, Ministry of Agriculture, Govt. of India. If so, No. & date of application"
                            />
                            {registrationOfNewProducts && (
                                <div className="grid grid-cols-1 gap-4 my-4">
                                    <OlmsFormInput
                                        control={control}
                                        name="saleInspectionDetails.hasUnitApplied.applicationNumber"
                                        label="Number of application"
                                        placeholder="Number of application"
                                    />
                                    <DatePickerViews
                                        control={control}
                                        name="saleInspectionDetails.hasUnitApplied.dateOfValidity"
                                        placeHolder="Date of application"
                                        label="Date of application"
                                    />
                                </div>
                            )}
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.securingALicense.securingLicense"
                                question="25.2. Securing a licence to manufacture and sale to the Licensing Officer notified/appointed by the State other than Haryana. If so, name of the State."
                            />
                            {securingLicense && (
                                <div className="grid grid-cols-1 gap-4 my-4">
                                    <OLMSMultiSelectDropdown
                                        control={control}
                                        name="saleInspectionDetails.securingALicense.manufacturingState"
                                        items={indianStatesOptions}
                                        label={'Manufacturing State(s)'}
                                        placeholder="Name of the manufacturing state"
                                    />
                                    <OLMSMultiSelectDropdown
                                        control={control}
                                        name="saleInspectionDetails.securingALicense.sellingState"
                                        items={indianStatesOptions}
                                        label="Selling State(s)"
                                        placeholder="Selling State"
                                    />
                                </div>
                            )}
                        </div>
                        <Text className="text-[#000000] text-lg font-semibold">26. Has the Unit applied for</Text>
                        <div className="px-10">
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.areMedicalFacilities"
                                question="26.1. Are the medical facilities available in the factory premises?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.hasUnitStandard"
                                question="26.2. Has the Unit ISI standard book on symptoms of poisoning and treatment?"
                            />
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.areWorkersExamined"
                                question="26.3. Are the workers being examined medically periodically? If yes, at what intervals?"
                            />
                            {areWorkersExamined && (
                                <div className="mb-4">
                                    <OlmsFormInput
                                        control={control}
                                        name="saleInspectionDetails.basicDetails.atWhatIntervals"
                                        label="At what intervals?"
                                        placeholder="At what intervals?"
                                    />
                                </div>
                            )}
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.isUnitMaintaining"
                                question="26.4. Is the Unit maintaining sickness record of its employees?"
                            />
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                26.5. Number of persons affected by the Bio - pesticides within three years.
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="grid grid-cols-1 gap-4 my-4">
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.basicDetails.numberOfPersonsAffected"
                                    label="Number of persons"
                                    placeholder="Number of persons"
                                />
                            </div>
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.isMedicalExpert"
                                question="26.6. Is the medical expert of the Unit familiar with Bio - pesticide poisoning?"
                            />
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                26.7. Details of Medical Officer with qualification.
                                <span className="text-olms-secondary-red">*</span>
                            </Text>

                            <div className="grid grid-cols-1 gap-4 my-4">
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.basicDetails.detailsOfMedicalOfficer.name"
                                    label="Name of medical officer"
                                    placeholder="Name of medical officer"
                                />
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.basicDetails.detailsOfMedicalOfficer.qualification"
                                    label="Qualification"
                                    placeholder="Qualification"
                                />
                            </div>
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                26.8. How far his clinic is situated.
                                <span className="text-olms-secondary-red">*</span>
                            </Text>

                            <div className="grid grid-cols-1 gap-4 my-4">
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.basicDetails.howClinicSituated"
                                    label="Distance in Kms"
                                    placeholder="Distance in Kms"
                                />
                            </div>
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                26.9. What are the arrangements to take the patient to the doctor, if doctor is part-time?
                                <span className="text-olms-secondary-red">*</span>
                            </Text>

                            <div className="grid grid-cols-1 gap-4 my-4">
                                <OlmsFormTextarea
                                    control={control}
                                    name="saleInspectionDetails.basicDetails.arrangements"
                                    label="Distance in Kms"
                                />
                            </div>
                            <QuestionBlock
                                control={control}
                                name="saleInspectionDetails.basicDetails.areAntidotesReadily"
                                question="26.10. Are the antidotes readily available and facilities for first aid measures including artificial respiration?"
                            />
                        </div>
                    </div>
                    <div className="mb-52 flex justify-between">
                        <Button
                            onClick={onPrev}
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
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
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
};

export default ManufacturingInspectionStepThree;
