import React, { useState, useEffect } from 'react';
import {
    SafeAreaView,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';
import { useForm, useFieldArray, Path, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSYesNoNA from '../../shared/components/OLMSYesNoNA';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { theme } from '../../theme/core';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../routes/StaffStackParam';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { DiversionDetails, WhetherLicenseDetails } from '../../../shared/interfaces/fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import { Controller } from 'react-hook-form';
import { WHOLESALE_CATEGORY_OPTIONS, RETAIL_CATEGORY_OPTIONS, getGradeOptionsForCategory } from '../helpers/fertilizerUtils';
import { wholesaleRetailSeasonalInspectionReportSchema } from '../../../shared/validation/seasonal-fertilizers-schema';
import OLMSLocationCameraUploader from '../../shared/components/OLMSLocationCameraUploader';
import { SeasonalInspection } from '../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useSeasonalInspections } from '../../composable/seasonalInspection';
import { useAuth } from '../../composable/auth';
import { Department } from '../../../shared/utilities/enum/department';
import { Category } from '../../../shared/utilities/enum/category';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import OTPModal from '../../shared/modal/OTPModal';
import { fetchDistrictName, fetchMandalName, fetchSubDivisionName, fetchVillageName } from '../../shared/utilities/helpers';
import { useSeeds } from '../../composable/seeds';

type FertilizersSeasonalNavigationProp = StackNavigationProp<StaffStackParamList>;

type FertilizersSeasonalRouteProp = RouteProp<
    StaffStackParamList,
    'WholesaleRetailSeasonal'
>;

// Helper function to get nested error messages
const getNestedError = (
    errors: FieldErrors<Partial<SeasonalInspection>>,
    prefix: string,
    index: number,
    field: string
): string | undefined => {
    const pathParts = prefix.split('.');
    let error: unknown = errors;

    for (const part of pathParts) {
        if (error && typeof error === 'object' && part in error) {
            error = (error as Record<string, unknown>)[part];
        } else {
            return undefined;
        }
    }

    if (error && typeof error === 'object' && Array.isArray(error)) {
        const item = error[index];
        if (item && typeof item === 'object') {
            // Handle nested field paths like 'whetherSCNIssued.isRequired'
            const fieldParts = field.split('.');
            let fieldError: unknown = item;

            for (const fieldPart of fieldParts) {
                if (fieldError && typeof fieldError === 'object' && fieldPart in fieldError) {
                    fieldError = (fieldError as Record<string, unknown>)[fieldPart];
                } else {
                    return undefined;
                }
            }

            if (fieldError && typeof fieldError === 'object' && 'message' in fieldError) {
                return (fieldError as { message?: string }).message;
            }
        }
    }

    return undefined;
};

// Helper function to safely get error message from inspectionData
const getInspectionDataError = (
    errors: FieldErrors<Partial<SeasonalInspection>>,
    path: string
): string | undefined => {
    const inspectionDataErrors = errors.inspectionData as FieldErrors<Partial<SeasonalInspection>>['inspectionData'] | undefined;
    if (!inspectionDataErrors) return undefined;

    const pathParts = path.split('.');
    let error: unknown = inspectionDataErrors;

    for (const part of pathParts) {
        if (error && typeof error === 'object' && part in error) {
            error = (error as Record<string, unknown>)[part];
        } else {
            return undefined;
        }
    }

    if (error && typeof error === 'object' && 'message' in error) {
        return (error as { message?: string }).message;
    }

    return undefined;
};

export default function WholesaleRetailSeasonal() {
    const navigation = useNavigation<FertilizersSeasonalNavigationProp>();
    const route = useRoute<FertilizersSeasonalRouteProp>();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const [applicationData, setApplicationData] = useState<SeasonalInspection | null>(null);
    const [isDiversionRequired, setIsDiversionRequired] = useState<boolean>(false);
    const [isExcessMRPRequired, setIsExcessMRPRequired] = useState<boolean>(false);
    const [isHoardingRequired, setIsHoardingRequired] = useState<boolean>(false);
    const [isTaggingRequired, setIsTaggingRequired] = useState<boolean>(false);
    const [isSpuriousRequired, setIsSpuriousRequired] = useState<boolean>(false);
    const [isOtherContraventionsRequired, setIsOtherContraventionsRequired] = useState<boolean>(false);
    const [showAllStorageAddresses, setShowAllStorageAddresses] = useState<boolean>(false);

    const { getSeasonalInspectionData, submitSeasonalInspection } = useSeasonalInspections();
    const { fileUpload } = useSeeds();
    const { mobileNumber } = useAuth();

    const ID = route.params?.id;
    const isAddMoreMode = route.params?.isAddMoreMode || false;
    const [otpModal, setOtpModal] = useState(false);
    const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
    const defaultWhetherLicenseDetails: WhetherLicenseDetails = {
        isRequired: undefined,
        briefDetails: undefined,
        relevantDocuments: undefined,
    }

    const defaultDiversionDetails: DiversionDetails = {
        detentionSeizure: undefined,
        category: '',
        grade: '',
        quantityInMTs: '',
        valueInLakhs: '',
        whetherSCNIssued: defaultWhetherLicenseDetails,
        whether6ACaseFiled: defaultWhetherLicenseDetails,
        whetherFIRCaseFiled: defaultWhetherLicenseDetails,
        whetherLicenseSuspended: defaultWhetherLicenseDetails,
        whetherLicenseCancelled: defaultWhetherLicenseDetails,
        remarks: '',
    }

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<Partial<SeasonalInspection>>({
        resolver: zodResolver(wholesaleRetailSeasonalInspectionReportSchema(isAddMoreMode, isDiversionRequired, isExcessMRPRequired, isHoardingRequired, isTaggingRequired, isSpuriousRequired, isOtherContraventionsRequired)),
        mode: 'onChange',
        defaultValues: {
            licenseNumber: '',
            firmName: '',
            dateOfValidity: undefined,
            saleAddress: undefined,
            storageAddresses: [],
            subCategory: '',
            inspectionData: {
                dealerDisplayedLicenseCopy: undefined,
                isGodownSuitableForFertilizersStorage: undefined,
                checkStockRegistersMaintainedInFormN: undefined,
                isDealerIssuingInvoiceInFormM: undefined,
                isFormMContainsLicenseNumber: undefined,
                areStocksUpdatedAsOnDate: undefined,
                whetherGroundBalancesTalliedWithStockRegisterAndEPos: '',
                areStocksMaintainedGradeWiseCompanyWise: undefined,
                isDealerEnteringSourceAndInvoiceNumber: undefined,
                didStockRegisterCertified: undefined,
                samplesDrawnDuringInspection: undefined,
                diversion: {
                    isRequired: undefined,
                    diversionToOtherStates: [defaultDiversionDetails],
                    diversionToNonAgriculturalPurpose: [defaultDiversionDetails],
                },
                excessMRPBlackMarketing: {
                    isRequired: undefined,
                    detentionSeizureDetails: [defaultDiversionDetails],
                },
                hoarding: {
                    isRequired: undefined,
                    detentionSeizureDetails: [defaultDiversionDetails],
                },
                tagging: {
                    isRequired: undefined,
                    detentionSeizureDetails: [defaultDiversionDetails],
                },
                spuriousFertilizers: {
                    isRequired: undefined,
                    detentionSeizureDetails: [defaultDiversionDetails],
                },
                otherContraventions: {
                    isOtherContraventions: undefined,
                    anyOtherContraventionNoticed: undefined,
                    contraventionDetails: [defaultDiversionDetails],
                },
                remarksOfFertilizerInspector: '',
                photoAndLocationUpload: {
                    photo: undefined,
                    latitude: undefined,
                    longitude: undefined,
                },
            }
        },
    });

    useEffect(() => {
        if (applicationData) {
            console.log('Application Data in WholesaleRetailSeasonal:', applicationData);
            reset(applicationData);
        }
    }, [applicationData]);

    const isDiversion = watch('inspectionData.diversion.isRequired');
    const isExcessMRP = watch('inspectionData.excessMRPBlackMarketing.isRequired');
    const isHoarding = watch('inspectionData.hoarding.isRequired');
    const isTagging = watch('inspectionData.tagging.isRequired');
    const isSpurious = watch('inspectionData.spuriousFertilizers.isRequired');
    const isOtherContraventions = watch('inspectionData.otherContraventions.isOtherContraventions');

    const storageAddresses = watch('storageAddresses');

    // Determine category options based on nature of license
    const categoryOptions = applicationData?.category === Category.RETAIL
        ? RETAIL_CATEGORY_OPTIONS
        : WHOLESALE_CATEGORY_OPTIONS;

    // Field arrays for contravention details
    const { fields: diversionToOtherStatesFields, append: appendDiversionToOtherStates, remove: removeDiversionToOtherStates } = useFieldArray({
        control,
        name: 'inspectionData.diversion.diversionToOtherStates',
    });

    const { fields: diversionToNonAgriFields, append: appendDiversionToNonAgri, remove: removeDiversionToNonAgri } = useFieldArray({
        control,
        name: 'inspectionData.diversion.diversionToNonAgriculturalPurpose',
    });

    const { fields: excessMRPFields, append: appendExcessMRP, remove: removeExcessMRP } = useFieldArray({
        control,
        name: 'inspectionData.excessMRPBlackMarketing.detentionSeizureDetails',
    });

    const { fields: hoardingFields, append: appendHoarding, remove: removeHoarding } = useFieldArray({
        control,
        name: 'inspectionData.hoarding.detentionSeizureDetails',
    });

    const { fields: taggingFields, append: appendTagging, remove: removeTagging } = useFieldArray({
        control,
        name: 'inspectionData.tagging.detentionSeizureDetails',
    });

    const { fields: spuriousFields, append: appendSpurious, remove: removeSpurious } = useFieldArray({
        control,
        name: 'inspectionData.spuriousFertilizers.detentionSeizureDetails',
    });

    const { fields: otherContraventionsFields, append: appendOtherContraventions, remove: removeOtherContraventions } = useFieldArray({
        control,
        name: 'inspectionData.otherContraventions.contraventionDetails',
    });

    // Fetch initial data from API
    useEffect(() => {
        const fetchInspectionData = async () => {
            try {
                showLoading();
                // TODO: Replace with actual API call
                const response = await getSeasonalInspectionData(ID);
                if (response) {
                    setApplicationData(response);
                }
            } catch (error) {
                console.error('Error fetching inspection data:', error);
                Alert.alert('Error', 'Failed to load inspection data');
            } finally {
                hideLoading();
            }
        };

        fetchInspectionData();
    }, [ID]);

    const handleBack = () => {
        navigation.goBack();
    };

    const onSubmit = async (data: Partial<SeasonalInspection>) => {
        console.log('Form Data:', data);
        try {
            showLoading();
            if (applicationData) {
                const updatedInspection: SeasonalInspection = {
                    ...applicationData,
                    ...data,
                    inspectionData: {
                        ...applicationData.inspectionData,
                        ...data.inspectionData,
                        isAddMoreDisabled: isAddMoreMode
                    }
                };

                const submitResponse = await submitSeasonalInspection(applicationData.id, updatedInspection);
                if (submitResponse.success) {
                    // Store the seasonal inspection ID and open OTP modal
                    setSeasonalInspectionId(applicationData.id);
                    // TODO: Get staff phone number from profile/auth context
                    // For now, using a placeholder - you'll need to fetch this from your auth/profile system
                    // setStaffPhoneNumber(staffProfile.mobileNumber);
                    setOtpModal(true);
                } else {
                    const errorMessage = submitResponse.error?.message || 'Failed to submit inspection report';
                    console.error('Failed to submit seasonal inspection:', submitResponse.error);
                    Alert.alert('Error', errorMessage);
                }
            }
        } catch (error) {
            console.error('Error submitting inspection:', error);
            Alert.alert('Error', 'Failed to submit inspection report');
        } finally {
            hideLoading();
        }
    };

    const handleConfirmation = () => {
        setOtpModal(false);
        Alert.alert('Success', 'Inspection report submitted successfully', [
            {
                text: 'OK',
                onPress: () => {
                    // Navigate back with department, category, and level to trigger API call
                    navigation.navigate('InspectionDashboard', {
                        refreshSeasonalData: true,
                        department: Department.FERTILIZERS,
                    });
                },
            },
        ]);
    }

    const onErrors = (errors: unknown) => {
        console.log('errorserrorserrors', JSON.stringify(errors, null, 2));
    };

    // Check if all required fields are filled for a particular index
    const isFormValid = (prefix: string, index: number): boolean => {
        const detentionSeizure = watch(`${prefix}.${index}.detentionSeizure` as Path<SeasonalInspection>);
        const category = watch(`${prefix}.${index}.category` as Path<SeasonalInspection>);
        const grade = watch(`${prefix}.${index}.grade` as Path<SeasonalInspection>);
        const quantity = watch(`${prefix}.${index}.quantityInMTs` as Path<SeasonalInspection>);
        const value = watch(`${prefix}.${index}.valueInLakhs` as Path<SeasonalInspection>);

        return !!(
            detentionSeizure &&
            category &&
            grade &&
            quantity &&
            value
        );
    };

    // Clear fields when category changes
    const handleCategoryChange = (prefix: string, index: number, newCategory: string) => {
        setValue(`${prefix}.${index}.category` as Path<SeasonalInspection>, newCategory);
        setValue(`${prefix}.${index}.grade` as Path<SeasonalInspection>, '');
        setValue(`${prefix}.${index}.quantityInMTs` as Path<SeasonalInspection>, '');
        setValue(`${prefix}.${index}.valueInLakhs` as Path<SeasonalInspection>, '');
    };

    // Helper function to handle document upload
    const handleDocumentUpload = async (fieldPath: string, upload: Upload) => {
        try {
            if (!upload || !applicationData?.id) return;
            showLoading();
            const res = await fileUpload(applicationData.id, upload);
            // Get the label from the upload object (it's the key in the upload object)
            const uploadLabel = Object.keys(upload)[0];
            
            if (res && uploadLabel && Array.isArray(res[uploadLabel])) {
                const newDocs = res[uploadLabel].map(({ name, id, url, label }) => ({ name, id, url, label }));
                const fieldValue = watch(fieldPath as Path<SeasonalInspection>) as { relevantDocuments?: Document[] } | undefined;
                const existingDocs = fieldValue?.relevantDocuments || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(fieldPath as Path<SeasonalInspection>, {
                    ...(fieldValue as object),
                    relevantDocuments: updatedDocs,
                }, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    // Helper function to handle document removal
    const handleRemoveDocument = (fieldPath: string, fileName: string) => {
        const fieldValue = watch(fieldPath as Path<SeasonalInspection>) as { relevantDocuments?: Document[] } | undefined;
        const currentDocs = fieldValue?.relevantDocuments || [];
        const updatedDocs = currentDocs.filter((doc: Document) => doc.name !== fileName);
        setValue(fieldPath as Path<SeasonalInspection>, {
            ...(fieldValue as object),
            relevantDocuments: updatedDocs,
        } as Partial<SeasonalInspection>, { shouldValidate: true });
    };

    const renderContraventionDetails = (
        fields: DiversionDetails[],
        prefix: string,
        append: () => void,
        remove: (index: number) => void
    ) => {
        return (
            <View style={styles.contraventionDetailsContainer}>
                {fields.map((field, index) => {
                    const categoryName = `${prefix}.${index}.category` as Path<SeasonalInspection>;
                    const selectedCategory = watch(categoryName) as string | undefined;
                    const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', applicationData?.category !== Category.RETAIL);
                    const quantityFieldName = `${prefix}.${index}.quantityInMTs` as Path<SeasonalInspection>;

                    // Watch the isRequired values for each whetherLicenseDetails field
                    const whetherSCNIssuedPath = `${prefix}.${index}.whetherSCNIssued` as Path<SeasonalInspection>;
                    const whether6ACaseFiledPath = `${prefix}.${index}.whether6ACaseFiled` as Path<SeasonalInspection>;
                    const whetherFIRCaseFiledPath = `${prefix}.${index}.whetherFIRCaseFiled` as Path<SeasonalInspection>;
                    const whetherLicenseSuspendedPath = `${prefix}.${index}.whetherLicenseSuspended` as Path<SeasonalInspection>;
                    const whetherLicenseCancelledPath = `${prefix}.${index}.whetherLicenseCancelled` as Path<SeasonalInspection>;

                    const whetherSCNIssued = watch(whetherSCNIssuedPath) as WhetherLicenseDetails | undefined;
                    const whether6ACaseFiled = watch(whether6ACaseFiledPath) as WhetherLicenseDetails | undefined;
                    const whetherFIRCaseFiled = watch(whetherFIRCaseFiledPath) as WhetherLicenseDetails | undefined;
                    const whetherLicenseSuspended = watch(whetherLicenseSuspendedPath) as WhetherLicenseDetails | undefined;
                    const whetherLicenseCancelled = watch(whetherLicenseCancelledPath) as WhetherLicenseDetails | undefined;

                    return (
                        <View key={index} style={styles.contraventionItemContainer}>
                            {fields.length > 1 && (
                                <View style={styles.contraventionItemHeader}>
                                    <Text style={styles.contraventionItemTitle}>Entry {index + 1}</Text>
                                    <TouchableOpacity onPress={() => remove(index)} style={styles.removeButton}>
                                        <MaterialCommunityIcons name="close-circle" size={24} color={theme.colors.olms_error_red} />
                                    </TouchableOpacity>
                                </View>
                            )}

                            <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>Detention/Seizure</Text>
                                <Controller
                                    control={control}
                                    name={`${prefix}.${index}.detentionSeizure` as Path<SeasonalInspection>}
                                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                                        <View>
                                            <View style={styles.radioButtonContainer}>
                                                <TouchableOpacity
                                                    style={[
                                                        styles.radioButton,
                                                        value === 'Detention' ? styles.selectedRadio : styles.unselectedRadio,
                                                        error ? styles.errorRadio : null,
                                                        isAddMoreMode && { opacity: 0.5 },
                                                    ]}
                                                    onPress={() => !isAddMoreMode && onChange('Detention')}
                                                    disabled={isAddMoreMode}>
                                                    <View
                                                        style={[
                                                            styles.radioCircle,
                                                            value === 'Detention' ? styles.selectedRadioCircle : styles.unselectedRadioCircle,
                                                        ]}>
                                                        {value === 'Detention' && <View style={styles.innerCircle} />}
                                                    </View>
                                                    <Text
                                                        style={[
                                                            styles.radioText,
                                                            value === 'Detention' ? styles.selectedRadioText : styles.unselectedRadioText,
                                                        ]}>
                                                        Detention
                                                    </Text>
                                                </TouchableOpacity>

                                                <TouchableOpacity
                                                    style={[
                                                        styles.radioButton,
                                                        value === 'Seizure' ? styles.selectedRadio : styles.unselectedRadio,
                                                        error ? styles.errorRadio : null,
                                                        isAddMoreMode && { opacity: 0.5 },
                                                    ]}
                                                    onPress={() => !isAddMoreMode && onChange('Seizure')}
                                                    disabled={isAddMoreMode}>
                                                    <View
                                                        style={[
                                                            styles.radioCircle,
                                                            value === 'Seizure' ? styles.selectedRadioCircle : styles.unselectedRadioCircle,
                                                        ]}>
                                                        {value === 'Seizure' && <View style={styles.innerCircle} />}
                                                    </View>
                                                    <Text
                                                        style={[
                                                            styles.radioText,
                                                            value === 'Seizure' ? styles.selectedRadioText : styles.unselectedRadioText,
                                                        ]}>
                                                        Seizure
                                                    </Text>
                                                </TouchableOpacity>
                                            </View>
                                            {error?.message && (
                                                <Text style={styles.errorText}>{error.message}</Text>
                                            )}
                                        </View>
                                    )}
                                />
                            </View>

                            <OLMSSelectField
                                label="Category of fertilizers"
                                data={categoryOptions}
                                name={categoryName}
                                control={control}
                                errorMessage={getNestedError(errors, prefix, index, 'category')}
                                onSelect={(value: string) => !isAddMoreMode && handleCategoryChange(prefix, index, value)}
                                isDisabled={isAddMoreMode}
                            />

                            <OLMSSelectField
                                label="Grade"
                                data={gradeOptions}
                                name={`${prefix}.${index}.grade` as Path<SeasonalInspection>}
                                control={control}
                                errorMessage={getNestedError(errors, prefix, index, 'grade')}
                                isDisabled={isAddMoreMode}
                            />

                            <OLMSInputField
                                label="Quantity in MTs"
                                control={control}
                                name={quantityFieldName}
                                keyboardType="numeric"
                                errorMessage={getNestedError(errors, prefix, index, 'quantityInMTs')}
                                editable={!isAddMoreMode}
                            />

                            <OLMSInputField
                                label="Value in Lakhs"
                                control={control}
                                name={`${prefix}.${index}.valueInLakhs` as Path<SeasonalInspection>}
                                keyboardType="numeric"
                                errorMessage={getNestedError(errors, prefix, index, 'valueInLakhs')}
                                editable={!isAddMoreMode}
                            />

                            {isAddMoreMode && (
                                <>
                                    <OLMSYesNoNA
                                        control={control}
                                        name={`${prefix}.${index}.whetherSCNIssued.isRequired` as Path<SeasonalInspection>}
                                        question="Whether SCN issued"
                                        errorMessage={getNestedError(errors, prefix, index, 'whetherSCNIssued.isRequired')}
                                    />
                                    {whetherSCNIssued?.isRequired === true && (
                                        <>
                                            <OLMSInputField
                                                label="Brief Details"
                                                control={control}
                                                name={`${prefix}.${index}.whetherSCNIssued.briefDetails` as Path<SeasonalInspection>}
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherSCNIssued.briefDetails')}
                                            />
                                            <OLMSFileUploadItem
                                                control={control}
                                                name={`${prefix}.${index}.whetherSCNIssued.relevantDocuments` as Path<SeasonalInspection>}
                                                text="Upload Relevant Documents for SCN"
                                                label="whetherSCNIssuedDocuments"
                                                handleSelectFile={(upload) => handleDocumentUpload(whetherSCNIssuedPath, upload)}
                                                handleRemoveFile={(name) => handleRemoveDocument(whetherSCNIssuedPath, name)}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherSCNIssued.relevantDocuments')}
                                                fileType="both"
                                            />
                                        </>
                                    )}

                                    <OLMSYesNoNA
                                        control={control}
                                        name={`${prefix}.${index}.whether6ACaseFiled.isRequired` as Path<SeasonalInspection>}
                                        question="Whether 6A case filed"
                                        errorMessage={getNestedError(errors, prefix, index, 'whether6ACaseFiled.isRequired')}
                                    />
                                    {whether6ACaseFiled?.isRequired === true && (
                                        <>
                                            <OLMSInputField
                                                label="Brief Details"
                                                control={control}
                                                name={`${prefix}.${index}.whether6ACaseFiled.briefDetails` as Path<SeasonalInspection>}
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getNestedError(errors, prefix, index, 'whether6ACaseFiled.briefDetails')}
                                            />
                                            <OLMSFileUploadItem
                                                control={control}
                                                name={`${prefix}.${index}.whether6ACaseFiled.relevantDocuments` as Path<SeasonalInspection>}
                                                text="Upload Relevant Documents for 6A Case"
                                                label="whether6ACaseFiledDocuments"
                                                handleSelectFile={(upload) => handleDocumentUpload(whether6ACaseFiledPath, upload)}
                                                handleRemoveFile={(name) => handleRemoveDocument(whether6ACaseFiledPath, name)}
                                                errorMessage={getNestedError(errors, prefix, index, 'whether6ACaseFiled.relevantDocuments')}
                                                fileType="both"
                                            />
                                        </>
                                    )}

                                    <OLMSYesNoNA
                                        control={control}
                                        name={`${prefix}.${index}.whetherFIRCaseFiled.isRequired` as Path<SeasonalInspection>}
                                        question="Whether FIR case filed"
                                        errorMessage={getNestedError(errors, prefix, index, 'whetherFIRCaseFiled.isRequired')}
                                    />
                                    {whetherFIRCaseFiled?.isRequired === true && (
                                        <>
                                            <OLMSInputField
                                                label="Brief Details"
                                                control={control}
                                                name={`${prefix}.${index}.whetherFIRCaseFiled.briefDetails` as Path<SeasonalInspection>}
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherFIRCaseFiled.briefDetails')}
                                            />
                                            <OLMSFileUploadItem
                                                control={control}
                                                name={`${prefix}.${index}.whetherFIRCaseFiled.relevantDocuments` as Path<SeasonalInspection>}
                                                text="Upload Relevant Documents for FIR Case"
                                                label="whetherFIRCaseFiledDocuments"
                                                handleSelectFile={(upload) => handleDocumentUpload(whetherFIRCaseFiledPath, upload)}
                                                handleRemoveFile={(name) => handleRemoveDocument(whetherFIRCaseFiledPath, name)}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherFIRCaseFiled.relevantDocuments')}
                                                fileType="both"
                                            />
                                        </>
                                    )}

                                    <OLMSYesNoNA
                                        control={control}
                                        name={`${prefix}.${index}.whetherLicenseSuspended.isRequired` as Path<SeasonalInspection>}
                                        question="Whether License Suspended"
                                        errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseSuspended.isRequired')}
                                    />
                                    {whetherLicenseSuspended?.isRequired === true && (
                                        <>
                                            <OLMSInputField
                                                label="Brief Details"
                                                control={control}
                                                name={`${prefix}.${index}.whetherLicenseSuspended.briefDetails` as Path<SeasonalInspection>}
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseSuspended.briefDetails')}
                                            />
                                            <OLMSFileUploadItem
                                                control={control}
                                                name={`${prefix}.${index}.whetherLicenseSuspended.relevantDocuments` as Path<SeasonalInspection>}
                                                text="Upload Relevant Documents for License Suspension"
                                                label="whetherLicenseSuspendedDocuments"
                                                handleSelectFile={(upload) => handleDocumentUpload(whetherLicenseSuspendedPath, upload)}
                                                handleRemoveFile={(name) => handleRemoveDocument(whetherLicenseSuspendedPath, name)}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseSuspended.relevantDocuments')}
                                                fileType="both"
                                            />
                                        </>
                                    )}

                                    <OLMSYesNoNA
                                        control={control}
                                        name={`${prefix}.${index}.whetherLicenseCancelled.isRequired` as Path<SeasonalInspection>}
                                        question="Whether License Cancelled"
                                        errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseCancelled.isRequired')}
                                    />
                                    {whetherLicenseCancelled?.isRequired === true && (
                                        <>
                                            <OLMSInputField
                                                label="Brief Details"
                                                control={control}
                                                name={`${prefix}.${index}.whetherLicenseCancelled.briefDetails` as Path<SeasonalInspection>}
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseCancelled.briefDetails')}
                                            />
                                            <OLMSFileUploadItem
                                                control={control}
                                                name={`${prefix}.${index}.whetherLicenseCancelled.relevantDocuments` as Path<SeasonalInspection>}
                                                text="Upload Relevant Documents for License Cancellation"
                                                label="whetherLicenseCancelledDocuments"
                                                handleSelectFile={(upload) => handleDocumentUpload(whetherLicenseCancelledPath, upload)}
                                                handleRemoveFile={(name) => handleRemoveDocument(whetherLicenseCancelledPath, name)}
                                                errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseCancelled.relevantDocuments')}
                                                fileType="both"
                                            />
                                        </>
                                    )}

                                    <OLMSInputField
                                        label="Remarks"
                                        control={control}
                                        name={`${prefix}.${index}.remarks` as Path<SeasonalInspection>}
                                        multiline
                                        numberOfLines={3}
                                        errorMessage={getNestedError(errors, prefix, index, 'remarks')}
                                    />
                                </>
                            )}
                        </View>
                    );
                })}

                {!isAddMoreMode && (
                    <View style={styles.addButtonContainer}>
                        <OLMSButton
                            title="+ Add More"
                            onPress={() => append()}
                            buttonSizeStyle={styles.addButton}
                            disabled={fields.length > 0 && !isFormValid(prefix, fields.length - 1)}
                        />
                    </View>
                )}
            </View>
        );
    };

    // Clear contravention details when boolean toggles become false or 'NA'
    useEffect(() => {
        if (isDiversion === false || isDiversion === 'NA') {
            setValue('inspectionData.diversion.diversionToOtherStates', [defaultDiversionDetails]);
            setValue('inspectionData.diversion.diversionToNonAgriculturalPurpose', [defaultDiversionDetails]);
            setIsDiversionRequired(false);
        } else {
            setIsDiversionRequired(true);
        }
    }, [isDiversion, setValue]);

    useEffect(() => {
        if (isExcessMRP === false || isExcessMRP === 'NA') {
            setValue('inspectionData.excessMRPBlackMarketing.detentionSeizureDetails', [defaultDiversionDetails]);
            setIsExcessMRPRequired(false);
        } else {
            setIsExcessMRPRequired(true);
        }
    }, [isExcessMRP, setValue]);

    useEffect(() => {
        if (isHoarding === false || isHoarding === 'NA') {
            setValue('inspectionData.hoarding.detentionSeizureDetails', [defaultDiversionDetails]);
            setIsHoardingRequired(false);
        } else {
            setIsHoardingRequired(true);
        }
    }, [isHoarding, setValue]);

    useEffect(() => {
        if (isTagging === false || isTagging === 'NA') {
            setValue('inspectionData.tagging.detentionSeizureDetails', [defaultDiversionDetails]);
            setIsTaggingRequired(false);
        } else {
            setIsTaggingRequired(true);
        }
    }, [isTagging, setValue]);

    useEffect(() => {
        if (isSpurious === false || isSpurious === 'NA') {
            setValue('inspectionData.spuriousFertilizers.detentionSeizureDetails', [defaultDiversionDetails]);
            setIsSpuriousRequired(false);
        } else {
            setIsSpuriousRequired(true);
        }
    }, [isSpurious, setValue]);

    useEffect(() => {
        if (isOtherContraventions === false || isOtherContraventions === 'NA') {
            setValue('inspectionData.otherContraventions.contraventionDetails', [defaultDiversionDetails]);
            setValue('inspectionData.otherContraventions.anyOtherContraventionNoticed', '');
            setIsOtherContraventionsRequired(false);
        } else {
            setIsOtherContraventionsRequired(true);
        }
    }, [isOtherContraventions, setValue]);

    return (
        <SafeAreaView style={styles.container}>
            <OLMSLogoHeader isGradient={true}>
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={true}
                    style={{ flex: 1 }}>
                    <View style={styles.seasonalContainer}>
                        <View style={styles.seasonalHeaderContainer}>
                            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                                <MaterialCommunityIcons
                                    name="arrow-left"
                                    size={24}
                                    color={theme.colors.olms_primary_dark_cyan}
                                />
                            </TouchableOpacity>
                            <Text style={styles.headerTitle}>WHOLESALE/RETAIL SEASONAL INSPECTION</Text>
                        </View>

                        <View style={styles.formContainer}>
                            {/* 1. Firm Name */}
                            <OLMSInputField
                                label="1. Firm Name"
                                control={control}
                                name="firmName"
                                disabled={true}
                                errorMessage={errors.firmName?.message as string}
                            />

                            {/* 2. License Number */}
                            <OLMSInputField
                                label="2. License number"
                                control={control}
                                name="licenseNumber"
                                disabled={true}
                                errorMessage={errors.licenseNumber?.message as string}
                            />

                            {/* 3. Validity */}
                            <OLMSInputField
                                label="3. Validity"
                                control={control}
                                name="dateOfValidity"
                                disabled={true}
                                errorMessage={errors.dateOfValidity?.message as string}
                            />

                            {/* 4. Nature of License */}
                            <OLMSInputField
                                label="4. Nature of license"
                                control={control}
                                name="subCategory"
                                disabled={true}
                                errorMessage={getInspectionDataError(errors, 'natureOfLicense')}
                            />

                            {/* 5. Sale Premises Address */}
                            <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>5. Sale Premises Door number & Full Address</Text>
                                <OLMSAddressField
                                    control={control}
                                    namePrefix="saleAddress"
                                    isDisable={true}
                                    errors={errors}
                                />
                            </View>

                            {/* 6. Storage Points */}
                            {storageAddresses && storageAddresses.length > 0 && (
                                <View style={styles.fieldContainer}>
                                    <Text style={styles.fieldLabel}>
                                        6. Storage Points door number & Address
                                    </Text>
                                    {(showAllStorageAddresses ? storageAddresses : (storageAddresses || []).slice(0, 4)).map((add, displayIndex) => {
                                        const actualIndex = displayIndex;
                                        return (
                                            <View key={actualIndex} style={styles.storagePointContainer}>
                                                <Text style={styles.storagePointLabel}>Storage {actualIndex + 1}:</Text>
                                                {(add.district && add.mmc && add.subDivision && add.vtc) && (
                                                    <Text style={styles.storagePointText}>{`${add.doorNo}, ${add.location}, ${fetchVillageName(add.district, add.mmc, add.vtc)}, ${fetchMandalName(add.district, add.mmc)}, ${fetchSubDivisionName(add.district, add.subDivision)}, ${fetchDistrictName(add.district)}, ${add.pinCode}.`}</Text>
                                                )}
                                            </View>
                                        );
                                    })}
                                    {storageAddresses && storageAddresses.length > 4 && (
                                        <TouchableOpacity
                                            onPress={() => setShowAllStorageAddresses(!showAllStorageAddresses)}
                                            style={styles.viewMoreButton}
                                        >
                                            <Text style={styles.viewMoreButtonText}>
                                                {showAllStorageAddresses ? 'View Less' : 'View More'}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}

                            {/* 7-16. Yes/No Questions */}
                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.dealerDisplayedLicenseCopy"
                                question="7. Whether Dealer displayed License copy (Form A2)"
                                errorMessage={getInspectionDataError(errors, 'dealerDisplayedLicenseCopy')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.isGodownSuitableForFertilizersStorage"
                                question="8. Is the godown suitable for fertilisers storage"
                                errorMessage={getInspectionDataError(errors, 'isGodownSuitableForFertilizersStorage')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.checkStockRegistersMaintainedInFormN"
                                question="9. Check stock registers maintained by the dealer in Form N"
                                errorMessage={getInspectionDataError(errors, 'checkStockRegistersMaintainedInFormN')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.isDealerIssuingInvoiceInFormM"
                                question="10. Is the dealer issuing invoice in Form M"
                                errorMessage={getInspectionDataError(errors, 'isDealerIssuingInvoiceInFormM')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.isFormMContainsLicenseNumber"
                                question="11. Is the Form M contains License Number"
                                errorMessage={getInspectionDataError(errors, 'isFormMContainsLicenseNumber')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.areStocksUpdatedAsOnDate"
                                question="12. Are the stocks updated as on date"
                                errorMessage={getInspectionDataError(errors, 'areStocksUpdatedAsOnDate')}
                                disabled={isAddMoreMode}
                            />

                            {/* 13. Ground Balances */}
                            <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>
                                    13. Whether ground balances tallied with stock register and ePOS
                                </Text>
                                <OLMSInputField
                                    label="Details"
                                    control={control}
                                    name="inspectionData.whetherGroundBalancesTalliedWithStockRegisterAndEPos"
                                    multiline
                                    numberOfLines={3}
                                    errorMessage={getInspectionDataError(errors, 'whetherGroundBalancesTalliedWithStockRegisterAndEPos')}
                                    disabled={isAddMoreMode}
                                />
                            </View>

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.areStocksMaintainedGradeWiseCompanyWise"
                                question="14. Are the stocks are maintained grade wise, company wise in the Stock Register"
                                errorMessage={getInspectionDataError(errors, 'areStocksMaintainedGradeWiseCompanyWise')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.isDealerEnteringSourceAndInvoiceNumber"
                                question="15. Is the dealer entering source and invoice number in Stock Register"
                                errorMessage={getInspectionDataError(errors, 'isDealerEnteringSourceAndInvoiceNumber')}
                                disabled={isAddMoreMode}
                            />

                            <OLMSYesNoNA
                                control={control}
                                name="inspectionData.didStockRegisterCertified"
                                question="16. Did the Stock Register certified"
                                errorMessage={getInspectionDataError(errors, 'didStockRegisterCertified')}
                                disabled={isAddMoreMode}
                            />

                            {/* 17. Samples drawn */}
                            <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>
                                    17. Samples drawn during inspection
                                </Text>
                                <OLMSInputField
                                    label="Number of Samples"
                                    control={control}
                                    name="inspectionData.samplesDrawnDuringInspection"
                                    keyboardType="numeric"
                                    errorMessage={getInspectionDataError(errors, 'samplesDrawnDuringInspection')}
                                    disabled={isAddMoreMode}
                                />
                            </View>

                            {/* I. Diversion */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>I. Diversion</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.diversion.isRequired"
                                    question="Check whether the dealer diverting the fertilizers"
                                    errorMessage={getInspectionDataError(errors, 'diversion.isRequired')}
                                    disabled={isAddMoreMode}
                                />
                                {isDiversion === true && (
                                    <>
                                        <View style={styles.subSectionContainer}>
                                            <Text style={styles.subSectionTitle}>A. Diversion to Other States</Text>
                                            {renderContraventionDetails(
                                                diversionToOtherStatesFields,
                                                'inspectionData.diversion.diversionToOtherStates',
                                                () => appendDiversionToOtherStates(defaultDiversionDetails),
                                                removeDiversionToOtherStates
                                            )}
                                        </View>
                                        <View style={styles.subSectionContainer}>
                                            <Text style={styles.subSectionTitle}>B. Diversion to non-Agricultural purpose</Text>
                                            {renderContraventionDetails(
                                                diversionToNonAgriFields,
                                                'inspectionData.diversion.diversionToNonAgriculturalPurpose',
                                                () => appendDiversionToNonAgri(defaultDiversionDetails),
                                                removeDiversionToNonAgri
                                            )}
                                        </View>
                                    </>
                                )}
                            </View>

                            {/* II. Excess MRP/Black Marketing */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>II. Excess MRP/ Black Marketing</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.excessMRPBlackMarketing.isRequired"
                                    question="Whether dealer is selling fertilizers more than MRP"
                                    errorMessage={getInspectionDataError(errors, 'excessMRPBlackMarketing.isRequired')}
                                    disabled={isAddMoreMode}
                                />
                                {isExcessMRP === true && (
                                    <View style={styles.subSectionContainer}>
                                        {renderContraventionDetails(
                                            excessMRPFields,
                                            'inspectionData.excessMRPBlackMarketing.detentionSeizureDetails',
                                            () => appendExcessMRP(defaultDiversionDetails),
                                            removeExcessMRP
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* III. Hoarding */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>III. Hoarding</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.hoarding.isRequired"
                                    question="Whether dealer is unauthorizedly Hoarding fertilizers"
                                    errorMessage={getInspectionDataError(errors, 'hoarding.isRequired')}
                                    disabled={isAddMoreMode}
                                />
                                {isHoarding === true && (
                                    <View style={styles.subSectionContainer}>
                                        {renderContraventionDetails(
                                            hoardingFields,
                                            'inspectionData.hoarding.detentionSeizureDetails',
                                            () => appendHoarding(defaultDiversionDetails),
                                            removeHoarding
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* IV. Tagging */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>IV. Tagging</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.tagging.isRequired"
                                    question="Whether dealer is tagging non-demanded fertilizers to the farmers with Demand fertilizers"
                                    errorMessage={getInspectionDataError(errors, 'tagging.isRequired')}
                                    disabled={isAddMoreMode}
                                />
                                {isTagging === true && (
                                    <View style={styles.subSectionContainer}>
                                        {renderContraventionDetails(
                                            taggingFields,
                                            'inspectionData.tagging.detentionSeizureDetails',
                                            () => appendTagging(defaultDiversionDetails),
                                            removeTagging
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* V. Spurious Fertilizers */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>V. Spurious Fertilizers</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.spuriousFertilizers.isRequired"
                                    question="Whether dealer selling spurious fertilizers"
                                    errorMessage={getInspectionDataError(errors, 'spuriousFertilizers.isRequired')}
                                    disabled={isAddMoreMode}
                                />
                                {isSpurious === true && (
                                    <View style={styles.subSectionContainer}>
                                        {renderContraventionDetails(
                                            spuriousFields,
                                            'inspectionData.spuriousFertilizers.detentionSeizureDetails',
                                            () => appendSpurious(defaultDiversionDetails),
                                            removeSpurious
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* VI. Other Contraventions */}
                            <View style={styles.sectionContainer}>
                                <Text style={styles.sectionTitle}>VI. Other Contraventions</Text>
                                <OLMSYesNoNA
                                    control={control}
                                    name="inspectionData.otherContraventions.isOtherContraventions"
                                    question="Any other Contravention noticed"
                                    errorMessage={getInspectionDataError(errors, 'otherContraventions.isOtherContraventions')}
                                    disabled={isAddMoreMode}
                                />
                                {isOtherContraventions === true && (
                                    <View style={styles.subSectionContainer}>
                                        <View style={styles.fieldContainer}>
                                            <Text style={styles.fieldLabel}>Any other Contravention noticed</Text>
                                            <OLMSInputField
                                                label="Enter details of contraventions noticed"
                                                control={control}
                                                name="inspectionData.otherContraventions.anyOtherContraventionNoticed"
                                                multiline
                                                numberOfLines={4}
                                                errorMessage={getInspectionDataError(errors, 'otherContraventions.anyOtherContraventionNoticed')}
                                                disabled={isAddMoreMode}
                                            />
                                        </View>
                                        {renderContraventionDetails(
                                            otherContraventionsFields,
                                            'inspectionData.otherContraventions.contraventionDetails',
                                            () => appendOtherContraventions(defaultDiversionDetails),
                                            removeOtherContraventions
                                        )}
                                    </View>
                                )}
                            </View>

                            {/* 18. Remarks */}
                            <View style={styles.fieldContainer}>
                                <Text style={styles.fieldLabel}>
                                    18. Remarks of Fertilizer Inspector
                                </Text>
                                <OLMSInputField
                                    label="Remarks"
                                    control={control}
                                    name="inspectionData.remarksOfFertilizerInspector"
                                    multiline
                                    numberOfLines={5}
                                    errorMessage={getInspectionDataError(errors, 'remarksOfFertilizerInspector')}
                                    disabled={isAddMoreMode}
                                />
                            </View>

                            <Text style={styles.fieldsheader}>Camera and Location Upload</Text>
                            <OLMSLocationCameraUploader
                                control={control}
                                setValue={setValue}
                                name="inspectionData.photoAndLocationUpload.photo"
                                latitudeName="inspectionData.photoAndLocationUpload.latitude"
                                longitudeName="inspectionData.photoAndLocationUpload.longitude"
                                title="Upload Photo with Location"
                                subTitle="Capture photo with GPS location"
                                description="Supported formats: .jpeg, .jpg, .png"
                                label="photo"
                                id=""
                                errorMessage={getInspectionDataError(errors, 'photoAndLocationUpload.photo')}
                                editable={!isAddMoreMode ? true : false}
                                enableBackendUpload={false}
                            />

                            {/* Submit Button */}
                            <View style={styles.buttonContainer}>
                                <OLMSButton
                                    title={isAddMoreMode ? "Update" : "Submit"}
                                    onPress={handleSubmit(onSubmit, onErrors)}
                                    buttonSizeStyle={styles.submitButtonSize}
                                />
                            </View>
                        </View>
                    </View>
                    {otpModal && seasonalInspectionId && (
                        <OTPModal
                            onClose={() => setOtpModal(false)}
                            otpModal={otpModal}
                            number={mobileNumber || ''}
                            applicationId={undefined}
                            onConfirmation={() => handleConfirmation()}
                            isSeasonal={true}
                            isInspectionReport={false}
                            seasonalInspectionId={seasonalInspectionId}
                        />
                    )}
                </ScrollView>
            </OLMSLogoHeader>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    seasonalContainer: {
        padding: 16,
        minHeight: '100%',
    },
    seasonalHeaderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.olms_light_gray_2,
    },
    backButton: {
        padding: 4,
        marginRight: 12,
    },
    headerTitle: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: '700',
        color: theme.colors.olms_primary_dark_cyan,
        flex: 1,
    },
    formContainer: {
        paddingVertical: 8,
    },
    fieldContainer: {
        marginBottom: 20,
        marginTop: 10,
    },
    fieldLabel: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginBottom: 8,
    },
    required: {
        color: 'red',
    },
    dropdownWrapper: {
        marginBottom: 8,
        zIndex: 3000,
    },
    dropdownStyle: {
        backgroundColor: theme.colors.olms_primary_white,
        borderColor: theme.colors.olms_light_gray_2,
        borderRadius: 8,
        minHeight: 50,
    },
    dropdownContainerStyle: {
        backgroundColor: theme.colors.olms_primary_white,
        borderColor: theme.colors.olms_light_gray_2,
        borderRadius: 8,
        zIndex: 3000,
    },
    dropdownTextStyle: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
    },
    dropdownLabelStyle: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
    },
    dropdownSelectedItemStyle: {
        backgroundColor: theme.colors.olms_light_gray_3,
    },
    sectionContainer: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginBottom: 12,
    },
    storagePointContainer: {
        marginBottom: 12,
        padding: 8,
        backgroundColor: theme.colors.olms_light_gray_3,
        borderRadius: 8,
        flex: 1,
        flexDirection: 'row',
    },
    storagePointLabel: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
        marginBottom: 8,
        marginRight: 5,
    },
    storagePointText: {
        flex: 1,
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        flexWrap: 'wrap',
    },
    viewMoreButton: {
        marginTop: 8,
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewMoreButtonText: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
    },
    noDataText: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        opacity: 0.6,
        fontStyle: 'italic',
    },
    tableContainer: {
        marginTop: 16,
        padding: 12,
        backgroundColor: theme.colors.olms_light_gray_3,
        borderRadius: 8,
    },
    tableTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '700',
        color: theme.colors.olms_primary_dark_cyan,
        marginBottom: 16,
    },
    tableRow: {
        marginBottom: 16,
        padding: 12,
        backgroundColor: theme.colors.olms_primary_white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray_2,
    },
    rowHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    rowTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
    },
    removeButton: {
        padding: 4,
    },
    addButtonContainer: {
        marginTop: 12,
        marginBottom: 16,
    },
    addButton: {
        width: '100%',
        paddingVertical: 10,
    },
    addButtonStyle: {
        backgroundColor: theme.colors.olms_primary_dark_cyan,
    },
    uploadContainer: {
        marginTop: 16,
    },
    buttonContainer: {
        marginTop: 24,
        marginBottom: 20,
    },
    submitButtonSize: {
        width: '100%',
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    submitButtonStyle: {
        backgroundColor: theme.colors.olms_primary_dark_cyan,
    },
    contraventionDetailsContainer: {
        marginTop: 16,
    },
    contraventionItemContainer: {
        marginBottom: 20,
        padding: 16,
        backgroundColor: theme.colors.olms_light_gray_3,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray_2,
    },
    contraventionItemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    contraventionItemTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
    },
    radioButtonContainer: {
        flexDirection: 'row',
        width: '100%',
        marginVertical: 10,
        gap: 23,
    },
    radioButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 5,
        padding: 10,
        width: '46%',
    },
    selectedRadio: {
        borderColor: theme.colors.olms_primary_dark_cyan,
        backgroundColor: theme.colors.olms_off_white,
    },
    unselectedRadio: {
        borderColor: theme.colors.olms_primary_black,
        backgroundColor: theme.colors.olms_primary_white,
    },
    radioCircle: {
        width: 15,
        height: 15,
        borderRadius: 10,
        borderWidth: 2,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedRadioCircle: {
        borderColor: theme.colors.olms_primary_dark_cyan,
    },
    unselectedRadioCircle: {
        borderColor: theme.colors.olms_primary_black,
    },
    innerCircle: {
        width: 8,
        height: 8,
        borderRadius: 6,
        backgroundColor: theme.colors.olms_primary_dark_cyan,
    },
    radioText: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    selectedRadioText: {
        color: theme.colors.olms_primary_dark_cyan,
    },
    unselectedRadioText: {
        color: theme.colors.olms_primary_black,
    },
    errorRadio: {
        borderColor: theme.colors.olms_error_red,
    },
    errorText: {
        color: theme.colors.olms_error_red,
        fontSize: theme.fontSizes.olms_small,
        marginTop: 5,
    },
    contraventionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    contraventionLabel: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        fontWeight: '500',
        flex: 1,
    },
    subSectionContainer: {
        marginTop: 16,
        padding: 12,
        backgroundColor: theme.colors.olms_primary_white,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray_2,
    },
    subSectionTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
        marginBottom: 12,
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_medium,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 15,
        marginBottom: 5,
    },
});