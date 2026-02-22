'use client';

import { FC, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { PesticidesManufacturingReportData, PesticidesManufacturingInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticideManufacturingInspectionStepFourSchema } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsMonthYearSelector } from '@/components/OLMSMonthYearSelector';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { InspectionOfficer } from '../../InspectionOfficer';
import { SubCategory } from '@/sharedutilities/enum/type';
import { useParams } from 'next/navigation';
import { OlmsMultiplePics } from "@/components/utils/olmsMultiplePics";

interface StepProps {
    onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
    applicationData: ApplicationStatus;
    onPrev: () => void;
}

const ManufacturingInspectionStepFour: FC<StepProps> = ({ onNext, applicationData, onPrev }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesManufacturingReportData;
    const { id } = useParams<{ id: string }>();
    const _defaultValues: Partial<PesticidesManufacturingReportData> = {
        insecticidesAndSampleDrawnParticulars: saleData?.insecticidesAndSampleDrawnParticulars?.length > 0 ? saleData.insecticidesAndSampleDrawnParticulars : [{
            year: '',
            numberOfInspectionsConductedByDAO: '',
            numberOfBatchesManufacturedTechnical: '',
            numberOfBatchesManufacturedFormulation: '',
            numberOfSamplesDrawnTechnical: '',
            numberOfSamplesDrawnFormulation: '',
            numberOfSamplesMisbrandedTechnical: '',
            numberOfSamplesMisbrandedFormulation: '',
        }],
        gatherPremises: saleData?.gatherPremises && saleData.gatherPremises.length > 0 ? saleData.gatherPremises : ([] as Document[]),
        detailsOfInspectingOfficer: saleData?.detailsOfInspectingOfficer?.length > 0 ? saleData.detailsOfInspectingOfficer : [{
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
        }],
        detailsOfInstalled: saleData?.detailsOfInstalled?.length > 0 ? saleData.detailsOfInstalled : [{
            formulationType: '',
            installedCapacity: '',
            appcbConsentCapacity: '',
            existingProduction: '',
            balance: '',
            proposedQuantity: '',
            remarks: '',
        }]
    };

    const form = useForm<PesticidesManufacturingInspectionReport>({
        resolver: zodResolver(PesticideManufacturingInspectionStepFourSchema(applicationData.application?.applicationForm?.subCategory)),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: _defaultValues,
        },
    });

    const { control, reset, watch, setValue, getValues } = form;

    useEffect(() => {
        reset({
            saleInspectionDetails: _defaultValues,
        });
    }, [applicationData, reset]);

    const inspectionDetailsWatch = watch('saleInspectionDetails.insecticidesAndSampleDrawnParticulars') || [];
    const inspectionDetailsIndex = inspectionDetailsWatch.length - 1;
    const inspectionDetailsEntry = inspectionDetailsWatch[inspectionDetailsIndex] || {};
    const isInspectionDetailsEntryValid =
        !!inspectionDetailsEntry.year?.trim() &&
        !!inspectionDetailsEntry.numberOfInspectionsConductedByDAO?.trim() &&
        !!inspectionDetailsEntry.numberOfBatchesManufacturedTechnical?.trim() &&
        !!inspectionDetailsEntry.numberOfBatchesManufacturedFormulation?.trim() &&
        !!inspectionDetailsEntry.numberOfSamplesDrawnTechnical?.trim() &&
        !!inspectionDetailsEntry.numberOfSamplesDrawnFormulation?.trim() &&
        !!inspectionDetailsEntry.numberOfSamplesMisbrandedTechnical?.trim() &&
        !!inspectionDetailsEntry.numberOfSamplesMisbrandedFormulation?.trim();

    const detailsOfInstalledWatch = watch('saleInspectionDetails.detailsOfInstalled') || [];
    const detailsOfInstalledIndex = detailsOfInstalledWatch.length - 1;
    const detailsOfInstalledEntry = detailsOfInstalledWatch[detailsOfInstalledIndex] || {};
    const isDetailsOfInstalledEntryValid =
        !!detailsOfInstalledEntry.formulationType?.trim() &&
        !!detailsOfInstalledEntry.installedCapacity?.trim() &&
        !!detailsOfInstalledEntry.appcbConsentCapacity?.trim() &&
        !!detailsOfInstalledEntry.existingProduction?.trim() &&
        !!detailsOfInstalledEntry.balance?.trim() &&
        !!detailsOfInstalledEntry.proposedQuantity?.trim() &&
        !!detailsOfInstalledEntry.remarks?.trim();

    const { handleFileUpload, handleFileRemove } = useFileHandlers();


    const handleFileUploadWrapper = async (files: Upload) => {
        console.log('files', files);
        const uploadedDocs = await handleFileUpload(files, 'gatherPremises', id);
        console.log('uploadedDocs', uploadedDocs);
        if (uploadedDocs) {
            form.clearErrors(`saleInspectionDetails.gatherPremises`);
            const currentPhotos = getValues(`saleInspectionDetails.gatherPremises`) || [];
            console.log('currentPhotos', currentPhotos);
            const updatedPhotos = Array.isArray(uploadedDocs)
                ? [...currentPhotos, ...uploadedDocs]
                : [...currentPhotos, uploadedDocs];
                console.log('updatedPhotos', updatedPhotos);
            setValue(`saleInspectionDetails.gatherPremises`, updatedPhotos);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        const currentPhotos = getValues(`saleInspectionDetails.gatherPremises`) || [];
        const docExists = currentPhotos.some(doc => doc.url === docUrl);

        if (!docExists) {
            console.warn(`No document found with URL: ${docUrl} in gatherPremises array`);
            return;
        }

        try {
            await handleFileRemove(form, `saleInspectionDetails.gatherPremises`, docUrl, id, applicationData, true);
            const updatedPhotos = currentPhotos.filter(doc => doc.url !== docUrl);
            setValue(`saleInspectionDetails.gatherPremises`, updatedPhotos);
        } catch (error) {
            console.error(`Error removing document with URL: ${docUrl}`, error);
        }
    };

    const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
        onNext(data);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <Text>27. Inspections and sample drawn particulars</Text>
                        <div className="border-2 border-[#C1C1C1] rounded-lg p-5 w-full bg-[#F4F4F4]">
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.insecticidesAndSampleDrawnParticulars"
                                defaultValue={{
                                    year: '',
                                    numberOfInspectionsConductedByDAO: '',
                                    numberOfBatchesManufacturedTechnical: '',
                                    numberOfBatchesManufacturedFormulation: '',
                                    numberOfSamplesDrawnTechnical: '',
                                    numberOfSamplesDrawnFormulation: '',
                                    numberOfSamplesMisbrandedTechnical: '',
                                    numberOfSamplesMisbrandedFormulation: '',
                                }}
                                addButton={<span className="text-white">+ Add Inspection</span>}
                                disable={!isInspectionDetailsEntryValid}
                                title="Godown"
                            >
                                {(index: number) => (
                                    <div className="p-1 w-full mt-2 space-y-3">
                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                            Inspection {index + 1}
                                        </Text>
                                        <OlmsMonthYearSelector
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.year`}
                                            label="Year"
                                            onlyYears={true}
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfInspectionsConductedByDAO`}
                                            label="No.of inspections conducted by (DAO)"
                                            placeholder="No.of inspections conducted by (DAO)"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedTechnical`}
                                            label="No.of batches manufactured in technical"
                                            placeholder="No.of batches manufactured in technical"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedFormulation`}
                                            label="No.of batches manufactured in formulation"
                                            placeholder="No.of batches manufactured in formulation"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnTechnical`}
                                            label="No.of samples drawn for technical"
                                            placeholder="No.of samples drawn for technical"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnFormulation`}
                                            label="No.of samples drawn for formulation"
                                            placeholder="No.of samples drawn for formulation"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedTechnical`}
                                            label="No.of samples misbranded in technical"
                                            placeholder="No.of samples misbranded in technical"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedFormulation`}
                                            label="No.of samples misbranded in formulation"
                                            placeholder="No.of samples misbranded in formulation"
                                        />
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Gather the premises <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <OlmsMultiplePics
                            isPDFAllowed={false}
                            control={form.control}
                            name="saleInspectionDetails.gatherPremises"
                            label="gatherPremises"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files);
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc)}
                            subLabel="Upload Premises Photo"
                            customText="Choose files to upload"
                        />
                        <InspectionOfficer form={form} namePrefix="saleInspectionDetails.detailsOfInspectingOfficer" />

   {/*                      {applicationData.application?.applicationForm?.subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
                            <> */}
                                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                                    Details of Installed <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-5 w-full bg-[#F4F4F4]">
                                    <DynamicArrayInput
                                        form={form}
                                        name="saleInspectionDetails.detailsOfInstalled"
                                        defaultValue={{
                                            formulationType: '',
                                            installedCapacity: '',
                                            appcbConsentCapacity: '',
                                            existingProduction: '',
                                            balance: '',
                                            proposedQuantity: '',
                                            remarks: '',
                                        }}
                                        addButton={<span className="text-white">+ Add Formulation</span>}
                                        disable={!isDetailsOfInstalledEntryValid}
                                        title="Godown"
                                    >
                                        {(index: number) => (
                                            <div className="p-1 w-full mt-2 space-y-3">
                                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                                    Formulation type {index + 1}
                                                </Text>
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.formulationType`}
                                                    label="Formulation Type"
                                                    placeholder="Formulation Type"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`}
                                                    label="Installed Capacity (KL/MTs)"
                                                    placeholder="Installed Capacity (KL/MTs)"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.appcbConsentCapacity`}
                                                    label="APPCB Consent Capacity (KL/MTs)"
                                                    placeholder="APPCB Consent Capacity (KL/MTs)"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`}
                                                    label="Existing Production (KL/MTs)"
                                                    placeholder="Existing Production (KL/MTs)"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.balance`}
                                                    label="Balance (KL/MTs)"
                                                    placeholder="Balance (KL/MTs)"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`}
                                                    label="Proposed Quantity to be manufactured"
                                                    placeholder="Proposed Quantity to be manufactured"
                                                />
                                                <OlmsFormTextarea
                                                    control={control}
                                                    name={`saleInspectionDetails.detailsOfInstalled.${index}.remarks`}
                                                    label='Remarks'
                                                />
                                            </div>
                                        )}
                                    </DynamicArrayInput>
                                </div>
                            {/* </>
                        )} */}

                    </div>
                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="button"
                            onClick={onPrev}
                            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: "30px", height: "30px" }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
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

export default ManufacturingInspectionStepFour;
