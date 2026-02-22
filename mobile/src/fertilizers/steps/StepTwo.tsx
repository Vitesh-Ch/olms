import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';
import { get, useFieldArray, useForm, useWatch } from 'react-hook-form';
import DynamicProductCard from '../manufacturing/options/RenderNPK';
import { NPGradeType, NPKComplexType, NPKGranulatedMixtureFertilizerType, APMixtureMicroNutrientsType, FertilizersManufacturingFLicenseFormData, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, DelhiStateGrades, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, KarnatakaStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, OrissaStateGrades, PunjabStateGrades, RajasthanStateGrades, TamilNaduStateGrades, TelanganaStateGrades, UttarPradeshStateGrades, WestBengalStateGrades, AssamStateGrades, categoryType, gradeAndCompositionType, ProductDetails } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData'
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSButton from '../../shared/components/OLMSButton';
import { Messages } from '../../../shared/utilities/messages';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSFButton from '../../shared/components/OLMSFButton';
import { LegacyFertilizerDetails } from '../../../shared/interfaces/legacy/legacy.interface';
import { FLicenseEnums } from '../../../shared/utilities/enum/fertilizers';
import { customstyles } from '../../home/FertilizersLicenseModal';
import { styles } from '../../theme/stylesheet';
import { FertilizersSubcategory } from '../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';
import { findAllFertilizersCategories, getGradesBySubCategoryId, findAllOtherSubcategories } from '../../composable/fertilizers';
import { showErrorToast } from '../../shared/utilities/toasts';

interface StepTwoProps {
    fertilizersApplication: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
    nextStep: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    prevStep: () => void;
}

const StepTwo: React.FC<StepTwoProps> = ({ fertilizersApplication, nextStep, prevStep }) => {
    const [cardOption, setCardOption] = useState(false);
    const [otherApcard, setOtherApcard] = useState(false);
    const [subOptionsMap, setSubOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [allFSubcategories, setAllFSubcategories] = useState<FertilizersSubcategory[]>([])
    const [otherCategories, setOtherCategories] = useState<FertilizersSubcategory[]>([]);
    const [otherSubOptionMap, setOtherSubOptionMap] = useState<Record<string, { label: string, value: string }[]>>({});

    const application = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.fLicenseSubCategories;
    const npkData = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.productWithInAPStore ?? [];
    const otherApData = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.productWithOtherThanAP ?? [];
    console.log("application: ", application);
    // Helper function to validate FertilizersSubcategory
    const isValidFertilizersSubcategory = (item: any): item is FertilizersSubcategory => {
        return typeof item === 'object' && 
               item !== null && 
               typeof item.id === 'string' && 
               typeof item.name === 'string' &&
               typeof item.categoryId === 'string';
    };

    // Ensure we always get an array of FertilizersSubcategory objects
    const rawApplication: FertilizersSubcategory[] = application
        ? Array.isArray(application)
            ? application.filter(isValidFertilizersSubcategory)
            : Object.values(application).filter(isValidFertilizersSubcategory)
        : [];

    const rawSubcategories: FertilizersSubcategory[] = rawApplication.length > 0 ? rawApplication : [];
    const [selectedCategoriesTrack, setSelectedCategoriesTrack] = useState<FertilizersSubcategory[]>(rawSubcategories);


    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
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
        fLicenseSubCategories: rawApplication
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
            fLicenseSubCategories: z.array(
                z.object({
                    id: z.string(),
                    categoryId: z.string(),
                    name: z.string(),
                })
            ).min(1, 'Select at least one fertilizer category')
        });

        // Extended schemas
        return baseSchema.extend({
            productWithInAPStore: (hasNPKGranulated || hasAPMicroNutrients)
                ? z.array(npkSchema)
                : z.optional(z.array(z.any())),
            productWithOtherThanAP: hasOtherStateFormulations
                ? z.array(otherSchema)
                : z.optional(z.array(z.any()))
        });
    };

    const formSchema = useMemo(() => getSchema(selectedCategoriesTrack), [selectedCategoriesTrack]);
    const {
        control,
        handleSubmit,
        formState: { errors, isValid, isSubmitting },
        reset,
        setValue,
        watch,
        trigger,
        resetField,
        setError,
        clearErrors,
        register
    } = useForm({
        resolver: zodResolver(formSchema),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'productWithInAPStore',
    });

    const {
        fields: otherAp,
        append: otherAPProduct,
        remove: otherRemove
    } = useFieldArray({
        control,
        name: 'productWithOtherThanAP',
    })
    const watchedCategories = watch('fLicenseSubCategories') ?? [];

    useEffect(() => {
        console.log('Form values updated:', watch('fLicenseSubCategories'));
    }, [watch('fLicenseSubCategories')]);

    useEffect(() => {
        setSelectedCategoriesTrack(watchedCategories  as FertilizersSubcategory[])
    }, [watchedCategories])

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, reset]);
    useEffect(() => { register('fLicenseSubCategories') }, [register]);

    const namesTrack = selectedCategoriesTrack.map(s => s.name);
    const hasOtherStateFormulations = namesTrack.includes('Other State mixtures of micronutrients');
    const withinApFormulations = namesTrack.includes('NPK granulated mixture fertiliser') || namesTrack.includes('AP mixtures of micronutrients');

    useEffect(() => {
        if (!withinApFormulations && fields.length > 0) {
            fields.forEach((_, i) => remove(i));
            append({ category: '' as categoryType, gradeAndComposition: [] });
        }
        setCardOption(withinApFormulations);
    }, [withinApFormulations]);

    useEffect(() => {
        if (!hasOtherStateFormulations && otherAp.length > 0) {
            otherAp.forEach((_, i) => otherRemove(i));
            otherAPProduct({ category: '' as categoryType, gradeAndComposition: [] });
        }
        setOtherApcard(hasOtherStateFormulations);
        // When Other State is selected, fetch its subcategories dynamically (by id)
        const loadOther = async () => {
            if (!hasOtherStateFormulations) return;
            try {
                const list = await findAllOtherSubcategories();
                setOtherCategories(list || []);
            } catch (e) {
                setOtherCategories([]);
            }
        };
        loadOther();
    }, [hasOtherStateFormulations]);


    const hasNPK = namesTrack.includes('NPK granulated mixture fertiliser');
    const hasAP = namesTrack.includes('AP mixtures of micronutrients');

    useEffect(() => {
        const current = watch('productWithInAPStore') as Array<{ category: string; gradeAndComposition: any[] }>;
        if (!hasNPK) {
            const filtered = current.filter(item => item.category !== 'NPK Granulated Mixture');
            setValue('productWithInAPStore', filtered, { shouldValidate: true });
        }
        if (!hasAP) {
            const filtered = (watch('productWithInAPStore') as any[])
                .filter(item => item.category !== 'AP Micro Nutrients');
            setValue('productWithInAPStore', filtered, { shouldValidate: true });
        }
        trigger('productWithInAPStore');
    }, [hasNPK, hasAP]);


    const [otherApProductSelections] = useState<{ category1: string; subOptions1: string[] }[]>([
        { category1: '', subOptions1: [] },
    ]);

    const enumToDropdownOptions = (enumObj: object) => {
        return Object.values(enumObj).map(value => ({
            label: value,
            value: value
        }));
    };
    // const enumOptionsMap: Record<string, { label: string; value: string }[]> = {};
    // const otherEnumOptionsMap: Record<string, { label: string; value: string }[]> = {};

    // Build dynamic grade options when a category is selected using backend subcategory id.
    // Keys are display labels used in StepTwo rows (not backend names), because the UI
    // shows friendlier labels while the backend identifies subcategories by id.
    const DISPLAY_NPK = 'NPK Granulated Mixture';
    const DISPLAY_AP = 'AP Micro Nutrients';
    const BACKEND_NPK = 'NPK granulated mixture fertiliser';
    const BACKEND_AP = 'AP mixtures of micronutrients';


    // Build Other-State category dropdown from backend-provided subcategories (names)
    const getAvailableOtherAPOptions = (currentIndex: number) => {
        const otherApProductSelections = watch("productWithOtherThanAP") || [];
        const selectedCategories = otherApProductSelections
            .filter((_: unknown, idx: number) => idx !== currentIndex)
            .map((item: { category: string }) => item.category);

        return otherCategories
            .filter((sub) => !selectedCategories.includes(sub.name))
            .map((sub) => ({ label: sub.name, value: sub.name }));
    };
    // Compute available category labels per row, preventing duplicate selections in sibling rows.
    // Within-AP rows only allow NPK and/or AP Micro based on selected subcategories above.
    const getAvailableCategoryOptions = (currentIndex: number) => {
        const currentSelections = watch('productWithInAPStore') || [];
        const selectedCategories = currentSelections
            .filter((_: unknown, idx: number) => idx !== currentIndex)
            .map((item: { category: string }) => item.category);
        const labels: string[] = [];
        if (hasNPK) labels.push(DISPLAY_NPK);
        if (hasAP) labels.push(DISPLAY_AP);
        return labels
            .filter((label) => !selectedCategories.includes(label as categoryType))
            .map((label) => ({ label, value: label }));
    };

    // When a row category is chosen, update form, then fetch its grades by subcategory id,
    // mirroring the web: map display label -> backend subcategory name -> find subcategory -> fetch grades.
    const handleCategorySelect = async (value: string, index: number) => {
        setValue(`productWithInAPStore.${index}.category`, value as categoryType);
        setValue(`productWithInAPStore.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
        trigger(`productWithInAPStore.${index}.gradeAndComposition`);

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
        fieldName: 'productWithInAPStore' | 'productWithOtherThanAP'
    ) => {
        const category = watch(`${fieldName}.${index}.category`) as string | undefined;
        const currentMap = fieldName === 'productWithInAPStore' ? subOptionsMap : otherSubOptionMap;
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
        applyGradesSelection(values, index, 'productWithInAPStore');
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
    const handleOtherApCategorySelect = async (value: string, index: number) => {
        setValue(`productWithOtherThanAP.${index}.category`, value as categoryType);
        setValue(`productWithOtherThanAP.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
        trigger(`productWithOtherThanAP.${index}.gradeAndComposition`);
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
        applyGradesSelection(values, index, 'productWithOtherThanAP');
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
        otherRemove(index);
    };

    const handleStepTwo = (
        data: Partial<FertilizersManufacturingFLicenseFormData>,
    ) => {
        const selected = (data.fLicenseSubCategories || []) as FertilizersSubcategory[];
        const selectedNames = selected.map(s => s.name);
        let hasErrors = false;

        // Clear previous errors
        clearErrors(`fLicenseSubCategories`);
        // Validate within-AP products
        if (selectedNames.includes('NPK granulated mixture fertiliser') ||
            selectedNames.includes('AP mixtures of micronutrients')) {

            const apProducts = data.productWithInAPStore || [];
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
            const otherProducts = data.productWithOtherThanAP || [];

            if (otherProducts.length === 0) {
                setError('fLicenseSubCategories', {
                    type: 'manual',
                    message: 'Please add at least one product for Other State Formulations'
                });
                hasErrors = true;
            }
        }

        // Prevent submission if errors
        if (hasErrors) return;

        const applicationData: Partial<FertilizersManufacturingFLicenseFormData> = {
            ...data,
            productWithInAPStore: (data.productWithInAPStore ?? []).map(item => ({
                category: item.category,
                gradeAndComposition: item.gradeAndComposition,
            })),
            productWithOtherThanAP: (data.productWithOtherThanAP ?? []).map(item => ({
                category: item.category,
                gradeAndComposition: item.gradeAndComposition,
            })),
            fLicenseSubCategories: data?.fLicenseSubCategories ?? []

        };
        nextStep(applicationData);

    };
    const handlePrevious = () => {
        prevStep();
    };
    const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
    };

    //fetch categories from API
    useEffect(() => {
        try {
            const fetchCategories = async () => {
                const res = await findAllFertilizersCategories(true);
                if (res.length > 0) {
                    // Find F-license category and use its subcategories
                    const fCat = res.find(c => c.name === 'ManufacturingFLicense');
                    const subs = (fCat?.subcategories ?? []) as unknown as FertilizersSubcategory[];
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

    }, [])

	// Prefetch grade options for existing rows so saved ids map to labels on revisit
	useEffect(() => {
		const prefetch = async () => {
			// Within AP
			const withinRows = (watch('productWithInAPStore') || []) as Array<{ category: string; gradeAndComposition: string[] }>;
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
			if (hasOtherStateFormulations) {
				// Ensure otherCategories fetched
				if (otherCategories.length === 0) {
					try {
						const list = await findAllOtherSubcategories();
						setOtherCategories(list || []);
					} catch {}
				}
				const otherRows = (watch('productWithOtherThanAP') || []) as Array<{ category: string; gradeAndComposition: string[] }>;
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
	}, [selectedCategoriesTrack, hasOtherStateFormulations, otherCategories.length]);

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
            {withinApFormulations && (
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
                            const selectedCategory = watch(`productWithInAPStore.${index}.category`);
                            const selectedSubOptions = watch(`productWithInAPStore.${index}.gradeAndComposition`);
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
                                    namePrefix={`productWithInAPStore.${index}`}
                                    errors={errors.productWithInAPStore?.[index]}
                                    onRemove={handleRemoveProduct}

                                />
                            );
                        })}
                    </View>
                </View>
            )}
            {hasOtherStateFormulations && (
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
                            const selectedCategory1 = watch(`productWithOtherThanAP.${index}.category`);
                            const selectedSubOptions = watch(`productWithOtherThanAP.${index}.gradeAndComposition`);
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
                                    namePrefix={`productWithOtherThanAP.${index}`}
                                    errors={errors?.productWithOtherThanAP?.[index]}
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
    errorText: {
        color: 'red',
        fontSize: theme.fontSizes.olms_small,
        marginBottom: 5,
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