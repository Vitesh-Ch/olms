import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useForm, useFieldArray, Controller, Path, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import OLMSYesNoNA from '../../shared/components/OLMSYesNoNA';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import { theme } from '../../theme/core';
import { StaffStackParamList } from '../../routes/StaffStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import {
  MANUFACTURING_CATEGORY_OPTIONS,
  getGradeOptionsForCategory,
} from '../helpers/fertilizerUtils';
import { ProductManufacturingDetails, RawMaterialDetails, GroundBalanceDetails } from '../../../shared/interfaces/fertilizers/reports/fertilizersSeasonalInspection.interface';
import { fertilizersSeasonalInspectionReportSchema } from '../../../shared/validation/seasonal-fertilizers-schema';
import OLMSLocationCameraUploader from '../../shared/components/OLMSLocationCameraUploader';
import { SeasonalInspection } from '../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useSeasonalInspections } from '../../composable/seasonalInspection';
import { Department } from '../../../shared/utilities/enum/department';
import { DiversionDetails, WhetherLicenseDetails } from '../../../shared/interfaces/fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import OTPModal from '../../shared/modal/OTPModal';
import { useAuth } from '../../composable/auth';
import { fetchDistrictName, fetchMandalName, fetchSubDivisionName, fetchVillageName } from '../../shared/utilities/helpers';
import ProductsManufacturing from './ProductsManufacturing';
import RawMaterialsPurchased from './RawMaterialsPurchased';
import { useSeeds } from '../../composable/seeds';

type FertilizersSeasonalNavigationProp = StackNavigationProp<StaffStackParamList>;

type FertilizersSeasonalRouteProp = RouteProp<
  StaffStackParamList,
  'FertilizersSeasonal'
>;

const defaultWhetherLicenseDetails: WhetherLicenseDetails = {
  isRequired: undefined,
  briefDetails: undefined,
  relevantDocuments: undefined,
}

const defaultContraventionDetails: DiversionDetails = {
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
};

const defaultProductDetails: ProductManufacturingDetails = {
  category: '',
  grade: '',
  productionCapacityMTs: '',
  totalQtyProducedPreviousYearMTs: '',
  overallQtySoldPreviousYearMTs: '',
  totalQtySoldAPPreviousYearMTs: '',
  totalQtyProducedCurrentYearMTs: '',
  overallQtySoldCurrentYearMTs: '',
  totalQtySoldAPCurrentYearMTs: '',
};

const defaultRawMaterialDetails: RawMaterialDetails = {
  category: '',
  nameOfRawMaterial: undefined,
  openingBalanceAsOn01AprilMTs: undefined,
  rawMaterialProcuredFrom01AprilMTs: undefined,
  totalAvailabilityMTs: undefined,
  rawMaterialConsumedMTs: undefined,
  balanceAvailableAsOnDateMTs: undefined,
};

const defaultGroundBalanceDetails: GroundBalanceDetails = {
  category: '',
  grade: '',
  groundBalanceMTs: '',
  balanceAsPerStockRegisterMTs: '',
  differenceOfStocksMTs: '',
};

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

export default function FertilizersSeasonal() {
  const navigation = useNavigation<FertilizersSeasonalNavigationProp>();
  const route = useRoute<FertilizersSeasonalRouteProp>();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [applicationData, setApplicationData] = useState<SeasonalInspection | null>(null);
  const isAddMoreMode = route.params?.isAddMoreMode || false;

  const [isProductionOfDenotifiedNPKRequired, setIsProductionOfDenotifiedNPKRequired] = useState<boolean>(false);
  const [isProductionOfFertilizersNotInLicenseRequired, setIsProductionOfFertilizersNotInLicenseRequired] = useState<boolean>(false);
  const [isOtherContraventionsRequired, setIsOtherContraventionsRequired] = useState<boolean>(false);
  const [isGroundBalanceDetails, setGroundBalanceDetailsRequired] = useState<boolean>(false);
  const [showAllStorageAddresses, setShowAllStorageAddresses] = useState<boolean>(false);

  const { getSeasonalInspectionData, submitSeasonalInspection } = useSeasonalInspections();
  const { mobileNumber } = useAuth();
  const { fileUpload } = useSeeds();

  const ID = route.params?.id;

  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');

  const form = useForm<Partial<SeasonalInspection>>({
    resolver: zodResolver(fertilizersSeasonalInspectionReportSchema(isAddMoreMode, isProductionOfDenotifiedNPKRequired, isProductionOfFertilizersNotInLicenseRequired, isOtherContraventionsRequired, isGroundBalanceDetails)),
    mode: 'onChange',
    defaultValues: {
      licenseNumber: '',
      firmName: '',
      dateOfValidity: undefined,
      saleAddress: undefined,
      storageAddresses: [],
      subCategory: undefined,
      inspectionData: {
        dealerDisplayedLicense: undefined,
        isGodownSuitableForFertilizersStorage: undefined,
        listOfProductsManufacturing: [defaultProductDetails],
        rawMaterialsPurchasedDetails: [defaultRawMaterialDetails],
        isRawMaterialRegister: undefined,
        isFinishedGoodsRegister: undefined,
        isLabAnalysisRegister: undefined,
        isDispatchRegister: undefined,
        isStockRegisterFormN: undefined,
        groundBalancesTallied: undefined,
        groundBalanceDetails: [defaultGroundBalanceDetails],
        didStockRegisterCertified: undefined,
        isRequiredEquipmentAvailable: undefined,
        samplesDrawnDuringInspection: undefined,
        productionOfDenotifiedNPK: {
          isProductionOfDenotifiedNPK: undefined,
          contraventionDetails: [defaultContraventionDetails],
        },
        productionOfFertilizersNotInLicense: {
          isProductionNotInLicense: undefined,
          contraventionDetails: [defaultContraventionDetails],
        },
        otherContraventions: {
          isOtherContraventions: undefined,
          anyOtherContraventionNoticed: undefined,
          contraventionDetails: [defaultContraventionDetails],
        },
        remarksOfFertilizerInspector: '',
        photoAndLocationUpload: {
          photo: undefined,
          latitude: undefined,
          longitude: undefined,
        },
      },
    },
  });

  const { control, handleSubmit, reset, setValue, watch, formState: { errors } } = form;

  useEffect(() => {
    if (applicationData) {
      reset(applicationData);
    }
  }, [applicationData]);

  // Field arrays
  const { fields: productFields, append: appendProduct, remove: removeProduct } = useFieldArray({
    control,
    name: 'inspectionData.listOfProductsManufacturing',
  });

  const { fields: rawMaterialFields, append: appendRawMaterial, remove: removeRawMaterial } = useFieldArray({
    control,
    name: 'inspectionData.rawMaterialsPurchasedDetails',
  });

  const { fields: groundBalanceFields, append: appendGroundBalance, remove: removeGroundBalance } = useFieldArray({
    control,
    name: 'inspectionData.groundBalanceDetails',
  });

  const { fields: denotifiedNPKFields, append: appendDenotifiedNPK, remove: removeDenotifiedNPK } = useFieldArray({
    control,
    name: 'inspectionData.productionOfDenotifiedNPK.contraventionDetails',
  });

  const { fields: notInLicenseFields, append: appendNotInLicense, remove: removeNotInLicense } = useFieldArray({
    control,
    name: 'inspectionData.productionOfFertilizersNotInLicense.contraventionDetails',
  });

  const { fields: otherContraventionsFields, append: appendOtherContraventions, remove: removeOtherContraventions } = useFieldArray({
    control,
    name: 'inspectionData.otherContraventions.contraventionDetails',
  });

  const isProductionOfDenotifiedNPK = watch('inspectionData.productionOfDenotifiedNPK.isProductionOfDenotifiedNPK');
  const isProductionNotInLicense = watch('inspectionData.productionOfFertilizersNotInLicense.isProductionNotInLicense');
  const isOtherContraventions = watch('inspectionData.otherContraventions.isOtherContraventions');
  const groundBalancesTallied = watch('inspectionData.groundBalancesTallied');
  const storageAddresses = watch('storageAddresses');

  // Watch all product categories for question 10 filtering
  const productCategories = watch('inspectionData.listOfProductsManufacturing');

  // Fetch initial data from API
  useEffect(() => {
    const fetchInspectionData = async () => {
      try {
        showLoading();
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

    if (ID) {
      fetchInspectionData();
    }
  }, [ID]);

  // Clear contravention details when boolean toggles become false or 'NA'
  useEffect(() => {
    if (isProductionOfDenotifiedNPK === false || isProductionOfDenotifiedNPK === 'NA') {
      setValue('inspectionData.productionOfDenotifiedNPK.contraventionDetails', [defaultContraventionDetails]);
      setIsProductionOfDenotifiedNPKRequired(false);
    } else {
      setIsProductionOfDenotifiedNPKRequired(true);
    }
  }, [isProductionOfDenotifiedNPK, setValue]);

  useEffect(() => {
    if (isProductionNotInLicense === false || isProductionNotInLicense === 'NA') {
      setValue('inspectionData.productionOfFertilizersNotInLicense.contraventionDetails', [defaultContraventionDetails]);
      setIsProductionOfFertilizersNotInLicenseRequired(false);
    } else {
      setIsProductionOfFertilizersNotInLicenseRequired(true);
    }
  }, [isProductionNotInLicense, setValue]);

  useEffect(() => {
    if (isOtherContraventions === false || isOtherContraventions === 'NA') {
      setValue('inspectionData.otherContraventions.contraventionDetails', [defaultContraventionDetails]);
      setValue('inspectionData.otherContraventions.anyOtherContraventionNoticed', undefined);
      setIsOtherContraventionsRequired(false);
    } else {
      setIsOtherContraventionsRequired(true);
    }
  }, [isOtherContraventions, setValue]);

  useEffect(() => {
    if (groundBalancesTallied === false || groundBalancesTallied === 'NA') {
      setValue('inspectionData.groundBalanceDetails', [defaultGroundBalanceDetails]);
      setGroundBalanceDetailsRequired(false);
    } else {
      setGroundBalanceDetailsRequired(true);
    }
  }, [groundBalancesTallied, setValue]);

  // Watch raw material categories
  const rawMaterialCategories = watch('inspectionData.rawMaterialsPurchasedDetails');

  // Clear raw material fields when category changes away from NPK_GRANULATED_MIXTURE
  useEffect(() => {
    if (!rawMaterialCategories || !Array.isArray(rawMaterialCategories)) return;

    rawMaterialCategories.forEach((item, index) => {
      const selectedCategory = item?.category;

      // Only clear fields if category exists and is not NPK_GRANULATED_MIXTURE, and fields have values
      if (selectedCategory && selectedCategory !== 'NPK_GRANULATED_MIXTURE') {
        // Check if any field has a value before clearing (to avoid unnecessary setValue calls)
        const hasValue = item?.nameOfRawMaterial || item?.openingBalanceAsOn01AprilMTs ||
          item?.rawMaterialProcuredFrom01AprilMTs || item?.totalAvailabilityMTs ||
          item?.rawMaterialConsumedMTs || item?.balanceAvailableAsOnDateMTs;

        if (hasValue) {
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.nameOfRawMaterial` as Path<Partial<SeasonalInspection>>, undefined);
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.openingBalanceAsOn01AprilMTs` as Path<Partial<SeasonalInspection>>, undefined);
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.rawMaterialProcuredFrom01AprilMTs` as Path<Partial<SeasonalInspection>>, undefined);
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.totalAvailabilityMTs` as Path<Partial<SeasonalInspection>>, undefined);
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.rawMaterialConsumedMTs` as Path<Partial<SeasonalInspection>>, undefined);
          setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.balanceAvailableAsOnDateMTs` as Path<Partial<SeasonalInspection>>, undefined);
        }
      } else if (!selectedCategory) {
        // Clear fields when category is empty
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.nameOfRawMaterial` as Path<Partial<SeasonalInspection>>, undefined);
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.openingBalanceAsOn01AprilMTs` as Path<Partial<SeasonalInspection>>, undefined);
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.rawMaterialProcuredFrom01AprilMTs` as Path<Partial<SeasonalInspection>>, undefined);
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.totalAvailabilityMTs` as Path<Partial<SeasonalInspection>>, undefined);
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.rawMaterialConsumedMTs` as Path<Partial<SeasonalInspection>>, undefined);
        setValue(`inspectionData.rawMaterialsPurchasedDetails.${index}.balanceAvailableAsOnDateMTs` as Path<Partial<SeasonalInspection>>, undefined);
      }
    });
  }, [rawMaterialCategories, setValue]);

  // Calculate difference for ground balance
  useEffect(() => {
    groundBalanceFields.forEach((field, index) => {
      const groundBalance = watch(`inspectionData.groundBalanceDetails.${index}.groundBalanceMTs` as Path<Partial<SeasonalInspection>>);
      const stockRegisterBalance = watch(`inspectionData.groundBalanceDetails.${index}.balanceAsPerStockRegisterMTs` as Path<Partial<SeasonalInspection>>);
      if (groundBalance && stockRegisterBalance) {
        const ground = parseFloat(String(groundBalance)) || 0;
        const stock = parseFloat(String(stockRegisterBalance)) || 0;
        const difference = (ground - stock).toFixed(2);
        setValue(`inspectionData.groundBalanceDetails.${index}.differenceOfStocksMTs` as Path<Partial<SeasonalInspection>>, difference);
      }
    });
  }, [groundBalanceFields, watch, setValue]);

  // Get unique categories from question 9 for question 10
  const getUniqueCategoriesFromProducts = (): string[] => {
    if (!productCategories || !Array.isArray(productCategories)) return [];
    const categories = productCategories
      .map((product) => product?.category)
      .filter((cat): cat is string => Boolean(cat) && typeof cat === 'string' && cat.trim() !== '');
    return Array.from(new Set(categories));
  };

  const availableCategoriesForRawMaterials = getUniqueCategoriesFromProducts();

  // Get all selected categories from raw materials (excluding current index)
  const getSelectedRawMaterialCategories = (currentIndex: number): string[] => {
    const rawMaterialCategories = watch('inspectionData.rawMaterialsPurchasedDetails');
    if (!rawMaterialCategories || !Array.isArray(rawMaterialCategories)) return [];
    return rawMaterialCategories
      .map((item, index) => index !== currentIndex ? item?.category : null)
      .filter((cat): cat is string => Boolean(cat) && typeof cat === 'string' && cat.trim() !== '');
  };

  // Filter MANUFACTURING_CATEGORY_OPTIONS to only show categories selected in question 9, excluding already selected in other raw material entries
  const getRawMaterialCategoryOptions = (currentIndex: number) => {
    const selectedCategories = getSelectedRawMaterialCategories(currentIndex);
    const baseOptions = availableCategoriesForRawMaterials.length > 0
      ? MANUFACTURING_CATEGORY_OPTIONS.filter((option) =>
        availableCategoriesForRawMaterials.includes(option.value)
      )
      : MANUFACTURING_CATEGORY_OPTIONS;

    // Filter out categories that are already selected in other indexes
    return baseOptions.filter((option) => !selectedCategories.includes(option.value));
  };

  // Check if all required fields are filled
  const isFormValid = (prefix: string, index: number): boolean => {
    const detentionSeizure = watch(`${prefix}.${index}.detentionSeizure` as Path<Partial<SeasonalInspection>>);
    const category = watch(`${prefix}.${index}.category` as Path<Partial<SeasonalInspection>>);
    const grade = watch(`${prefix}.${index}.grade` as Path<Partial<SeasonalInspection>>);
    const quantity = watch(`${prefix}.${index}.quantityInMTs` as Path<Partial<SeasonalInspection>>);
    const value = watch(`${prefix}.${index}.valueInLakhs` as Path<Partial<SeasonalInspection>>);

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
    setValue(`${prefix}.${index}.category` as Path<Partial<SeasonalInspection>>, newCategory);
    setValue(`${prefix}.${index}.grade` as Path<Partial<SeasonalInspection>>, '');
    setValue(`${prefix}.${index}.quantityInMTs` as Path<Partial<SeasonalInspection>>, '');
    setValue(`${prefix}.${index}.valueInLakhs` as Path<Partial<SeasonalInspection>>, '');
  };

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
          },
        };
        const submitResponse = await submitSeasonalInspection(applicationData.id, updatedInspection);
        if (submitResponse.success) {
          setSeasonalInspectionId(applicationData.id);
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
          navigation.navigate('InspectionDashboard', {
            refreshSeasonalData: true,
            department: Department.FERTILIZERS,
          });
        },
      },
    ]);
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
    fields: { id: string }[],
    prefix: string,
    append: () => void,
    remove: (index: number) => void
  ) => {
    return (
      <View style={styles.contraventionDetailsContainer}>
        {fields.map((field, index) => {
          const categoryName = `${prefix}.${index}.category` as Path<Partial<SeasonalInspection>>;
          const selectedCategory = watch(categoryName) as string | undefined;
          const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true);

          // Watch the isRequired values for each whetherLicenseDetails field
          const whetherSCNIssuedPath = `${prefix}.${index}.whetherSCNIssued` as Path<Partial<SeasonalInspection>>;
          const whether6ACaseFiledPath = `${prefix}.${index}.whether6ACaseFiled` as Path<Partial<SeasonalInspection>>;
          const whetherFIRCaseFiledPath = `${prefix}.${index}.whetherFIRCaseFiled` as Path<Partial<SeasonalInspection>>;
          const whetherLicenseSuspendedPath = `${prefix}.${index}.whetherLicenseSuspended` as Path<Partial<SeasonalInspection>>;
          const whetherLicenseCancelledPath = `${prefix}.${index}.whetherLicenseCancelled` as Path<Partial<SeasonalInspection>>;

          const whetherSCNIssued = watch(whetherSCNIssuedPath) as WhetherLicenseDetails | undefined;
          const whether6ACaseFiled = watch(whether6ACaseFiledPath) as WhetherLicenseDetails | undefined;
          const whetherFIRCaseFiled = watch(whetherFIRCaseFiledPath) as WhetherLicenseDetails | undefined;
          const whetherLicenseSuspended = watch(whetherLicenseSuspendedPath) as WhetherLicenseDetails | undefined;
          const whetherLicenseCancelled = watch(whetherLicenseCancelledPath) as WhetherLicenseDetails | undefined;

          return (
            <View key={field.id} style={styles.contraventionItemContainer}>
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
                  name={`${prefix}.${index}.detentionSeizure` as Path<Partial<SeasonalInspection>>}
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
                data={MANUFACTURING_CATEGORY_OPTIONS}
                name={categoryName}
                control={control}
                errorMessage={getNestedError(errors, prefix, index, 'category')}
                onSelect={(value: string) => !isAddMoreMode && handleCategoryChange(prefix, index, value)}
                isDisabled={isAddMoreMode}
              />

              <OLMSSelectField
                label="Grade"
                data={gradeOptions}
                name={`${prefix}.${index}.grade` as Path<Partial<SeasonalInspection>>}
                control={control}
                errorMessage={getNestedError(errors, prefix, index, 'grade')}
                isDisabled={isAddMoreMode}
              />

              <OLMSInputField
                label="Quantity in MTs"
                control={control}
                name={`${prefix}.${index}.quantityInMTs` as Path<Partial<SeasonalInspection>>}
                keyboardType="numeric"
                errorMessage={getNestedError(errors, prefix, index, 'quantityInMTs')}
                editable={!isAddMoreMode}
              />

              <OLMSInputField
                label="Value in Lakhs"
                control={control}
                name={`${prefix}.${index}.valueInLakhs` as Path<Partial<SeasonalInspection>>}
                keyboardType="numeric"
                errorMessage={getNestedError(errors, prefix, index, 'valueInLakhs')}
                editable={!isAddMoreMode}
              />

              {isAddMoreMode && (
                <>
                  <OLMSYesNoNA
                    control={control}
                    name={`${prefix}.${index}.whetherSCNIssued.isRequired` as Path<Partial<SeasonalInspection>>}
                    question="Whether SCN issued"
                    errorMessage={getNestedError(errors, prefix, index, 'whetherSCNIssued.isRequired')}
                  />
                  {whetherSCNIssued?.isRequired === true && (
                    <>
                      <OLMSInputField
                        label="Brief Details"
                        control={control}
                        name={`${prefix}.${index}.whetherSCNIssued.briefDetails` as Path<Partial<SeasonalInspection>>}
                        multiline
                        numberOfLines={4}
                        errorMessage={getNestedError(errors, prefix, index, 'whetherSCNIssued.briefDetails')}
                      />
                      <OLMSFileUploadItem
                        control={control}
                        name={`${prefix}.${index}.whetherSCNIssued.relevantDocuments` as Path<Partial<SeasonalInspection>>}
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
                    name={`${prefix}.${index}.whether6ACaseFiled.isRequired` as Path<Partial<SeasonalInspection>>}
                    question="Whether 6A case filed"
                    errorMessage={getNestedError(errors, prefix, index, 'whether6ACaseFiled.isRequired')}
                  />
                  {whether6ACaseFiled?.isRequired === true && (
                    <>
                      <OLMSInputField
                        label="Brief Details"
                        control={control}
                        name={`${prefix}.${index}.whether6ACaseFiled.briefDetails` as Path<Partial<SeasonalInspection>>}
                        multiline
                        numberOfLines={4}
                        errorMessage={getNestedError(errors, prefix, index, 'whether6ACaseFiled.briefDetails')}
                      />
                      <OLMSFileUploadItem
                        control={control}
                        name={`${prefix}.${index}.whether6ACaseFiled.relevantDocuments` as Path<Partial<SeasonalInspection>>}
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
                    name={`${prefix}.${index}.whetherFIRCaseFiled.isRequired` as Path<Partial<SeasonalInspection>>}
                    question="Whether FIR case filed"
                    errorMessage={getNestedError(errors, prefix, index, 'whetherFIRCaseFiled.isRequired')}
                  />
                  {whetherFIRCaseFiled?.isRequired === true && (
                    <>
                      <OLMSInputField
                        label="Brief Details"
                        control={control}
                        name={`${prefix}.${index}.whetherFIRCaseFiled.briefDetails` as Path<Partial<SeasonalInspection>>}
                        multiline
                        numberOfLines={4}
                        errorMessage={getNestedError(errors, prefix, index, 'whetherFIRCaseFiled.briefDetails')}
                      />
                      <OLMSFileUploadItem
                        control={control}
                        name={`${prefix}.${index}.whetherFIRCaseFiled.relevantDocuments` as Path<Partial<SeasonalInspection>>}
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
                    name={`${prefix}.${index}.whetherLicenseSuspended.isRequired` as Path<Partial<SeasonalInspection>>}
                    question="Whether License Suspended"
                    errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseSuspended.isRequired')}
                  />
                  {whetherLicenseSuspended?.isRequired === true && (
                    <>
                      <OLMSInputField
                        label="Brief Details"
                        control={control}
                        name={`${prefix}.${index}.whetherLicenseSuspended.briefDetails` as Path<Partial<SeasonalInspection>>}
                        multiline
                        numberOfLines={4}
                        errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseSuspended.briefDetails')}
                      />
                      <OLMSFileUploadItem
                        control={control}
                        name={`${prefix}.${index}.whetherLicenseSuspended.relevantDocuments` as Path<Partial<SeasonalInspection>>}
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
                    name={`${prefix}.${index}.whetherLicenseCancelled.isRequired` as Path<Partial<SeasonalInspection>>}
                    question="Whether License Cancelled"
                    errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseCancelled.isRequired')}
                  />
                  {whetherLicenseCancelled?.isRequired === true && (
                    <>
                      <OLMSInputField
                        label="Brief Details"
                        control={control}
                        name={`${prefix}.${index}.whetherLicenseCancelled.briefDetails` as Path<Partial<SeasonalInspection>>}
                        multiline
                        numberOfLines={4}
                        errorMessage={getNestedError(errors, prefix, index, 'whetherLicenseCancelled.briefDetails')}
                      />
                      <OLMSFileUploadItem
                        control={control}
                        name={`${prefix}.${index}.whetherLicenseCancelled.relevantDocuments` as Path<Partial<SeasonalInspection>>}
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
                    name={`${prefix}.${index}.remarks` as Path<Partial<SeasonalInspection>>}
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
  const onError = (errors: unknown) => {
    console.log('errorserrorserrors', JSON.stringify(errors, null, 2));
  };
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
              <Text style={styles.headerTitle}>Fertilizers Seasonal Inspection</Text>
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

              {/* 5. Manufacturing Premises Address */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>5. Manufacturing Premises Door number & Full Address</Text>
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
                  <Text style={styles.fieldLabel}>6. Storage Points door number & Address</Text>
                  {(showAllStorageAddresses ? storageAddresses : storageAddresses.slice(0, 4)).map((add, displayIndex) => {
                    const actualIndex = displayIndex;
                    return (
                      <View key={actualIndex} style={styles.storagePointContainer}>
                        <Text style={styles.storagePointLabel}>Storage {actualIndex + 1}</Text>
                        {(add.district && add.mmc && add.subDivision && add.vtc) && (
                          <Text style={styles.storagePointText}>{`${add.doorNo}, ${add.location}, ${fetchVillageName(add.district, add.mmc, add.vtc)}, ${fetchMandalName(add.district, add.mmc)}, ${fetchSubDivisionName(add.district, add.subDivision)}, ${fetchDistrictName(add.district)}, ${add.pinCode}.`}</Text>
                        )}
                      </View>
                    );
                  })}
                  {storageAddresses.length > 4 && (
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

              {/* 7. Whether Dealer displayed License copy */}
              <OLMSYesNoNA
                control={control}
                name="inspectionData.dealerDisplayedLicense"
                question="7. Whether Dealer displayed License copy (Form F / Form A2)"
                errorMessage={getInspectionDataError(errors, 'dealerDisplayedLicense')}
                disabled={isAddMoreMode}
              />

              {/* 8. Is the godown suitable for fertilisers storage */}
              <OLMSYesNoNA
                control={control}
                name="inspectionData.isGodownSuitableForFertilizersStorage"
                question="8. Is the godown suitable for fertilisers storage"
                errorMessage={getInspectionDataError(errors, 'isGodownSuitableForFertilizersStorage')}
                disabled={isAddMoreMode}
              />

              {/* 9. List of Products Manufacturing */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>9. List of the Products Manufacturing in the Unit</Text>
                <View style={styles.tableContainer}>
                  {productFields.map((field, index) => {
                    return (
                      <View key={field.id} style={styles.tableRow}>
                        {productFields.length > 1 && (
                          <View style={styles.rowHeader}>
                            <Text style={styles.rowTitle}>Product {index + 1}</Text>
                            <TouchableOpacity onPress={() => removeProduct(index)} style={styles.removeButton} disabled={isAddMoreMode}>
                              <MaterialCommunityIcons name="close-circle" size={24} color={theme.colors.olms_error_red} />
                            </TouchableOpacity>
                          </View>
                        )}
                        <ProductsManufacturing
                          form={form}
                          namePrefix={`inspectionData.listOfProductsManufacturing.${index}`}
                          isAddMoreMode={isAddMoreMode}
                          index={index}
                        />
                      </View>
                    );
                  })}
                  <View style={styles.addButtonContainer}>
                    <OLMSButton
                      title="+ Add Product"
                      onPress={() => appendProduct(defaultProductDetails)}
                      buttonSizeStyle={styles.addButton}
                      disabled={isAddMoreMode}
                    />
                  </View>
                </View>
              </View>

              {/* 10. Raw Materials Details - Only for NPK Granulated Mixture */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>10. Details of the Raw Materials Purchased and Source</Text>
                <View style={styles.tableContainer}>
                  {rawMaterialFields.map((field, index) => {
                    const categoryOptionsForIndex = getRawMaterialCategoryOptions(index);

                    return (
                      <View key={field.id} style={styles.tableRow}>
                        {rawMaterialFields.length > 1 && (
                          <View style={styles.rowHeader}>
                            <Text style={styles.rowTitle}>Raw Material {index + 1}</Text>
                            <TouchableOpacity onPress={() => removeRawMaterial(index)} style={styles.removeButton} disabled={isAddMoreMode}>
                              <MaterialCommunityIcons name="close-circle" size={24} color={theme.colors.olms_error_red} />
                            </TouchableOpacity>
                          </View>
                        )}
                        <RawMaterialsPurchased
                          form={form}
                          namePrefix={`inspectionData.rawMaterialsPurchasedDetails.${index}`}
                          isAddMoreMode={isAddMoreMode}
                          index={index}
                          categoryOptions={categoryOptionsForIndex}
                        />
                      </View>
                    );
                  })}
                  <View style={styles.addButtonContainer}>
                    <OLMSButton
                      title="+ Add Raw Material"
                      onPress={() => appendRawMaterial(defaultRawMaterialDetails)}
                      buttonSizeStyle={styles.addButton}
                      disabled={isAddMoreMode}
                    />
                  </View>
                </View>
              </View>

              {/* 11-15. Yes/No Questions */}
              <OLMSYesNoNA
                control={control}
                name="inspectionData.isRawMaterialRegister"
                question="11. Is the Manufacturer maintaining Raw Material Register"
                errorMessage={getInspectionDataError(errors, 'isRawMaterialRegister')}
                disabled={isAddMoreMode}
              />

              <OLMSYesNoNA
                control={control}
                name="inspectionData.isFinishedGoodsRegister"
                question="12. Is the Manufacturer maintaining Finished Goods Register"
                errorMessage={getInspectionDataError(errors, 'isFinishedGoodsRegister')}
                disabled={isAddMoreMode}
              />

              <OLMSYesNoNA
                control={control}
                name="inspectionData.isLabAnalysisRegister"
                question="13. Is the Manufacturer maintaining Lab Analysis Register"
                errorMessage={getInspectionDataError(errors, 'isLabAnalysisRegister')}
                disabled={isAddMoreMode}
              />

              <OLMSYesNoNA
                control={control}
                name="inspectionData.isDispatchRegister"
                question="14. Is the Manufacturer maintaining Dispatch Register"
                errorMessage={getInspectionDataError(errors, 'isDispatchRegister')}
                disabled={isAddMoreMode}
              />

              <OLMSYesNoNA
                control={control}
                name="inspectionData.isStockRegisterFormN"
                question="15. Is the Manufacturer maintaining Stock Register in Form N"
                errorMessage={getInspectionDataError(errors, 'isStockRegisterFormN')}
                disabled={isAddMoreMode}
              />

              {/* 16. Ground Balances Tallied */}
              <View style={styles.sectionContainer}>
                <OLMSYesNoNA
                  control={control}
                  name="inspectionData.groundBalancesTallied"
                  question="16. Whether ground balances tallied with stock register"
                  errorMessage={getInspectionDataError(errors, 'groundBalancesTallied')}
                  disabled={isAddMoreMode}
                />
                {groundBalancesTallied === true && (
                  <View style={styles.tableContainer}>
                    <Text style={styles.tableTitle}>Ground Balance Details</Text>
                    {groundBalanceFields.map((field, index) => {
                      const categoryName = `inspectionData.groundBalanceDetails.${index}.category` as Path<Partial<SeasonalInspection>>;
                      const selectedCategory = watch(categoryName) as string | undefined;
                      const gradeOptions = getGradeOptionsForCategory(selectedCategory || '', true);

                      return (
                        <View key={field.id} style={styles.tableRow}>
                          {groundBalanceFields.length > 1 && (
                            <View style={styles.rowHeader}>
                              <Text style={styles.rowTitle}>Entry {index + 1}</Text>
                              <TouchableOpacity onPress={() => removeGroundBalance(index)} style={styles.removeButton} disabled={isAddMoreMode}>
                                <MaterialCommunityIcons name="close-circle" size={24} color={theme.colors.olms_error_red} />
                              </TouchableOpacity>
                            </View>
                          )}
                          <OLMSSelectField
                            label="Category of fertilizer"
                            data={MANUFACTURING_CATEGORY_OPTIONS}
                            name={categoryName}
                            control={control}
                            errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'category')}
                            isDisabled={isAddMoreMode}
                          />
                          <OLMSSelectField
                            label="Grade"
                            data={gradeOptions}
                            name={`inspectionData.groundBalanceDetails.${index}.grade` as Path<Partial<SeasonalInspection>>}
                            control={control}
                            errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'grade')}
                            isDisabled={isAddMoreMode}
                          />
                          <OLMSInputField
                            label="Ground Balance of Fertilizers (MTs)"
                            control={control}
                            name={`inspectionData.groundBalanceDetails.${index}.groundBalanceMTs` as Path<Partial<SeasonalInspection>>}
                            keyboardType="numeric"
                            errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'groundBalanceMTs')}
                            disabled={isAddMoreMode}
                          />
                          <OLMSInputField
                            label="Balance as per the Stock Register (MTs)"
                            control={control}
                            name={`inspectionData.groundBalanceDetails.${index}.balanceAsPerStockRegisterMTs` as Path<Partial<SeasonalInspection>>}
                            keyboardType="numeric"
                            errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'balanceAsPerStockRegisterMTs')}
                            disabled={isAddMoreMode}
                          />
                          <OLMSInputField
                            label="Difference of the Stocks (MTs)"
                            control={control}
                            name={`inspectionData.groundBalanceDetails.${index}.differenceOfStocksMTs` as Path<Partial<SeasonalInspection>>}
                            disabled={isAddMoreMode}
                            errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'differenceOfStocksMTs')}
                          />
                          <View style={styles.uploadContainer}>
                            <OlmsFileUploader
                              title="Upload stock report signed by the Authorized person of the firm and the Fertilizer inspector"
                              name={`inspectionData.groundBalanceDetails.${index}.stockReportDocument` as Path<Partial<SeasonalInspection>>}
                              control={control}
                              id={applicationData?.id || ''}
                              label="stockReportDocument"
                              errorMessage={getNestedError(errors, 'inspectionData.groundBalanceDetails', index, 'stockReportDocument')}
                              editable={!isAddMoreMode ? true : false}
                            />
                          </View>
                        </View>
                      );
                    })}
                    <View style={styles.addButtonContainer}>
                      <OLMSButton
                        title="+ Add Entry"
                        onPress={() => appendGroundBalance(defaultGroundBalanceDetails)}
                        buttonSizeStyle={styles.addButton}
                        disabled={isAddMoreMode}
                      />
                    </View>
                  </View>
                )}
              </View>

              {/* 17. Did the Stock Register certified */}
              <OLMSYesNoNA
                control={control}
                name="inspectionData.didStockRegisterCertified"
                question="17. Did the Stock Register certified"
                errorMessage={getInspectionDataError(errors, 'didStockRegisterCertified')}
                disabled={isAddMoreMode}
              />

              {/* 18. Is the required equipment is available */}
              <OLMSYesNoNA
                control={control}
                name="inspectionData.isRequiredEquipmentAvailable"
                question="18. Is the required equipment is available in the Manufacturing unit"
                errorMessage={getInspectionDataError(errors, 'isRequiredEquipmentAvailable')}
                disabled={isAddMoreMode}
              />

              {/* 19. Samples drawn */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>19. Samples drawn during inspection</Text>
                <OLMSInputField
                  label="Number of Samples"
                  control={control}
                  name="inspectionData.samplesDrawnDuringInspection"
                  keyboardType="numeric"
                  errorMessage={getInspectionDataError(errors, 'samplesDrawnDuringInspection')}
                  disabled={isAddMoreMode}
                />
              </View>

              {/* I. Production of Denotified NPK */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>I. Production of Denotified NPK Granulated Mixture Fertilizers</Text>
                <OLMSYesNoNA
                  control={control}
                  name="inspectionData.productionOfDenotifiedNPK.isProductionOfDenotifiedNPK"
                  question="Whether the dealer is producing Denotified NPK Granulated Mixture Fertilizers in the unit"
                  errorMessage={getInspectionDataError(errors, 'productionOfDenotifiedNPK.isProductionOfDenotifiedNPK')}
                  disabled={isAddMoreMode}
                />
                {isProductionOfDenotifiedNPK === true && (
                  <View style={styles.subSectionContainer}>
                    {renderContraventionDetails(
                      denotifiedNPKFields,
                      'inspectionData.productionOfDenotifiedNPK.contraventionDetails',
                      () => appendDenotifiedNPK(defaultContraventionDetails),
                      removeDenotifiedNPK
                    )}
                  </View>
                )}
              </View>

              {/* II. Production of Fertilizers not in License */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>II. Production of Fertilizers which are not included in the license</Text>
                <OLMSYesNoNA
                  control={control}
                  name="inspectionData.productionOfFertilizersNotInLicense.isProductionNotInLicense"
                  question="Whether the manufacturer is producing the fertilizers which are not included in the license"
                  errorMessage={getInspectionDataError(errors, 'productionOfFertilizersNotInLicense.isProductionNotInLicense')}
                  disabled={isAddMoreMode}
                />
                {isProductionNotInLicense === true && (
                  <View style={styles.subSectionContainer}>
                    {renderContraventionDetails(
                      notInLicenseFields,
                      'inspectionData.productionOfFertilizersNotInLicense.contraventionDetails',
                      () => appendNotInLicense(defaultContraventionDetails),
                      removeNotInLicense
                    )}
                  </View>
                )}
              </View>

              {/* III. Other Contraventions */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>III. Other Contraventions</Text>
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
                      () => appendOtherContraventions(defaultContraventionDetails),
                      removeOtherContraventions
                    )}
                  </View>
                )}
              </View>

              {/* 20. Remarks */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>20. Remarks of Fertilizer Inspector</Text>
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
                  onPress={handleSubmit(onSubmit, onError)}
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
    marginBottom: 10,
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
    marginTop: 12,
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
    paddingVertical: 12,
    paddingHorizontal: 12,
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
