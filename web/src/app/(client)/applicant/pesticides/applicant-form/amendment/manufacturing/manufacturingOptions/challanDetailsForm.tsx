import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { z } from 'zod';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { useSession } from 'next-auth/react';
import { PesticidesApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import { Text } from '@/components/ui/typography';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { NonFumigationAmendmentType } from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { Category } from '@/sharedutilities/enum/category';
import { Level } from '@/sharedutilities/enum/level';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import ddoCodes from '@/sharedutilities/jsons/ddoCodes.json'
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import OlmsPaymentModal  from "@/components/shared/models/PaymentModal";

export interface DropdownItem {
    value: string;
    label: string;
}
export function ChallanDetailsForm({
    onNext,
    onPrevious,
    amendmentApplication,
    isPaymentSuccessful,
    level,
    category,
}: {
    onNext: (
        data: Partial<ManufacturingAmendmentType> | Partial<NonFumigationAmendmentType> | Partial<MarketingAmendmentType>
    ) => void;
    onPrevious: () => void;
    amendmentApplication: PesticidesApplication;
    isPaymentSuccessful: boolean;
    level?: Level;
    category?: Category
}) {
    const [paymentModal, setPaymentModal] = useState(false);
    if (!amendmentApplication || !amendmentApplication.id) {
        return <div>Error: Application data is not available.</div>;
    }
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const validationSchema = z.object({
        challanDetails: challanDetailsSchema,
    });

    const challanForm = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

    let paymentStatus = amendmentApplication?.amendmentData?.challanDetails?.paymentStatus;
    let premisesDistrict = (amendmentApplication?.formData as NonFumigationFormData)?.premisesAddress?.district || (amendmentApplication?.formData as NonFumigationFormData).salePointAddress?.address?.district;
    let stockPointDistrict = (amendmentApplication?.formData as InsecticideFormData)?.stockedAddress?.address?.district;
    let salePointAddressDistrict = (amendmentApplication?.formData as InsecticideFormData)?.salePointAddress?.address?.district;
    
    const district = (level === Level.DISTRICT && category === Category.COMMERCIAL_PCO_NON_FUMIGATION) ? premisesDistrict : stockPointDistrict || salePointAddressDistrict;
    
    const getDDOCode = (districtcode: string) => {
        const ddoCode = ddoCodes.find(x => x.district_Code === districtcode)?.DDO_Code ?? "";
        return ddoCode;
    };

    const onSubmit = (
        data: Partial<ManufacturingAmendmentType> | Partial<NonFumigationAmendmentType> | Partial<MarketingAmendmentType>
    ) => {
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
        }
      };

    useEffect(() => {
        const fetchAndResetChallan = async () => {
            try {
                if (!amendmentApplication || !amendmentApplication.applicationFormId) {
                    return;
                }
                if (amendmentApplication?.amendmentData) {
                    challanForm.reset({
                        challanDetails: {
                            ...amendmentApplication.amendmentData.challanDetails,
                            hoa: '0401008000081000000VN',
                            ddoCode: level === Level.STATE ? "27000102006" : getDDOCode(district ?? ""),
                            dc: 'AGC02',
                            serviceCode: '1020',
                            challanDate: amendmentApplication.amendmentData.challanDetails?.challanDate || new Date(),
                            amount: '1',
                            email: amendmentApplication.formData.applicantDetails.emailID || '',
                            rn: amendmentApplication.formData.applicantDetails.fullName || '',
                            mobile: amendmentApplication.formData.applicantDetails.mobileNumber || '',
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
                            DDO Code : <span className="text-base font-normal">{level === Level.STATE ? "27000102006" : getDDOCode(district ?? "")}</span>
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
                            onClick={() => setPaymentModal(true)}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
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