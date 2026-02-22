import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { FertilizersManufacturingFLicenseApplication } from "../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface"
import { theme } from "../../theme/core"
import OLMSRadioGroup from "../../shared/components/OLMSRadioGroup"
import { useFieldArray, useForm } from "react-hook-form"
import OLMSSelectField from "../../shared/components/OLMSSelectField"
import { IndianStates } from "../../../shared/utilities/enum/states"
import { APMicroNutrients, AssamStateGrades, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, DelhiStateGrades, FertilizersManufacturingFLicenseFormData, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, KarnatakaStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, NPGradeType, NPKComplexType, NPKGranulatedMixtureFertilizer, NPKGranulatedMixtureFertilizerType, OrissaStateGrades, OtherStateFormulations, PunjabStateGrades, RajasthanStateGrades, TamilNaduStateGrades, TelanganaStateGrades, UttarPradeshStateGrades, WestBengalStateGrades } from "../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"
import OLMSInputField from "../../shared/components/OLMSInputField"
import { zodResolver } from "@hookform/resolvers/zod"
import OLMSButton from "../../shared/components/OLMSButton"
import { Document, Upload } from "../../../shared/interfaces/document/document.interface"
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Messages } from "../../../shared/utilities/messages"
import { addressValidation, booleanValidation, nameValidation } from "../../../shared/validation/validation-schema"
import { z } from "zod"
import { DocumentSchemaMobile } from "../../../shared/validation/schemas"
import OLMSFertilizerUpload from "../../shared/components/OLMSFertizerUpload"
import { useLoadingSpinner } from "../../shared/components/OLMSLoading"
import { useSeeds } from "../../composable/seeds"
import App from "../../../App"
import { FLicenseEnums, ImportProductsCategory, ManufacturingA2License } from "../../../shared/utilities/enum/fertilizers"
import OLMSFButton from "../../shared/components/OLMSFButton"
import { BeneficialElementFertilizersType, BioFertilizersType, BioStimulantsType, CustomizedFertilizersType, FortifiedFertilizersType, importGradeAndCompositionType, LiquidFertilizersType, ManufacturingA2LicenseLabel, NanoFertilizersType, NonEdibleDeOiledCakesType, OrganicFertilizersType, ProvisionalFertilizersType, StraightMicroNutrientsType, StraightNitrogenousFertilizersType, StraightPhosphorousFertilizersType, StraightPotassiumFertilizersType, StraightSulphurFertilizersType, WaterSolubleComplexFertilizersType, WaterSolubleMixtureFertilizersType } from "../../../shared/utilities/enum/a2LicenseEnums"
import OLMSMultiSelectField from "../../shared/components/OLMSMultiSelectField"
import { LegacyFertilizerDetails } from "../../../shared/interfaces/legacy/legacy.interface"
import { Address } from "../../../shared/interfaces/address/address.interface"
import OLMSAddressField from "../../shared/components/OLMSAddressField"
import { FertilizersSubcategory } from "../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface"
import { findAllFertilizersCategories, getGradesBySubCategoryId, findAllOtherSubcategories } from "../../composable/fertilizers"
import { showErrorToast } from "../../shared/utilities/toasts"

interface Step {
    Application: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails,
    nextStep: (data: FertilizersManufacturingFLicenseFormData) => void;
    prevStep: () => void;
}

export const mapEnumTooptions = (enumObj: Record<string, string>) => {
    return Object.entries(enumObj).map(([key, value]) => ({
        label: value,
        value: key
    }))
}

type DropdownOption = { label: string; value: string };

// export function buildGradeOptionsMap(selectedCategory: ImportProductsCategory): Record<string, DropdownOption[]> {

//     const gradeOptionsMap: Record<string, DropdownOption[]> = {}
//     switch (selectedCategory) {

//         // ───────── F-License cases ─────────
//         case FLicenseEnums.NPK_GRANULATED_MIXTURE:
//             gradeOptionsMap['NP Complex Fertilizers'] = mapEnumTooptions(NPGradeType)
//             gradeOptionsMap['NPK Complex Fertilizers'] = mapEnumTooptions(NPKComplexType)
//             gradeOptionsMap['NPK Granulated Mixture Fertilizers'] =
//                 mapEnumTooptions(NPKGranulatedMixtureFertilizerType)
//             break

//         case FLicenseEnums.AP_MICRO_NUTRIENTS:
//             gradeOptionsMap['AP Mixture of Micro Nutrients'] =
//                 mapEnumTooptions(APMicroNutrients)
//             break

//         case FLicenseEnums.OTHER_STATE_FORMULATIONS:
//             // batch all “Other State” in one loop:
//             ([
//                 ['Assam State Grades', AssamStateGrades],
//                 ['Bihar State Grades', BiharMicronutrientGrades],
//                 ['Chhattisgarh State Grades', ChhattisgarhMicronutrientGrades],
//                 ['Delhi State Grades', DelhiStateGrades],
//                 ['Gujarat State Grades', GujaratStateGrades],
//                 ['Haryana State Grades', HaryanaStateGrades],
//                 ['Himachal Pradesh State Grades', HimachalPradeshStateGrades],
//                 ['Jharkhand State Grades', JharkhandStateGrades],
//                 ['Karnataka State Grades', KarnatakaStateGrades],
//                 ['Madhya Pradesh State Grades', MadhyaPradeshStateGrades],
//                 ['Maharashtra State Grades', MaharashtraStateGrades],
//                 ['Orissa State Grades', OrissaStateGrades],
//                 ['Punjab State Grades', PunjabStateGrades],
//                 ['Rajasthan State Grades', RajasthanStateGrades],
//                 ['Tamil Nadu State Grades', TamilNaduStateGrades],
//                 ['Telangana State Grades', TelanganaStateGrades],
//                 ['Uttar Pradesh State Grades', UttarPradeshStateGrades],
//                 ['West Bengal State Grades', WestBengalStateGrades],
//             ] as const).forEach(([label, enumObj]) => {
//                 gradeOptionsMap[label] = mapEnumTooptions(enumObj)
//             })
//             break

//         // ───────── A2-License cases ─────────

//         case ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_MICRO_NUTRIENTS] =
//                 mapEnumTooptions(StraightMicroNutrientsType)
//             break

//         case ManufacturingA2License.BIO_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.BIO_FERTILIZERS] =
//                 mapEnumTooptions(BioFertilizersType)
//             break

//         case ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.NON_EDIBLE_DE_OILED_CAKES] =
//                 mapEnumTooptions(NonEdibleDeOiledCakesType)
//             break

//         case ManufacturingA2License.ORGANIC_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.ORGANIC_FERTILIZERS] =
//                 mapEnumTooptions(OrganicFertilizersType)
//             break

//         case ManufacturingA2License["100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS"]:
//             gradeOptionsMap[ManufacturingA2LicenseLabel["100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS"]] =
//                 mapEnumTooptions(WaterSolubleComplexFertilizersType)
//             break

//         case ManufacturingA2License["100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS"]:
//             gradeOptionsMap[ManufacturingA2LicenseLabel["100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS"]] =
//                 mapEnumTooptions(WaterSolubleMixtureFertilizersType)
//             break

//         case ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_NITROGENOUS_FERTILIZERS] =
//                 mapEnumTooptions(StraightNitrogenousFertilizersType)
//             break

//         case ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_PHOSPHOROUS_FERTILIZERS] =
//                 mapEnumTooptions(StraightPhosphorousFertilizersType)
//             break

//         case ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_POTASSIUM_FERTILIZERS] =
//                 mapEnumTooptions(StraightPotassiumFertilizersType)
//             break

//         case ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_SULPHUR_FERTILIZERS] =
//                 mapEnumTooptions(StraightSulphurFertilizersType)
//             break

//         case ManufacturingA2License.FORTIFIED_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.FORTIFIED_FERTILIZERS] =
//                 mapEnumTooptions(FortifiedFertilizersType)
//             break

//         case ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.BENEFICIAL_ELEMENT_FERTILIZERS] =
//                 mapEnumTooptions(BeneficialElementFertilizersType)
//             break

//         case ManufacturingA2License.CUSTOMIZED_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.CUSTOMIZED_FERTILIZERS] =
//                 mapEnumTooptions(CustomizedFertilizersType)
//             break

//         case ManufacturingA2License.PROVISIONAL_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.PROVISIONAL_FERTILIZERS] =
//                 mapEnumTooptions(ProvisionalFertilizersType)
//             break

//         case ManufacturingA2License.LIQUID_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.LIQUID_FERTILIZERS] =
//                 mapEnumTooptions(LiquidFertilizersType)
//             break

//         case ManufacturingA2License.NANO_FERTILIZERS:
//             gradeOptionsMap[ManufacturingA2LicenseLabel.NANO_FERTILIZERS] =
//                 mapEnumTooptions(NanoFertilizersType)
//             break

//         // BIO_STIMULANTS is commented out in ManufacturingA2License enum
//         // case ManufacturingA2License.BIO_STIMULANTS:
//         //     gradeOptionsMap[ManufacturingA2LicenseLabel.BIO_STIMULANTS] =
//         //         mapEnumTooptions(BioStimulantsType)
//         //     break

//         default:
//             // nothing selected or unhandled
//             break
//     }
//     return gradeOptionsMap;
// }

// Legacy enum-based dropdown (kept for fallback)
// let fertilizerDropdownOptions: { label: string, value: string }[] = [
//     ...mapEnumTooptions(FLicenseEnums).filter((item) => item.value !== 'ALL'),
//     ...mapEnumTooptions(ManufacturingA2License).filter((item) => item.value !== 'ALL')
// ];

const StepFive: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();
    const registrationData = Application?.formData as FertilizersManufacturingFLicenseFormData;
    
    // API-based state management (following StepTwo pattern)
    const [allFSubcategories, setAllFSubcategories] = useState<FertilizersSubcategory[]>([]);
    const [otherCategories, setOtherCategories] = useState<FertilizersSubcategory[]>([]);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [isLoadingCategories, setIsLoadingCategories] = useState(false);

    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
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
                : undefined,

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
                    ]) : undefined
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
                    }]) : undefined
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
        fertilizersMixture: {
            isApplicable: registrationData?.fertilizersMixture?.isApplicable,
            name: registrationData?.fertilizersMixture?.name ?? '',
            addressOfPerson: registrationData?.fertilizersMixture?.addressOfPerson ?? [] as Address[]
        },
        certificateRenewalReason: {
            isApplicable: registrationData?.certificateRenewalReason?.isApplicable,
            reason: registrationData?.certificateRenewalReason?.isApplicable
                ? registrationData.certificateRenewalReason?.reason
                : ''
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
                yearsOfExperience:  z.coerce
                .number({ required_error: 'Year is required', invalid_type_error: 'Year must be a number' }),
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
                addressOfPerson: addressValidation(false, true, false, true, false, true ),
            }),
        ]))

    });


    const { control,
        watch,
        formState: { errors, isValid },
        handleSubmit,
        setValue,
        getValues
    } = useForm({
        resolver: zodResolver(RegistrationAuthoritySchema),
        defaultValues: _defaultValues,
        shouldUnregister: true,
    });

    // Fetch categories and grades from API
    useEffect(() => {
        const fetchCategoriesAndGrades = async () => {
            try {
                setIsLoadingCategories(true);
                
                // Fetch F license categories only (matching web implementation)
                const fCategoriesResponse = await findAllFertilizersCategories(true); // excludeImported = true
                // Find ManufacturingFLicense category and extract its subcategories
                const manufacturingFLicenseCategory = fCategoriesResponse.find(item => item.name === 'ManufacturingFLicense');
                if (manufacturingFLicenseCategory) {
                    const fSubcategories = manufacturingFLicenseCategory.subcategories.map(sub => ({
                        ...sub,
                        categoryId: manufacturingFLicenseCategory.id
                    }));
                    setAllFSubcategories(fSubcategories);
                }
                
                // Fetch other categories (individual state grades like Assam, Bihar, etc.)
                const otherCatsResponse = await findAllOtherSubcategories();
                setOtherCategories(otherCatsResponse);
               
                
            } catch (error) {
                console.error('Error fetching categories and grades:', error);
                showErrorToast('Failed to load fertilizer categories. Please try again.');
            } finally {
                setIsLoadingCategories(false);
            }
        };

        fetchCategoriesAndGrades();
    }, []);

    // Prefetch grade options for existing rows (following StepTwo pattern)
    useEffect(() => {
        const prefetch = async () => {
            // Check preparation details
            const prepDetails = (watch('fertilizerPreparationDetails.fertilizerPreparationDetails') || []) as Array<{ fertiliserCategory: string; gradeAndComposition: string[] }>;
            for (let i = 0; i < prepDetails.length; i++) {
                const detail = prepDetails[i];
                const categoryName = detail?.fertiliserCategory;
                if (!categoryName || subOptionsMap[categoryName]) continue;
                
                const allCategories = [...allFSubcategories, ...otherCategories];
                const selectedCategory = allCategories.find(cat => cat.name === categoryName);
                if (!selectedCategory) continue;
                
                try {
                    const grades = await getGradesBySubCategoryId(selectedCategory.id);
                    const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                    setSubOptionsMap(prev => ({ ...prev, [categoryName]: options }));
                } catch {}
            }
            
            // Check yearly usage
            const yearlyDetails = (watch('fertilizerYearlyUsages.fertilizerYearlyUsages') || []) as Array<{ fertiliserCategory: string; gradeAndComposition: string[] }>;
            for (let i = 0; i < yearlyDetails.length; i++) {
                const detail = yearlyDetails[i];
                const categoryName = detail?.fertiliserCategory;
                if (!categoryName || subOptionsMap[categoryName]) continue;
                
                const allCategories = [...allFSubcategories, ...otherCategories];
                const selectedCategory = allCategories.find(cat => cat.name === categoryName);
                if (!selectedCategory) continue;
                
                try {
                    const grades = await getGradesBySubCategoryId(selectedCategory.id);
                    const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                    setSubOptionsMap(prev => ({ ...prev, [categoryName]: options }));
                } catch {}
            }
        };
        
        if (allFSubcategories.length > 0 || otherCategories.length > 0) {
            prefetch();
        }
    }, [allFSubcategories, otherCategories, watch, subOptionsMap]);

    // Create API-based dropdown options (F-license categories + individual state grades)
    const apiFertilizerDropdownOptions = useMemo(() => {
        // Combine F-license categories with individual state grades (Assam, Bihar, etc.)
        const allCategories = [...allFSubcategories, ...otherCategories];
        console.log('All categories for dropdown:', allCategories.map(c => ({ name: c.name, id: c.id })));
        return allCategories.map(category => ({
            label: category.name,
            value: category.name  // Use name as value (same as StepTwo)
        }));
    }, [allFSubcategories, otherCategories]);

    // Use API-based options if available,
    const currentFertilizerDropdownOptions = ( apiFertilizerDropdownOptions.length > 0) ?  apiFertilizerDropdownOptions : [];
      

    // Simple grade fetching function (following StepTwo pattern)
    const handleCategorySelect = async (value: string, index: number, fieldType: 'preparation' | 'yearly') => {
        // Set the category value and clear grades using setValue with proper typing
        if (fieldType === 'preparation') {
            (setValue as any)(`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`, value);
            (setValue as any)(`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`, []);
        } else {
            (setValue as any)(`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`, value);
            (setValue as any)(`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`, []);
        }
        
        // Find the category by name and fetch grades
        const allCategories = [...allFSubcategories, ...otherCategories];
        const selectedCategory = allCategories.find(cat => cat.name === value);
        if (!selectedCategory) return;    
        try {
            const grades = await getGradesBySubCategoryId(selectedCategory.id);
            // Use g.key instead of g.id (following StepTwo pattern)
            const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
            setSubOptionsMap((prev) => ({ ...prev, [value]: options }));
        } catch (e) {
            console.warn('Failed to fetch grades for category:', value, e);
        }
    };

    const { append: appendCertificate,
        remove: removeCertificate,
        fields: certificateFeilds } = useFieldArray({
            control,
            name: 'registrationAuthority.certificate'
        })

    const {
        append: appendfertiliserCategory,
        remove: removefertiliserCategory,
        fields: fertilizerFeilds
    } = useFieldArray({
        control,
        name: 'businessExperience.experience'
    })

    const {
        append: appendPreparationDetails,
        remove: removePreparationDetails,
        fields: PreparationDetailsFeilds
    } = useFieldArray({
        control,
        name: 'fertilizerPreparationDetails.fertilizerPreparationDetails'
    })

    const {
        append: appendYearlyDetails,
        remove: removeYearlyDetails,
        fields: yearlyDetailsFeilds
    } = useFieldArray({
        control,
        name: 'fertilizerYearlyUsages.fertilizerYearlyUsages'
    })
    const {
        append: appendQuantity,
        remove: removeQuantity,
        fields: quantityFields
    } = useFieldArray({
        control,
        name: 'fertilizersQuantity.quantity'
    })

    const hasLicense = watch('registrationAuthority.isRegistrationAuthority');
    const shouldDisplayForm = hasLicense !== undefined ? hasLicense : registrationData?.registrationAuthority?.isRegistrationAuthority;
    const isBussinessExperienceApplicable = watch('businessExperience.isApplicable');
    const isfertilizersQuantityApplicable = watch('fertilizersQuantity.isMentioned');
    const fertilizerPreparationDetailsApplicable = watch('fertilizerPreparationDetails.isApplicable');
    const fertilizersYearlyUsageApplicable = watch('fertilizerYearlyUsages.isApplicable');
    const isCertificateRenewalReasonApplicable = watch('certificateRenewalReason.isApplicable');
    const isSpecialMixtureApplicable = watch('fertilizersMixture.isApplicable')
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
        if (isCertificateRenewalReasonApplicable && !getValues('certificateRenewalReason.reason')) {
            setValue('certificateRenewalReason.reason', '');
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

    function submit(data: any) {
        nextStep(data)
    }
    const handleDocumentUpload = async (file: Upload, index: number) => {
        if (!file || !Application?.id) return;

        showLoading();
        try {
            const res = await fileUpload(Application.id, file);
            if (res && typeof res === 'object') {
                const key = Object.keys(res)[0];
                const uploadedDocs = Array.isArray(res[key]) ? res[key] : [res[key]];

                const newDocs = uploadedDocs.map(({ name, id, url, label }) => ({ name, id, url, label }));

                const existingDocs = watch(`registrationAuthority.certificate.${index}.sourceCertificate`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`registrationAuthority.certificate.${index}.sourceCertificate`, updatedDocs, {
                    shouldValidate: true,
                });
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
            const docs = watch(`registrationAuthority.certificate.${index}.sourceCertificate`) || [];
            const docToremove = docs.find((doc) => doc.name === fileName);

            const updatedApplication: FertilizersManufacturingFLicenseApplication = {
                ...Application as FertilizersManufacturingFLicenseApplication,
                formData: {
                    ...Application.formData as FertilizersManufacturingFLicenseFormData,
                    registrationAuthority: {
                        ...(Application?.formData as FertilizersManufacturingFLicenseFormData)?.registrationAuthority,
                        certificate: (Application?.formData as FertilizersManufacturingFLicenseFormData)?.registrationAuthority?.certificate?.map(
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
            if (docToremove && (Application as FertilizersManufacturingFLicenseApplication)?.id)
                await deleteUploadFile(docToremove.url, Application.id, updatedApplication);

            setValue(
                `registrationAuthority.certificate.${index}.sourceCertificate`,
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
        const yearlyDetails = watch(`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}`);
        return !!(
            yearlyDetails?.fertiliserCategory?.trim?.() &&
            yearlyDetails?.gradeAndComposition?.length > 0 &&
            yearlyDetails?.quantity?.trim?.() &&
            yearlyDetails?.year?.trim?.()
        )
    }
    const isLastPreparationDetailsValid = (index: number) => {
        const preparationDetails = watch(`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}`);
        return !!(
            preparationDetails?.fertiliserCategory?.trim?.() &&
            preparationDetails?.gradeAndComposition?.length > 0 &&
            preparationDetails?.year?.trim?.() &&
            preparationDetails?.place?.trim?.()
        )
    }
    const isLastFertilizerDetailsValid = (index: number) => {
        const fertilizerDetails = watch(`businessExperience.experience.${index}`);
        return !!(
            fertilizerDetails?.fertiliserCategory?.trim?.() &&
            String(fertilizerDetails?.yearsOfExperience)?.trim?.() &&
            String(fertilizerDetails?.monthOfExperience)?.trim?.()
        )
    }
    const isLastQuantityDetailsValid = (index: number) => {
        const quantityDetails = watch(`fertilizersQuantity.quantity.${index}`);
        return !!(
            quantityDetails?.fertiliserCategory?.trim?.() &&
            quantityDetails?.quantity?.trim?.() &&
            quantityDetails?.units?.trim?.()
        )
    }
    const isLastCertificateDetailsValid = (index: number) => {
        const certificateDetails = watch(`registrationAuthority.certificate.${index}`);
        return !!(
            certificateDetails?.state?.trim?.() &&
                certificateDetails?.resgistringAuthority?.trim?.() &&
                certificateDetails?.typeOfLicense?.trim?.() &&
                certificateDetails?.licenseNumber?.trim?.() &&
                certificateDetails?.firmDetails?.trim?.() &&
                certificateDetails?.productDetails?.trim?.() &&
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
                name="registrationAuthority.isRegistrationAuthority"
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
                                name={`registrationAuthority.certificate.${index}.state`}
                                errorMessage={errors?.registrationAuthority?.certificate?.[index]?.state?.message}
                            />
                            <OLMSInputField
                                label="Registering authority" name={`registrationAuthority.certificate.${index}.resgistringAuthority`} control={control} errorMessage={errors.registrationAuthority?.certificate?.[index]?.resgistringAuthority?.message || null}
                            />
                            <OLMSInputField
                                label="Type of license" name={`registrationAuthority.certificate.${index}.typeOfLicense`} control={control} errorMessage={errors.registrationAuthority?.certificate?.[index]?.typeOfLicense?.message || null}
                            />
                            <OLMSInputField
                                label="License number" name={`registrationAuthority.certificate.${index}.licenseNumber`} control={control} errorMessage={errors.registrationAuthority?.certificate?.[index]?.licenseNumber?.message || null}
                            />
                            <OLMSInputField
                                label="Firm details" name={`registrationAuthority.certificate.${index}.firmDetails`} control={control} errorMessage={errors.registrationAuthority?.certificate?.[index]?.firmDetails?.message || null}
                            />
                            <OLMSInputField
                                label="Product details" name={`registrationAuthority.certificate.${index}.productDetails`} control={control} errorMessage={errors.registrationAuthority?.certificate?.[index]?.productDetails?.message || null}
                            />
                            <OLMSFertilizerUpload
                                control={control}
                                name={`registrationAuthority.certificate.${index}.sourceCertificate`}
                                text={'Upload Certificate'}
                                label="sourceCertificate"
                                handleSelectFile={(upload) => handleDocumentUpload(upload, index)}
                                handleRemoveFile={(name) => handleremove(name, index)}
                                errorMessage={errors.registrationAuthority?.certificate?.[index]?.sourceCertificate?.message || null}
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
                name="businessExperience.isApplicable"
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
                                name={`businessExperience.experience.${index}.fertiliserCategory`}
                                errorMessage={errors.businessExperience?.experience?.[index]?.fertiliserCategory?.message || null}
                            />
                            <OLMSInputField
                                label="Year" name={`businessExperience.experience.${index}.yearsOfExperience`} control={control} keyboardType="numeric" errorMessage={errors.businessExperience?.experience?.[index]?.yearsOfExperience?.message || null}
                            />
                            <OLMSInputField
                                label="Month" name={`businessExperience.experience.${index}.monthOfExperience`} control={control} keyboardType="numeric" errorMessage={errors.businessExperience?.experience?.[index]?.monthOfExperience?.message || null}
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
                name="fertilizersQuantity.isMentioned"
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
                                data={ currentFertilizerDropdownOptions}
                                control={control}
                                name={`fertilizersQuantity.quantity.${index}.fertiliserCategory`}
                                errorMessage={errors.fertilizersQuantity?.quantity?.[index]?.fertiliserCategory?.message || null}
                            />
                            <OLMSInputField
                                label="Quantity" name={`fertilizersQuantity.quantity.${index}.quantity`} control={control} errorMessage={errors.fertilizersQuantity?.quantity?.[index]?.quantity?.message || null}
                            />
                            <OLMSSelectField
                                label="Quantity in units"
                                data={QuantityOptions}
                                control={control}
                                name={`fertilizersQuantity.quantity.${index}.units`}
                                errorMessage={errors.fertilizersQuantity?.quantity?.[index]?.units?.message || null}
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
                name="fertilizerPreparationDetails.isApplicable"
                label="If the applicant has been carrying on the business of preparing fertilizers, give all particulars of such mixtures handled, the period and place(s) at which the mixture was done."
                trueLabelText="Done"
                falseLabelText="Not yet"
            />
            {(fertilizerPreparationDetailsApplicable || registrationData?.fertilizerPreparationDetails?.isApplicable) &&
                <View>
                    {PreparationDetailsFeilds.map((field, index) => {
                        const selectedSubcategories = watch(
                            `fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`
                        )
                        
                        const flatenedOptions = selectedSubcategories ? (subOptionsMap[selectedSubcategories] || []) : [];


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
                                data={isLoadingCategories ? [] : currentFertilizerDropdownOptions}
                                control={control}
                                name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.fertiliserCategory`}
                                errorMessage={errors?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.fertiliserCategory?.message || null}
                                onSelect={(value) => handleCategorySelect(value, index, 'preparation')}
                             
                                />
                                <OLMSMultiSelectField
                                    label="Fertilizer grade and composition"
                                    data={isLoadingCategories ? [] : flatenedOptions}
                                    control={control}
                                    name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.gradeAndComposition`}
                                    errorMessage={errors?.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.gradeAndComposition?.message}
                                />
                                <OLMSInputField
                                    label="From year" name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.year`} control={control} keyboardType="numeric" errorMessage={errors.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.year?.message || null}
                                />
                                <OLMSInputField
                                    label="Place" name={`fertilizerPreparationDetails.fertilizerPreparationDetails.${index}.place`} control={control} errorMessage={errors.fertilizerPreparationDetails?.fertilizerPreparationDetails?.[index]?.place?.message || null}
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
                name="fertilizerYearlyUsages.isApplicable"
                label="Also give the quantities handled during the past calendar year."
                trueLabelText="Applicable"
                falseLabelText="Not Applicable"
            />
            {(fertilizersYearlyUsageApplicable || registrationData?.fertilizerYearlyUsages?.isApplicable) &&
                <View>
                    {yearlyDetailsFeilds?.map((field, index) => {
                        const selectedSubcategories = watch(
                            `fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`
                        )
                        
                        const flatenedOptions = selectedSubcategories ? (subOptionsMap[selectedSubcategories] || []) : [];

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
                                name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.fertiliserCategory`}
                                errorMessage={errors?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.fertiliserCategory?.message || null}
                                onSelect={(value) => handleCategorySelect(value, index, 'yearly')}

                                />
                                <OLMSMultiSelectField
                                    label="Fertilizer grade and composition"
                                    data={flatenedOptions}
                                    control={control}
                                    name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.gradeAndComposition`}
                                    errorMessage={errors?.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.gradeAndComposition?.message || null}
                                />
                                <OLMSInputField
                                    label="Quantity" name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.quantity`} control={control} errorMessage={errors.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.quantity?.message || null}
                                />
                                <OLMSInputField
                                    label="Year" name={`fertilizerYearlyUsages.fertilizerYearlyUsages.${index}.year`} control={control} keyboardType="numeric" errorMessage={errors.fertilizerYearlyUsages?.fertilizerYearlyUsages?.[index]?.year?.message || null}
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
                name="fertilizersMixture.isApplicable"
                label="In case of special mixture of fertilisers, Name and address of the person requiring the special mixture of fertiliser"
                trueLabelText="Applicable"
                falseLabelText="Not Applicable"
            />
            {(isSpecialMixtureApplicable || registrationData?.fertilizersMixture?.isApplicable) &&
                <>
                    <OLMSInputField
                        label="Name of the person" name={`fertilizersMixture.name`} control={control} errorMessage={errors.fertilizersMixture?.name?.message || null}
                    />
                    <OLMSAddressField
                        control={control}
                        namePrefix={`fertilizersMixture.addressOfPerson`}
                        errors={errors?.fertilizersMixture?.addressOfPerson}
                        isState={false}
                        title="Address"
                        isGeo={false}
                    />
                </>
            }
            <OLMSRadioGroup
                control={control}
                name="certificateRenewalReason.isApplicable"
                label="If the application is for renewal, indicate briefly why the original certificate could not be acted on within the period of its validity."
                trueLabelText="Applicable"
                falseLabelText="Not Applicable"
            />
            {(isCertificateRenewalReasonApplicable || registrationData?.certificateRenewalReason?.isApplicable) &&

                <View>
                    <OLMSInputField
                        label="Reason" name={`certificateRenewalReason.reason`} control={control} multiline={true} errorMessage={errors?.certificateRenewalReason?.reason?.message || null}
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
                    onPress={handleSubmit(submit, (formErrors) => {
                        console.log('certificate errors:', formErrors);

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