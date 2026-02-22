import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm, UseFormSetValue, useWatch } from "react-hook-form";
import { View, Text, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { z } from "zod";
import { FertilizerManufacturingA2LicenseApplication } from "../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { A2ProductDetails, BusinessDetails } from "../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { F2ApplicationType, ManufacturingA2License } from "../../../../../../shared/utilities/enum/fertilizers";
import { Messages } from "../../../../../../shared/utilities/messages";
import OLMSButton from "../../../../../shared/components/OLMSButton";
import OLMSDynamicRadioGroup from "../../../../../shared/components/OLMSDynamicRadioGroup";
import OLMSFButton from "../../../../../shared/components/OLMSFButton";
import OLMSInputField from "../../../../../shared/components/OLMSInputField";
import { theme } from "../../../../../theme/core";
import { ManufacturingA2RenewalFormData } from "../../../../../../shared/interfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import OLMSMultiSelectField from "../../../../../shared/components/OLMSMultiSelectField";
import OLMSSelectField from "../../../../../shared/components/OLMSSelectField";
// enums for renewal come from API; no static a2 enums imported here
import { useEffect, useRef, useState } from "react";
import { nameValidation } from "../../../../../../shared/validation/validation-schema";
import { confirmDelete } from "../../../../../shared/utilities/confirm-delete";
import { useFertilizers } from "../../../../../composable/fertilizers";
import { FertilizersSubcategory } from "../../../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface";
import OLMSCheckbox from "../../../../../shared/components/OLMSCheckbox";

interface Step {
    nextStep: (
        data: Partial<ManufacturingA2RenewalFormData>,
    ) => void;
    prevStep: () => void;
    fertilizersData: FertilizerManufacturingA2LicenseApplication;
}

// We'll fetch grades from API; gradeOptionsMap maps categoryName -> [{label,value}]

const useResetGradesOnCategoryChange = ({
    watchedProducts,
    setValue,
}: {
    watchedProducts: A2ProductDetails[];
    setValue: UseFormSetValue<ManufacturingA2RenewalFormData>;
}) => {
    const prevCategoriesRef = useRef<(string | undefined)[]>([]);

    useEffect(() => {
        watchedProducts.forEach((pd, index) => {
            const prevCategory = prevCategoriesRef.current[index];
            const currentCategory = pd.nameOfProduct;

            // Only reset if category has changed AND current one is truthy (not for newly added blank items)
            if (
                prevCategory !== undefined &&
                prevCategory !== currentCategory &&
                currentCategory
            ) {
                setValue(`praposedData.productA2Details.${index}.chooseGrades`, []);
            }
        });

        // Update previous categories for next comparison
        prevCategoriesRef.current = watchedProducts.map((p) => p.nameOfProduct);
    }, [watchedProducts, setValue]);
};


const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, fertilizersData }) => {
    const businessDetails =
        fertilizersData?.renewalData?.renewalFormData?.praposedData?.businessDetails ??
        ({} as BusinessDetails);
    const existingfirmName = fertilizersData?.renewalData?.renewalFormData?.exsistingData?.businessDetails?.nameOfConcern ?? '';
    const productDetails = fertilizersData?.renewalData?.renewalFormData?.praposedData?.productA2Details ?? [];
    const { findAllFertilizersCategories, getGradesBySubCategoryId } = useFertilizers();
    const [categories, setCategories] = useState<FertilizersSubcategory[]>([]);
    const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});

    const steptwoValidation = z.object({
        praposedData: z.object({
            isNameOfTheFirmChanged: z.boolean().optional(),
            businessDetails: z.object({
                // make optional here; we'll enforce it conditionally in superRefine
                nameOfConcern: z.string().optional(),
                f2ApplicationType: z.nativeEnum(F2ApplicationType, {
                    errorMap: () => ({ message: 'Application Type is required' }),
                }),
            }),
            productA2Details: z
                .array(
                    z.object({
                        nameOfProduct: z.string().nonempty('Product category is required'),
                        chooseGrades: z.array(z.string()).min(1, 'At least one grade must be selected'),
                    }),
                )
                .min(1, 'At least one product must be added'),
        }),
    }).superRefine((val, ctx) => {
        // If user requested a firm name change, validate the proposed name using the shared nameValidation schema
        const isRequested = val.praposedData?.isNameOfTheFirmChanged;
        const proposedName = val.praposedData?.businessDetails?.nameOfConcern ?? '';
        if (isRequested) {
            const nameSchema = nameValidation('Firm Name');
            const parsed = nameSchema.safeParse(proposedName);
            if (!parsed.success) {
                // attach error to praposedData.businessDetails.nameOfConcern
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: parsed.error.errors[0]?.message ?? 'Invalid firm name',
                    path: ['praposedData', 'businessDetails', 'nameOfConcern'],
                });
            }
        }
    });

    const { control, handleSubmit, watch, setValue, formState: { errors, isValid }, reset, trigger } =
        useForm<ManufacturingA2RenewalFormData>({
            resolver: zodResolver(steptwoValidation),
            mode: "all",
            defaultValues: {
                exsistingData:{
                  ...fertilizersData?.renewalData?.renewalFormData?.exsistingData,
                  businessDetails: {
                    nameOfConcern: existingfirmName,
                  }
                },
                praposedData: {
                    isNameOfTheFirmChanged: fertilizersData?.renewalData?.renewalFormData?.praposedData?.isNameOfTheFirmChanged ?? false,
                    businessDetails: {
                        nameOfConcern: businessDetails?.nameOfConcern ?? "",
                        f2ApplicationType: businessDetails.f2ApplicationType ?? "",
                    },
                    productA2Details:
                        productDetails.map((pd): A2ProductDetails => ({
                            nameOfProduct: pd.nameOfProduct,
                            chooseGrades: pd.chooseGrades,
                        })) ?? [],
                },
            },
        });



    // Fetch categories and grades from API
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
                console.error('Error fetching renewal A2 categories:', error);
            }
        };

        fetchCategories();
    }, [findAllFertilizersCategories]);

    const fetchGrades = async (categoryId: string, categoryName: string) => {
        try {
            const grades = await getGradesBySubCategoryId(categoryId);
            const gradeOptions = grades.map((g: any) => ({ label: g.label, value: g.key ?? g.id }));
            setGradeOptionsMap((prev) => ({ ...prev, [categoryName]: [{ label: 'All', value: 'All' }, ...gradeOptions] }));
        } catch (error) {
            console.error(`Error fetching grades for ${categoryName}:`, error);
        }
    };

    // NOTE: don't prefetch grades for all categories on mount - fetch grades only when
    // a category is actually selected (this avoids loading the server with large grade lists).

    // dynamic array of cards
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'praposedData.productA2Details',
    });

    const watched = useWatch({ control, name: "praposedData.productA2Details" });

    useResetGradesOnCategoryChange({ watchedProducts: watched ?? [], setValue });

    // When a category is selected in any row, ensure its grades are prefetched
    useEffect(() => {
        if (!categories.length) return; // wait until categories are loaded
        const names = (watched ?? []).map((p) => p?.nameOfProduct).filter(Boolean) as string[];
        names.forEach((name) => {
            if (!gradeOptionsMap[name]) {
                const cat = categories.find((c) => c.name === name);
                if (cat && cat.id) fetchGrades(cat.id, name);
            }
        });
    }, [watched, categories, gradeOptionsMap]);

    // 4) on mount, ensure one card
    useEffect(() => {
        if (fields.length === 0) {
            append({ nameOfProduct: '' as ManufacturingA2License, chooseGrades: [] });
        }
    }, []);

    const renderProductDetails = () => {
        const chosen = (watched ?? []).map((pd) => pd.nameOfProduct).filter(Boolean) as string[];
        return fields.map((item, index) => {
            const isLast = index === fields.length - 1;
            const pd = watched?.[index] || { nameOfProduct: "", chooseGrades: [] };

            // Build category options from fetched categories
            const categoryOptions = categories
                .filter((cat) => cat.id !== 'All')
                .map((cat) => ({ label: cat.name, value: cat.name }));

            // For this row, allow the currently selected one plus any not-yet-picked ones
            const filteredCategoryOptions = categoryOptions.filter(
                (opt) => opt.value === pd.nameOfProduct || !chosen.includes(opt.value),
            );

            const subOptions = gradeOptionsMap[String(pd.nameOfProduct)] ?? [];

            return (
                <View key={item.id} style={styles.cardContainer}>
                    <View style={styles.rowHeader}>
                        <Text style={styles.cardTitle}>Product {index + 1}</Text>
                        {index > 0 && (
                            <TouchableOpacity
                                onPress={() =>
                                    confirmDelete(
                                        `Are you sure you want to delete this Prooduct details?`,
                                        () => remove(index),
                                    )
                                }
                            >
                                <MaterialCommunityIcons
                                    name="trash-can-outline"
                                    size={18}
                                    color={theme.colors.olms_error_red}
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                    <OLMSSelectField
                        control={control}
                        name={`praposedData.productA2Details.${index}.nameOfProduct`}
                        label="Fertiliser Category"
                        data={filteredCategoryOptions}
                        errorMessage={errors.praposedData?.productA2Details?.[index]?.nameOfProduct?.message}
                    />
                    <OLMSMultiSelectField
                        control={control}
                        name={`praposedData.productA2Details.${index}.chooseGrades`}
                        label="Grade & Composition"
                        data={subOptions}
                        errorMessage={errors.praposedData?.productA2Details?.[index]?.chooseGrades?.message}
                    />
                    {isLast && (
                        <View style={styles.addButtonWrapper}>
                            <OLMSButton
                                title="+ Add Product"
                                onPress={() => append({ nameOfProduct: '' as string, chooseGrades: [] })}
                                disabled={!pd.nameOfProduct || pd.chooseGrades.length === 0}
                                buttonSizeStyle={styles.nextButtonSize}
                                buttonStyle={styles.buttonText}
                            />
                        </View>
                    )}
                </View>
            );
        });
    };

    const handleStepTwoPrevious = () => {
        prevStep();
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', errors);
    };

    const onSubmit = (data: Partial<ManufacturingA2RenewalFormData>) => {
        // console.log('step data', data);
        nextStep({
            ...data as ManufacturingA2RenewalFormData,
        });
    };
    // removed handleCheckboxChange helper; Controllers handle checkbox behavior directly
    const isChangeRequested = watch(`praposedData.isNameOfTheFirmChanged`)
    console.log('isChangeRequested', isChangeRequested , errors?.praposedData?.businessDetails?.nameOfConcern);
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
                    name="exsistingData.businessDetails.nameOfConcern"
                    editable={false}
                />
                {/* <Controller
                    name="praposedData.isApplicantAddressChanged"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                        <OLMSCheckbox
                            text="Would you like to change the address?"
                            checked={value ?? false}
                            onChange={(checked) => {
                                onChange(checked);
                                handleCheckboxChange(checked);
                            }}
                        />
                    )}
                /> */}
                <Controller
                    name="praposedData.isNameOfTheFirmChanged"
                    control={control}
                    defaultValue={false}
                    render={({ field: { value, onChange } }) => (
                        <OLMSCheckbox
                            text="Would you like to change the firm name?"
                            checked={value ?? false}
                            onChange={async (checked) => {
                                onChange(checked);
                                // clear proposed name when user unchecks
                                if (!checked) setValue('praposedData.businessDetails.nameOfConcern', '');
                                // trigger validation for praposedData subtree
                                await trigger('praposedData');
                            }}
                        />
                    )}
                />
                {isChangeRequested && 
                  <OLMSInputField
                    label="Firm Name"
                    control={control}
                    name="praposedData.businessDetails.nameOfConcern"
                    errorMessage={errors.praposedData?.businessDetails?.nameOfConcern?.message}
                />
                }

            </View>
            <View style={styles.selectContainer}>
                <OLMSDynamicRadioGroup
                    control={control}
                    name="praposedData.businessDetails.f2ApplicationType"
                    label="Whether the application is for"
                    required={true}
                    options={[
                        { label: 'Manufacturer', value: F2ApplicationType.MANUFACTURER },
                        { label: 'Importer', value: F2ApplicationType.IMPORTER },
                        { label: 'Pool handling agency', value: F2ApplicationType.POOL_HANDLING_AGENCY },
                        { label: 'Wholesale dealer', value: F2ApplicationType.WHOLESALE_DEALER },
                        { label: 'Retail dealer', value: F2ApplicationType.RETAIL_DEALER },
                    ]}
                    errorMessage={errors.praposedData?.businessDetails?.f2ApplicationType?.message}
                />
            </View>
            <View style={styles.textContainer}>
                <View style={styles.textView}>
                    <Text style={styles.fieldsHeaderCenter}>Product Details</Text>
                    <Text style={styles.requiredIconCenter}>*</Text>
                </View>
            </View>
            <View style={styles.productContainer}>{renderProductDetails()}</View>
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
    title: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_dark_teal,
        fontWeight: 'bold',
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
    cardContainer: {
        backgroundColor: theme.colors.olms_light_gray_4,
        padding: 10,
        borderRadius: 5,
    },
    rowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardTitle: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
        marginBottom: 5
    },
    addButtonWrapper: {
        justifyContent: 'center',
        marginTop: 20,
        alignItems: 'flex-end',
    },
    productContainer: {
        marginVertical: 20,
        borderColor: theme.colors.olms_light_gray_2,
        borderWidth: 1,
        borderRadius: 5
    }
});