import React, { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Level } from '@/sharedutilities/enum/level';
import { PesticidesFormDataType, PesticidesFormDataWithFirmDetails } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyPesticidesSchema } from '@/sharedvalidation/admin-staff-legacy-schemas';
import { Category } from '@/sharedutilities/enum/category';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { LegacyPesticidesType } from '../../legacy-interfaces';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import OlmsAadhaarField from '@/components/aadhaarNumberField';

// interface LegacyPesticidesType {
//   licenseLevel?: Level;
//   licenseType?: Category;
//   firmName: string;
//   licenseNumber: string;
//   phoneNumber: string;
//   aadharNumber: string;
//   applicantFullName: string;
// }

export function LegacyPesticidesForm({
    onNext,
    selectedType,
    category,
    level,
    manufacturingOption,
    marketingOption,
    applicationData,
    isSubmit,
    isType,
    disabled,
    id,
}: {
    onNext: (data: LegacyPesticidesType | LegacyPesticidesDetails) => void;
    selectedType?: string;
    category?: Category;
    level?: Level;
    manufacturingOption?: string;
    marketingOption?: string;
    applicationData: LegacyPesticidesDetails;
    isSubmit?: string;
    isType?:string;
    disabled?: boolean;
    id?: string;
}) {
    const router = useRouter();
    const { data: session } = useSession();
    const privileges = session?.user?.privileges;

    const getLicenseTypeFromSelectedType = (type: string): Level => {
        switch (type) {
            case 'manufacturing':
            case 'marketing':
            case 'pco':
            case 'bioPesticides':
                return Level.STATE;
            default:
                return Level.STATE;
        }
    };

    const getDynamicHeading = () => {
        let baseTitle = 'Legacy data entry form';

        switch (selectedType) {
            case 'state':
                baseTitle += ' state';
                break;

            case 'manufacturing':
                baseTitle += ' - Manufacturing';
                if (manufacturingOption) {
                    const label =
                        manufacturingOptions.find((opt) => opt.value === manufacturingOption)?.label || manufacturingOption;
                    baseTitle += `: ${label}`;
                }
                break;

            case 'marketing':
                baseTitle += ' - Marketing';
                if (marketingOption) {
                    const label = marketingOptions.find((opt) => opt.value === marketingOption)?.label || marketingOption;
                    baseTitle += `: ${label}`;
                }
                break;

            case 'pco':
                baseTitle += ' - Commercial PCO - Fumigation';
                break;

            case 'bioPesticides':
                baseTitle += ' - Bio-Pesticides';
                break;

            default:
                break;
        }

        return baseTitle;
    };

    const marketingOptions = [
        { value: 'own-products-ap', label: 'Own Products within the AP' },
        { value: 'own-products-other', label: 'Own Products in other than AP' },
        { value: 'own-and-comarketing', label: 'Co-Marketing Products' },
        {
            value: 'own-products-marketing-by-others',
            label: 'Other Marketers',
        },
    ];

    const manufacturingOptions = [
        { value: 'formulations', label: 'Manufacturing Pesticide Formulations' },
        { value: 'technicals', label: 'Manufacturing Pesticide Technicals' },
        {
            value: 'formulations-and-technicals',
            label: 'Both Formulations & Technicals',
        },
        { value: 'leave-license', label: 'Leave License' },
        { value: 'noc', label: 'NOC - Form B' },
    ];

    const form = useForm<LegacyPesticidesType>({
        resolver: zodResolver(LegacyPesticidesSchema),
        mode: 'all',
        defaultValues: {
            licenseLevel: level,
            licenseType: category,
            firmName: '',
            licenseNumber: '',
            phoneNumber: '',
            aadharNumber: '',
            applicantFullName: '',
        },
    });

    useEffect(() => {
        console.log('ApplicationData', applicationData);
        if (applicationData && applicationData?.licenseData) {
            form.reset({
                licenseLevel: applicationData?.level || getLicenseTypeFromSelectedType(selectedType ?? ''),
                licenseType: applicationData?.category,
                firmName: (applicationData?.licenseData as PesticidesFormDataWithFirmDetails)?.firmDetails?.firmName || '',
                licenseNumber: applicationData?.licenseNumber || '',
                phoneNumber: applicationData?.licenseData?.applicantDetails?.mobileNumber || '',
                aadharNumber: applicationData?.licenseData?.applicantDetails?.aadharNumber || '',
                applicantFullName: applicationData?.licenseData?.applicantDetails?.fullName || '',
            });
        } else {
            form.setValue('licenseLevel', getLicenseTypeFromSelectedType(selectedType ?? ' '));
        }
    }, [applicationData, form, selectedType]);

    const onSubmit = async (data: LegacyPesticidesType | LegacyPesticidesDetails) => {
        if ((data as LegacyPesticidesType)?.aadharNumber) {
            (data as LegacyPesticidesType).aadharNumber = encryptAadhaar((data as LegacyPesticidesType)?.aadharNumber) ?? '';
        }
        onNext(data);
    };

    const handleBack = () => {
        router.push(`/legacy-data`);
    };
    return (
        <div>
            <div className="flex items-center space-x-2">
                <ArrowLeft className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]" onClick={() => handleBack()} />
                <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100">
                    Back
                </Text>
            </div>
            <div className="flex flex-row content-center items-center justify-between mb-4">
                <Text className="text-xl font-semibold text-olms-primary-dark-blue">{getDynamicHeading()}</Text>
            </div>
            <div className="bg-white p-4 shadow rounded-[8px]">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={form.control}
                                name="licenseLevel"
                                label="License Level"
                                placeholder="License Level"
                                disable={true}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseType"
                                label="License Type"
                                placeholder="License Type"
                                disable={true}
                            />
                            <OlmsFormInput control={form.control} name="firmName" label="Firm Name" placeholder="Firm Name" />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseNumber"
                                label="License / Endorsement Number"
                                placeholder="License / Endorsement Number"
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="phoneNumber"
                                label="Phone Number"
                                placeholder="Phone Number"
                                maxLength={10}
                            />
                            <OlmsAadhaarField form={form} name="aadharNumber" />

                            <OlmsFormInput
                                control={form.control}
                                name="applicantFullName"
                                label="Full Name"
                                placeholder="Full Name"
                            />
                        </div>
                        {/* {isSubmit !== "submit" && (  // )} */}
                        <div className="flex flex-row items-center justify-start">
                            <Button
                                type="submit"
                                className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                style={{
                                    background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                }}
                                disabled={disabled && isType !== 'EDIT'}
                            >
                                Submit
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}
