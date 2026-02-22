import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { PesticidesFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import ddoCodes from '@/sharedutilities/jsons/ddoCodes.json';
import { Category } from '@/sharedutilities/enum/category';
import { Level } from '@/sharedutilities/enum/level';
import { zodResolver } from '@hookform/resolvers/zod';
import OlmsPaymentModal  from "@/components/shared/models/PaymentModal";
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';

interface PesticidesStepEightProps {
    onNext: (data: Partial<PesticidesFormDataType>) => void;
    onPrevious: () => void;
    selectedType?: string
    applicationData: any;
    isPaymentSuccessful: boolean;
}

export function PesticidesStepEight({
    onNext,
    onPrevious,
    applicationData,
    isPaymentSuccessful,
}: PesticidesStepEightProps) {
    const { id } = useParams<{ id: string }>();
    const [level, setLevel] = useState<Level>();
    const [category, setCategory] = useState<Category>();
    const [paymentModal, setPaymentModal] = useState(false);
    const validationSchema = z.object({
        challanDetails: challanDetailsSchema,
    });

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();

    const pesticideChallanForm = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: {
            challanDetails: {
                hoa: '0401008000081000000VN',
                dc: 'AGC02',
                serviceCode: '1020',
                ddoCode: '',
                email: '',
                rn: '',
                mobile: '',
                challanDate: new Date(),
                amount: 0,
            },
        },
    });

    const ddoCodeMap = useMemo(() => new Map(ddoCodes.map(x => [x.district_Code, x.DDO_Code])), []);

    const getDistrict = useMemo(() => {
        if (!applicationData?.formData) return '';
        if (level === Level.STATE) return '';
        if (level === Level.DISTRICT && category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            return (applicationData.formData as any)?.premisesAddress?.district || '';
        }
        return (applicationData.formData as any)?.stockedAddress?.address?.district || '';
    }, [applicationData, level, category]);

    const ddoCode = useMemo(
        () => (level === Level.STATE ? '27000102006' : ddoCodeMap.get(getDistrict) || ''),
        [level, getDistrict, ddoCodeMap]
    );

    const paymentStatus = applicationData?.formData?.challanDetails?.paymentStatus;

    const onSubmit = useCallback(
        (data: Partial<PesticidesFormDataType>) => {
            onNext(data);
        },
        [onNext]
    );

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
           handleApiError(err);
        }
      };

    useEffect(() => {
        if (!applicationData?.formData) return;

        const fetchChallanForm = async () => {
            try {
                const applicationForm = await findApplicationFormById(applicationData?.applicationFormId || id);
                setLevel(applicationForm.level);
                setCategory(applicationForm.category);

                pesticideChallanForm.reset({
                    challanDetails: {
                        hoa: '0401008000081000000VN',
                        dc: 'AGC02',
                        serviceCode: '1020',
                        ddoCode,
                        email: applicationData.formData.applicantDetails.emailID || '',
                        rn: applicationData.formData.applicantDetails.fullName || '',
                        mobile: applicationData.formData.applicantDetails.mobileNumber || '',
                        challanDate: applicationData.formData.challanDetails?.challanDate
                            ? new Date(applicationData.formData.challanDetails.challanDate)
                            : new Date(),
                        amount: applicationData.formData.challanDetails?.amount || 0,
                    },
                });
            } catch (error) {
                console.error('Error fetching application form:', error);
            }
        };

        fetchChallanForm();
    }, [applicationData, id, ddoCode, pesticideChallanForm]);

    return (
        <div>
            <div>
                <h3 className="mb-4 mt-12 text-2xl font-bold text-olms-primary-dark-blue">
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
                            Major Head: <span className="text-base font-normal">0401- Crop Husbandary</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            Minor Head: <span className="text-base font-normal">107-Receipts from plant protection services</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            Sub-Head: <span className="text-base font-normal">01-Receipts from plant protection services</span>
                        </Text>
                    </div>

                    <div className="flex flex-col space-y-2">
                        <Text className="text-lg font-bold">
                            DDO Code: <span className="text-base font-normal">{ddoCode}</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            DDO: <span className="text-base font-normal">COMM DIR OF AGR</span>
                        </Text>
                    </div>
                </div>
            </div>
            <FormProvider {...pesticideChallanForm}>
                <form onSubmit={pesticideChallanForm.handleSubmit(onSubmit)}>
                    <div className="my-7 rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.dc"
                                label="Department Code"
                                placeholder="Department Code"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.hoa"
                                label="Head of Account"
                                placeholder="Head of Account"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.ddoCode"
                                label="DDO Code"
                                placeholder="DDO Code"
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.serviceCode"
                                label="Service Code"
                                placeholder="Service Code"
                                disable
                            />

                            <OlmsDatePicker
                                control={pesticideChallanForm.control}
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
                                control={pesticideChallanForm.control}
                                name="challanDetails.amount"
                                label="Amount"
                                placeholder="Amount"
                                type="number"
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.rn"
                                label="Name"
                                placeholder="Name"
                                disable
                            />

                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.mobile"
                                label="Mobile"
                                placeholder="Mobile"
                                maxLength={10}
                                disable
                            />
                            <OlmsFormInput
                                control={pesticideChallanForm.control}
                                name="challanDetails.email"
                                label="Email"
                                placeholder="Email"
                                disable
                            />

                        </div>
                    </div>

                    <div className="mb-52 flex items-center justify-between">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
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
