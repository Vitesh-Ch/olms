import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { z } from "zod";
import { Upload, Document } from "../../../../../shared/interfaces/document/document.interface";
import { FertilizersManufacturingFLicenseFormData, NPGradeType, NPKComplexType, NPKGranulatedMixtureFertilizerType, APMicroNutrients, AssamStateGrades, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, DelhiStateGrades, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, KarnatakaStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, OrissaStateGrades, PunjabStateGrades, RajasthanStateGrades, TamilNaduStateGrades, TelanganaStateGrades, UttarPradeshStateGrades, WestBengalStateGrades } from "../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingFLicenseApplication } from "../../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { ManufacturingA2LicenseLabel, StraightMicroNutrientsType, BioFertilizersType, NonEdibleDeOiledCakesType, OrganicFertilizersType, WaterSolubleComplexFertilizersType, WaterSolubleMixtureFertilizersType, StraightNitrogenousFertilizersType, StraightPhosphorousFertilizersType, StraightPotassiumFertilizersType, StraightSulphurFertilizersType, FortifiedFertilizersType, BeneficialElementFertilizersType, CustomizedFertilizersType, ProvisionalFertilizersType, LiquidFertilizersType, NanoFertilizersType, BioStimulantsType, importGradeAndCompositionType } from "../../../../../shared/utilities/enum/a2LicenseEnums";
import { ImportProductsCategory, FLicenseEnums, ManufacturingA2License } from "../../../../../shared/utilities/enum/fertilizers";
import { IndianStates } from "../../../../../shared/utilities/enum/states";
import { Messages } from "../../../../../shared/utilities/messages";
import { DocumentSchemaMobile } from "../../../../../shared/validation/schemas";
import { nameValidation, booleanValidation, addressValidation } from "../../../../../shared/validation/validation-schema";
import { useSeeds } from "../../../../composable/seeds";
import OLMSButton from "../../../../shared/components/OLMSButton";
import OLMSFButton from "../../../../shared/components/OLMSFButton";
import OLMSFertilizerUpload from "../../../../shared/components/OLMSFertizerUpload";
import OLMSInputField from "../../../../shared/components/OLMSInputField";
import { useLoadingSpinner } from "../../../../shared/components/OLMSLoading";
import OLMSMultiSelectField from "../../../../shared/components/OLMSMultiSelectField";
import OLMSRadioGroup from "../../../../shared/components/OLMSRadioGroup";
import OLMSSelectField from "../../../../shared/components/OLMSSelectField";
import { theme } from "../../../../theme/core";
import { mapEnumTooptions } from "../../../../fertilizers/steps/StepFive";
import { FertilizerManufacturingFLicenseRenewalFormData } from "../../../../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface";
import { Form } from "../../../../../shared/interfaces/license/myLicense.interface";
import { Address } from "../../../../../shared/interfaces/address/address.interface";
import OLMSAddressField from "../../../../shared/components/OLMSAddressField";
import { FertilizersSubcategory } from "../../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface";
import { findAllFertilizersCategories, findAllOtherSubcategories, getGradesBySubCategoryId } from "../../../../composable/fertilizers";
import { showErrorToast } from "../../../../shared/utilities/toasts";


interface Step {
    Application: FertilizersManufacturingFLicenseApplication,
    nextStep: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
    prevStep: () => void;
    license: Form;
}






const isWithInGracePeriod = (validity: Date | undefined) => {
    if (!validity) return false;

    const validityDate = new Date(validity);
    const gracePeriodEnd = new Date(validityDate);
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 30);

    const today = new Date();
    console.log("grace period: ", today <= gracePeriodEnd)
    return today <= gracePeriodEnd;
}


const StepFive: React.FC<Step> = ({ Application, nextStep, prevStep, license }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();
    const registrationData = Application?.renewalData?.renewalFormData?.praposedData;
    console.log("registrationData: ", registrationData)
    console.log("license: ", license?.validity)

    //API based fetching
    const [allFSubcategories, setAllFSubcategories] = useState<FertilizersSubcategory[]>([]);
    const [otherCategories, setOtherCategories] = useState<FertilizersSubcategory[]>([]);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string, value: string }[]>>({});

    const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
        praposedData: {
            registrationAuthority: {
                isRegistrationAuthority: registrationData?.registrationAuthority?.isRegistrationAuthority ?? undefined,
                certificate: registrationData?.registrationAuthority?.isRegistrationAuthority
                    ? (registrationData?.registrationAuthority?.certificate && registrationData.registrationAuthority?.certificate.length > 0 ? registrationData.registrationAuthority?.certificate :
                        [{
                            state: '',
                            resgistringAuthority: '',
                            typeOfLicense: '',
                            licenseNumber: '',
                            firmDetails: '',
                            productDetails: '',
                            sourceCertificate: [] as Document[],
                        }])
                    : [],

            },
            businessExperience: {
                isApplicable: registrationData?.businessExperience?.isApplicable ?? undefined,
                experience: registrationData?.businessExperience?.isApplicable
                    ? (registrationData?.businessExperience?.experience && registrationData?.businessExperience?.experience.length > 0
                        ?
                        registrationData.businessExperience.experience :
                        [
                            {

                                fertiliserCategory: '' as unknown as ImportProductsCategory,
                                yearsOfExperience: '',
                                monthOfExperience: '',
                            }
                        ]) : []
                ,
            },
            fertilizersQuantity: {
                isMentioned: registrationData?.fertilizersQuantity?.isMentioned ?? undefined,
                quantity: registrationData?.fertilizersQuantity?.isMentioned
                    ? (registrationData?.fertilizersQuantity?.quantity && registrationData?.fertilizersQuantity?.quantity.length > 0
                        ? registrationData.fertilizersQuantity.quantity
                        :
                        [{
                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                            quantity: '',
                            units: '',
                        }]) : []
            },
            fertilizerPreparationDetails: {
                isApplicable: registrationData?.fertilizerPreparationDetails?.isApplicable ?? undefined,
                fertilizerPreparationDetails: registrationData?.fertilizerPreparationDetails?.isApplicable
                    ? (registrationData?.fertilizerPreparationDetails?.fertilizerPreparationDetails && registrationData?.fertilizerPreparationDetails?.fertilizerPreparationDetails.length > 0
                        ? registrationData.fertilizerPreparationDetails.fertilizerPreparationDetails
                        : [
                            {
                                fertiliserCategory: '' as unknown as ImportProductsCategory,
                                gradeAndComposition: [] as importGradeAndCompositionType[],
                                year: '',
                                place: '',
                            },
                        ])
                    : [],
            },
            fertilizerYearlyUsages: {
                isApplicable: registrationData?.fertilizerYearlyUsages?.isApplicable,
                fertilizerYearlyUsages: registrationData?.fertilizerYearlyUsages?.isApplicable
                    ? (registrationData?.fertilizerYearlyUsages.fertilizerYearlyUsages && registrationData.fertilizerYearlyUsages.fertilizerYearlyUsages.length > 0
                        ? registrationData.fertilizerYearlyUsages.fertilizerYearlyUsages
                        : [{
                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                            gradeAndComposition: [] as importGradeAndCompositionType[],
                            quantity: '',
                            year: ''
                        }]
                    ) : []

            },
            certificateRenewalReason: {
                isApplicable: isWithInGracePeriod(license?.validity) ?? registrationData?.certificateRenewalReason?.isApplicable,
                reason: registrationData?.certificateRenewalReason?.isApplicable
                    ? registrationData.certificateRenewalReason?.reason
                    : ''
            },
            fertilizersMixture: {
                isApplicable: registrationData?.fertilizersMixture?.isApplicable,
                name: registrationData?.fertilizersMixture?.name ?? '',
                addressOfPerson: registrationData?.fertilizersMixture?.addressOfPerson ?? [] as Address[]
            }
        }
    }



    const CertificateSchema = z.object({
        state: z
            .string()
            .refine((val) => Object.values(IndianStates).includes(val as IndianStates), {
                message: 'State is Required',
            }),
        resgistringAuthority: nameValidation('Authority'),
        typeOfLicense: nameValidation('Type of license'),
        licenseNumber: nameValidation('Licence number'),
        firmDetails: nameValidation('Firm details'),
        productDetails: nameValidation('Product details'),
        sourceCertificate: z
            .array(DocumentSchemaMobile)
            .min(1, 'At least one source certificate is required').optional(),
    });
    const RegistrationAuthoritySchema = z.object({
        praposedData: z.object({
            registrationAuthority: z
                .object({
                    isRegistrationAuthority: booleanValidation('Authority'),
                    certificate: z.array(CertificateSchema).default([]),
                })
                .refine(
                    (data) => {
                        if (data.isRegistrationAuthority) {
                            return data.certificate && data.certificate.length > 0;
                        }
                        return true;
                    },
                    {
                        path: ['certificate'],
                        message: 'Certificate is required when registration authority is true.',
                    }
                ),
            businessExperience: z.object({
                isApplicable: booleanValidation('Experience'),
                experience: z.array(z.object({
                    fertiliserCategory: nameValidation('Fertiliser Category'),
                    yearsOfExperience: nameValidation('Years'),
                    monthOfExperience: z.coerce
                        .number({ required_error: 'Month is required', invalid_type_error: 'Month must be a number' })
                        .min(1, 'Month must be at least 1')
                        .max(11, 'Month must be less than 12'),
                })).default([]),
            }).refine(
                (data) =>
                    data.isApplicable === false || (data.experience && data.experience.length > 0),
                {
                    path: ['experience'],
                    message: 'Experience details are required if applicable.',
                }
            ),
            fertilizersQuantity: z.object({
                isMentioned: booleanValidation('Quantity'),
                quantity: z
                    .array(
                        z.object({
                            fertiliserCategory: nameValidation('Product name'),
                            quantity: nameValidation('Quantity'),
                            units: nameValidation('Units'),
                        })
                    )
                    .default([]),
            }).refine(
                (data) =>
                    data.isMentioned === false || (data.quantity && data.quantity.length > 0),
                {
                    path: ['quantity'],
                    message: 'Fertilizer quantity details are required if mentioned.',
                }
            ),
            fertilizerPreparationDetails: z.object({
                isApplicable: booleanValidation('Fertilizer preparation details'),
                fertilizerPreparationDetails: z.array(z.object({
                    fertiliserCategory: nameValidation('Category'),
                    gradeAndComposition: z
                        .union([
                            // Case when it's an array of strings (for multi-select)
                            z.array(z.string()).min(1, 'Grade and composition is required'),
                            // Case when it's a single string (for single select)
                            z.string(),
                        ])
                        .transform((val) => (Array.isArray(val) ? val : [val])),
                    year: nameValidation('Year'),
                    place: nameValidation('Place'),
                })).default([]),
            }).refine(
                (data) =>
                    data.isApplicable === false || (data.fertilizerPreparationDetails && data.fertilizerPreparationDetails.length > 0),
                {
                    path: ['fertilizerPreparationDetails'],
                    message: 'Fertilizer preparation details are required if applicable.',
                }
            ),
            fertilizerYearlyUsages: z.object({
                isApplicable: booleanValidation('Yearly usage details'),
                fertilizerYearlyUsages: z.array(z.object({
                    fertiliserCategory: nameValidation('Category'),
                    gradeAndComposition: z
                        .union([
                            // Case when it's an array of strings (for multi-select)
                            z.array(z.string()).min(1, 'Grade and composition is required'),
                            // Case when it's a single string (for single select)
                            z.string(),
                        ])
                        .transform((val) => (Array.isArray(val) ? val : [val])),
                    year: nameValidation('Year'),
                    quantity: nameValidation('Quantity'),
                })).default([]),
            }).refine(
                (data) =>
                    data.isApplicable === false || (data.fertilizerYearlyUsages && data.fertilizerYearlyUsages.length > 0),
                {
                    path: ['fertilizerYearlyUsages'],
                    message: 'Fertilizer Yearly usage is required if applicable.',
                }
            ),//9.ii
            certificateRenewalReason: z.object({
                isApplicable: booleanValidation('Renewal Reason'),
                reason: z.string().optional(),
            }).refine(
                (data) =>
                    data.isApplicable === false || (data.reason && data.reason.length > 0),
                {
                    path: ['reason'],
                    message: 'reason is required if applicable.',

                }
            ),
            fertilizersMixture: z.object({
                isApplicable: z.boolean({
                    required_error: 'This field is required'
                })
            }).and(
                z.discriminatedUnion('isApplicable', [
                    // Case: not applicable → no inner fields required
                    z.object({
                        isApplicable: z.literal(false),
                        name: z.string().optional(),
                        addressOfPerson: z.any().optional(),
                    }),
                    // Case: applicable → enforce name + addressValidation
                    z.object({
                        isApplicable: z.literal(true),
                        name: nameValidation('Fertilizers Mixture Name'),
                        addressOfPerson: addressValidation(false, true, false, true, false, true),
                    }),
                ]))
        })

    });


    const { control,
        watch,
        formState: { errors, isValid },
        handleSubmit,
        setValue,
        getValues,
        reset
    } = useForm({
        resolver: zodResolver(RegistrationAuthoritySchema),
        defaultValues: _defaultValues,
        shouldUnregister: true,
    });

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const fLicenseCategories = await findAllFertilizersCategories(true);
                const manufacturingFLicenseCategory = fLicenseCategories.find((item) => item.name === 'ManufacturingFLicense');
                if (manufacturingFLicenseCategory) {
                    const fCategories = manufacturingFLicenseCategory?.subcategories.map((sub) => ({
                        ...sub,
                        categoryId: manufacturingFLicenseCategory?.id
                    }));
                    setAllFSubcategories(fCategories);

                }
                const otherCategories = await findAllOtherSubcategories();
                setOtherCategories(otherCategories);

            } catch (error) {
                console.error('Error fetching categories:', error);
                showErrorToast('Failed to load fertilizer categories. Please try again.');
            } finally {
                hideLoading();
            }


        }
        fetchCategories();
    }, [])

    //Prefetching grades
    useEffect(() => {
        const preFetch = async () => {
            const prepDetails = (watch(`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails`) || []);
            for (let i = 0; i < prepDetails.length; i++) {
                const detail = prepDetails[i];
                const categoryName = detail?.fertiliserCategory;
                if (!categoryName || subOptionsMap[categoryName]) {
                    continue;
                }
                const allCategories = [...allFSubcategories, ...otherCategories];
                const selectedCategory = allCategories.find((cat) => cat.name === categoryName);
                if (!selectedCategory) {
                    continue;
                }
                try {
                    const grades = await getGradesBySubCategoryId(selectedCategory.id);
                    const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                    setSubOptionsMap(prev => ({ ...prev, [categoryName]: options }))

                } catch { }
            }
            const yearlyDetails = (watch(`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages`) || []);
            for (let i = 0; i < yearlyDetails.length; i++) {
                const detail = yearlyDetails[i];
                const categoryName = detail?.fertiliserCategory;
                if (!categoryName || subOptionsMap[categoryName]) {
                    continue;
                }
                const allCategories = [...allFSubcategories, ...otherCategories];
                const selectedCategory = allCategories.find((cat) => cat.name === categoryName);
                if (!selectedCategory) {
                    continue;
                }
                try {
                    const grades = await getGradesBySubCategoryId(selectedCategory.id);
                    const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                    setSubOptionsMap(prev => ({ ...prev, [categoryName]: options }))
                } catch { }
            }
        }
        if(allFSubcategories.length > 0 || otherCategories.length >0)
        preFetch();
    },[allFSubcategories, otherCategories, watch, subOptionsMap])

const apiFertilizerDropdownOptions = useMemo(()=>{
    const allCategories =[...allFSubcategories, ...otherCategories];;

    return allCategories.map((cat) => ({
        label:cat.name,
        value:cat.name
    }));
},[allFSubcategories, otherCategories])

const currentFertilizerDropdownOptions = (apiFertilizerDropdownOptions.length > 0) ? apiFertilizerDropdownOptions : [];

const handleCategorySelect =async (value : string, index:number , fieldType: 'preparation' | 'yearly') => {
    if(fieldType === 'preparation'){
        (setValue as any)(`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`, value);
        (setValue as any)(`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`, []);
    }else{
        (setValue as any)(`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`, value);
        (setValue as any)(`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`, []);
    }
    const allCategories = [...allFSubcategories, ...otherCategories];
    const selectedCategory = allCategories.find((cat) => cat.name === value);
    if(!selectedCategory) return;
    try{
        const grades = await getGradesBySubCategoryId(selectedCategory.id);
        const options = [{label: 'All', value: 'All'}, ...grades.map((g: any) => ({label: g.label, value: g.key}))];
        setSubOptionsMap((prev) => ({...prev, [value]: options}));
    } catch(e){
        console.warn('Failed to fetch grades for category:', value, e);
    }
}
   


    
console.log(getValues("praposedData.registrationAuthority.certificate"))

const {
    append: appendCertificate,
    remove: removeCertificate,
    fields: certificateFeilds } = useFieldArray({
        control,
        name: 'praposedData.registrationAuthority.certificate'
    })

const {
    append: appendfertiliserCategory,
    remove: removefertiliserCategory,
    fields: fertilizerFeilds
} = useFieldArray({
    control,
    name: 'praposedData.businessExperience.experience'
})

const {
    append: appendPreparationDetails,
    remove: removePreparationDetails,
    fields: PreparationDetailsFeilds
} = useFieldArray({
    control,
    name: 'praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails'
})

const {
    append: appendYearlyDetails,
    remove: removeYearlyDetails,
    fields: yearlyDetailsFeilds
} = useFieldArray({
    control,
    name: 'praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages'
})
const {
    append: appendQuantity,
    remove: removeQuantity,
    fields: quantityFields
} = useFieldArray({
    control,
    name: 'praposedData.fertilizersQuantity.quantity'
})

const hasLicense = watch('praposedData.registrationAuthority.isRegistrationAuthority');
const shouldDisplayForm = hasLicense !== undefined ? hasLicense : registrationData?.registrationAuthority?.isRegistrationAuthority;
const isBussinessExperienceApplicable = watch('praposedData.businessExperience.isApplicable');
const isfertilizersQuantityApplicable = watch('praposedData.fertilizersQuantity.isMentioned');
const fertilizerPreparationDetailsApplicable = watch('praposedData.fertilizerPreparationDetails.isApplicable');
const fertilizersYearlyUsageApplicable = watch('praposedData.fertilizerYearlyUsages.isApplicable');
const isCertificateRenewalReasonApplicable = watch('praposedData.certificateRenewalReason.isApplicable');
const isSpecialMixtureApplicable = watch('praposedData.fertilizersMixture.isApplicable');
useEffect(() => {
    if (registrationData) {
        reset(_defaultValues);
    }
}, [registrationData, reset]);

useEffect(() => {
    if (certificateFeilds.length === 0 && hasLicense)
        appendCertificate({
            state: '',
            resgistringAuthority: '',
            typeOfLicense: '',
            licenseNumber: '',
            firmDetails: '',
            productDetails: '',
            sourceCertificate: [] as Document[]
        })
    if (fertilizerFeilds.length === 0 && isBussinessExperienceApplicable) {
        appendfertiliserCategory({
            fertiliserCategory: '' as unknown as ImportProductsCategory,
            yearsOfExperience: '',
            monthOfExperience: '',
        })
    }
    if (quantityFields.length === 0 && isfertilizersQuantityApplicable) {
        appendQuantity({
            fertiliserCategory: '' as unknown as ImportProductsCategory,
            quantity: '',
            units: '',
        })
    }
    if (PreparationDetailsFeilds.length === 0 && fertilizerPreparationDetailsApplicable) {
        appendPreparationDetails({
            fertiliserCategory: '' as unknown as ImportProductsCategory,
            gradeAndComposition: [] as importGradeAndCompositionType[],
            year: '',
            place: '',
        })
    }
    if (yearlyDetailsFeilds.length === 0 && fertilizersYearlyUsageApplicable) {
        appendYearlyDetails({
            fertiliserCategory: '' as unknown as ImportProductsCategory,
            gradeAndComposition: [] as importGradeAndCompositionType[],
            quantity: '',
            year: ''
        })
    }
    if (isCertificateRenewalReasonApplicable && !getValues('praposedData.certificateRenewalReason.reason')) {
        setValue('praposedData.certificateRenewalReason.reason', '');
    }

}, [hasLicense, certificateFeilds.length, appendCertificate, fertilizerFeilds.length, appendfertiliserCategory,
    isBussinessExperienceApplicable, fertilizerFeilds.length, appendfertiliserCategory,
    isfertilizersQuantityApplicable, quantityFields.length, appendQuantity,
    fertilizerPreparationDetailsApplicable, PreparationDetailsFeilds.length, appendPreparationDetails,
    fertilizersYearlyUsageApplicable, yearlyDetailsFeilds.length, appendYearlyDetails, isCertificateRenewalReasonApplicable,
])


const stateData = Object.entries(IndianStates).map(([key, value]) => ({
    label: key,
    value: value,
}));

const QuantityOptions = [
    { label: 'KG', value: 'KG' },
    { label: 'TON', value: 'TON' },
]

function handlePrevious() {
    prevStep();
}

function submit(data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) {
    nextStep(data)
}
const handleDocumentUpload = async (file: Upload, index: number) => {
    if (!file || !Application?.id) return;

    showLoading();
    try {
        console.log("gone to try ..")
        const res = await fileUpload(Application.id, file);
        console.log("true or falese: ", typeof res === 'object')
        if (res && typeof res === 'object') {

            console.log("gone to if ..")
            const key = Object.keys(res)[0];
            const uploadedDocs = Array.isArray(res[key]) ? res[key] : [res[key]];

            const newDocs = uploadedDocs.map(({ name, id, url }) => ({ name, id, url }));

            const existingDocs = watch(`praposedData.registrationAuthority.certificate.${index}.sourceCertificate`) || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
                (doc, index, self) =>
                    index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
            );

            setValue(`praposedData.registrationAuthority.certificate.${index}.sourceCertificate`, updatedDocs, {
                shouldValidate: true,
            });
            console.log("name..", watch('praposedData.registrationAuthority.certificate'))
        }
    } catch (error) {
        console.error('Upload error:', error);
    } finally {
        hideLoading();
    }
};

const handleremove = async (fileName: string, index: number) => {
    try {
        if (!fileName || !Application?.id) return;
        showLoading();
        const docs = watch(`praposedData.registrationAuthority.certificate.${index}.sourceCertificate`) || [];
        const docToremove = docs.find((doc) => doc.name === fileName);

        const updatedApplication: FertilizersManufacturingFLicenseApplication = {
            ...Application,
            formData: {
                ...Application.formData,
                registrationAuthority: {
                    ...Application?.formData?.registrationAuthority,
                    certificate: Application?.formData?.registrationAuthority?.certificate?.map(
                        (item, i) => {
                            if (i === index) {
                                return {
                                    ...item,
                                    sourceCertificate: docs.reduce((acc: Document[], doc) => {
                                        if (doc.name === fileName) {
                                            return acc;
                                        } else {
                                            return [...acc, doc];
                                        }
                                    }, [] as Document[]),
                                };
                            }
                            return item;
                        },
                    ) || [],
                },
            },
        };
        if (docToremove && Application.id)
            await deleteUploadFile(docToremove.url, Application.id, updatedApplication);

        setValue(
            `praposedData.registrationAuthority.certificate.${index}.sourceCertificate`,
            docs.filter((doc) => doc.name !== fileName),
            {
                shouldValidate: true,
            },
        );
    } catch (error) {
        console.error('remove error:', error);
    } finally {
        hideLoading();
    }
};




const isLastYearlyDetailsValid = (index: number) => {
    const yearlyDetails = watch(`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}`);
    return !!(
        yearlyDetails?.fertiliserCategory?.trim() &&
        yearlyDetails?.gradeAndComposition?.length > 0 &&
        yearlyDetails?.quantity?.trim() &&
        yearlyDetails?.year?.trim()
    )
}
const isLastPreparationDetailsValid = (index: number) => {
    const preparationDetails = watch(`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}`);
    return !!(
        preparationDetails?.fertiliserCategory?.trim() &&
        preparationDetails?.gradeAndComposition?.length > 0 &&
        preparationDetails?.year?.trim() &&
        preparationDetails?.place?.trim()
    )
}
const isLastFertilizerDetailsValid = (index: number) => {
    const fertilizerDetails = watch(`praposedData.businessExperience.experience.${index}`);
    return !!(
        fertilizerDetails?.fertiliserCategory?.trim() &&
        fertilizerDetails?.yearsOfExperience?.trim() &&
        fertilizerDetails?.monthOfExperience?.trim()
    )
}
const isLastQuantityDetailsValid = (index: number) => {
    const quantityDetails = watch(`praposedData.fertilizersQuantity.quantity.${index}`);
    return !!(
        quantityDetails?.fertiliserCategory?.trim() &&
        quantityDetails?.quantity?.trim() &&
        quantityDetails?.units?.trim()
    )
}
const isLastCertificateDetailsValid = (index: number) => {
    const certificateDetails = watch(`praposedData.registrationAuthority.certificate.${index}`);
    return !!(
        certificateDetails?.state?.trim() &&
            certificateDetails?.resgistringAuthority?.trim() &&
            certificateDetails?.typeOfLicense?.trim() &&
            certificateDetails?.licenseNumber?.trim() &&
            certificateDetails?.firmDetails?.trim() &&
            certificateDetails?.productDetails?.trim() &&
            certificateDetails?.sourceCertificate ? certificateDetails.sourceCertificate?.length > 0 : false
    )
}




return (
    <View style={styles.formContainer}>
        <Text style={styles.certificateFeildsheader}>
            Additional details
            <Text style={styles.requiredIcon}>*</Text>
        </Text>

        <OLMSRadioGroup

            control={control}
            name="praposedData.registrationAuthority.isRegistrationAuthority"
            label="Full particulars of any other certificate of manufacture, if any, issued by any other Registration authority"
            trueLabelText="Yes"
            falseLabelText="No"
            rules={{ required: 'Please select Yes or No' }}
        />
        {shouldDisplayForm &&
            <View>
                {certificateFeilds.map((feild, index) => (
                    <View key={feild.id} style={styles.section1} >
                        {certificateFeilds.length > 1 && (
                            <TouchableOpacity onPress={() => removeCertificate(index)} style={styles.closeIcon}>
                                <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                            </TouchableOpacity>
                        )}
                        <Text>Certificate {index + 1}</Text>
                        <OLMSSelectField
                            label="Select State"
                            data={stateData}
                            control={control}
                            name={`praposedData.registrationAuthority.certificate.${index}.state`}
                            errorMessage={errors?.praposedData?.registrationAuthority?.certificate?.[index]?.state?.message}
                        />
                        <OLMSInputField
                            label="Registering authority" name={`praposedData.registrationAuthority.certificate.${index}.resgistringAuthority`} control={control} errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.resgistringAuthority?.message || null}
                        />
                        <OLMSInputField
                            label="Type of license" name={`praposedData.registrationAuthority.certificate.${index}.typeOfLicense`} control={control} errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.typeOfLicense?.message || null}
                        />
                        <OLMSInputField
                            label="License number" name={`praposedData.registrationAuthority.certificate.${index}.licenseNumber`} control={control} errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.licenseNumber?.message || null}
                        />
                        <OLMSInputField
                            label="Firm details" name={`praposedData.registrationAuthority.certificate.${index}.firmDetails`} control={control} errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.firmDetails?.message || null}
                        />
                        <OLMSInputField
                            label="Product details" name={`praposedData.registrationAuthority.certificate.${index}.productDetails`} control={control} errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.productDetails?.message || null}
                        />
                        <OLMSFertilizerUpload
                            control={control}
                            name={`praposedData.registrationAuthority.certificate.${index}.sourceCertificate`}
                            text={'Upload Certificate'}
                            label="sourceCertificate"
                            handleSelectFile={(upload) => handleDocumentUpload(upload, index)}
                            handleRemoveFile={(name) => handleremove(name, index)}
                            errorMessage={errors.praposedData?.registrationAuthority?.certificate?.[index]?.sourceCertificate?.message || null}
                        />

                        {index === certificateFeilds.length - 1 && (
                            <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                                <OLMSButton
                                    title="+ Add Certificate"
                                    onPress={() =>
                                        appendCertificate({
                                            state: '',
                                            resgistringAuthority: '',
                                            typeOfLicense: '',
                                            licenseNumber: '',
                                            firmDetails: '',
                                            productDetails: '',
                                            sourceCertificate: [] as Document[]
                                        })
                                    }
                                    disabled={!isLastCertificateDetailsValid(index)}
                                    buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}

                                />
                            </View>
                        )}

                    </View>

                ))}
            </View>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.businessExperience.isApplicable"
            label="How long has the applicant been carrying on the business of preparing Physical/Granulated mixture of fertilizers/Organic fertilizer/Bio fertilizers/Mixture of micro nutrient fertilizers?"
            trueLabelText="Applicable"
            falseLabelText="Not Applicable"
        />
        {(isBussinessExperienceApplicable || registrationData?.businessExperience?.isApplicable) &&
            <View>
                {fertilizerFeilds.map((field, index) => (
                    <View key={field.id} style={styles.section1}>
                        {fertilizerFeilds.length > 1 && (
                            <TouchableOpacity onPress={() => removefertiliserCategory(index)} style={styles.closeIcon}>
                                <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                            </TouchableOpacity>
                        )}
                        <Text>Fertilizer category {index + 1}</Text>
                        <OLMSSelectField
                            label="Fertiliser Type"
                            data={currentFertilizerDropdownOptions}
                            control={control}
                            name={`praposedData.businessExperience.experience.${index}.fertiliserCategory`}
                            errorMessage={errors?.praposedData?.businessExperience?.experience?.[index]?.fertiliserCategory?.message || null}
                        />
                        <OLMSInputField
                            label="Year" name={`praposedData.businessExperience.experience.${index}.yearsOfExperience`} control={control} errorMessage={errors?.praposedData?.businessExperience?.experience?.[index]?.yearsOfExperience?.message || null}
                        />
                        <OLMSInputField
                            label="Month" name={`praposedData.businessExperience.experience.${index}.monthOfExperience`} control={control} errorMessage={errors?.praposedData?.businessExperience?.experience?.[index]?.monthOfExperience?.message || null}
                        />
                        {index === fertilizerFeilds.length - 1 && (
                            <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                                <OLMSButton
                                    title="+ Add Fertilizer type"
                                    onPress={() =>
                                        appendfertiliserCategory({
                                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                                            yearsOfExperience: '',
                                            monthOfExperience: '',
                                        })
                                    }
                                    disabled={!isLastFertilizerDetailsValid(index)}
                                    buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}

                                />
                            </View>
                        )}
                    </View>

                ))}
            </View>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.fertilizersQuantity.isMentioned"
            label="Quantities of each Physical/Granulated mixture of fertilizers/Mixture of micro nutrient fertilizers/Organic fertilizers/Bio fertilizers (in tons) in my/our possession on the date of the application & held at different addresses noted against each."
            trueLabelText="Mentioned"
            falseLabelText="None"
        />
        {(isfertilizersQuantityApplicable || registrationData?.fertilizersQuantity?.isMentioned) &&

            <View>
                {quantityFields.map((field, index) =>

                (
                    <View key={field.id} style={styles.section1}>
                        {quantityFields.length > 1 && (
                            <TouchableOpacity onPress={() => removeQuantity(index)} style={styles.closeIcon}>
                                <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                            </TouchableOpacity>
                        )}
                        <Text>Fertilizer category {index + 1}</Text>
                        <OLMSSelectField
                            label="Fertiliser Type"
                            data={currentFertilizerDropdownOptions}
                            control={control}
                            name={`praposedData.fertilizersQuantity.quantity.${index}.fertiliserCategory`}
                            errorMessage={errors.praposedData?.fertilizersQuantity?.quantity?.[index]?.fertiliserCategory?.message || null}
                        />
                        <OLMSInputField
                            label="Quantity" name={`praposedData.fertilizersQuantity.quantity.${index}.quantity`} control={control} errorMessage={errors.praposedData?.fertilizersQuantity?.quantity?.[index]?.quantity?.message || null}
                        />
                        <OLMSSelectField
                            label="Quantity in units"
                            data={QuantityOptions}
                            control={control}
                            name={`praposedData.fertilizersQuantity.quantity.${index}.units`}
                            errorMessage={errors.praposedData?.fertilizersQuantity?.quantity?.[index]?.units?.message || null}
                        />
                        {index === quantityFields.length - 1 && (
                            <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                                <OLMSButton
                                    title="+ Add Product name"
                                    onPress={() =>
                                        appendQuantity({
                                            quantity: '',
                                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                                            units: ''
                                        })
                                    }
                                    disabled={!isLastQuantityDetailsValid(index)}
                                    buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}

                                />
                            </View>
                        )}
                    </View>

                ))}
            </View>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.fertilizerPreparationDetails.isApplicable"
            label="If the applicant has been carrying on the business of preparing fertilizers, give all particulars of such mixtures handled, the period and place(s) at which the mixture was done."
            trueLabelText="Done"
            falseLabelText="Not yet"
        />
        {(fertilizerPreparationDetailsApplicable || registrationData?.fertilizerPreparationDetails?.isApplicable) &&
            <View>
                {PreparationDetailsFeilds.map((field, index) => {
                    const selectedSubcategories = watch(
                        `praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`
                    )

                    const flatenedOptions = selectedSubcategories ? (subOptionsMap[selectedSubcategories] || []): [];


                    // console.log("flatenedOptions", flatenedOptions)
                    return (
                        <View key={field.id} style={styles.section1}>
                            {PreparationDetailsFeilds.length > 1 && (
                                <TouchableOpacity onPress={() => removePreparationDetails(index)} style={styles.closeIcon}>
                                    <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                                </TouchableOpacity>
                            )}
                            <Text>Fertilizer category {index + 1}</Text>
                            <OLMSSelectField
                                label="Fertiliser category"
                                data={currentFertilizerDropdownOptions}
                                control={control}
                                name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`}
                                errorMessage={errors?.praposedData?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.fertiliserCategory?.message || null}
                                onSelect={(value) => handleCategorySelect(value, index, 'preparation')}
                            />
                            <OLMSMultiSelectField
                                label="Fertilizer grade and composition"
                                data={flatenedOptions}
                                control={control}
                                name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`}
                                errorMessage={errors?.praposedData?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.gradeAndComposition?.message}
                            />
                            <OLMSInputField
                                label="From year" name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.year`} control={control} errorMessage={errors.praposedData?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.year?.message || null}
                            />
                            <OLMSInputField
                                label="Place" name={`praposedData.fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.place`} control={control} errorMessage={errors.praposedData?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.place?.message || null}
                            />
                            {index === PreparationDetailsFeilds.length - 1 && (
                                <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                                    <OLMSButton
                                        title="+ Add Fertilizer category"
                                        onPress={() => appendPreparationDetails({
                                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                                            gradeAndComposition: [] as importGradeAndCompositionType[],
                                            year: '',
                                            place: '',
                                        })}
                                        disabled={!isLastPreparationDetailsValid(index)}
                                        buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}

                                    />
                                </View>
                            )}
                        </View>

                    )
                }

                )}
            </View>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.fertilizerYearlyUsages.isApplicable"
            label="Also give the quantities handled during the past calendar year."
            trueLabelText="Applicable"
            falseLabelText="Not Applicable"
        />
        {(fertilizersYearlyUsageApplicable || registrationData?.fertilizerYearlyUsages?.isApplicable) &&
            <View>
                {yearlyDetailsFeilds?.map((field, index) => {
                    const selectedSubcategories = watch(
                        `praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`
                    )

                    const flatenedOptions = selectedSubcategories ?(subOptionsMap[selectedSubcategories] || []) :[];


                    return (
                        <View key={field.id} style={styles.section1}>
                            {yearlyDetailsFeilds.length > 1 && (
                                <TouchableOpacity onPress={() => removeYearlyDetails(index)} style={styles.closeIcon}>
                                    <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                                </TouchableOpacity>
                            )}
                            <Text>Fertilizer category {index + 1}</Text>
                            <OLMSSelectField
                                label="Fertiliser category"
                                data={currentFertilizerDropdownOptions}
                                control={control}
                                name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`}
                                errorMessage={errors?.praposedData?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.fertiliserCategory?.message || null}
                                onSelect={(value) => handleCategorySelect(value, index, 'yearly')}
                            />
                            <OLMSMultiSelectField
                                label="Fertilizer grade and composition"
                                data={flatenedOptions}
                                control={control}
                                name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`}
                                errorMessage={errors?.praposedData?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.gradeAndComposition?.message || null}
                            />
                            <OLMSInputField
                                label="Quantity" name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.quantity`} control={control} errorMessage={errors.praposedData?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.quantity?.message || null}
                            />
                            <OLMSInputField
                                label="Year" name={`praposedData.fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.year`} control={control} errorMessage={errors.praposedData?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.year?.message || null}
                            />

                            {index === yearlyDetailsFeilds.length - 1 && (
                                <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                                    <OLMSButton
                                        title="+ Add Fertilizer category"
                                        onPress={() => appendYearlyDetails({
                                            fertiliserCategory: '' as unknown as ImportProductsCategory,
                                            quantity: '',
                                            gradeAndComposition: [] as importGradeAndCompositionType[],
                                            year: ''
                                        })}
                                        disabled={!isLastYearlyDetailsValid(index)}
                                        buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}

                                    />
                                </View>
                            )}
                        </View>

                    )
                }

                )}

            </View>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.fertilizersMixture.isApplicable"
            label="In case of special mixture of fertilisers, Name and address of the person requiring the special mixture of fertiliser"
            trueLabelText="Applicable"
            falseLabelText="Not Applicable"
        />
        {(isSpecialMixtureApplicable || registrationData?.fertilizersMixture?.isApplicable) &&
            <>
                <OLMSInputField
                    label="Name of the person" name={`praposedData.fertilizersMixture.name`} control={control} errorMessage={errors?.praposedData?.fertilizersMixture?.name?.message || null}
                />
                <OLMSAddressField
                    control={control}
                    namePrefix={`praposedData.fertilizersMixture.addressOfPerson`}
                    errors={errors?.praposedData?.fertilizersMixture?.addressOfPerson}
                    isState={false}
                    title="Address"
                    isGeo={false}
                />
            </>
        }
        <OLMSRadioGroup
            control={control}
            name="praposedData.certificateRenewalReason.isApplicable"
            label="If the application is for renewal, indicate briefly why the original certificate could not be acted on within the period of its validity."
            trueLabelText="Applicable"
            falseLabelText="Not Applicable"
            isDisabled={isWithInGracePeriod(license.validity)}
        />
        {(isCertificateRenewalReasonApplicable || registrationData?.certificateRenewalReason?.isApplicable) &&

            <View>
                <OLMSInputField
                    label="Reason" name={`praposedData.certificateRenewalReason.reason`} control={control} multiline={true} errorMessage={errors?.praposedData?.certificateRenewalReason?.reason?.message || null}
                />
            </View>

        }

        <View style={styles.buttonContainer}>
            <OLMSButton
                title={Messages.DisplayMessages.prev}
                onPress={handlePrevious}
                leftIcon="chevron-back"
                buttonSizeStyle={styles.prevButtonSize}
                buttonStyle={styles.preButtonText}
                linearColors={['#FFFFFF', '#FFFFFF']}
                isPrev={true}
            />
            <OLMSFButton
                title={Messages.DisplayMessages.next}
                onPress={handleSubmit(submit, (errors) => {
                    console.log("error", errors)
                })}
                rightIcon="chevron-forward"
                buttonSizeStyle={styles.nextButtonSize1}
                buttonStyle={
                    styles.nextButtonText
                }
                isValid={isValid}
            />
        </View>

    </View>
)
}


export default StepFive;
const styles = StyleSheet.create({
    formContainer: {
        flex: 1,
        paddingHorizontal: 30,
    },
    closeIcon: {
        alignSelf: 'flex-end'
    },
    certificateFeildsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    section1: {
        marginTop: 10,
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 5,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 120 : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
    },
    preButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginRight: Platform.OS === 'android' ? 0 : 45,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    nextButtonSize1: {
        paddingVertical: 15,
        width: 120,

    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
})