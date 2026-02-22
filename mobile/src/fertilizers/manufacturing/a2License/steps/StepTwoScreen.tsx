import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../../../shared/utilities/messages';
import { nameValidation } from '../../../../../shared/validation/validation-schema';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { theme } from '../../../../theme/core';
import { FertilizersManufacturingA2LicenseFormData, A2ProductDetails, BusinessDetails } from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { F2ApplicationType, ManufacturingA2License } from '../../../../../shared/utilities/enum/fertilizers';
import OLMSDynamicRadioGroup from '../../../../shared/components/OLMSDynamicRadioGroup';
import DynamicA2ProductCard from '../utils/DynamicA2ProductCard';
import { a2licenseGradeAndCompositionType, BeneficialElementFertilizersType, BioFertilizersType, CustomizedFertilizersType, FortifiedFertilizersType, LiquidFertilizersType, NanoFertilizersType, NonEdibleDeOiledCakesType, OrganicFertilizersType, ProvisionalFertilizersType, StraightMicroNutrientsType, StraightNitrogenousFertilizersType, StraightPhosphorousFertilizersType, StraightPotassiumFertilizersType, StraightSulphurFertilizersType, WaterSolubleComplexFertilizersType, WaterSolubleMixtureFertilizersType } from '../../../../../shared/utilities/enum/a2LicenseEnums';
import AddProductModal from '../utils/AddProductModal';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { LegacyFertilizerDetails } from '../../../../../shared/interfaces/legacy/legacy.interface';
import { FertilizersSubcategory } from '../../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';
import { useFertilizers } from '../../../../composable/fertilizers';

interface Step {
    nextStep: (
        data: Partial<FertilizersManufacturingA2LicenseFormData>,
    ) => void;
    prevStep: () => void;
    fertilizersData: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
}

// NOTE: We are replacing enum-based grade mapping with API-driven options

const enumToDropdownOptions = (e: object) =>
    Object.values(e).map((v) => ({ label: String(v), value: String(v) }));

const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, fertilizersData }) => {

    const fd = (fertilizersData?.formData as Partial<FertilizersManufacturingA2LicenseFormData>) ?? {};
    const businessDetails = (fd.businessDetails ?? {}) as Partial<BusinessDetails>;
    const a2LicenseSubCategories = fd.a2LicenseSubCategories ?? [];
    const { findAllFertilizersCategories, getGradesBySubCategoryId } = useFertilizers();
    const [categories, setCategories] = useState<FertilizersSubcategory[]>([]);
    const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
    const [modalVisible, setModalVisible] = useState(false);

    const businessDetailsSchema = z.object({
        nameOfConcern: nameValidation('Firm Name'),
        f2ApplicationType: z.nativeEnum(F2ApplicationType, {
            errorMap: () => ({ message: 'Application Type is required' }),
        }),
    });

    const steptwoValidation = z.object({
        businessDetails: businessDetailsSchema,
        productDetails: z
            .array(
                z.object({
                    nameOfProduct: z.string().nonempty('Product category is required'),
                    chooseGrades: z.array(z.string()).min(1, 'At least one grade must be selected'),
                })
            )
            .min(1, 'At least one product must be added'),
    });

    const savedPD = (fertilizersData.formData as Partial<FertilizersManufacturingA2LicenseFormData>)?.productDetails;
    const seedProductDetails: A2ProductDetails[] =
        Array.isArray(savedPD) && savedPD.length > 0
            ? savedPD
            : a2LicenseSubCategories.map((cat) => ({
                // Support both legacy enum strings and new object shape { id, categoryId, name }
                nameOfProduct: typeof cat === 'string' ? cat : (cat as { name?: string })?.name ?? '',
                chooseGrades: []
            })).filter((p: A2ProductDetails) => !!p.nameOfProduct);

    const _defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = {
        businessDetails: {
            nameOfConcern: businessDetails?.nameOfConcern || '',
            // Use undefined instead of empty string to satisfy enum type and avoid lint/type errors
            f2ApplicationType: businessDetails?.f2ApplicationType || F2ApplicationType.MANUFACTURER,
        },
        productDetails: seedProductDetails,
    };

    const {
        control,
        handleSubmit,
        reset,
        getValues,
        setValue,
        formState: { errors, isValid },
    } = useForm<Partial<FertilizersManufacturingA2LicenseFormData>>({
        resolver: zodResolver(steptwoValidation),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    useEffect(() => {
        // Reset when subcategories snapshot changes; stringify for a stable dependency without type errors
        reset({ businessDetails: fd.businessDetails as Partial<BusinessDetails>, productDetails: seedProductDetails });
    }, [JSON.stringify(fd.a2LicenseSubCategories ?? []), reset]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'productDetails',
    });

    // Fetch A2 categories (excluding imported products as per web)
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                if (result) {
                    const a2 = result.find((item) => item.name === 'ManufacturingA2License');
                    const a2Categories = a2?.subcategories || [];
                    const allCat = [{ id: 'All', name: 'All', categoryId: 'All' } as FertilizersSubcategory];
                    setCategories([...allCat, ...a2Categories]);
                }
            } catch (error) {
                console.error('Error fetching A2 license categories:', error);
            }
        };
        fetchCategories();
    }, [findAllFertilizersCategories]);

    // Fetch grades for a given category id and store under its name
    const fetchGrades = async (categoryId: string, categoryName: string) => {
        try {
            const grades = await getGradesBySubCategoryId(categoryId);
            // Use unique value field; web uses grade.key. Fallback to id if key absent.
            const gradeOptions = grades.map((g: any) => ({ label: g.label, value: g.key ?? g.id }));
            setGradeOptionsMap((prev) => ({
                ...prev,
                [categoryName]: [{ label: 'All', value: 'All' }, ...gradeOptions],
            }));
        } catch (error) {
            console.error(`Error fetching grades for ${categoryName}:`, error);
        }
    };

    // Prefetch grade options for existing rows when categories are ready
    useEffect(() => {
        if (!categories.length) return;
        const existing = (getValues('productDetails') || []).map((p) => p?.nameOfProduct).filter(Boolean) as string[];
        existing.forEach((name) => {
            const cat = categories.find((c) => c.name === name);
            if (cat && cat.id && !gradeOptionsMap[name]) {
                fetchGrades(cat.id, name);
            }
        });
    }, [categories]);

    const handleStepTwoPrevious = () => {
        prevStep();
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', errors);
    };

    const existingCategories = getValues('productDetails')?.map(p => p.nameOfProduct!) || [];

    const humanize = (value: string) => value.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    const freshCategoryOptions = useMemo(() =>
        categories
            .filter((cat) => cat.id !== 'All' && !existingCategories.includes(cat.name))
            .map((cat) => ({ label: humanize(cat.name), value: cat.name })),
        [categories, existingCategories]
    );

    const handleAddCategory = (newCats: string[]) => {
        const catsToAdd = newCats.includes('All')
            ? categories.filter((c) => c.id !== 'All' && !existingCategories.includes(c.name)).map((c) => c.name)
            : newCats;

        catsToAdd.forEach((catName) => {
            if (!existingCategories.includes(catName)) {
                append({ nameOfProduct: catName, chooseGrades: [] });
                const selectedCategory = categories.find((c) => c.name === catName);
                if (selectedCategory && selectedCategory.id) {
                    fetchGrades(selectedCategory.id, catName);
                }
            }
        });

        setModalVisible(false);
    };

    useEffect(() => {
        reset({
            businessDetails: (fertilizersData.formData as Partial<FertilizersManufacturingA2LicenseFormData>)?.businessDetails as Partial<BusinessDetails>,
            productDetails: seedProductDetails
        });
    }, [a2LicenseSubCategories, reset, fertilizersData.formData]);

    const handleRemoveCategory = (cat: string) => {
        const idx = getValues('productDetails')?.findIndex(p => p.nameOfProduct === cat) ?? -1;
        if (idx >= 0) remove(idx);
    };

    const onSubmit = (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        // Map selected product names to real subcategory objects using fetched categories
        const cats = (data.productDetails || [])
            .map((p) => categories.find((c) => c.name === p.nameOfProduct!) || { id: '', categoryId: '', name: p.nameOfProduct! })
            .filter((c) => c.id !== '' && c.categoryId !== '');
        nextStep({ ...data, a2LicenseSubCategories: cats });
    };

    return (
        <View style={styles.formContainer}>
            <View style={styles.textContainer}>
                <View style={styles.textView}>
                    <Text style={styles.fieldsheader}>Business Details</Text>
                    <Text style={styles.requiredIcon}>*</Text>
                </View>
            </View>
            <View style={styles.topMargin}>
                <OLMSInputField
                    label="Firm Name"
                    control={control}
                    name="businessDetails.nameOfConcern"
                    errorMessage={errors?.businessDetails?.nameOfConcern?.message}
                />
            </View>
            <View style={styles.selectContainer}>
                <OLMSDynamicRadioGroup
                    control={control}
                    name="businessDetails.f2ApplicationType"
                    label="Whether the application is for"
                    required={true}
                    options={[
                        { label: 'Manufacturer', value: F2ApplicationType.MANUFACTURER },
                        { label: 'Importer', value: F2ApplicationType.IMPORTER },
                        { label: 'Pool handling agency', value: F2ApplicationType.POOL_HANDLING_AGENCY },
                        { label: 'Wholesale dealer', value: F2ApplicationType.WHOLESALE_DEALER },
                        { label: 'Retail dealer', value: F2ApplicationType.RETAIL_DEALER },
                    ]}
                    errorMessage={errors?.businessDetails?.f2ApplicationType?.message}
                />
            </View>
            <View style={styles.textContainer}>
                <View style={styles.textView}>
                    <Text style={styles.fieldsHeaderCenter}>Product Details</Text>
                    <Text style={styles.requiredIconCenter}>*</Text>
                </View>
            </View>
            {fields.map((field, idx) => {
                const cat = field.nameOfProduct!;
                const title = humanize(String(cat));
                const rawError = errors?.productDetails?.[idx]?.chooseGrades;
                const msg = Array.isArray(rawError)
                    ?
                    rawError.find(e => e?.message)?.message
                    : rawError?.message;
                const wrappedError = msg ? { chooseGrades: { message: msg } } : undefined;
                return (
                    <DynamicA2ProductCard
                        key={field.id}
                        index={idx}
                        title={title}
                        control={control}
                        namePrefix="productDetails"
                        subOptions={gradeOptionsMap[cat] ?? []}
                        selectedSubOptions={field.chooseGrades || []}
                        onSubOptionsSelect={vals => {
                            const arr = getValues('productDetails')!;
                            arr[idx].chooseGrades = vals as a2licenseGradeAndCompositionType[];
                            setValue('productDetails', arr);
                        }}
                        onRemove={() => handleRemoveCategory(field.nameOfProduct!)}
                        errors={wrappedError}
                    />
                );
            })}
            {errors.productDetails?.message && (
                <Text style={styles.errorText}>
                    {errors.productDetails.message}
                </Text>
            )}
            <Text style={styles.heading}>
                Would you like to add more products?
            </Text>
            <View style={styles.bottomButtonContainer}>
                <OLMSButton
                    title='+ Add Product'
                    onPress={() => setModalVisible(true)}
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={
                        freshCategoryOptions.length === 1 && freshCategoryOptions[0].value === 'ALL'
                            ? styles.disabledButton
                            : styles.previewButton
                    }
                    disabled={freshCategoryOptions.length === 1 && freshCategoryOptions[0].value === 'ALL'}
                />
            </View>
            <AddProductModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                manufacturingCategories={freshCategoryOptions}
                existingCategories={existingCategories}
                onAddProduct={handleAddCategory}
            />
            <View style={styles.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handleStepTwoPrevious}
                    isPrev={true}
                    leftIcon="chevron-back"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.buttonText}
                    linearColors={['#fff', '#fff']}
                />
                <OLMSFButton
                    title={Messages.DisplayMessages.next}
                    onPress={handleSubmit(onSubmit, handleValidation)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.previewButton}
                    isValid={isValid}
                />
            </View>
        </View>
    );
};

export default StepTwoScreen;

const styles = StyleSheet.create({
    formContainer: {
        flex: 1,
        paddingHorizontal: 30,
    },
    heading: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
        marginBottom: 5,
        marginTop: 15,
    },
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    buttonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
        marginRight: Platform.OS === 'android' ? 0 : 20,
    },
    nextButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    fieldsHeaderCenter: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
    },
    topMargin: {
        marginTop: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 50,
        marginTop: 20,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    requiredIconCenter: {
        color: theme.colors.olms_error_red,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    previewButton: {
        textAlign: 'left',
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -30,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    selectContainer: {
        marginVertical: 10
    },
    bottomButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 50,
        marginTop: 10,
    },
    errorText: {
        color: theme.colors.olms_error_red,
        marginVertical: 8
    },
    disabledButton: {
        textAlign: 'left',
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -30,
        color: theme.colors.olms_primary_black,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    }
});
