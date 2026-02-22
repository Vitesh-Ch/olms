import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useMemo, useEffect } from "react";
import { useForm, useWatch, useFieldArray } from "react-hook-form";
import { View, TouchableOpacity, Text, StyleSheet, Platform } from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { z } from "zod";
import { categoryType, gradeAndCompositionType, NPGradeType, NPKComplexType, NPKGranulatedMixtureFertilizerType, APMixtureMicroNutrientsType, AssamStateGrades, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, DelhiStateGrades, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, KarnatakaStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, OrissaStateGrades, PunjabStateGrades, RajasthanStateGrades, TamilNaduStateGrades, UttarPradeshStateGrades, TelanganaStateGrades, WestBengalStateGrades } from "../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { FertilizerManufacturingFLicenseRenewalFormData } from "../../../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface";
import { FLicenseEnums } from "../../../../shared/utilities/enum/fertilizers";
import { Messages } from "../../../../shared/utilities/messages";
import { customstyles } from "../../../home/FertilizersLicenseModal";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSFButton from "../../../shared/components/OLMSFButton";
import { theme } from "../../../theme/core";
import { styles } from "../../../theme/stylesheet";
import DynamicProductCard from "../../manufacturing/options/RenderNPK";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForAdditionOfFertilizer } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import { AdditionOfFertilizersDocs } from "../../../../shared/utilities/document-preview/fertilizers";
import { FertilizersFLicenseAmendments } from "../../../../shared/utilities/enum/amendments";
import { Document, Upload } from "../../../../shared/interfaces/document/document.interface";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { useSeeds } from "../../../composable/seeds";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";

interface StepTwoProps {
    nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    onDirtyChange: (dirty: boolean) => void;
    registerSubmit?: (submitFn: () => void) => void;
}
const manufacturingOptionsFlist = [
    { label: 'All', value: FLicenseEnums.ALL },
    { label: 'NPK granulated mixture fertilizer', value: FLicenseEnums.NPK_GRANULATED_MIXTURE },
    { label: 'AP Micro Nutrients', value: FLicenseEnums.AP_MICRO_NUTRIENTS },
    { label: 'Other state formulations', value: FLicenseEnums.OTHER_STATE_FORMULATIONS },
];

const AdditionOfFertlizersAmendment: React.FC<StepTwoProps> = ({ fertilizersApplication, nextStep, prevStep, draftApplication, onDirtyChange, registerSubmit }) => {
    const [cardOption, setCardOption] = useState(false);
    const [otherApcard, setOtherApcard] = useState(false);
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();


    const amendmentData = fertilizersApplication
        ?.amendmentData
        ?.additionOfFertilizers
        ?.fertilizersType;

    const formRaw = fertilizersApplication?.formData?.fLicenseSubCategories;

    // only use amendmentData if it has values:
    const hasRenewal = amendmentData != null
        && Object.keys(amendmentData).length > 0;

    const rawApplication: FLicenseEnums[] = hasRenewal
        ? Object.values(amendmentData!)
        : formRaw
            ? Object.values(formRaw)
            : [];

    // console.log('rawApplication →', fertilizersApplication?.amendmentData?.additionOfFertilizers?.productWithInAPStore);

    const application: FLicenseEnums[] = Array.isArray(rawApplication) ? rawApplication : Object.values(rawApplication) as FLicenseEnums[];
    const npkData = fertilizersApplication?.amendmentData?.additionOfFertilizers?.productWithInAPStore ?? [];
    const otherApData = fertilizersApplication?.amendmentData?.additionOfFertilizers?.productWithOtherThanAP ?? [];

    const rawSubcategories: FLicenseEnums[] = rawApplication
        ? Object.values(rawApplication)
        : [];
    const [selectedCategoriesTrack, setSelectedCategoriesTrack] = useState<FLicenseEnums[]>(rawSubcategories);

    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        additionOfFertilizers: draftApplication?.additionOfFertilizers ?? {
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
            fertilizersType: application,
            requiredDocs: fertilizersApplication?.amendmentData?.additionOfFertilizers?.requiredDocs ?? {
                requestLetter: [] as Document[],
                existingFormF: [] as Document[],
                listofLabEquipment: [] as Document[],
                listOfProductsToBeManufactured: [] as Document[],
                sourceOfRawMaterial: [] as Document[],
            }


        },
    };

    console.log('draft application ', draftApplication)
    const createProductDetailsSchema = (subcategory: string) => {
        let schema = z.object({
            category: z.string().optional(),
            gradeAndComposition: z.array(z.string()).optional(),
        });

        if (subcategory === "NPK_GRANULATED_MIXTURE" || subcategory === "AP_MICRO_NUTRIENTS") {
            schema = z.object({
                category: z.string().optional(),
                gradeAndComposition: z.array(z.string()).optional(),
            }).refine((data) => !!data.category, {
                message: "Please select a category ",
                path: ["category"],
            }).refine((data) => Array.isArray(data.gradeAndComposition) && data.gradeAndComposition.length > 0, {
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

    const getSchema = (rawSubcategories: string[]) => {
        const hasAP =
            rawSubcategories?.includes("NPK_GRANULATED_MIXTURE") ||
            rawSubcategories?.includes("AP_MICRO_NUTRIENTS");

        const hasOtherState = rawSubcategories?.includes("OTHER_STATE_FORMULATIONS");

        const npkSchema = createProductDetailsSchema("NPK_GRANULATED_MIXTURE");
        const otherSchema = createProductDetailsSchema("OTHER_STATE_FORMULATIONS");

        const baseSchema = z.object({
            additionOfFertilizers: z.object({
                productWithInAPStore: hasAP ? z.array(npkSchema) : z.optional(z.array(z.any())),
                productWithOtherThanAP: hasOtherState ? z.array(otherSchema) : z.optional(z.array(z.any())),
                fertilizersType: z
                    .array(z.nativeEnum(FLicenseEnums))
                    .min(1, "Select at least one fertilizer category"),
                requiredDocs: z.object({
                    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                    existingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                    listofLabEquipment: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                    listOfProductsToBeManufactured: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                    sourceOfRawMaterial: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                })
            }),

        });

        return baseSchema;
    };

    const formSchema = useMemo(() => getSchema(selectedCategoriesTrack), [selectedCategoriesTrack]);
    const {
        control,
        handleSubmit,
        formState: { errors, isValid, isDirty },
        reset,
        setValue,
        watch
    } = useForm({
        mode: 'all',
        resolver: zodResolver(formSchema),
        defaultValues: _defaultValues,
    });
    
    useEffect(() => {
        onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
        if (registerSubmit) {
            // wrap your handleSubmit so it both validates & then calls nextStep
            registerSubmit(() =>
                handleSubmit((data) => {
                    nextStep('additionOfFertilizers', { additionOfFertilizers: data.additionOfFertilizers });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);

    const watchedCategories: FLicenseEnums[] = useWatch({
        control,
        name: 'additionOfFertilizers.fertilizersType',
        defaultValue: _defaultValues?.additionOfFertilizers?.fertilizersType || [],
    })

    useEffect(() => {
        if (Array.isArray(watchedCategories)) {
            setSelectedCategoriesTrack(watchedCategories);
        }
    }, [watchedCategories])


    const selectedCategories: FLicenseEnums[] = watch('additionOfFertilizers.fertilizersType') ?? rawSubcategories;

    const shouldShowAP = selectedCategoriesTrack.includes(FLicenseEnums.NPK_GRANULATED_MIXTURE)
        || selectedCategoriesTrack.includes(FLicenseEnums.AP_MICRO_NUTRIENTS);
    const shouldShowOther = selectedCategoriesTrack.includes(FLicenseEnums.OTHER_STATE_FORMULATIONS);

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'additionOfFertilizers.productWithInAPStore',
    });

    const {
        fields: otherAp,
        append: otherAPProduct,
        remove: other
    } = useFieldArray({
        control,
        name: 'additionOfFertilizers.productWithOtherThanAP',
    })

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, draftApplication, reset]);

    const [otherApProductSelections] = useState<{ category1: string; subOptions1: string[] }[]>([
        { category1: '', subOptions1: [] },
    ]);

    const enumToDropdownOptions = (enumObj: object) => {
        return Object.values(enumObj).map(value => ({
            label: value,
            value: value
        }));
    };
    const enumOptionsMap = useMemo(() => {
        const m: Record<string, { label: string; value: string }[]> = {}
        if (selectedCategoriesTrack.includes(FLicenseEnums.NPK_GRANULATED_MIXTURE)) {
            m['NP Complex Fertilizers'] = enumToDropdownOptions(NPGradeType)
            m['NPK Complex Fertilizers'] = enumToDropdownOptions(NPKComplexType)
            m['NPK Granulated Mixture'] = enumToDropdownOptions(NPKGranulatedMixtureFertilizerType)
        }
        if (selectedCategoriesTrack.includes(FLicenseEnums.AP_MICRO_NUTRIENTS)) {
            m['AP Micro Nutrients'] = enumToDropdownOptions(APMixtureMicroNutrientsType)
        }
        return m
    }, [selectedCategoriesTrack])

    const otherEnumOptionsMap = useMemo(() => {
        const m: Record<string, { label: string; value: string }[]> = {}
        if (selectedCategoriesTrack.includes(FLicenseEnums.OTHER_STATE_FORMULATIONS)) {
            m['Assam State Grades'] = enumToDropdownOptions(AssamStateGrades)
            m['Bihar State Grades'] = enumToDropdownOptions(BiharMicronutrientGrades)
            m['Chhattisgarh State Grades'] = enumToDropdownOptions(ChhattisgarhMicronutrientGrades);
            m['Delhi State Grades'] = enumToDropdownOptions(DelhiStateGrades);
            m['Gujarat State Grades'] = enumToDropdownOptions(GujaratStateGrades);
            m['Haryana State Grades'] = enumToDropdownOptions(HaryanaStateGrades);
            m['Himachal Pradesh State Grades'] = enumToDropdownOptions(HimachalPradeshStateGrades);
            m['Jharkhand State Grades'] = enumToDropdownOptions(JharkhandStateGrades);
            m['Karnataka State Grades'] = enumToDropdownOptions(KarnatakaStateGrades);
            m['Madhya Pradesh State Grades'] = enumToDropdownOptions(MadhyaPradeshStateGrades);
            m['Maharashtra State Grades'] = enumToDropdownOptions(MaharashtraStateGrades);
            m['Orissa State Grades'] = enumToDropdownOptions(OrissaStateGrades);
            m['Punjab State Grades'] = enumToDropdownOptions(PunjabStateGrades);
            m['Rajasthan State Grades'] = enumToDropdownOptions(RajasthanStateGrades);
            m['Tamil Nadu State Grades'] = enumToDropdownOptions(TamilNaduStateGrades);
            m['Uttar Pradesh State Grades'] = enumToDropdownOptions(UttarPradeshStateGrades);
            m['Telangana State Grades'] = enumToDropdownOptions(TelanganaStateGrades);

            m['West Bengal State Grades'] = enumToDropdownOptions(WestBengalStateGrades)
        }
        return m
    }, [selectedCategoriesTrack])

    const getAvailableCategoryOptions = (currentIndex: number) => {
        const currentSelections = watch("additionOfFertilizers.productWithInAPStore") || [];
        const selectedCategories = currentSelections
            .filter((_, idx) => idx !== currentIndex)
            .map(item => item.category);

        return Object.keys(enumOptionsMap)
            .filter(category => !selectedCategories.includes(category as categoryType))
            .map(category => ({
                label: category,
                value: category
            }));
    };

    const handleCategorySelect = (value: string, index: number) => {
        setValue(`additionOfFertilizers.productWithInAPStore.${index}.category`, value as categoryType);
        setValue(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
    };

    const handleSubOptionsSelect = (values: string[], index: number) => {
        setValue(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`, values as gradeAndCompositionType[]);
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
        const otherApProductSelections = watch("additionOfFertilizers.productWithOtherThanAP") || [];
        const selectedCategories = otherApProductSelections
            .filter((_, idx) => idx !== currentIndex)
            .map(item => item.category);

        return Object.keys(otherEnumOptionsMap)
            .filter(category => !selectedCategories.includes(category as categoryType))
            .map(category1 => ({
                label: category1,
                value: category1
            }));
    };
    const handleOtherApCategorySelect = (value: string, index: number) => {
        setValue(`additionOfFertilizers.productWithOtherThanAP.${index}.category`, value as categoryType);
        setValue(`additionOfFertilizers.productWithOtherThanAP.${index}.gradeAndComposition`, [] as gradeAndCompositionType[]);
    };
    const handleSubOptionsOtherApSelect = (values: string[], index: number) => {
        setValue(`additionOfFertilizers.productWithOtherThanAP.${index}.gradeAndComposition`, values as gradeAndCompositionType[]);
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
        data: Partial<FertilizersManufacturingLicenseAmendments>,
    ) => {
        const applicationData: Partial<FertilizersManufacturingLicenseAmendments> = {
            ...data,
            additionOfFertilizers: {
                productWithInAPStore: (data?.additionOfFertilizers?.productWithInAPStore ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
                productWithOtherThanAP: (data?.additionOfFertilizers?.productWithOtherThanAP ?? []).map(item => ({
                    category: item.category,
                    gradeAndComposition: item.gradeAndComposition,
                })),
                fertilizersType: data?.additionOfFertilizers?.fertilizersType ?? [],
                requiredDocs: data?.additionOfFertilizers?.requiredDocs ?? {} as RequiredDocsForAdditionOfFertilizer
            },
        };
        if (applicationData.additionOfFertilizers) {
            nextStep('additionOfFertilizers', { additionOfFertilizers: applicationData.additionOfFertilizers });
        }
        console.log('Step Two Data:', applicationData);
    };
    const handlePrevious = () => {
        prevStep();
    };
    const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
    };
    const handleDocumentUpload = async (field: keyof RequiredDocsForAdditionOfFertilizer, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url ,label}));

                const existingDocs = watch(`additionOfFertilizers.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`additionOfFertilizers.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };



    const handleRemove = async (field: keyof RequiredDocsForAdditionOfFertilizer, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`additionOfFertilizers.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    additionOfFertilizers: {
                        ...fertilizersApplication.amendmentData?.additionOfFertilizers,
                        requiredDocs: {
                            ...fertilizersApplication?.amendmentData?.additionOfFertilizers?.requiredDocs,
                            [field]: docs.reduce((acc: Document[], doc) => {
                                if (doc.name === fileName) {
                                    return acc;
                                } else {
                                    return [...acc, doc];
                                }
                            }, [] as Document[]),
                        }
                    },
                },
            };
            if (docToRemove && fertilizersApplication.id)
                await deleteUploadFile(docToRemove.url, fertilizersApplication.id, updatedfertilizersApplication);

            setValue(
                `additionOfFertilizers.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    const renderFlicenseOptions = () => (
        <View style={customstyles.optionsContainer}>
            {manufacturingOptionsFlist.map(option => {
                const isSelected = selectedCategories.includes(option.value);

                const onPress = () => {
                    const updated = isSelected
                        ? selectedCategories.filter(v => v !== option.value)
                        : [...selectedCategories, option.value];

                    // update GH form state
                    setValue('additionOfFertilizers.fertilizersType', updated as FLicenseEnums[], { shouldValidate: true });
                };

                return (
                    <TouchableOpacity
                        key={option.value}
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
                            {option.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );

    return (
        <>
            <View style={style.formContainer}>
                <View style={style.textView}>
                    <Text style={style.fieldsheader}>
                        Product details for NPK granulated mixture fertiliser & Other state formulations
                        <Text style={style.requiredIcon}>*</Text>
                    </Text>
                </View>
                <View>
                    {renderFlicenseOptions()}
                    <Text style={style.errorText}>{errors?.additionOfFertilizers?.fertilizersType?.message ?? null}</Text>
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
                                const selectedCategory = watch(`additionOfFertilizers.productWithInAPStore.${index}.category`);
                                const selectedSubOptions = watch(`additionOfFertilizers.productWithInAPStore.${index}.gradeAndComposition`);
                                const availableCategoryOptions = getAvailableCategoryOptions(index);

                                return (
                                    <DynamicProductCard
                                        key={field.id}
                                        index={index}
                                        title="Product"
                                        control={control}
                                        options={availableCategoryOptions}
                                        selectedCategory={selectedCategory}
                                        subOptionsMap={enumOptionsMap}
                                        selectedSubOptions={selectedSubOptions as unknown as string[]}
                                        onCategorySelect={handleCategorySelect}
                                        onSubOptionsSelect={handleSubOptionsSelect}
                                        onAddPress={handleAddProduct}
                                        isAddVisible={index === fields.length - 1}
                                        namePrefix={`additionOfFertilizers.productWithInAPStore.${index}`}
                                        errors={errors?.additionOfFertilizers?.productWithInAPStore?.[index]}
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
                                const selectedCategory1 = watch(`additionOfFertilizers.productWithOtherThanAP.${index}.category`);
                                const selectedSubOptions = watch(`additionOfFertilizers.productWithOtherThanAP.${index}.gradeAndComposition`);
                                const availableCategory = getAvailableOtherAPOptions(index);
                                return (
                                    <DynamicProductCard
                                        key={item.id}
                                        index={index}
                                        title="Product"
                                        control={control}
                                        options={availableCategory}
                                        selectedCategory={selectedCategory1}
                                        subOptionsMap={otherEnumOptionsMap}
                                        selectedSubOptions={selectedSubOptions as unknown as string[]}
                                        onCategorySelect={handleOtherApCategorySelect}
                                        onSubOptionsSelect={handleSubOptionsOtherApSelect}
                                        onAddPress={handleAddProductOtherAp}
                                        isAddVisible={index === otherAp.length - 1}
                                        namePrefix={`additionOfFertilizers.productWithOtherThanAP.${index}`}
                                        errors={errors?.additionOfFertilizers?.productWithOtherThanAP?.[index]}
                                        onRemove={handleRemoveProductOtherAp}
                                    />
                                );
                            })}

                        </View>


                    </View>
                )}
                <Text style={style.fieldsheader}>
                    List of Required Documents
                    <Text style={style.requiredIcon}>*</Text>
                </Text>
                <Text style={style.heading}>{FertilizersFLicenseAmendments.ADDITION_OF_FERTILIZERS}</Text>

                {Object.entries(AdditionOfFertilizersDocs).map(([key, text]) => (
                    <View key={key}>
                        <OLMSFileUploadItem
                            control={control}
                            text={text}
                            name={`additionOfFertilizers.requiredDocs.${key as keyof RequiredDocsForAdditionOfFertilizer}`}
                            label={key}
                            handleSelectFile={(upload) =>
                                handleDocumentUpload(key as keyof RequiredDocsForAdditionOfFertilizer, upload)
                            }
                            handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForAdditionOfFertilizer, name)}
                            errorMessage={errors?.additionOfFertilizers?.requiredDocs?.[key as keyof RequiredDocsForAdditionOfFertilizer]?.message}
                        />
                    </View>
                ))}

            </View>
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
        </>
    );
};
export default AdditionOfFertlizersAmendment;

const style = StyleSheet.create({
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    heading: {
        marginTop: 8,
        marginBottom: 4,
        fontWeight: 500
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
    width: Platform.OS === 'android' ? 100 : 140,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
    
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