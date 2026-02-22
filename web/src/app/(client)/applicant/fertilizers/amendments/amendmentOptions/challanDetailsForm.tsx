import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { z } from 'zod';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { useSearchParams } from 'next/navigation';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { useSession } from 'next-auth/react';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Text } from '@/components/ui/typography';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { getMapping } from '@/actions/cfms/cfmscodes';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';

export function ChallanDetailsForm({
    onNext,
    onPrevious,
    amendmentApplication,
    isPaymentSuccessful,
}: {
    onNext: (data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    onPrevious: () => void;
    amendmentApplication: FertilizerApplicationDataType;
    isPaymentSuccessful: boolean;
}) {
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const validationSchema = z.object({
        challanDetails: challanDetailsSchema,
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const challanForm = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

    let paymentStatus = amendmentApplication?.amendmentData?.challanDetails?.paymentStatus;

    const onSubmit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        onNext(data);
        if (paymentStatus === 'Success') {
            setIsModalOpen(true);
        } else {
            setIsModalOpen(false);
        }
    };
    
    const handleDownload = async (fileUrl: string, fileName: string) => {
        console.log('fileUrl', fileUrl)
        try {
          const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(fileUrl)}`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          });
          console.log('response', response)
          if (!response.ok) {
            throw new Error('Failed to download file');
          }
    
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = fileName; // Use the actual file name for download
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url); // Clean up
        } catch (err) {
          console.error('Error downloading file:', err);
        }
      };

    useEffect(() => {
        const fetchAndResetChallan = async () => {
            try {
                if (!amendmentApplication || !amendmentApplication.applicationFormId) {
                    return;
                }

                const applicationForm = await findApplicationFormById(amendmentApplication?.applicationFormId || id);

                const mapping = await getMapping(applicationForm);

                if (mapping && 'service_code' in mapping && amendmentApplication?.amendmentData?.challanDetails) {
                    challanForm.reset({
                        challanDetails: {
                            hoa: '0401008000081000000VN',
                            ddoCode: 'ddo' in mapping ? mapping.ddo : '27030102004',
                            dc: 'AGC02',
                            serviceCode: mapping.service_code,
                            amount: mapping.amount,
                            email: amendmentApplication.formData.applicantDetails.emailID || '',
                            rn: amendmentApplication.formData.applicantDetails.fullName || '',
                            mobile: amendmentApplication.formData.applicantDetails.mobileNumber || '',
                            challanDate:
                                amendmentApplication.amendmentData?.challanDetails?.challanDate ||
                                amendmentApplication.formData?.challanDetails?.challanDate ||
                                new Date(),
                        },
                    });
                }
            } catch (error) {
                console.error('Error fetching application form or mapping:', error);
            }
        };

        fetchAndResetChallan();
    }, [amendmentApplication?.applicationFormId, challanForm]);

    return (
        <div className="container">
            <div>
                <h3 className="mb-4 mt-12 text-2xl font-bold text-olms-primary-dark-blue">
                    License fee particulars <span className="text-olms-secondary-red">*</span>
                </h3>
                <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg">Challan / CFMS payment gateway</h3>
                {paymentStatus === 'Success' && (
                    <Button
                        onClick={() => handleDownload(amendmentApplication?.amendmentData?.challanDetails?.uploadChallanFile?.url || '', 'challan')} // define this function below
                        type="button"
                        className="flex items-center space-x-2 rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-2 text-olms-primary-green hover:opacity-90"
                    >
                        <Download style={{ width: '20px', height: '20px' }} />
                        <span>Download</span>
                    </Button>
                    )}
                </div>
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
                            DDO Code : <span className="text-base font-normal">27030102004</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            DDO : <span className="text-base font-normal">COMM DIR OF AGR</span>
                        </Text>
                    </div>
                </div>
            </div>
            <FormProvider {...challanForm}>
                <form onSubmit={challanForm.handleSubmit(onSubmit)}>
                    <div className="my-7 rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.dc"
                                label="Departmnet Code"
                                placeholder="Departmnet Code"
                                disable
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.hoa"
                                label="Head of Account"
                                placeholder="Head of Account"
                                disable
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.ddoCode"
                                label="DDOCode"
                                placeholder="DDOCode"
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.serviceCode"
                                label="ServiceCode"
                                placeholder="ServiceCode"
                                disable
                            />

                            <OlmsDatePicker
                                control={challanForm.control}
                                name="challanDetails.challanDate"
                                label="Challan Date"
                                defaultValue={
                                    amendmentApplication.amendmentData?.challanDetails?.challanDate
                                        ? new Date(amendmentApplication.amendmentData.challanDetails.challanDate)
                                        : new Date()
                                }
                                disabled
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.amount"
                                label="Amount"
                                placeholder="Amount"
                                type="number"
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.rn"
                                label="Name"
                                placeholder="Name"
                            />

                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.mobile"
                                label="Mobile"
                                placeholder="Mobile"
                                maxLength={10}
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.email"
                                label="Email"
                                placeholder="Email"
                            />
                        </div>
                    </div>

                    <div className="mb-52 flex items-center justify-end">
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
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">{paymentStatus === 'Success' ? 'Next' : 'Pay & Next'}</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mobileNumber={session?.user.phoneNumber}
                applicationId={amendmentApplication?.id}
                accessToken={accessToken}
                isAmendment={true}
                isFertilizerAemendment={true}
            />
        </div>
    );
}
