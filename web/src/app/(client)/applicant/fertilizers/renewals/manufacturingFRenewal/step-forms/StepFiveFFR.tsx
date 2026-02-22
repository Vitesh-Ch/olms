import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { StepFiveFLicenseEnums } from '@/sharedutilities/enum/fertilizers';

import { ImportProductsCategory } from '@/sharedutilities/enum/fertilizers';
import { renewalStepFiveSchema } from '@/sharedvalidation/schemas';
import { buildGradeOptionsMap } from '../../../applicant-form/buildGradeOptionsMap';
import { CommonDialog } from '../../../applicant-form/CommonDialog';
import { FertilizerCertificateForm } from '../../../FertilizerCertificateForm';
import { FertilizerManufacturingFLicenseRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import AddressComponents from '@/components/addressFields';
export function StepFiveFFR({
    onNext,
    onPrevious,
    applicationData,
    isLateFee,
}: {
    onNext: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizersManufacturingFLicenseApplication;
    isLateFee?: boolean;
}) {
    const [showChallanAlert, setShowChallanAlert] = useState(false);
    const [pendingData, setPendingData] = useState<Partial<FertilizerManufacturingFLicenseRenewalFormData> | null>(null);

    const registrationAuthority = applicationData?.renewalData?.renewalFormData?.praposedData?.registrationAuthority;
    const businessExperience = applicationData?.renewalData?.renewalFormData?.praposedData?.businessExperience;
    const fertilizersQuantity = applicationData?.renewalData?.renewalFormData?.praposedData?.fertilizersQuantity;
    const fertilizerPreparationDetails =
        applicationData?.renewalData?.renewalFormData?.praposedData?.fertilizerPreparationDetails;
    const fertilizerYearlyUsages = applicationData?.renewalData?.renewalFormData?.praposedData?.fertilizerYearlyUsages;
    const certificateRenewalReason = applicationData?.renewalData?.renewalFormData?.praposedData?.certificateRenewalReason;
    const fertilizersMixture = applicationData?.renewalData?.renewalFormData?.praposedData?.fertilizersMixture;

    const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
        praposedData: {
            registrationAuthority: {
                isRegistrationAuthority: registrationAuthority?.isRegistrationAuthority ?? undefined,
                certificate:
                    registrationAuthority?.isRegistrationAuthority &&
                    Array.isArray(registrationAuthority?.certificate) &&
                    registrationAuthority?.certificate.length > 0
                        ? registrationAuthority?.certificate
                        : [],
            },
            businessExperience: {
                isApplicable: businessExperience?.isApplicable ?? undefined,
                experience:
                    businessExperience?.isApplicable &&
                    Array.isArray(businessExperience?.experience) &&
                    businessExperience?.experience.length > 0
                        ? businessExperience?.experience
                        : [],
            },
            fertilizersQuantity: {
                isMentioned: fertilizersQuantity?.isMentioned ?? undefined,
                quantity:
                    fertilizersQuantity?.isMentioned &&
                    Array.isArray(fertilizersQuantity?.quantity) &&
                    fertilizersQuantity?.quantity.length > 0
                        ? fertilizersQuantity?.quantity
                        : [],
            },
            fertilizerPreparationDetails: {
                isApplicable: fertilizerPreparationDetails?.isApplicable ?? undefined,
                fertilizerPreparationDetails:
                    fertilizerPreparationDetails?.isApplicable &&
                    Array.isArray(fertilizerPreparationDetails?.fertilizerPreparationDetails) &&
                    fertilizerPreparationDetails?.fertilizerPreparationDetails.length > 0
                        ? fertilizerPreparationDetails?.fertilizerPreparationDetails
                        : [],
            },
            fertilizerYearlyUsages: {
                isApplicable: fertilizerYearlyUsages?.isApplicable ?? undefined,
                fertilizerYearlyUsages:
                    fertilizerYearlyUsages?.isApplicable &&
                    Array.isArray(fertilizerYearlyUsages?.fertilizerYearlyUsages) &&
                    fertilizerYearlyUsages?.fertilizerYearlyUsages.length > 0
                        ? fertilizerYearlyUsages?.fertilizerYearlyUsages
                        : [],
            },
            certificateRenewalReason: {
                isApplicable: certificateRenewalReason?.isApplicable ?? undefined,
                reason:
                    certificateRenewalReason?.isApplicable && certificateRenewalReason?.reason
                        ? certificateRenewalReason?.reason
                        : '',
            },
            fertilizersMixture: {
                isApplicable: fertilizersMixture?.isApplicable ?? undefined,
                name: fertilizersMixture?.name ?? '',
                addressOfPerson:
                    fertilizersMixture?.isApplicable &&
                    Array.isArray(fertilizersMixture?.addressOfPerson) &&
                    fertilizersMixture?.addressOfPerson.length > 0
                        ? fertilizersMixture?.addressOfPerson
                        : [],
            },
        },
    };

    const form = useForm({
        resolver: zodResolver(renewalStepFiveSchema as any),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        watch,
        setValue,
    } = form;

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [
        applicationData,
        registrationAuthority,
        businessExperience,
        fertilizersQuantity,
        fertilizerPreparationDetails,
        fertilizerYearlyUsages,
        certificateRenewalReason,
        fertilizersMixture,
        reset,
    ]);

    const certificates = watch('praposedData.registrationAuthority.certificate') || [];
    const lastCertificate = certificates[certificates.length - 1] || {};
    const isLastRegisterAuthority =
        !!lastCertificate.state?.trim() &&
        !!lastCertificate.resgistringAuthority?.trim() &&
        !!lastCertificate.typeOfLicense?.trim() &&
        !!lastCertificate.licenseNumber?.trim() &&
        !!lastCertificate.firmDetails?.trim() &&
        !!lastCertificate.productDetails?.trim() &&
        Array.isArray(lastCertificate.sourceCertificate) &&
        lastCertificate.sourceCertificate.length > 0;

    const businessExperiences = watch('praposedData.businessExperience.experience') || [];
    const lastBusinessExperienceIndex = businessExperiences.length - 1;
    const lastBusinessExperienceEntry = businessExperiences[lastBusinessExperienceIndex] || {};
    const isLastBusinessExperienceEntryValid =
        lastBusinessExperienceEntry.fertiliserCategory?.trim() &&
        lastBusinessExperienceEntry.yearsOfExperience?.trim();

    const fertilizerQuantities = watch('praposedData.fertilizersQuantity.quantity') || [];
    const lastFertilizerQuantityIndex = fertilizerQuantities.length - 1;
    const lastFertilizerQuantityEntry = fertilizerQuantities[lastFertilizerQuantityIndex] || {};
    const isLastFertilizerQuantityEntryValid =
        lastFertilizerQuantityEntry.fertiliserCategory?.trim() &&
        lastFertilizerQuantityEntry.quantity?.trim() &&
        lastFertilizerQuantityEntry.units?.trim();

    const fertilizerPreparationEntries = watch('praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails') || [];
    const lastPreparationIndex = fertilizerPreparationEntries.length - 1;
    const lastPreparationEntry = fertilizerPreparationEntries[lastPreparationIndex] || {};
    const isLastFertilizerPreparationValid =
        lastPreparationEntry.fertiliserCategory?.trim() &&
        lastPreparationEntry.gradeAndComposition &&
        lastPreparationEntry.year?.toString().trim();

    const fertilizerYearlyUsagess = watch('praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages') || [];
    const lastIndex = fertilizerYearlyUsagess.length - 1;
    const lastUsage = fertilizerYearlyUsagess[lastIndex] || {};
    const isLastFertilizerYearlyUsageValid =
        lastUsage.fertiliserCategory?.trim() &&
        lastUsage.gradeAndComposition &&
        lastUsage.quantity?.toString().trim() &&
        lastUsage.units?.trim() &&
        lastUsage.year?.toString().trim();

    const isRegistrationAuthority = watch('praposedData.registrationAuthority.isRegistrationAuthority');
    const isBusinessExperience = watch('praposedData.businessExperience.isApplicable');
    const isFertilizersQuantity = watch('praposedData.fertilizersQuantity.isMentioned');
    const isFertilizerPreparationDetails = watch('praposedData.fertilizerPreparationDetails.isApplicable');
    const isFertilizerYearlyUsages = watch('praposedData.fertilizerYearlyUsages.isApplicable');
    const isCertificateRenewalReason = watch('praposedData.certificateRenewalReason.isApplicable');
    const isFertilizersMixture = watch('praposedData.fertilizersMixture.isApplicable');

    useEffect(() => {
        if (!isRegistrationAuthority) {
            form.resetField('praposedData.registrationAuthority.certificate', {
                defaultValue: [],
            });
        }
    }, [isRegistrationAuthority, setValue]);

    useEffect(() => {
        if (!isBusinessExperience) {
            setValue('praposedData.businessExperience.experience', undefined, {
                shouldValidate: true,
            });
        }
    }, [isBusinessExperience, setValue]);
    useEffect(() => {
        if (!isFertilizersQuantity) {
            setValue('praposedData.fertilizersQuantity.quantity', undefined, {
                shouldValidate: true,
            });
        }
    }, [isFertilizersQuantity, setValue]);
    useEffect(() => {
        if (!isFertilizerPreparationDetails) {
            setValue('praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails', [], {
                shouldValidate: true,
            });
        }
    }, [isFertilizerPreparationDetails, setValue]);
    useEffect(() => {
        if (!isFertilizerYearlyUsages) {
            setValue('praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages', [], {
                shouldValidate: true,
            });
        }
    }, [isFertilizerYearlyUsages, setValue]);
    useEffect(() => {
        if (!isCertificateRenewalReason) {
            setValue('praposedData.certificateRenewalReason.reason', '', {
                shouldValidate: true,
            });
        }
    }, [isCertificateRenewalReason, setValue]);

    useEffect(() => {
        if (!isFertilizersMixture) {
            setValue('praposedData.fertilizersMixture.name', '', {
                shouldValidate: true,
            });
            form.resetField('praposedData.fertilizersMixture.addressOfPerson', {
                defaultValue: [],
            });
        }
    }, [isFertilizersMixture, setValue]);

    const onSubmit = (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => {
        setPendingData(data);
        setShowChallanAlert(true);
    };

    const fertilizerLabelMapping: Record<string, string> = {
        NPK_GRANULATED_MIXTURE: 'NPK Granulated Mixture',
        AP_MICRO_NUTRIENTS: 'AP mixtures of micronutrients',
        ASSAM_STATE_GRADES: 'Assam State Grades',
        BIHAR_STATE_GRADES: 'Bihar State Grades',
        CHHATTISGARH_STATE_GRADES: 'Chhattisgarh State Grades',
        DELHI_SATE_GRADES: 'Delhi State Grades',
        GUJARAT_STATE_GRADES: 'Gujarat State Grades',
        HARYANA_STATE_GRADES: 'Haryana State Grades',
        HIMACHAL_PRADESH_STATE_GRADES: 'Himachal Pradesh State Grades',
        JHARKHAND_STATE_GRADES: 'Jharkhand State Grades',
        KARNATAKA_STATE_GRADES: 'Karnataka State Grades',
        MADHTA_PRADESH_STATE_GRADES: 'Madhya Pradesh State Grades',
        MAHARASHTRA_STATE_GRADES: 'Maharashtra State Grades',
        ORRISHA_STATE_GRADES: 'Orissa State Grades',
        PUNJAB_STATE_GRADES: 'Punjab State Grades',
        RAJASTHAN_STATE_GRADES: 'Rajasthan State Grades',
        TAMIL_NADU_STATE_GRADES: 'Tamil Nadu State Grades',
        UTTAR_PRADESH_STATE_GRADES: 'Uttar Pradesh State Grades',
        WEST_BENGAL_STATE_GRADES: 'West Bengal State Grades',
        TELANGANA_STATE_GRADES: 'Telangana State Grades',
    };

    const mapEnumTooptions = (enumObj: Record<string, string>, labelMapping: Record<string, string> = {}) => {
        return Object.entries(enumObj)
            .map(([key, value]) => ({
                label: labelMapping[key] || value,
                value: key,
            }))
            .filter((item) => item.value !== 'ALL');
    };

    const fertilizerDropdownOptions: { label: string; value: string }[] = [
        ...mapEnumTooptions(StepFiveFLicenseEnums, fertilizerLabelMapping),
    ];

    const dropDownNumbersList: { label: string; value: string }[] = Array.from({ length: 11 }, (_, i) => ({
        label: `${i + 1}`,
        value: `${i + 1}`,
    }));

    const getPreperationGradeOptions = (index: number): { label: string; value: string }[] => {
        const selected = watch(
            `praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`
        );

        if (!selected) return [];

        const gradeOptionsMap = buildGradeOptionsMap(selected as ImportProductsCategory);

        return Object.values(gradeOptionsMap).flat();
    };

    const getUsageGradeOptions = (index: number): { label: string; value: string }[] => {
        const selected = watch(`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`);

        if (!selected) return [];

        const gradeOptionsMap = buildGradeOptionsMap(selected as ImportProductsCategory);

        return Object.values(gradeOptionsMap).flat();
    };

    const onErrors = (errors: unknown) => {
        console.log('errors in stepfive renewal', errors);
    };

    return (
        <FormProvider {...form}>
            <CommonDialog
                open={showChallanAlert}
                onClose={() => setShowChallanAlert(false)}
                titleTop="Click to pay the challan of"
                titleBottom={isLateFee === true ? 'Rs.14,000/-' : 'Rs.12,000/-'}
                imageSrc="/api/image?name=challan.svg"
                imageAlt="Pay Challan"
                buttonText="Pay challan now"
                onButtonClick={() => {
                    if (pendingData) {
                        onNext(pendingData);
                    }
                    setShowChallanAlert(false);
                    setPendingData(null);
                }}
            />
            <div>
                <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                    Additional details <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Full particulars of any other certificate of manufacture, if any, issued by any other Registration authority
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>

            <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                <div className="flex mb-5 mt-5 justify-start">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.registrationAuthority.isRegistrationAuthority"
                        options={[
                            { label: 'Yes', value: true },
                            { label: 'No', value: false },
                        ]}
                    />
                </div>

                {isRegistrationAuthority && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.registrationAuthority.certificate"
                            defaultValue={{
                                slNo: '',
                                firmName: '',
                                firmAddress: '',
                                licenseNumber: '',
                                expiryDate: '',
                                cropKind: '',
                                sourceCertificate: [],
                            }}
                            addButton={<span className="text-white">+ Add Certificate</span>}
                            disable={!isLastRegisterAuthority}
                            title="Source Certificate"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Certificate {index + 1}
                                    </Text>
                                    <FertilizerCertificateForm
                                        form={form}
                                        applicationData={applicationData}
                                        namePrefix={`praposedData.registrationAuthority.certificate.${index}`}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-10">
                        How long does has the applicant been carrying on the business of preparing Physical/ Granulated mixture of
                        fertilizers/ Organic fertilizer/ Bio fertilizers/ Mixture of micro nutrient fertilizers?
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.businessExperience.isApplicable"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'Not Applicable', value: false },
                        ]}
                    />
                </div>
                {isBusinessExperience && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.businessExperience.experience"
                            defaultValue={{
                                fertiliserCategory: '',
                                yearsOfExperience: '',
                                monthOfExperience: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer type</span>}
                            disable={!isLastBusinessExperienceEntryValid}
                            title="fertilizer Category"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Fertilizer Category {index + 1}
                                    </Text>
                                    <div className="grid grid-cols-4 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.businessExperience.experience.${index}.fertiliserCategory`}
                                            label="fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Fertiliser Category"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`praposedData.businessExperience.experience.${index}.yearsOfExperience`}
                                            type="number"
                                            label="Years of experience"
                                            placeholder="years of experience"
                                        />

                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.businessExperience.experience.${index}.monthOfExperience`}
                                            label="Month of experience"
                                            items={dropDownNumbersList}
                                            placeholder="Month of experience"
                                        />
                                    </div>
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}
                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5">
                        Quantities of each Physical/ Granulated mixture of fertilizers/ Mixture of micro nutrient fertilizers/
                        Organic fertilizers/ Bio fertilizers (in tons) in my/our possession on the date of the application & held
                        at different addresses noted against each
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.fertilizersQuantity.isMentioned"
                        options={[
                            { label: 'Mentioned', value: true },
                            { label: 'None', value: false },
                        ]}
                    />
                </div>
                {isFertilizersQuantity && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.fertilizersQuantity.quantity"
                            defaultValue={{
                                fertiliserCategory: '',
                                quantity: '',
                                units: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer Category</span>}
                            disable={!isLastFertilizerQuantityEntryValid}
                            title="fertilizer Category"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Fertilizer Category {index + 1}
                                    </Text>
                                    <div className="grid grid-cols-4 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizersQuantity.quantity.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`praposedData.fertilizersQuantity.quantity.${index}.quantity`}
                                            type="number"
                                            label="Quantity"
                                            placeholder="Enter quantity"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizersQuantity.quantity.${index}.units`}
                                            label="Units"
                                            items={[
                                                { label: 'Metric tonnes', value: 'tons' },
                                                { label: 'Kilograms', value: 'kg' },
                                                { label: 'Quintas', value: 'quintas' },
                                                { label: 'Litres', value: 'litres' },
                                            ]}
                                            placeholder="Select Units"
                                        />
                                    </div>
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5">
                        If the applicant has been carrying on the business of preparing Physical/ Granulated mixture of
                        fertilizers/ Mixture of micro nutrient fertilizers/ Organic fertilizers/ Bio fertilizers, give all
                        particulars of such mixtures handled, the period and place(s) at which the mixture of fertilizers was done
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.fertilizerPreparationDetails.isApplicable"
                        options={[
                            { label: 'Done', value: true },
                            { label: 'Not yet', value: false },
                        ]}
                    />
                </div>
                {isFertilizerPreparationDetails && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails"
                            defaultValue={{
                                fertiliserCategory: '',
                                gradeAndComposition: '',
                                year: '',
                                // place: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer Category</span>}
                            disable={!isLastFertilizerPreparationValid}
                            title="fertilizer Category"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">
                                        Fertilizer Category {index + 1}
                                    </Text>
                                    <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`}
                                            items={getPreperationGradeOptions(index)}
                                            label="Grade and Composition"
                                            placeholder="Enter grade and composition"
                                        />

                                        <OlmsFormInput
                                            control={control}
                                            name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.year`}
                                            type="number"
                                            label="Year"
                                            placeholder="Enter year"
                                        />

                                        {/* <OlmsFormInput
                                            control={control}
                                            name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.place`}
                                            type="text"
                                            label="Place"
                                            placeholder="Enter place"
                                        /> */}
                                    </div>
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5">
                        Also give the quantities of Physical/ Granulated mixture of fertilizers/ Mixture of micro nutrient
                        fertilizers/ Organic fertilizers/ Bio fertilizers handled during the past calendar year
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.fertilizerYearlyUsages.isApplicable"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'Not Applicable', value: false },
                        ]}
                    />
                </div>
                {isFertilizerYearlyUsages && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages"
                            defaultValue={{
                                fertiliserCategory: '',
                                gradeAndComposition: '',
                                quantity: '',
                                units: '',
                                year: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer Category</span>}
                            disable={!isLastFertilizerYearlyUsageValid}
                            title="fertilizer Category"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">Mixture {index + 1}</Text>
                                    <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />

                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`}
                                            items={getUsageGradeOptions(index)}
                                            label="Grade and Composition"
                                            placeholder="Enter grade and composition"
                                        />

                                        <OlmsFormInput
                                            control={control}
                                            name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.quantity`}
                                            type="number"
                                            label="Quantity"
                                            placeholder="Enter quantity"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.units`}
                                            label="Units"
                                            items={[
                                                { label: 'Metric tonnes', value: 'tons' },
                                                { label: 'Kilograms', value: 'kg' },
                                                { label: 'Quintas', value: 'quintas' },
                                                { label: 'Litres', value: 'litres' },
                                            ]}
                                            placeholder="Select Units"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.year`}
                                            type="text"
                                            label="year"
                                            placeholder="Enter year"
                                        />
                                    </div>
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5">
                        If the application is for renewal, indicate briefly why the original certificate could not be acted on
                        within the period of its validity
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.certificateRenewalReason.isApplicable"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'Not Applicable', value: false },
                        ]}
                    />
                </div>
                {isCertificateRenewalReason && (
                    <OlmsFormTextarea control={control} name="praposedData.certificateRenewalReason.reason" label="Description" />
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5">
                        In case of special mixture of fertilisers, Name and address of the person requiring the special mixture of
                        fertiliser
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>

                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="praposedData.fertilizersMixture.isApplicable"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'Not Applicable', value: false },
                        ]}
                    />
                </div>

                {isFertilizersMixture && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <OlmsFormInput
                            control={control}
                            name={`praposedData.fertilizersMixture.name`}
                            label="Name of the person"
                            placeholder="Name of the person"
                        />

                        <div className="mt-4 mb-4"></div>

                        <AddressComponents
                            control={control}
                            namePrefix={`praposedData.fertilizersMixture.addressOfPerson.${0}`}
                            isGeolocation={false}
                            isState={true}
                            isStateDisabled={true}
                        />
                    </div>
                )}

                <div className="mb-52 flex justify-between">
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
                            backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
                        }}
                    >
                        <span className="flex-grow text-center">Pay challan</span>
                        <ChevronRight style={{ width: '30px', height: '30px' }} />
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
}
