'use client';

import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight,Download } from 'lucide-react';
import React, { useCallback, useEffect } from 'react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { challanDetailsSchema } from '@/sharedvalidation/schemas';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { z } from 'zod';
import { useSearchParams } from 'next/navigation';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { Text } from '@/components/ui/typography';
import { SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { getMapping } from '@/actions/cfms/cfmscodes';
import { findApplicationFormById } from '@/actions/applicationForm/applicationForm';
import { useSession } from 'next-auth/react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Level } from '@/sharedutilities/enum/level';
import DDOCodes from '@/sharedutilities/jsons/ddoCodes.json';
import { getDistrictName } from '@/components/utils/helpers';

export default function ChallanDetailsForm({
    onNext,
    onPrevious,
    renewalApplicationData,
    isPaymentSuccessful,
}: {
    onNext: (data: Partial<SeedsRenewalApplication>) => void;
    onPrevious: () => void;
    renewalApplicationData: SeedsApplicationType;
    isPaymentSuccessful?: boolean;
}) {
    const searchParams = useSearchParams();
    const id = searchParams.get('id') || '';
    const licenseId = searchParams.get('licenseId') || '';
    const validationSchema = z.object({
        challanDetails: challanDetailsSchema,
    });
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const handleApiError = useApiErrorHandler();
    const form = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    }); 
    const level = searchParams.get('level');
    const handleDownload = async (fileUrl: string, fileName: string) => {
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
        const initForm = async () => {
            console.log('This is challan data', renewalApplicationData?.renewalData?.formData?.firmDetails?.emailID);
            if (renewalApplicationData) {
                const applicationForm = await findApplicationFormById(renewalApplicationData?.applicationFormId || id);
                const mapping = await getMapping(applicationForm, licenseId);
                if ('service_code' in mapping && mapping?.service_code && renewalApplicationData) {
                    const defaultValues = {
                        challanDetails: {
                            hoa: '0401008000081000000VN',
                            dc: 'AGC02',
                            serviceCode: mapping.service_code,
                            challanDate: renewalApplicationData?.renewalData?.challanDetails?.challanDate || new Date(),
                            ddoCode: level === Level.STATE ? "27030102004" : getDDOCode(district ?? ""),
                            amount: mapping.amount,
                            rn: renewalApplicationData?.formData?.applicantDetails?.fullName || '',
                            mobile: renewalApplicationData?.formData?.applicantDetails?.mobileNumber || '',
                            email: renewalApplicationData?.renewalData?.formData?.firmDetails?.emailID || '',
                            location: renewalApplicationData?.renewalData?.challanDetails?.location || '',
                        },
                    };

                    form.reset(defaultValues);
                }
            }
        };

        initForm();
    }, [renewalApplicationData, form, id]);

    useEffect(() => {
        const subscription = form.watch((value) => {
            console.log('Form state:', value);
        });
        return () => subscription.unsubscribe();
    }, [form]);
    
    const district = renewalApplicationData?.renewalData?.formData?.saleAddress?.district;
        
    const getDDOCode = (districtcode: string) => {
        const ddoCode = DDOCodes.find(x => x.district_Code === districtcode)?.DDO_Code ?? "";
        return ddoCode;
    };

    const previousNextStep = useCallback(() => {
        onPrevious();
    }, [onPrevious]);
    let paymentStatus = renewalApplicationData?.renewalData?.challanDetails?.paymentStatus;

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
                        onClick={() => handleDownload(renewalApplicationData?.renewalData?.challanDetails?.uploadChallanFile?.url || '', 'challan')} // define this function below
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
                            Minor Head: <span className="text-base font-normal">800-Other Receipts</span>
                        </Text>
                        <Text className="text-lg font-bold">
                            Sub-Head: <span className="text-base font-normal">81-Other Items</span>
                        </Text>
                    </div>
                    <div className="flex flex-col space-y-2">
                        <Text className="text-lg font-bold">
                            DDO Code: <span className="text-base font-normal">{level === Level.STATE ? "27030102004" : getDDOCode(district ?? "")}</span>
                        </Text>
                        <Text className="text-lg font-bold">
                          DDO : <span className="text-base font-normal">{level === Level.STATE ? "COMM DIR OF AGR" : `DAO ${getDistrictName(district)}`}</span>
                        </Text>
                    </div>
                </div>
            </div>
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onNext)}>
                    <div className="my-7 rounded-lg border-2 border-olms-primary-argent px-10 py-7">
                        <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.dc"
                                label="Department Code"
                                placeholder="Department Code"
                                disable
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.hoa"
                                label="Head of Account"
                                placeholder="Head of Account"
                                disable
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.ddoCode"
                                label="DDOCode"
                                placeholder="DDOCode"
                                disable
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.serviceCode"
                                label="ServiceCode"
                                placeholder="ServiceCode"
                                disable
                            />
                            <OlmsDatePicker
                                control={form.control}
                                name="challanDetails.challanDate"
                                label="Challan Date"
                                disabled
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.amount"
                                label="Amount"
                                placeholder="Amount"
                                type="number"
                            />
                            <OlmsFormInput control={form.control} name="challanDetails.rn" label="Name" placeholder="Name" />
                            <OlmsFormInput
                                control={form.control}
                                name="challanDetails.mobile"
                                label="Mobile"
                                placeholder="Mobile"
                                maxLength={10}
                                disable
                            />
                            <OlmsFormInput control={form.control} name="challanDetails.email" label="Email" placeholder="Email" />
                        </div>
                    </div>

                    <div className="mb-52 flex items-center justify-end">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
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
