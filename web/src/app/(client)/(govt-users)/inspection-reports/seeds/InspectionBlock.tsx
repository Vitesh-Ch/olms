'use client';

import { FC, useEffect } from 'react';
import { Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { DatePickerViews } from '@/components/DatePicker';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { SeedsInspectionReport } from '@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import AddressComponents from '@/components/addressFields';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { useParams } from 'next/navigation';
import { Level } from '@/sharedutilities/enum/level';

interface InspectionBlockProps {
    namePrefix: string;
    title: string;
    form: UseFormReturn<any>;
    applicationData: ApplicationStatus;
    disable?: boolean;
}

const InspectionBlock: FC<InspectionBlockProps> = ({ form, namePrefix, title, applicationData, disable}) => {
    const { control, setValue } = useFormContext();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();
    const handleFileUploadWrapper = async (files: Upload, fieldName: Path<SeedsInspectionReport>) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`${namePrefix}.${fieldName}`);
            form.setValue(`${namePrefix}.${fieldName}`, uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, `${namePrefix}.sitePhoto`, docUrl, id, applicationData, true);
        form.setValue(`${namePrefix}.sitePhoto`, { url: '' } as Document);
    };

    return (
        <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6 gap-x-4">
            <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">{title}</Text>
            {namePrefix !== 'sameSaleStorageProcessingDetails' && <AddressComponents
                namePrefix={`${namePrefix}.siteAddress`}
                control={control}
                isState={false}
                isTextFields={false}
                isGeolocation={true}
                disable={disable}
            />}
            <div className="mt-4">
                <OlmsDocsUpload
                    isPDFAllowed={false}
                    control={control}
                    name={`${namePrefix}.sitePhoto`}
                    label="sitePhoto"
                    onFileUpload={(files: Upload) => {
                        handleFileUploadWrapper(files, `sitePhoto` as Path<SeedsInspectionReport>);
                    }}
                    onRemove={(doc) => handleRemoveWrapper(doc)}
                    subLabel="Upload a photograph of the premises."
                />
            </div>
            <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2 mt-6">Premises Details</Text>
            <div className="mb-16 mt-8 mb-4 gap-x-12 gap-y-7">
                <div>
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Whether Name Board of Firm is Fixed Firmly (Banners Are Strictly Not Allowed)
                    </Text>
                    <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.nameBoard`}
                        label="Name Board Fixed"
                        placeholder="Is name board fixed?"
                    />
                </div>
                <div className="mt-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Whether Stock and Price Board Exhibited
                    </Text>
                    <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.stockBoard`}
                        label="Stock and Price Board Exhibited"
                        placeholder="Is stock and price board exhibited?"
                    />
                </div>
                <div className="mt-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Whether premises is used for Sale/ Storage/Processing & Packing
                    </Text>
                       <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.usedForSale`}
                        label="Premises Usage"
                        placeholder="Premises Usage"
                        disable={true}
                    />
                </div>
                <div className="mt-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Availability of Space for Sale/ Stock/ Processing & Packing
                    </Text>
                    <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.space`}
                        label="Space Details"
                        placeholder="Space in Sq Ft or Capacity in MTs"
                    />
                </div>
                <div className="mt-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Mention about ventilation, type of floor & roof of the premises
                    </Text>
                    <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.ventilation`}
                        label="Ventilation"
                        placeholder="Describe Ventilation"
                    />
                </div>
                {(namePrefix.startsWith('processingInspectionDetails') ||(applicationData.application?.applicationForm?.level === Level.STATE && (applicationData.verificationData as SeedsInspectionReport).processingInspectionDetails && namePrefix.startsWith('sameSaleStorageProcessingDetails'))) && <div className="mt-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        If Processing & Packing premises, mention whether Own/ Custom processing
                    </Text>
                    <OlmsFormInput
                        control={control}
                        name={`${namePrefix}.ifProcessAndPacking`}
                        label="Processing Type"
                        placeholder="Own/Custom/None"
                    />
                </div>}
            </div>

            {(namePrefix.startsWith('processingInspectionDetails') || (applicationData.application?.applicationForm?.level === Level.STATE && (applicationData.verificationData as SeedsInspectionReport).processingInspectionDetails && namePrefix.startsWith('sameSaleStorageProcessingDetails'))) && <div className="mb-8 mt-8">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Processing Machinery Available in the Premises
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.processingMachinery`}
                    label="Processing Machinery"
                    placeholder="List machinery available"
                />
            </div>}
            {(namePrefix.startsWith('processingInspectionDetails') || (applicationData.application?.applicationForm?.level === Level.STATE && (applicationData.verificationData as SeedsInspectionReport).processingInspectionDetails && namePrefix.startsWith('sameSaleStorageProcessingDetails'))) &&
                <div className="mb-8 mt-4 mb-4">
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                        Whether Registered with APSSCA, if registered Reg.No and date of validity
                    </Text>
                    <div className="mb-16 mt-8 mb-4 grid grid-cols-2 gap-x-12 gap-y-7">
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.apsscaRegNo`}
                            label="APSSCA Registration Number"
                            placeholder="Registration Number"
                        />
                        <DatePickerViews
                            control={control}
                            name={`${namePrefix}.apsscaValidity`}
                            label="APSSCA Validity Date"
                            placeHolder="Validity Date"
                            views={['year', 'month', 'day']}
                        />
                    </div>
                </div>
            }
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether Stock Registers Available (Including Processing Unit Registers)
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.stockRegisters`}
                    label="Stock Registers Available"
                    placeholder="Are stock registers available?"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether Cash / Credit Memorandum Books Are Available
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.cashOrCredit`}
                    label="Cash/Credit Memo Books Available"
                    placeholder="Are cash/credit memo books available?"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether Sale/ Stock/ Processing Packing premises are utilized for any other incompatalbe materials like
                    Fertilizers, pesticides etc.
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.packingPremises`}
                    label="Incompatible Materials"
                    placeholder="Are incompatible materials used?"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether the Firm is Submitting Its Form-Ds Regularly
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.formD`}
                    label="Form-D Submission"
                    placeholder="Is Form-D submitted regularly?"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether his earlier license was under suspension/ Cancellation
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.underSuspension`}
                    label="License Suspension"
                    placeholder="Is license under suspension?"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Whether any cases/ field complaints pending against the firm (6A Cases, Courtcases, Ht cases, IPC cases etc)
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.anyCases`}
                    label="Pending Cases"
                    placeholder="Details of any pending cases"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    History of Previous Inspections & Seed Samplings
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.history`}
                    label="Inspection History"
                    placeholder="Details of previous inspections"
                />
            </div>
            <div className="mt-4 mb-4">
                <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">
                    Specific recommendations of the Seed Inspector on the application
                </Text>
                <OlmsFormInput
                    control={control}
                    name={`${namePrefix}.specificRecommendations`}
                    label="Specific Recommendations"
                    placeholder="Specific Recommendations"
                />
            </div>
        </div>
    );
};

export default InspectionBlock;
