import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { FertilizerCertificateForm } from '../../FertilizerCertificateForm';
import { CommonDialog } from '../CommonDialog';
import { StepFiveFLicenseEnums } from '@/sharedutilities/enum/fertilizers';
import { buildGradeOptionsMap } from '../buildGradeOptionsMap';

import { ImportProductsCategory } from '@/sharedutilities/enum/fertilizers';
import { RegistrationAuthoritySchema1 } from '@/sharedvalidation/schemas';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import AddressComponents from '@/components/addressFields';
export function FertilizerStepFive({
    onNext,
    onPrevious,
    applicationData,
    isFertilizerMapping,
}: {
    onNext: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
    isFertilizerMapping?: boolean;
}) {
    const [showChallanAlert, setShowChallanAlert] = useState(false);
    const [pendingData, setPendingData] = useState<Partial<FertilizersManufacturingFLicenseFormData> | null>(null);

    const registrationAuthority =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.registrationAuthority || {};
    const businessExperience = (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.businessExperience || {};
    const fertilizersQuantity =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersQuantity || {};
    const fertilizerPreparationDetails =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerPreparationDetails || {};
    const fertilizerYearlyUsages =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerYearlyUsages || {};
    const certificateRenewalReason =
        (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.certificateRenewalReason || {};

    const fertilizersMixture = (applicationData?.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersMixture || {};

    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
        registrationAuthority: {
            isRegistrationAuthority: registrationAuthority.isRegistrationAuthority ?? undefined,
            certificate:
                registrationAuthority.isRegistrationAuthority &&
                Array.isArray(registrationAuthority.certificate) &&
                registrationAuthority.certificate.length > 0
                    ? registrationAuthority.certificate
                    : [],
        },
        businessExperience: {
            isApplicable: businessExperience.isApplicable ?? undefined,
            experience:
                businessExperience.isApplicable &&
                Array.isArray(businessExperience.experience) &&
                businessExperience.experience.length > 0
                    ? businessExperience.experience
                    : [],
        },
        fertilizersQuantity: {
            isMentioned: fertilizersQuantity.isMentioned ?? undefined,
            quantity:
                fertilizersQuantity.isMentioned &&
                Array.isArray(fertilizersQuantity.quantity) &&
                fertilizersQuantity.quantity.length > 0
                    ? fertilizersQuantity.quantity
                    : [],
        },
        fertilizerPreparationDetails: {
            isApplicable: fertilizerPreparationDetails.isApplicable ?? undefined,
            fertilizerPreparationDetails:
                fertilizerPreparationDetails.isApplicable &&
                Array.isArray(fertilizerPreparationDetails.fertilizerPreparationDetails) &&
                fertilizerPreparationDetails.fertilizerPreparationDetails.length > 0
                    ? fertilizerPreparationDetails.fertilizerPreparationDetails
                    : [],
        },
        fertilizerYearlyUsages: {
            isApplicable: fertilizerYearlyUsages.isApplicable ?? undefined,
            fertilizerYearlyUsages:
                fertilizerYearlyUsages.isApplicable &&
                Array.isArray(fertilizerYearlyUsages.fertilizerYearlyUsages) &&
                fertilizerYearlyUsages.fertilizerYearlyUsages.length > 0
                    ? fertilizerYearlyUsages.fertilizerYearlyUsages
                    : [],
        },
        certificateRenewalReason: {
            isApplicable: certificateRenewalReason.isApplicable ?? undefined,
            reason:
                certificateRenewalReason.isApplicable && certificateRenewalReason.reason ? certificateRenewalReason.reason : '',
        },
        fertilizersMixture: {
            isApplicable: fertilizersMixture.isApplicable ?? undefined,
            name: fertilizersMixture.name ?? '',
            addressOfPerson:
                fertilizersMixture.isApplicable &&
                Array.isArray(fertilizersMixture.addressOfPerson) &&
                fertilizersMixture.addressOfPerson.length > 0
                    ? fertilizersMixture.addressOfPerson
                    : [],
        },
    };

    const form = useForm({
        resolver: zodResolver(RegistrationAuthoritySchema1),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        control,
        handleSubmit,
        formState,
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
        registrationAuthority,
        businessExperience,
        fertilizersQuantity,
        fertilizerPreparationDetails,
        fertilizerYearlyUsages,
        certificateRenewalReason,
        fertilizersMixture,
        reset,
    ]);

    const certificates = watch('registrationAuthority.certificate') || [];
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

    const businessExperiences = watch('businessExperience.experience') || [];
    const lastBusinessExperienceIndex = businessExperiences.length - 1;
    const lastBusinessExperienceEntry = businessExperiences[lastBusinessExperienceIndex] || {};
    const isLastBusinessExperienceEntryValid =
        lastBusinessExperienceEntry.fertiliserCategory?.trim() &&
        lastBusinessExperienceEntry.yearsOfExperience?.trim();

    const fertilizerQuantities = watch('fertilizersQuantity.quantity') || [];
    const lastFertilizerQuantityIndex = fertilizerQuantities.length - 1;
    const lastFertilizerQuantityEntry = fertilizerQuantities[lastFertilizerQuantityIndex] || {};
    const isLastFertilizerQuantityEntryValid =
        lastFertilizerQuantityEntry.fertiliserCategory?.trim() &&
        lastFertilizerQuantityEntry.quantity?.trim() &&
        lastFertilizerQuantityEntry.units?.trim();

    const fertilizerPreparationEntries = watch('fertilizerPreparationDetails.fertilizerPreparationDetails') || [];
    const lastPreparationIndex = fertilizerPreparationEntries.length - 1;
    const lastPreparationEntry = fertilizerPreparationEntries[lastPreparationIndex] || {};
    const isLastFertilizerPreparationValid =
        lastPreparationEntry.fertiliserCategory?.trim() &&
        lastPreparationEntry.gradeAndComposition &&
        lastPreparationEntry.year?.toString().trim();

    const fertilizerYearlyUsagess = watch('fertilizerYearlyUsages.fertilizerYearlyUsages') || [];
    const lastIndex = fertilizerYearlyUsagess.length - 1;
    const lastUsage = fertilizerYearlyUsagess[lastIndex] || {};
    const isLastFertilizerYearlyUsageValid =
        lastUsage.fertiliserCategory?.trim() &&
        lastUsage.gradeAndComposition &&
        lastUsage.quantity?.toString().trim() &&
        lastUsage.units?.trim() &&
        lastUsage.year?.toString().trim();

    const isRegistrationAuthority = watch('registrationAuthority.isRegistrationAuthority');
    const isBusinessExperience = watch('businessExperience.isApplicable');
    const isFertilizersQuantity = watch('fertilizersQuantity.isMentioned');
    const isFertilizerPreparationDetails = watch('fertilizerPreparationDetails.isApplicable');
    const isFertilizerYearlyUsages = watch('fertilizerYearlyUsages.isApplicable');
    const isCertificateRenewalReason = watch('certificateRenewalReason.isApplicable');
    const isFertilizersMixture = watch('fertilizersMixture.isApplicable');

    useEffect(() => {
        if (!isRegistrationAuthority) {
            form.resetField('registrationAuthority.certificate', {
                defaultValue: [],
            });
        }
    }, [isRegistrationAuthority, setValue]);
    useEffect(() => {
        if (!isBusinessExperience) {
            setValue('businessExperience.experience', undefined, {
                shouldValidate: true,
            });
        }
    }, [isBusinessExperience, setValue]);
    useEffect(() => {
        if (!isFertilizersQuantity) {
            setValue('fertilizersQuantity.quantity', undefined, {
                shouldValidate: true,
            });
        }
    }, [isFertilizersQuantity, setValue]);
    useEffect(() => {
        if (!isFertilizerPreparationDetails) {
            setValue('fertilizerPreparationDetails.fertilizerPreparationDetails', [], {
                shouldValidate: true,
            });
        }
    }, [isFertilizerPreparationDetails, setValue]);
    useEffect(() => {
        if (!isFertilizerYearlyUsages) {
            setValue('fertilizerYearlyUsages.fertilizerYearlyUsages', [], {
                shouldValidate: true,
            });
        }
    }, [isFertilizerYearlyUsages, setValue]);
    useEffect(() => {
        if (!isCertificateRenewalReason) {
            setValue('certificateRenewalReason.reason', '', {
                shouldValidate: true,
            });
        }
    }, [isCertificateRenewalReason, setValue]);
    useEffect(() => {
        if (!isFertilizersMixture) {
            setValue('fertilizersMixture.name', '', {
                shouldValidate: true,
            });
            form.resetField('fertilizersMixture.addressOfPerson', {
                defaultValue: [],
            });
        }
    }, [isFertilizersMixture, setValue]);

    const onSubmit = (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        if (isFertilizerMapping) {
            onNext(data);
        } else {
            setPendingData(data);
            setShowChallanAlert(true);
        }
    };

    const handleErrors = (errors: unknown) => {
        console.log(errors);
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

    const getPreperationGradeOptions = (index: number): { label: string; value: string }[] => {
        const selected = watch(`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`);

        if (!selected) return [];

        const gradeOptionsMap = buildGradeOptionsMap(selected);

        return Object.values(gradeOptionsMap).flat();
    };

    const getUsageGradeOptions = (index: number): { label: string; value: string }[] => {
        const selected = watch(`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`);

        if (!selected) return [];

        const gradeOptionsMap = buildGradeOptionsMap(selected as ImportProductsCategory);

        return Object.values(gradeOptionsMap).flat();
    };

    const dropDownNumbersList: { label: string; value: string }[] = Array.from({ length: 11 }, (_, i) => ({
        label: `${i + 1}`,
        value: `${i + 1}`,
    }));

    return (
        <FormProvider {...form}>
            <CommonDialog
                open={showChallanAlert}
                onClose={() => setShowChallanAlert(false)}
                titleTop="Click to pay the challan of"
                titleBottom="Rs.12,000/-"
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
                <Text className="text-2xl font-semibold text-olms-black mt-10">
                    Full particulars of any other certificate of manufacture, if any, issued by any other Registration authority
                    <span className="text-olms-secondary-red"> *</span>
                </Text>
            </div>

            <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                <div className="flex mb-5 mt-5 justify-start">
                    <OlmsRadioField
                        control={control}
                        name="registrationAuthority.isRegistrationAuthority"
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
                            name="registrationAuthority.certificate"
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
                                        applicationData={applicationData as FertilizersManufacturingFLicenseApplication}
                                        namePrefix={`registrationAuthority.certificate.${index}`}
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                )}

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-10">
                        How long does has the applicant been carrying on the business of preparing Physical/ Granulated mixture of
                        fertilizers/ Organic fertilizer/ Bio fertilizers/ Mixture of micro nutrient fertilizers
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="businessExperience.isApplicable"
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
                            name="businessExperience.experience"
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
                                            name={`businessExperience.experience.${index}.fertiliserCategory`}
                                            label="fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Fertiliser Category"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`businessExperience.experience.${index}.yearsOfExperience`}
                                            type="number"
                                            label="Years of experience"
                                            placeholder="years of experience"
                                        />

                                        <OlmsDropdownField
                                            control={control}
                                            name={`businessExperience.experience.${index}.monthOfExperience`}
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
                        name="fertilizersQuantity.isMentioned"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'None', value: false },
                        ]}
                    />
                </div>
                {isFertilizersQuantity && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="fertilizersQuantity.quantity"
                            defaultValue={{
                                fertiliserCategory: '',
                                quantity: '',
                                units: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer type</span>}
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
                                            name={`fertilizersQuantity.quantity.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`fertilizersQuantity.quantity.${index}.quantity`}
                                            type="number"
                                            label="Quantity"
                                            placeholder="Enter quantity"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`fertilizersQuantity.quantity.${index}.units`}
                                            label="Units"
                                            items={[
                                                { label: 'Metric Tonnes', value: 'tons' },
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
                        name="fertilizerPreparationDetails.isApplicable"
                        options={[
                            { label: 'Done', value: true },
                            { label: 'Not Yet', value: false },
                        ]}
                    />
                </div>
                {isFertilizerPreparationDetails && (
                    <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                        <DynamicArrayInput
                            form={form}
                            name="fertilizerPreparationDetails.fertilizerPreparationDetails"
                            defaultValue={{
                                fertiliserCategory: '',
                                gradeAndComposition: '',
                                year: '',
                                // place: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer type</span>}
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
                                            name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`}
                                            items={getPreperationGradeOptions(index)}
                                            label="Grade and Composition"
                                            placeholder="Enter grade and composition"
                                        />

                                        <OlmsFormInput
                                            control={control}
                                            name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.year`}
                                            type="number"
                                            label="Year"
                                            placeholder="Enter year"
                                        />

                                        {/* <OlmsFormInput
                                            control={control}
                                            name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.place`}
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
                        Also give the quantities of Physical/Granulated mixture of fertilizers/ Mixture of micro nutrient
                        fertilizers/ Organic fertilizers/ Bio fertilizers handled during the past calendar year
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>
                <div className="mt-4 mb-10">
                    <OlmsRadioField
                        control={control}
                        name="fertilizerYearlyUsages.isApplicable"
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
                            name="fertilizerYearlyUsages.fertilizerYearlyUsages"
                            defaultValue={{
                                fertiliserCategory: '',
                                gradeAndComposition: '',
                                quantity: '',
                                units: '',
                                year: '',
                            }}
                            addButton={<span className="text-white">+ Add Fertilizer type</span>}
                            disable={!isLastFertilizerYearlyUsageValid}
                            title="fertilizer Category"
                        >
                            {(index: number) => (
                                <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                                    <Text className="text-md mb-4 text-left font-semibold text-black">Mixture {index + 1}</Text>
                                    <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`}
                                            label="Fertiliser Category"
                                            items={fertilizerDropdownOptions}
                                            placeholder="Select Fertiliser Category"
                                        />

                                        <OlmsDropdownField
                                            control={control}
                                            name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`}
                                            items={getUsageGradeOptions(index)}
                                            label="Grade and Composition"
                                            placeholder="Enter grade and composition"
                                        />

                                        <OlmsFormInput
                                            control={control}
                                            name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.quantity`}
                                            type="number"
                                            label="Quantity"
                                            placeholder="Enter quantity"
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.units`}
                                            label="Units"
                                            items={[
                                                { label: 'Metric Tonnes', value: 'tons' },
                                                { label: 'Kilograms', value: 'kg' },
                                                { label: 'Quintas', value: 'quintas' },
                                                { label: 'Litres', value: 'litres' },
                                            ]}
                                            placeholder="Select Units"
                                        />
                                        <OlmsFormInput
                                            control={control}
                                            name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.year`}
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
                        name="certificateRenewalReason.isApplicable"
                        options={[
                            { label: 'Applicable', value: true },
                            { label: 'Not Applicable', value: false },
                        ]}
                    />
                </div>
                {isCertificateRenewalReason && (
                    <OlmsFormTextarea control={control} name="certificateRenewalReason.reason" label="Description" />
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
                        name="fertilizersMixture.isApplicable"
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
                            name={`fertilizersMixture.name`}
                            label="Name of the person"
                            placeholder="Name of the person"
                        />

                        <div className="mt-4 mb-4"></div>

                        <AddressComponents
                            control={control}
                            namePrefix={`fertilizersMixture.addressOfPerson.${0}`}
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
                        <span className="flex-grow text-center">Next</span>
                        <ChevronRight style={{ width: '30px', height: '30px' }} />
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
}
