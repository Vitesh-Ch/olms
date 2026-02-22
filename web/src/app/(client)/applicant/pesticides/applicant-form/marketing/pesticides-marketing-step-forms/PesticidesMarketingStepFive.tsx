import React, { useEffect } from 'react';
import { FormProvider, useForm, useFormContext } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { distributorsSchema, marketingManufactureUnitSchema } from '@/sharedvalidation/pesticides-schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { z } from 'zod';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideMarketingByOthersApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { DistributorDetails } from '@/sharedinterfaces/additionalInterfaces/distributorDetails';
import { DistributorsDetails } from './DistributorsDetails';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { ApPesticideMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';

export function PesticidesMarketingStepFive({
    onNext,
    onPrevious,
    selectedType,
    applicationData,
}: {
    onNext: (
        data:
            | Partial<PesticideCoMarketingFormData>
            | Partial<ApPesticideMarketingOwnProductsFormData>
            | Partial<NonApPesticidesMarketingOwnProductsFormData>
            | Partial<PesticideMarketingByOthersFormData>
    ) => void;
    selectedType?: string;
    applicationData?:
        | PesticideCoMarketingApplication
        | ApPesticideMarketingOwnProductsApplication
        | NonApPesticidesMarketingOwnProductsApplication
        | PesticideMarketingByOthersApplication;
    onPrevious: () => void;
}) {
    const validationSchema = z.object({
        distributors: z.array(distributorsSchema),
    });

    const form = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });
    const { handleSubmit, formState, reset, watch } = form;

    useEffect(() => {
        if (applicationData?.formData?.distributors) {
            const marketingDistributorsDetails: DistributorDetails[] = Array.isArray(applicationData.formData.distributors)
                ? applicationData.formData.distributors
                : (Object.values(applicationData.formData.distributors) as DistributorDetails[]);

            reset({
                distributors: marketingDistributorsDetails.map((unit) => ({
                    ...unit,
                    pesticides: unit.pesticides ?? [],
                })),
            });
        }
    }, [applicationData, reset]);

    const onSubmit = async (
        data:
            | Partial<PesticideCoMarketingFormData>
            | Partial<ApPesticideMarketingOwnProductsFormData>
            | Partial<NonApPesticidesMarketingOwnProductsFormData>
            | Partial<PesticideMarketingByOthersFormData>
    ) => {
        console.log('data onsubmit', data);
        onNext(data);
    };

    const handlePrevious = () => {
        onPrevious();
    };
    const distributorsWatch = watch('distributors') || [];
    const distributorsIndex = distributorsWatch.length - 1;
    const distributorsEntry = distributorsWatch[distributorsIndex] || {};
    const isdistributorsEntryValid =
        distributorsEntry.distributorName?.trim() &&
        distributorsEntry.sourceAddress?.trim() &&
        distributorsEntry.licenseNo?.trim() &&
        distributorsEntry.validity?.trim() &&
        distributorsEntry.addressPremises?.trim() &&
        distributorsEntry.districtsForSupply?.length > 0;

    const onerror = (errors: any) => {
        console.log(errors);
    };

    return (
        <div>
            <FormProvider {...form}>
                <div>
                    <h3 className="my-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Details of the Distributor
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                </div>
                <form onSubmit={handleSubmit(onSubmit, onerror)}>
                    <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
                        <DynamicArrayInput
                            form={form}
                            name="distributors"
                            defaultValue={{
                                distributorName: '',
                                sourceAddress: '',
                                licenseNo: '',
                                validity: '',
                                validUpto: '',
                                addressPremises: '',
                                districtsForSupply: [],
                            }}
                            addButton={<span className="text-white">+ Add Distributor</span>}
                            disable={!isdistributorsEntryValid}
                            title="Distributor"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Distributor {index + 1}
                                    </Text>
                                    <DistributorsDetails namePrefix={`distributors.${index}`} />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>

                    <div className="flex justify-between mb-52 items-center">
                        <Button
                            type="button"
                            onClick={handlePrevious}
                            className="w-48 h-14 mt-7 mr-5  text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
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
