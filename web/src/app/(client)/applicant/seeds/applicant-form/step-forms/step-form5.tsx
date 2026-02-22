import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import React, { useCallback, useEffect,useState } from 'react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { z } from 'zod';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Text } from '@/components/ui/typography';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import { getMapping } from '@/actions/cfms/cfmscodes';
import OlmsPaymentModal  from "@/components/shared/models/PaymentModal";
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Level } from '@/sharedutilities/enum/level';
import DDOCodes from '@/sharedutilities/jsons/ddoCodes.json';
import { getDistrictName } from '@/components/utils/helpers';

export function StepForm5({
    onNext,
    onPrevious,
    applicationData,
    isPaymentSuccessful, // New prop
    level,
}: {
    onNext: (
        data:
            | Partial<SeedsDistrictFormData>
            | Partial<SeedsStateNotifiedFormData>
            | Partial<SeedsStateNonNotifiedFormData>
            | Partial<SeedsStateBothFormData>
    ) => void;
    onPrevious: () => void;
    selectedType: string;
    level: Level;
    applicationData:
    | SeedsDistrictApplication
    | SeedsStateNotifiedApplication
    | SeedsStateNonNotifiedApplication
    | SeedsStateBothApplication;
    isPaymentSuccessful: boolean; // New prop type
}) {
    const { data } = useSession();
    const accesstoken = data?.accessToken ?? '';
    const [paymentModal, setPaymentModal] = useState(false);
    const { id } = useParams<{ id: string }>();
    const handleApiError = useApiErrorHandler();
    
    const validationSchema = z.object({
        challanDetails: challanDetailsSchema,
    });

    const challanForm = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

     const handleDownload = async (fileUrl: string, fileName: string) => {
        console.log('fileUrl', fileUrl)
        try {
          const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(fileUrl)}`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${accesstoken}`,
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
          handleApiError(err);
        }
      };

    const onSubmit = (
        data:
            | Partial<SeedsDistrictFormData>
            | Partial<SeedsStateNotifiedFormData>
            | Partial<SeedsStateNonNotifiedFormData>
            | Partial<SeedsStateBothFormData>
    ) => {
        onNext(data);
    };

    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);

    const district = applicationData?.formData?.saleAddress?.district

    const getDDOCode = (districtcode: string) => {
        const ddoCode = DDOCodes.find(x => x.district_Code === districtcode)?.DDO_Code ?? "";
        return ddoCode;
    };

    useEffect(() => {
        const initializeChallanForm = async () => {
            if (applicationData && applicationData.formData) {
                try {
                    const applicationForm = await findApplicationFormById(
                        applicationData?.applicationFormId || id
                    );

                    const mapping = await getMapping(applicationForm);

                    console.log('Mapping:', mapping);

                    if (
                        'service_code' in mapping && mapping?.service_code && applicationData?.formData?.challanDetails
                    ) {
                        challanForm.reset({
                            challanDetails: {
                                ...applicationData.formData.challanDetails,
                                hoa: '0401008000081000000VN',
                                ddoCode: level === Level.STATE ? "27030102004" : getDDOCode(district ?? ""),
                                dc: 'AGC02',
                                serviceCode: mapping.service_code,
                                amount: mapping.amount,
                                email:
                                    applicationData.formData.applicantDetails.emailID || '',
                                rn: applicationData.formData.applicantDetails.fullName || '',
                                mobile:
                                    applicationData.formData.applicantDetails.mobileNumber || '',
                                challanDate:
                                    applicationData.formData.challanDetails.challanDate ||
                                    new Date(),
                            },
                        });
                    }
                } catch (error) {
                    console.error('Error initializing challan form:', error);
                }
            }
        };

        initializeChallanForm();
    }, [applicationData, id]);

    let paymentStatus = applicationData?.formData?.challanDetails?.paymentStatus;
    
        return (
        <div>
            <div>
                <h3 className="text-2xl font-bold text-olms-primary-dark-blue">
                    License fee particulars <span className="text-olms-secondary-red">*</span>
                </h3>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg">Challan / CFMS payment gateway</h3>
                {paymentStatus === 'Success' && (
                    <Button
                        onClick={() => handleDownload(applicationData?.formData?.challanDetails?.uploadChallanFile?.url || '', 'challan')} // define this function below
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
                            DDO Code : <span className="text-base font-normal">{level === Level.STATE ? "27030102004" : getDDOCode(district ?? "")}</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            DDO : <span className="text-base font-normal">{level === Level.STATE ? "COMM DIR OF AGR" : `DAO ${getDistrictName(district)}`}</span>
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
                                label="Department Code"
                                placeholder="Department Code"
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
                                disable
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
                                    applicationData.formData?.challanDetails?.challanDate
                                        ? new Date(applicationData.formData.challanDetails.challanDate)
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
                                disable
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.mobile"
                                label="Mobile"
                                placeholder="Mobile"
                                maxLength={10}
                                disable
                            />
                            <OlmsFormInput
                                control={challanForm.control}
                                name="challanDetails.email"
                                label="Email"
                                placeholder="Email"
                                disable
                            />
                        </div>
                    </div>
                    <div className="mb-52 flex items-center justify-between w-full">
                        <Button
                            onClick={previousNextStep}
                            type="button"
                            className="mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            onClick={() => setPaymentModal(true)}
                            type="button"
                            className="mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <span className="flex-grow text-center">How To Pay</span>
                        </Button>
                        {paymentModal && <OlmsPaymentModal isOpen={paymentModal} onClose={() => setPaymentModal(false)} />}

                        <Button
                            type="submit"
                            onClick={challanForm.handleSubmit(onNext)}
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
