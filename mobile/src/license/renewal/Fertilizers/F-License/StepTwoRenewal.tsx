import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useFieldArray, useForm, useWatch } from 'react-hook-form';


import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { FertilizersManufacturingFLicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Messages } from '../../../../../shared/utilities/messages';
import DynamicProductCard from '../../../../fertilizers/manufacturing/options/RenderNPK';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { theme } from '../../../../theme/core';
import { categoryType, gradeAndCompositionType, NPGradeType, NPKComplexType, NPKGranulatedMixtureFertilizerType, APMixtureMicroNutrientsType, AssamStateGrades, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, DelhiStateGrades, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, KarnatakaStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, OrissaStateGrades, PunjabStateGrades, RajasthanStateGrades, TamilNaduStateGrades, UttarPradeshStateGrades, TelanganaStateGrades, WestBengalStateGrades } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

import { FLicenseEnums } from '../../../../../shared/utilities/enum/fertilizers';
import { customstyles } from '../../../../home/FertilizersLicenseModal';
import { styles } from '../../../../theme/stylesheet';
import { FertilizerManufacturingFLicenseRenewalFormData } from '../../../../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersSubcategory } from '../../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';
import { findAllFertilizersCategories, getGradesBySubCategoryId, findAllOtherSubcategories } from '../../../../composable/fertilizers';
import { showErrorToast } from '../../../../shared/utilities/toasts';


interface StepTwoProps {
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    nextStep: (data: Partial<FertilizerManufacturingFLicenseRenewalFormData>) => void;
    prevStep: () => void;
}


const StepTwo: React.FC<StepTwoProps> = ({ fertilizersApplication, nextStep, prevStep }) => {
    const [cardOption, setCardOption] = useState(false);
    const [otherApcard, setOtherApcard] = useState(false);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [allFSubcategories, setAllFSubcategories] = useState<FertilizersSubcategory[]>([]);
    const [otherCategories, setOtherCategories] = useState<FertilizersSubcategory[]>([]);
    const [otherSubOptionMap, setOtherSubOptionMap] = useState<Record<string, { label: string, value: string }[]>>({});

    const renewalRaw = fertilizersApplication
        ?.renewalData
        ?.renewalFormData
        ?.fLicenseSubCategories;

    const formRaw = fertilizersApplication?.formData?.fLicenseSubCategories;

    // only use renewalRaw if it has values:
    const hasRenewal = renewalRaw != null
        && (
            Array.isArray(renewalRaw) 
                ? renewalRaw.length > 0 
                : Object.keys(renewalRaw).length > 0
        );
    // Helper function to validate FertilizersSubcategory
    const isValidFertilizersSubcategory = (item: any): item is FertilizersSubcategory => {
        return typeof item === 'object' && 
               item !== null && 
               typeof item.id === 'string' && 
               typeof item.name === 'string' &&
               typeof item.categoryId === 'string';
    };

    // Ensure we always get an array of FertilizersSubcategory objects
    const rawApplication: FertilizersSubcategory[] = hasRenewal
        ? Array.isArray(renewalRaw) 
            ? renewalRaw.filter(isValidFertilizersSubcategory)
            : Object.values(renewalRaw!).filter(isValidFertilizersSubcategory)
        : formRaw
            ? Array.isArray(formRaw)
                ? formRaw.filter(isValidFertilizersSubcategory)
                : Object.values(formRaw).filter(isValidFertilizersSubcategory)
            : [];

    const application: FertilizersSubcategory[] = rawApplication.length > 0 ? rawApplication : [];
    console.log("application (processed): ", application);
    const npkData = fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.productWithInAPStore ?? [];
    const otherApData = fertilizersApplication?.renewalData?.renewalFormData?.praposedData?.productWithOtherThanAP ?? [];


    const rawSubcategories: FertilizersSubcategory[] = rawApplication
        ? Object.values(rawApplication)
        : [];
    const [selectedCategoriesTrack, setSelectedCategoriesTrack] = useState<FertilizersSubcategory[]>(rawSubcategories);
    console.log("renewal data : ", fertilizersApplication?.renewalData?.renewalFormData?.praposedData);
    console.log("rawApplication: ", fertilizersApplication
        ?.renewalData
        ?.renewalFormData
        ?.fLicenseSubCategories)

    const _defaultValues: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
        praposedData: {
            productWithInAPStore: npkData.length > 0 ? npkData : [
                {
                    category: '' as categoryType,
                    gradeAndComposition: [] as gradeAndCompositionType[],
                },
            ],
            productWithOtherThanAP: otherApData.length > 0 ? otherApData : [
                {
                    category: '' as categoryType,
                    gradeAndComposition: [] as gradeAndCompositionType[],
                },
            ],


        },
        fLicenseSubCategories: application,
    };

    const createProductDetailsSchema = (subcategory: string) => {
        // Using ZodTypeAny here because refine() returns ZodEffects, and we only need runtime validation
        // without strict compile-time schema shape. This avoids brittle generic juggling.
        let schema: z.ZodTypeAny = z.object({
            category: z.string().optional(),
            gradeAndComposition: z.array(z.string()).optional(),
        });

        if (subcategory === "NPK_GRANULATED_MIXTURE" || subcategory === "AP_MICRO_NUTRIENTS") {
            schema = schema
                .refine((data) => !!data.category, {
                    message: "Please select a category ",
                    path: ["category"],
                })
                .refine((data) => Array.isArray(data.gradeAndComposition) && data.gradeAndComposition.length > 0, {
                    message: "Please select at least one grade and composition",
                    path: ["gradeAndComposition"],
                });
        }

        if (subcategory === "OTHER_STATE_FORMULATIONS") {
            schema = schema
                .refine((data) => !!data.category, {
                    message: "Please select a category ",
                    path: ["category"],
                })
                .refine((data) => Array.isArray(data.gradeAndComposition) && data.gradeAndComposition.length > 0, {
                    message: "Please select at least one grade and composition",
                    path: ["gradeAndComposition"],
                });
        }
        return schema;
    };

    const getSchema = (rawSubcategories: FertilizersSubcategory[]) => {
        const names = rawSubcategories.map(s => s.name);
        const hasNPKGranulated = names.includes('NPK granulated mixture fertiliser');
        const hasAPMicroNutrients = names.includes('AP mixtures of micronutrients');
        const hasOtherStateFormulations = names.includes('Other State mixtures of micronutrients');

        const npkSchema = createProductDetailsSchema("NPK_GRANULATED_MIXTURE");
        const apSchema = createProductDetailsSchema("AP_MICRO_NUTRIENTS");
        const otherSchema = createProductDetailsSchema("OTHER_STATE_FORMULATIONS");

        const baseSchema = z.object({
            praposedData: z.object({
                productWithInAPStore: (hasNPKGranulated || hasAPMicroNutrients)
                    ? z.array(npkSchema)
                    : z.optional(z.array(z.any())),
                productWithOtherThanAP: hasOtherStateFormulations
                    ? z.array(otherSchema)
                    : z.optional(z.array(z.any()))
            }),
            fLicenseSubCategories: z.array(
                z.object({
                    id: z.string(),
                    categoryId: z.string(),
                    name: z.string(),
                })
            ).min(1, 'Select at least one fertilizer category')
        });

        return baseSchema;
    };

    const formSchema = useMemo(() => getSchema(selectedCategoriesTrack), [selectedCategoriesTrack]);
    const {
        control,
        handleSubmit,
        formState: { errors, isValid, isSubmitting },
        reset,
        setValue,
        trigger,
        watch,
        setError,
        clearErrors,
    } = useForm({
        mode: 'all',
        resolver: zodResolver(formSchema),
        defaultValues: _defaultValues,
    });

    const watchedCategories = useWatch({
        control,
        name: 'fLicenseSubCategories',
        defaultValue: _defaultValues.fLicenseSubCategories,
    })

    useEffect(() => {
        setSelectedCategoriesTrack(watchedCategories as FertilizersSubcategory[])
    }, [watchedCategories])

    const selectedCategories: FertilizersSubcategory[] = watch('fLicenseSubCategories') ?? rawSubcategories;

    const namesTrack = selectedCategoriesTrack.map(s => s.name);
    const shouldShowAP = namesTrack.includes('NPK granulated mixture fertiliser') || namesTrack.includes('AP mixtures of micronutrients');
    const shouldShowOther = namesTrack.includes('Other State mixtures of micronutrients');

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'praposedData.productWithInAPStore',
    });

    const {
        fields: otherAp,
        append: otherAPProduct,
        remove: other
    } = useFieldArray({
        control,
        name: 'praposedData.productWithOtherThanAP',
    })

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, reset]);

    //fetch categories from API
    useEffect(() => {
        try {
            const fetchCategories = async () => {
                const res = await findAllFertilizersCategories(true);
                if (res.length > 0) {
                    // Find F-license category and use its subcategories
                    const fCat = res.find(c => c.name === 'ManufacturingFLicense');
                    const subs = (fCat?.subcategories ?? []) as FertilizersSubcategory[];
                    setAllFSubcategories([{ id: 'All', name: 'All', categoryId: 'All' }, ...subs]);
                } else {
                    throw new Error("No categories found");
                }
            }
            fetchCategories();
        } catch (error) {
            console.log("error in fetching categories", error);
            showErrorToast(error as string);
        }
    }, []);

    // When Other State is selected, fetch its subcategories dynamically
    useEffect(() => {
        const loadOther = async () => {
            if (!shouldShowOther) return;
            try {
                const list = await findAllOtherSubcategories();
                setOtherCategories(list || []);
            } catch (e) {
                setOtherCategories([]);
            }
        };
        loadOther();
    }, [shouldShowOther]);

    // Prefetch grade options for existing rows so saved ids map to labels on revisit
    useEffect(() => {
        const prefetch = async () => {
            // Within AP
            const withinRows = (watch('praposedData.productWithInAPStore') || []) as Array<{ category: string; gradeAndComposition: string[] }>;
            for (let i = 0; i < withinRows.length; i++) {
                const row = withinRows[i];
                const display = row?.category;
                if (!display || subOptionsMap[display]) continue;
                const backendName = display === 'NPK Granulated Mixture' ? 'NPK granulated mixture fertiliser' : display === 'AP Micro Nutrients' ? 'AP mixtures of micronutrients' : '';
                if (!backendName) continue;
                const sub = selectedCategoriesTrack.find(s => s.name === backendName);
                if (!sub) continue;
                try {
                    const grades = await getGradesBySubCategoryId(sub.id);
                    const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                    setSubOptionsMap(prev => ({ ...prev, [display]: options }));
                } catch {}
            }

            // Other State
            if (shouldShowOther) {
                // Ensure otherCategories fetched
                if (otherCategories.length === 0) {
                    try {
                        const list = await findAllOtherSubcategories();
                        setOtherCategories(list || []);
                    } catch {}
                }
                const otherRows = (watch('praposedData.productWithOtherThanAP') || []) as Array<{ category: string; gradeAndComposition: string[] }>;
                for (let i = 0; i < otherRows.length; i++) {
                    const row = otherRows[i];
                    const display = row?.category;
                    if (!display || otherSubOptionMap[display]) continue;
                    const sub = otherCategories.find(s => s.name === display);
                    if (!sub) continue;
                    try {
                        const grades = await getGradesBySubCategoryId(sub.id);
                        const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
                        setOtherSubOptionMap(prev => ({ ...prev, [display]: options }));
                    } catch {}
                }
            }
        };
        prefetch();
    }, [selectedCategoriesTrack, shouldShowOther, otherCategories.length]);

    const [otherApProductSelections] = useState<{ category1: string; subOptions1: string[] }[]>([
        { category1: '', subOptions1: [] },
    ]);

    const enumToDropdownOptions = (enumObj: object) => {
        return Object.values(enumObj).map(value => ({
            label: value,
            value: value
        }));
    };
    // Build dynamic grade options when a category is selected using backend subcategory id.
    // Keys are display labels used in StepTwo rows (not backend names), because the UI
    // shows friendlier labels while the backend identifies subcategories by id.
    const DISPLAY_NPK = 'NPK Granulated Mixture';
    const DISPLAY_AP = 'AP Micro Nutrients';
    const BACKEND_NPK = 'NPK granulated mixture fertiliser';
    const BACKEND_AP = 'AP mixtures of micronutrients';

    const getAvailableCategoryOptions = (currentIndex: number) => {
        const currentSelections = watch("praposedData.productWithInAPStore") || [];
        const selectedCategories = currentSelections
            .filter((_, idx) => idx !== currentIndex)
            .map(item => item.category);
        const labels: string[] = [];
        if (namesTrack.includes('NPK granulated mixture fertiliser')) labels.push(DISPLAY_NPK);
        if (namesTrack.includes('AP mixtures of micronutrients')) labels.push(DISPLAY_AP);
        return labels
            .filter((label) => !selectedCategories.includes(label as categoryType))
            .map((label) => ({ label, value: label }));
    };

    const handleCategorySelect = async (value: string, index: number) => {
        setValue(`praposedData.productWithInAPStore.${index}.category`, value as categoryType);
        setValue(`praposedData.productWithInAPStore.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
        trigger(`praposedData.productWithInAPStore.${index}.gradeAndComposition`);

        // Map display label to backend subcategory name and fetch grades by id
        const backendName = value === DISPLAY_NPK ? BACKEND_NPK : value === DISPLAY_AP ? BACKEND_AP : '';
        if (!backendName) return;
        // Find the chosen subcategory object (provides the id required by backend)
        const sub = selectedCategoriesTrack.find(s => s.name === backendName);
        if (!sub) return;
        try {
            const grades = await getGradesBySubCategoryId(sub.id);
            // Cache options keyed by the display label for the current row type
            const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
            setSubOptionsMap((prev) => ({ ...prev, [value]: options }));
        } catch (e) {
            // If backend call fails, leave options empty for this category
        }
    };

    const applyGradesSelection = (
        values: string[],
        index: number,
        fieldName: 'praposedData.productWithInAPStore' | 'praposedData.productWithOtherThanAP'
    ) => {
        const category = watch(`${fieldName}.${index}.category`) as string | undefined;
        const currentMap = fieldName === 'praposedData.productWithInAPStore' ? subOptionsMap : otherSubOptionMap;
        if (!category || !currentMap[category]) {
            setValue(`${fieldName}.${index}.gradeAndComposition`, [] as gradeAndCompositionType[], { shouldValidate: true });
            return;
        }
        const existing = (watch(`${fieldName}.${index}.gradeAndComposition`) || []) as string[];
        const allOptionValues = currentMap[category].filter(o => o.value !== 'All').map(o => o.value);
        if (values.includes('All')) {
            const alreadyAll = allOptionValues.every(v => existing.includes(v));
            if (alreadyAll) {
                setValue(`${fieldName}.${index}.gradeAndComposition`, [] as gradeAndCompositionType[], { shouldValidate: true });
            } else {
                setValue(`${fieldName}.${index}.gradeAndComposition`, allOptionValues as gradeAndCompositionType[], { shouldValidate: true });
            }
        } else {
            const cleaned = values.filter(v => v !== 'All');
            setValue(`${fieldName}.${index}.gradeAndComposition`, cleaned as gradeAndCompositionType[], { shouldValidate: true });
        }
    };

    const handleSubOptionsSelect = (values: string[], index: number) => {
        applyGradesSelection(values, index, 'praposedData.productWithInAPStore');
    };

    const handleAddProduct = () => {
        const availableCategories = getAvailableCategoryOptions(fields.length);
        if (availableCategories.length > 0) {
            append({
                category: '' as categoryType, // You can pre-fill with availableCategories[0] if needed
                gradeAndComposition: [] as gradeAndCompositionType[],
            });
        }
    };

    const handleRemoveProduct = (index: number) => {
        remove(index);
    };
    const getAvailableOtherAPOptions = (currentIndex: number) => {
        const otherApProductSelections = watch("praposedData.productWithOtherThanAP") || [];
        const selectedCategories = otherApProductSelections
            .filter((_, idx) => idx !== currentIndex)
            .map(item => item.category);

        return otherCategories
            .filter((sub) => !selectedCategories.includes(sub.name))
            .map((sub) => ({ label: sub.name, value: sub.name }));
    };
    const handleOtherApCategorySelect = async (value: string, index: number) => {
        setValue(`praposedData.productWithOtherThanAP.${index}.category`, value as categoryType);
        setValue(`praposedData.productWithOtherThanAP.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
        trigger(`praposedData.productWithOtherThanAP.${index}.gradeAndComposition`);
        // Find subcategory by display name to obtain its backend id, then fetch grades
        const sub = otherCategories.find((s) => s.name === value);
        if (!sub) return;
        try {
            const grades = await getGradesBySubCategoryId(sub.id);
            const options = [{ label: 'All', value: 'All' }, ...grades.map((g: any) => ({ label: g.label, value: g.key }))];
            setOtherSubOptionMap((prev) => ({ ...prev, [value]: options }));
        } catch (e) {
            // leave options empty if fetch fails
        }
    };
    const handleSubOptionsOtherApSelect = (values: string[], index: number) => {
        applyGradesSelection(values, index, 'praposedData.productWithOtherThanAP');
    };
    const handleAddProductOtherAp = () => {
        const availableCategories = getAvailableOtherAPOptions(otherAp.length);
        if (availableCategories.length > 0) {
            otherAPProduct({
                category: '' as categoryType, // You can pre-fill with availableCategories[0] if needed
                gradeAndComposition: [] as gradeAndCompositionType[],
            });
        }
    };

    const handleRemoveProductOtherAp = (index: number) => {
        other(index);
    };

    const handleStepTwo = (
        data: Partial<FertilizerManufacturingFLicenseRenewalFormData>,
    ) => {
        const selected = (data.fLicenseSubCategories || []) as FertilizersSubcategory[];
        const selectedNames = selected.map(s => s.name);
        let hasErrors = false;

        // Clear previous errors
        clearErrors(`fLicenseSubCategories`);
        // Validate within-AP products
        if (selectedNames.includes('NPK granulated mixture fertiliser') ||
            selectedNames.includes('AP mixtures of micronutrients')) {

            const apProducts = data?.praposedData?.productWithInAPStore || [];
            // Check for NPK products
            // NPK
            if (selectedNames.includes('NPK granulated mixture fertiliser')) {
                const hasNPK = apProducts.some(p => p.category as any === 'NPK Granulated Mixture');
                if (!hasNPK) {
                    setError('fLicenseSubCategories', {
                        type: 'manual',
                        message: 'Please add at least one NPK Granulated Mixture product'
                    });
                    hasErrors = true;
                }
            }

            // AP Micro
            if (selectedNames.includes('AP mixtures of micronutrients')) {
                const hasAP = apProducts.some(p => p.category as any === 'AP Micro Nutrients');
                if (!hasAP) {
                    setError('fLicenseSubCategories', {
                        type: 'manual',
                        message: 'Please add at least one AP Micro Nutrients product'
                    });
                    hasErrors = true;
                }
            }

        }

        // Validate Other State products
        if (selectedNames.includes('Other State mixtures of micronutrients')) {
            const otherProducts = data?.praposedData?.productWithOtherThanAP || [];

            if (otherProducts.length === 0) {
                setError('praposedData.productWithOtherThanAP', {
                    type: 'manual',
                    message: 'Please add at least one product for Other State Formulations'
                });
                hasErrors = true;
            }
        }

        // Prevent submission if errors
        if (hasErrors) return;
        const applicationData: Partial<FertilizerManufacturingFLicenseRenewalFormData> = {
            ...data,
            praposedData: {
                productWithInAPStore: (data?.praposedData?.productWithInAPStore ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
                productWithOtherThanAP: (data?.praposedData?.productWithOtherThanAP ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
            },
            exsistingData: {
                productWithInAPStore: (fertilizersApplication?.formData?.productWithInAPStore ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
                productWithOtherThanAP: (fertilizersApplication?.formData?.productWithOtherThanAP ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
            },
            fLicenseSubCategories: data?.fLicenseSubCategories ?? [],

        };
        nextStep(applicationData);
        console.log('Step Two Data:', applicationData);
    };
    const handlePrevious = () => {
        prevStep();
    };
    const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
    };

    // NOTE: Dynamic F-license selector
    // We render options from backend subcategories. A synthetic "All" option is UI-only:
    // it toggles selection state but is NOT persisted in form values to avoid polluting payloads.
    // Toggling "All" selects/clears all specific subcategories (everything except the synthetic sentinel).
    const renderFlicenseOptions = () => (
        <View style={customstyles.optionsContainer}>
            {allFSubcategories.map(option => {
                // Consider 'All' checked when all real subcategories are selected
                const specifics = allFSubcategories.filter(o => o.id !== 'All');
                const isAllSelected = specifics.length > 0 && specifics.every(s => selectedCategoriesTrack.some(u => u.id === s.id));
                const isSelected = option.id === 'All'
                    ? isAllSelected
                    : selectedCategoriesTrack.some(s => s.id === option.id);
                let updated: FertilizersSubcategory[] = selectedCategoriesTrack;
                const onPress = () => {
                    if (option.name === 'All') {
                        // Toggle All for object selections; do not persist synthetic All
                        updated = isAllSelected ? [] : specifics;
                    } else {
                        // Toggle by id
                        updated = isSelected
                            ? selectedCategoriesTrack.filter(s => s.id !== option.id)
                            : [...selectedCategoriesTrack.filter(s => s.id !== 'All'), option];
                        const hasAllSpecifics = specifics.every(s => updated.some(u => u.id === s.id));
                        if (hasAllSpecifics) {
                            updated = specifics;
                        }
                    }

                    setValue('fLicenseSubCategories', updated, { shouldValidate: true, shouldTouch: true, shouldDirty: true });
                    trigger(`fLicenseSubCategories`);
                };
                return (
                    <TouchableOpacity
                        key={option.id}
                        onPress={onPress}
                        style={customstyles.checkboxContainer}
                    >
                        <View
                            style={[
                                customstyles.checkbox,
                                isSelected
                                    ? customstyles.checkboxChecked
                                    : customstyles.checkboxUnchecked,
                            ]}
                        >
                            {isSelected && <View style={customstyles.innerCircle} />}
                        </View>
                        <Text
                            style={[
                                customstyles.checkboxLabel,
                                isSelected
                                    ? styles.selectedRadioText
                                    : styles.unSelectedRadioText,
                            ]}
                        >
                            {option.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );

    return (
        <View style={style.formContainer}>
            <View style={style.textView}>
                <Text style={style.fieldsheader}>
                    Product details for NPK granulated mixture fertiliser & Other state formulations
                    <Text style={style.requiredIcon}>*</Text>
                </Text>
            </View>
            <View>
                {renderFlicenseOptions()}
                <Text style={style.errorText}>{errors?.fLicenseSubCategories?.message ?? 
                errors?.fLicenseSubCategories?.[0]?.message ?? 
                null}</Text>
            </View>
            <View style={style.textView}>
                <Text style={style.text}>
                    Full particulars regarding specifications of the physical/granulated/special mixtures of fertilizers/organic fertilisers/bio fertilizers for which the certificate is required & the raw materials used in making the mixture
                    <Text style={style.requiredIcon}>*</Text>
                </Text>
            </View>
            {shouldShowAP && (
                <View style={style.addressOutline}>
                    <TouchableOpacity onPress={() => setCardOption(!cardOption)}>
                        <View style={style.addressHeader}>
                            <Text style={style.cardHeader}>Products within AP state </Text>
                            <MaterialCommunityIcons
                                name="chevron-down"
                                size={24}
                                color={theme.colors.olms_primary_black}
                                onPress={() => setCardOption(!cardOption)}
                            />
                        </View>
                    </TouchableOpacity>
                    <View style={style.cardView}>
                        {fields.map((field, index) => {
                            const selectedCategory = watch(`praposedData.productWithInAPStore.${index}.category`);
                            const selectedSubOptions = watch(`praposedData.productWithInAPStore.${index}.gradeAndComposition`);
                            const availableCategoryOptions = getAvailableCategoryOptions(index);

                            return (
                                <DynamicProductCard
                                    key={field.id}
                                    index={index}
                                    title="Product"
                                    control={control}
                                    options={availableCategoryOptions}
                                    selectedCategory={selectedCategory}
                                    subOptionsMap={subOptionsMap}
                                    selectedSubOptions={selectedSubOptions as unknown as string[]}
                                    onCategorySelect={handleCategorySelect}
                                    onSubOptionsSelect={handleSubOptionsSelect}
                                    onAddPress={handleAddProduct}
                                    isAddVisible={index === fields.length - 1}
                                    namePrefix={`praposedData.productWithInAPStore.${index}`}
                                    errors={errors?.praposedData?.productWithInAPStore?.[index]}
                                    onRemove={handleRemoveProduct}

                                />
                            );
                        })}
                    </View>
                </View>
            )}
            {shouldShowOther && (
                <View style={style.addressOutline}>
                    <TouchableOpacity onPress={() => setOtherApcard(!otherApcard)}>
                        <View style={style.addressHeader}>
                            <Text style={style.cardHeader}>Products otherthan AP state </Text>
                            <MaterialCommunityIcons
                                name="chevron-down"
                                size={24}
                                color={theme.colors.olms_primary_black}
                                onPress={() => setOtherApcard(!otherApcard)}
                            />
                        </View>
                    </TouchableOpacity>
                    <View style={style.cardView}>
                        {otherAp.map((item, index) => {
                            const selectedCategory1 = watch(`praposedData.productWithOtherThanAP.${index}.category`);
                            const selectedSubOptions = watch(`praposedData.productWithOtherThanAP.${index}.gradeAndComposition`);
                            const availableCategory = getAvailableOtherAPOptions(index);
                            return (
                                <DynamicProductCard
                                    key={item.id}
                                    index={index}
                                    title="Product"
                                    control={control}
                                    options={availableCategory}
                                    selectedCategory={selectedCategory1}
                                    subOptionsMap={otherSubOptionMap}
                                    selectedSubOptions={selectedSubOptions as unknown as string[]}
                                    onCategorySelect={handleOtherApCategorySelect}
                                    onSubOptionsSelect={handleSubOptionsOtherApSelect}
                                    onAddPress={handleAddProductOtherAp}
                                    isAddVisible={index === otherAp.length - 1}
                                    namePrefix={`praposedData.productWithOtherThanAP.${index}`}
                                    errors={errors?.praposedData?.productWithOtherThanAP?.[index]}
                                    onRemove={handleRemoveProductOtherAp}
                                />
                            );
                        })}

                    </View>
                </View>
            )}
            <View style={style.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handlePrevious}
                    leftIcon="chevron-back"
                    isPrev={true}
                    buttonSizeStyle={style.prevButtonSize}
                    buttonStyle={style.preButtonText}
                    linearColors={['#FFFFFF', '#FFFFFF']}

                />
                <OLMSFButton
                    title={'Next'}
                    onPress={handleSubmit(handleStepTwo, handleValidation)}
                    disabled={false}
                    buttonSizeStyle={style.nextButtonSize1}
                    buttonStyle={style.nextButtonText}
                    isValid={isValid}
                />
            </View>
        </View>
    );
};
export default StepTwo;

const style = StyleSheet.create({
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 15,
    },
    section: {
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 10,
    },
    sectionTitle: {
        fontWeight: '700',
        fontSize: theme.fontSizes.olms_medium,
    },
    sectionData: {
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 5,
    },
    errorText: {
        color: 'red',
        fontSize: theme.fontSizes.olms_small,
        marginBottom: 5,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    formContainer: {
        flex: 1,
        paddingHorizontal: 30,
    },
    text: {
        fontSize: 14,
        fontWeight: 'bold',
        lineHeight: 20,
        gap: 5,
        marginTop: 10,
    },
    cardView: {
        marginTop: 3,
        padding: 10
    },
    addressOutline: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 5,
        backgroundColor: theme.colors.olms_primary_white,
        marginTop: 5,

    },
    addressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 10,
        marginLeft: 5,
    },
    cardHeader: {
        textAlign: 'left',
        fontSize: theme.fontSizes.olms_medium,
        letterSpacing: 0,
        color: theme.colors.olms_primary_black,
        opacity: 1,
        marginTop: 5,
        fontWeight: 'bold',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    preButtonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
    },
    nextButtonSize1: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
});