import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesLeaveLicenseApplcation } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { SeedsApplicationType, PesticidesApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { getMapping } from '../../actions/cfms/cfmscodes';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { useSession } from 'next-auth/react';
import OlmsPaymentModal from '@/components/shared/models/PaymentModal';
import { Type } from '@/sharedutilities/enum/type';
import { useApiErrorHandler } from '../utils/error-handles';

type AllApplicationTypes =
    | SeedsApplicationType
    | PesticidesApplication
    | PesticidesLeaveLicenseApplcation
    | PesticidesFumigationApplication
    | FertilizerRetailApplication
    | FertilizersWholesaleApplication
    | FertilizersManufacturingFLicenseApplication
    | FertilizerManufacturingA2LicenseApplication;

export function ChallanStepForAll({
    onNext,
    onPrevious,
    challanDetails,
    applicationData,
    isPaymentSuccessful,
    isNewOrRenewal,
}: {
    onNext: (data: ChallanDetails) => void;
    onPrevious: () => void;
    challanDetails: ChallanDetails;
    applicationData: AllApplicationTypes;
    isPaymentSuccessful: boolean;
    isNewOrRenewal?: Type;
}) {
    const { id } = useParams<{ id: string }>();
    const [paymentModal, setPaymentModal] = useState(false);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();

    const pesticideChallanForm = useForm({
        resolver: zodResolver(challanDetailsSchema),
        mode: 'all',
    });

    const onSubmit = (data: ChallanDetails) => {
        onNext(data);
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
          handleApiError('Failed to download file');
        }
      };

    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);

    let paymentStatus = applicationData.formData?.challanDetails?.paymentStatus;

    useEffect(() => {
        const fetchAndResetChallan = async () => {
            try {
                if (!applicationData || !applicationData.applicationFormId) {
                    return;
                }
                const applicationForm = await findApplicationFormById(applicationData?.applicationFormId || id);
                const mapping = await getMapping(applicationForm, (applicationData as any).existingLicenseId);

                if (
                    'service_code' in mapping &&
                    mapping?.service_code &&
                    (applicationData?.formData?.challanDetails || applicationData?.renewalData?.challanDetails)
                ) {
                    let challanDates: Date;
                    if (applicationData?.formData?.challanDetails?.challanDate) {
                        challanDates = applicationData.formData.challanDetails.challanDate;
                    } else {
                        challanDates = applicationData?.renewalData?.challanDetails?.challanDate ?? new Date();
                    }
                    pesticideChallanForm.reset({
                        hoa: '0401008000081000000VN',
                        ddoCode: mapping.ddo || '27030102004',
                        dc: 'AGC02',
                        serviceCode: mapping.service_code,
                        amount: mapping.amount,
                        email: applicationData.formData.applicantDetails.emailID || '',
                        rn: applicationData.formData.applicantDetails.fullName || '',
                        mobile: applicationData.formData.applicantDetails.mobileNumber || '',
                        challanDate: challanDates || new Date(),
                    });
                }
            } catch (error) {
                console.error('Error fetching application form or mapping:', error);
            }
        };

        fetchAndResetChallan();
    }, [applicationData?.applicationFormId, pesticideChallanForm]);

    return (
        <div>
            <div>
                <h3 className="mb-4 mt-12 text-2xl font-bold text-olms-primary-dark-blue">
                    License Fee Particulars <span className="text-olms-secondary-red">*</span>
                </h3>
                <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg">Challan / CFMS payment gateway</h3>
                {paymentStatus === 'Success' && (
                    <Button
                        onClick={() => handleDownload(isNewOrRenewal === Type.NEW ? applicationData.formData?.challanDetails?.uploadChallanFile?.url || '' : applicationData.renewalData?.challanDetails?.uploadChallanFile?.url || '', 'challan')} // define this function below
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
            <FormProvider {...pesticideChallanForm}>
                <form onSubmit={pesticideChallanForm.handleSubmit(onSubmit)}>
                    <div className="my-7 rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                        <Text className="text-xl font-semibold text-[#0B5F72] mb-4">Challan Details</Text>
                        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="dc"
                                label="Departmnet Code"
                                placeholder="Departmnet Code"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="hoa"
                                label="Head of Account"
                                placeholder="Head of Account"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="ddoCode"
                                label="DDOCode"
                                placeholder="DDOCode"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="serviceCode"
                                label="ServiceCode"
                                placeholder="ServiceCode"
                                disable
                            />

                            <OlmsDatePicker
                                control={pesticideChallanForm.control}
                                name="challanDate"
                                label="Challan Date"
                                defaultValue={
                                    applicationData.formData?.challanDetails?.challanDate
                                        ? new Date(applicationData.formData.challanDetails.challanDate)
                                        : new Date()
                                }
                                disabled
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="amount"
                                label="Amount"
                                placeholder="Amount"
                                type="number"
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="rn"
                                label="Name"
                                placeholder="Name"
                                disable
                            />

                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="mobile"
                                label="Mobile"
                                placeholder="Mobile"
                                maxLength={10}
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="email"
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
                            onClick={pesticideChallanForm.handleSubmit(onNext)}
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
