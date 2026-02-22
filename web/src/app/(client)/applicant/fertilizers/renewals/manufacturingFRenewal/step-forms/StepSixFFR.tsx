import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { Upload } from '@/sharedinterfaces/document/document.interface';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import { DatePickerViews } from '@/components/DatePicker';
import {
    FertilizerManufacturingFLicenseRenewalFormData,
} from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { renewalChallanDetails } from '@/sharedvalidation/pesticides-schemas';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';

export function StepSixFFR({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>| Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    selectedType: string;
    applicationData: Partial<FertilizersManufacturingFLicenseApplication> | Partial<FertilizerManufacturingA2LicenseApplication>;
}) {
    const { id } = useParams<{ id: string }>();

    const pesticideChallanForm = useForm({
        resolver: zodResolver(renewalChallanDetails),
        mode: 'all',
    });

    const onSubmit = (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>| Partial<ManufacturingA2RenewalFormData>) => {
        onNext(data);
    };

    const bankOrTreasure: DropdownItem[] = [
        { value: 'Bank', label: 'Bank' },
        { value: 'Treasury', label: 'Treasury' },
    ];

    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);

    useEffect(() => {
        if (applicationData && applicationData?.renewalData?.challanDetails) {
            pesticideChallanForm.reset({
                challanDetails: applicationData?.renewalData?.challanDetails || {},
            });
        }
    }, [applicationData]);

    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof ChallanDetails) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            pesticideChallanForm.clearErrors(`challanDetails.uploadChallanFile`);
            pesticideChallanForm.setValue(`challanDetails.uploadChallanFile`, uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof ChallanDetails) => {
        await handleFileRemove(pesticideChallanForm, `challanDetails.uploadChallanFile`, docUrl, id, applicationData);
        pesticideChallanForm.setValue(`challanDetails.uploadChallanFile`, {} as Document);
    };

    // Watch the value of the bank dropdown
    const selectedBankType = pesticideChallanForm.watch('challanDetails.bank');

    // Determine the label based on the selected value
    const treasuryOrBankLabel =
        selectedBankType === 'Bank' ? 'Bank Name' : selectedBankType === 'Treasury' ? 'Treasury Name' : '';

    return (
        <div>
            <div>
                <h3 className="mb-4 mt-12 text-2xl font-bold text-olms-primary-dark-blue">
                    License Fee Particulars <span className="text-olms-secondary-red">*</span>
                </h3>
                <h3 className="text-lg">Challan / CFMS payment gateway</h3>
            </div>
            <div className="my-7 flex flex-col rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                <Text className="text-xl font-semibold mb-4">Head of Account</Text>
                <div className="grid grid-cols-2 gap-x-10">
                    <div className="flex flex-col space-y-2">
                        <Text className="text-lg font-bold">
                            Major Head : <span className="text-base font-normal">0401- Crop Husbandary</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            Minor Head : <span className="text-base font-normal">800-Other Receipts</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            Sub-Head : <span className="text-base font-normal">81-Other Items</span>
                        </Text>
                    </div>

                    <div className="flex flex-col space-y-2">
                        <Text className="text-lg font-bold">
                            DDO Code : <span className="text-base font-normal">27000102006</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            DDO : <span className="text-base font-normal">COMM DIR OF AGR</span>
                        </Text>
                    </div>
                </div>
            </div>
            <FormProvider {...pesticideChallanForm}>
                <form onSubmit={pesticideChallanForm.handleSubmit(onSubmit)}>
                    <div className="my-7 rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                        <Text className="text-xl font-semibold text-[#0B5F72] mb-4">Challan Details</Text>
                        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.challanNo"
                                label="Challana No"
                                placeholder="Challana Number"
                            />
                            <DatePickerViews
                                control={pesticideChallanForm.control}
                                name="challanDetails.challanDate"
                                label="Challan date"
                                placeHolder="Challan Date"
                                views={['year', 'month', 'day']}
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.amount"
                                label="Amount"
                                placeholder="Amount"
                                type="number"
                            />
                            <OlmsDropdownField
                                control={pesticideChallanForm.control}
                                name="challanDetails.bank"
                                label="Bank/Treasury"
                                items={bankOrTreasure}
                                placeholder="Bank/Treasury"
                            />
                            {(selectedBankType === 'Bank' || selectedBankType === 'Treasury') && (
                                <OlmsFormInput
                                    control={pesticideChallanForm.control}
                                    name="challanDetails.treasuryName"
                                    label={treasuryOrBankLabel}
                                    placeholder={treasuryOrBankLabel}
                                />
                            )}
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.location"
                                label="Location"
                                placeholder="Location"
                            />
                        </div>
                    </div>
                    <div>
                        <OlmsDocsUpload
                            isPDFAllowed={true}
                            control={pesticideChallanForm.control}
                            name="challanDetails.uploadChallanFile"
                            label="uploadChallanFile"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'uploadChallanFile');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'uploadChallanFile')}
                            subLabel="Upload Challan"
                        />
                    </div>
                    <div className="mb-52 flex items-center justify-between">
                        <Button
                            onClick={previousNextStep}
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
}
