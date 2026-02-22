import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../routes/StaffStackParam';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import OLMSYesNoNA from '../../shared/components/OLMSYesNoNA';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSLocationCameraUploader from '../../shared/components/OLMSLocationCameraUploader';
import { theme } from '../../theme/core';
import { authStyles } from '../../auth/auth.style';
import { SeasonalSeedStateInspectionReport } from '../../../shared/interfaces/seeds/reports/seasonalSeedStateInspection.interface';
import { seasonalSeedStateInspectionSchema } from '../../../shared/validation/insepection-reports-schema';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { useSeasonalInspections } from '../../composable/seasonalInspection';
import OTPModal from '../../shared/modal/OTPModal';
import { SeasonalInspection } from '../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { FormStatus } from '../../../shared/utilities/enum/formStatus';
import { Category } from '../../../shared/utilities/enum/category';
import { Department } from '../../../shared/utilities/enum/department';
import { Level } from '../../../shared/utilities/enum/level';

const defaultAddress: Address = {
  doorNo: '',
  location: '',
  district: '',
  mmc: '',
  subDivision: '',
  vtc: '',
  pinCode: '',
  state: '',
  coordinates: '',
};

type SeasonalSeedStateInspectionRouteProp = RouteProp<
  StaffStackParamList,
  'SeasonalSeedStateInspection'
>;

type SeasonalSeedStateInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'SeasonalSeedStateInspection'
>;

const SeasonalSeedStateInspection = () => {
  const navigation = useNavigation<SeasonalSeedStateInspectionNavigationProp>();
  const route = useRoute<SeasonalSeedStateInspectionRouteProp>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const licenseData = route.params?.licenseData;
  const { submitSeasonalInspection } = useSeasonalInspections();
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [staffPhoneNumber, setStaffPhoneNumber] = useState<string>('');

  const defaultValues: Partial<SeasonalSeedStateInspectionReport> = {
    dateOfInspection: new Date(),
    nameOfProcessingPackingUnit: '',
    locationOfProcessingPackingUnit: defaultAddress,
    licenseNumber: '',
    licenseDateOfIssue: undefined,
    licenseValidity: undefined,
    apscaRegistrationNo: '',
    apscaValidity: undefined,
    numberOfUnitsMachinery: '',
    licensesDisplayed: undefined,
    prescribedRegistersAvailable: undefined,
    seedProcessingRegister: undefined,
    seedStockRegister: undefined,
    foundationSeedDistributionRegister: undefined,
    processingDetailsFurnished: undefined,
    registersCertifiedByInspector: '',
    foundationSeedCertificateAvailable: undefined,
    foundationSeedDetails: '',
    transferCertificateMaintained: undefined,
    registersMaintainedSeparately: undefined,
    stocksMaintainedVarietyLotWise: undefined,
    seedPackedAfterGermination: undefined,
    germinationRegisterAvailable: undefined,
    formDSubmitted: undefined,
    processingType: '',
    customProcessingFor: '',
    sufficientStorageSpace: undefined,
    storageSpaceAvailable: '',
    sufficientVentilation: undefined,
    exhaustFansProvided: undefined,
    disposalOfTreatedSeed: undefined,
    stockRegisterForTreatmentChemical: undefined,
    stockRegisterBalanceTallying: undefined,
    stockRegisterBalanceTallyingReason: '',
    processingUnitNameDisplayed: undefined,
    labelsInPrescribedProforma: undefined,
    labelsInPrescribedProformaReason: '',
    specificRemarks: '',
    photoAndLocationUpload: {
      photo: undefined,
      latitude: undefined,
      longitude: undefined,
    },
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<SeasonalSeedStateInspectionReport>({
    resolver: zodResolver(seasonalSeedStateInspectionSchema),
    mode: 'onChange',
    defaultValues,
  });

  const prescribedRegistersAvailable = watch('prescribedRegistersAvailable');
  const foundationSeedCertificateAvailable = watch('foundationSeedCertificateAvailable');
  const processingType = watch('processingType');
  const sufficientStorageSpace = watch('sufficientStorageSpace');
  const stockRegisterBalanceTallying = watch('stockRegisterBalanceTallying');
  const labelsInPrescribedProforma = watch('labelsInPrescribedProforma');

  // Auto-fill form when license data is received
  useEffect(() => {
    console.log('License data received in State Inspection:', licenseData);

    if (licenseData) {
      const today = new Date();

      // Convert address to Address format
      const mapToAddress = (addr: typeof licenseData.address): Address => {
        if (!addr) {
          console.log('No address provided, using default');
          return defaultAddress;
        }
        const mapped = {
          doorNo: addr.doorNo || '',
          location: addr.location || '',
          district: addr.district || '',
          mmc: addr.mmc || '',
          subDivision: addr.subDivision || '',
          vtc: addr.vtc || '',
          pinCode: addr.pinCode || '',
          state: addr.state || '',
          coordinates: addr.coordinates || '',
        };
        console.log('Mapped address for State Inspection:', mapped);
        return mapped;
      };

      const locationAddress = mapToAddress(licenseData.address);

      // Convert validity string to Date if available
      let validityDate: Date | undefined;
      if (licenseData.validity) {
        validityDate = new Date(licenseData.validity);
        console.log('Validity date converted:', validityDate);
      }

      // Convert dateOfLicenseIssue string to Date if available
      let dateOfIssue: Date | undefined;
      if (licenseData.dateOfLicenseIssue) {
        dateOfIssue = new Date(licenseData.dateOfLicenseIssue);
        console.log('Date of License Issue converted:', dateOfIssue);
      }

      // Prepare form data with auto-filled values
      const formData: Partial<SeasonalSeedStateInspectionReport> = {
        ...defaultValues,
        dateOfInspection: today,
        nameOfProcessingPackingUnit: licenseData.firmName || '',
        locationOfProcessingPackingUnit: locationAddress,
        licenseNumber: licenseData.licenseNumber || '',
        licenseValidity: validityDate,
        licenseDateOfIssue: dateOfIssue, // Will be undefined if not in response
      };

      console.log('Form data to be set for State Inspection:', {
        dateOfInspection: formData.dateOfInspection,
        nameOfProcessingPackingUnit: formData.nameOfProcessingPackingUnit,
        locationAddress: formData.locationOfProcessingPackingUnit,
        licenseNumber: formData.licenseNumber,
        licenseValidity: formData.licenseValidity,
        licenseDateOfIssue: formData.licenseDateOfIssue,
      });

      // Use reset to properly initialize the form with all values at once
      reset(formData, {
        keepDefaultValues: false,
        keepValues: false,
        keepDirty: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });

      // Force a small delay to ensure reset completes, then verify
      setTimeout(() => {
        // Use setValue again to ensure nested fields are properly set
        setValue('dateOfInspection', today, {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('nameOfProcessingPackingUnit', licenseData.firmName || '', {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('locationOfProcessingPackingUnit', locationAddress, {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('licenseNumber', licenseData.licenseNumber || '', {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        if (validityDate) {
          setValue('licenseValidity', validityDate, {
            shouldDirty: false,
            shouldTouch: false,
            shouldValidate: false,
          });
        }
        if (dateOfIssue) {
          setValue('licenseDateOfIssue', dateOfIssue, {
            shouldDirty: false,
            shouldTouch: false,
            shouldValidate: false,
          });
        }
      }, 50);

      console.log('Form auto-filled completed for State Inspection');
    } else {
      console.log('No license data available for State Inspection');
    }
  }, [licenseData, setValue, reset]);

  const onSubmit = async (data: SeasonalSeedStateInspectionReport) => {
    try {
      setIsSubmitting(true);

      // Map form data to SeasonalInspection interface
      if (!licenseData) {
        Alert.alert('Error', 'License data is missing');
        return;
      }

      const currentYear = new Date().getFullYear();
      const dateOfValidity = licenseData.validity ? new Date(licenseData.validity) : undefined;

      const seasonalInspection: SeasonalInspection = {
        id: licenseData.inspectionId || licenseData.id || '',
        licenseId: licenseData.id,
        inspectionData: data as SeasonalSeedStateInspectionReport,
        year: currentYear,
        isDeleted: false,
        category: (licenseData.category as Category) || undefined,
        dateOfValidity: dateOfValidity,
        department: (licenseData.department as Department) || undefined,
        level: (licenseData.level as Level) || undefined,
        licenseNumber: licenseData.licenseNumber || '',
        status: FormStatus.IN_PROGRESS,
        subCategory: licenseData.subCategory,
        season: {
          seasonName: '',
          year: 0,
          seasonKey: '',
        },
      };

      console.log('Submitting seasonal inspection:', seasonalInspection);

      // Call API to submit seasonal inspection
      const inspectionId = seasonalInspection.id;
      if (!inspectionId) {
        Alert.alert('Error', 'Inspection ID is missing');
        return;
      }

      console.log('Submitting seasonal inspection with ID:', inspectionId);
      const submitResponse = await submitSeasonalInspection(inspectionId, seasonalInspection);

      if (submitResponse.success) {
        setSeasonalInspectionId(inspectionId);
        setOtpModal(true);
        console.log('Seasonal inspection submitted successfully:', submitResponse.data);
      } else {
        const errorMessage = submitResponse.error?.message || 'Failed to submit inspection report';
        console.error('Failed to submit seasonal inspection:', submitResponse.error);
        Alert.alert('Error', errorMessage);
      }
    } catch (error) {
      console.error('Error submitting inspection:', error);
      Alert.alert('Error', 'Failed to submit inspection report');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onErrors = (errors: unknown) => {
    console.log('=== Form Validation Errors ===');
    console.log('Full errors object:', JSON.stringify(errors, null, 2));

    // Extract error messages from the errors object (including nested errors)
    if (errors && typeof errors === 'object') {
      const errorMessages: string[] = [];
      const errorObj = errors as Record<string, unknown>;

      // Helper function to recursively extract error messages
      const extractErrors = (obj: Record<string, unknown>, prefix = ''): void => {
        Object.keys(obj).forEach((key) => {
          const error = obj[key];
          const fullPath = prefix ? `${prefix}.${key}` : key;

          if (error && typeof error === 'object' && 'message' in error) {
            const errorWithMessage = error as { message?: string };
            if (errorWithMessage.message) {
              errorMessages.push(`${fullPath}: ${errorWithMessage.message}`);
            }
          } else if (error && typeof error === 'object') {
            // Recursively check nested objects
            extractErrors(error as Record<string, unknown>, fullPath);
          }
        });
      };

      extractErrors(errorObj);

      console.log('Extracted error messages:', errorMessages);

      // Show specific error messages if available, otherwise generic message
      const errorMessage =
        errorMessages.length > 0
          ? `Please fix the following errors:\n\n${errorMessages.slice(0, 10).join('\n')}${errorMessages.length > 10 ? `\n\n...and ${errorMessages.length - 10} more errors` : ''}`
          : 'Please fill all required fields correctly';

      Alert.alert('Validation Error', errorMessage);
    } else {
      console.log('Errors object is not in expected format:', errors);
      Alert.alert('Validation Error', 'Please fill all required fields correctly');
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleConfirmation = () => {
    setOtpModal(false);
    if (!licenseData) {
      Alert.alert('Error', 'License data is missing');
      return;
    }
    Alert.alert('Success', 'Inspection report submitted successfully', [
      {
        text: 'OK',
        onPress: () => {
          // Navigate back with department, category, and level to trigger API call
          navigation.navigate('InspectionDashboard', {
            refreshSeasonalData: true,
            department: licenseData.department,
            category: licenseData.category,
            level: licenseData.level,
          });
        },
      },
    ]);
  };

  return (
    <SafeAreaView>
      <OLMSLogoHeader isGradient={true}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={true}>
          <View style={styles.formContainer}>
            <View style={styles.textView}>
              {/* Header with back button and title */}
              <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                  <MaterialCommunityIcons
                    name="arrow-left"
                    size={24}
                    color={theme.colors.olms_primary_dark_cyan}
                  />
                </TouchableOpacity>
                <Text style={styles.mainHeader}>
                  CHECKLIST FOR INSPECTION OF STORAGE / PROCESSING / PACKING FACILITY (OWN/CUSTOM)
                  OF A SEED COMPANY
                </Text>
              </View>

              <View style={styles.addressBox}>
                {/* 1. Date of Inspection */}
                <Text style={styles.fieldsheader}>
                  Date of Inspection
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSDatePicker
                  control={control}
                  name="dateOfInspection"
                  label="Date of Inspection"
                  disabled={true}
                  errorMessage={errors.dateOfInspection?.message}
                />

                {/* 2. Name of the Seed Processing/Packing Unit */}
                <Text style={styles.fieldsheader}>
                  Name of the Seed Processing/Packing Unit
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  name="nameOfProcessingPackingUnit"
                  editable={!licenseData}
                  errorMessage={errors.nameOfProcessingPackingUnit?.message}
                />

                {/* 3. Location of Processing/Packing Unit */}
                <Text style={styles.fieldsheader}>
                  Location of Processing/Packing Unit
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSAddressField
                  control={control}
                  namePrefix="locationOfProcessingPackingUnit"
                  editable={!licenseData}
                />

                {/* 4. Licence (Issued by Agrl. Dept/Factories Dept/PCB) No. date of issue and validity */}
                <Text style={styles.fieldsheader}>
                  License No. Date of issue and validity
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="License Number"
                  name="licenseNumber"
                  editable={!licenseData}
                  errorMessage={errors.licenseNumber?.message}
                />
                <OLMSDatePicker
                  control={control}
                  name="licenseDateOfIssue"
                  label="License Date of Issue"
                  disabled={!!licenseData}
                  errorMessage={errors.licenseDateOfIssue?.message}
                />
                <OLMSDatePicker
                  control={control}
                  name="licenseValidity"
                  label="License Validity"
                  disabled={!!licenseData}
                  errorMessage={errors.licenseValidity?.message}
                />

                {/* 5. Registration No. of APSSCA, and its validity */}
                <Text style={styles.fieldsheader}>
                  Registration No. of APSSCA, and its validity
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="APSCA Registration No."
                  name="apscaRegistrationNo"
                  errorMessage={errors.apscaRegistrationNo?.message}
                />
                <OLMSDatePicker
                  control={control}
                  name="apscaValidity"
                  label="APSCA Validity"
                  errorMessage={errors.apscaValidity?.message}
                />

                {/* 6. No. of Units/Machinery available */}
                <Text style={styles.fieldsheader}>
                  No. of Units/Machinery available
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="No. of Units/Machinery"
                  name="numberOfUnitsMachinery"
                  errorMessage={errors.numberOfUnitsMachinery?.message}
                />

                {/* 7. Whether Licenses displayed in a prominent place or not */}
                <Text style={styles.fieldsheader}>
                  Whether Licenses displayed in a prominent place or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="licensesDisplayed"
                  question=""
                  errorMessage={errors.licensesDisplayed?.message}
                  hideNotApplicable={true}
                />

                {/* 8. Whether the prescribed registers/Records are available/maintained or otherwise */}
                <Text style={styles.fieldsheader}>
                  Whether the prescribed registers /Records are available/maintained or otherwise
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="prescribedRegistersAvailable"
                  question=""
                  errorMessage={errors.prescribedRegistersAvailable?.message}
                  hideNotApplicable={true}
                />

                {/* Sub-items of 8 */}
                {prescribedRegistersAvailable === true && (
                  <>
                    <Text style={styles.subFieldsheader}>
                      A. Seed Processing Register (Basic Register-I with 41 columns)
                      <Text style={styles.required}> *</Text>
                    </Text>
                    <OLMSYesNoNA
                      control={control}
                      name="seedProcessingRegister"
                      question=""
                      errorMessage={errors.seedProcessingRegister?.message}
                      hideNotApplicable={true}
                    />

                    <Text style={styles.subFieldsheader}>
                      B. Seed Stock Register
                      <Text style={styles.required}> *</Text>
                    </Text>
                    <OLMSYesNoNA
                      control={control}
                      name="seedStockRegister"
                      question=""
                      errorMessage={errors.seedStockRegister?.message}
                      hideNotApplicable={true}
                    />

                    <Text style={styles.subFieldsheader}>
                      C. Foundation seed bills
                      <Text style={styles.required}> *</Text>
                    </Text>
                    <OLMSYesNoNA
                      control={control}
                      name="foundationSeedDistributionRegister"
                      question=""
                      errorMessage={errors.foundationSeedDistributionRegister?.message}
                      hideNotApplicable={true}
                    />

                    <Text style={styles.subFieldsheader}>
                      D. Remnant seed disposal details
                      <Text style={styles.required}> *</Text>
                    </Text>
                    <OLMSYesNoNA
                      control={control}
                      name="processingDetailsFurnished"
                      question=""
                      errorMessage={errors.processingDetailsFurnished?.message}
                      hideNotApplicable={true}
                    />
                  </>
                )}

                {/* 9. Whether all registers, Delivery Challan and bill books are certified */}
                <Text style={styles.fieldsheader}>
                  Whether all registers, Delivery Challan and bill books are certified by concerned
                  Seed Inspector or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Enter details about registers, Delivery Challan and bill books certification"
                  name="registersCertifiedByInspector"
                  multiline={true}
                  errorMessage={errors.registersCertifiedByInspector?.message}
                />

                {/* 10. Whether Foundation Seed receipt and transfer certificate is available */}
                <Text style={styles.fieldsheader}>
                  Whether Foundation Seed receipt and transfer certificate is available/maintained
                  with details of farmer name, quantity, variety etc.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="foundationSeedCertificateAvailable"
                  question=""
                  errorMessage={errors.foundationSeedCertificateAvailable?.message}
                  hideNotApplicable={true}
                />
                {foundationSeedCertificateAvailable === true && (
                  <OLMSInputField
                    control={control}
                    label="Foundation Seed Details (farmer name, quantity, variety etc.)"
                    name="foundationSeedDetails"
                    placeholder="Enter details"
                    multiline={true}
                    errorMessage={errors.foundationSeedDetails?.message}
                  />
                )}

                {/* 11. Whether Transfer certificate (for certified seed and way bill) */}
                <Text style={styles.fieldsheader}>
                  Whether Transfer certificate (for certified seed and way bill meant for seed
                  receipts for processing are maintained properly or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="transferCertificateMaintained"
                  question=""
                  errorMessage={errors.transferCertificateMaintained?.message}
                  hideNotApplicable={true}
                />

                {/* 12. Whether all registers and records are maintained for each seed company separately */}
                <Text style={styles.fieldsheader}>
                  Whether all registers and records are maintained for each seed company separately
                  or not (for a processing plant acting as a custom Processing plant)
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="registersMaintainedSeparately"
                  question=""
                  errorMessage={errors.registersMaintainedSeparately?.message}
                  hideNotApplicable={true}
                />

                {/* 13. Whether processed/unprocessed stocks maintained variety wise. Lot wise with labels */}
                <Text style={styles.fieldsheader}>
                  Whether processed/unprocessed stocks maintained variety wise. Lot wise with labels
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stocksMaintainedVarietyLotWise"
                  question=""
                  errorMessage={errors.stocksMaintainedVarietyLotWise?.message}
                  hideNotApplicable={true}
                />

                {/* 14. Whether seed is packed after receipt of germination results or not */}
                <Text style={styles.fieldsheader}>
                  Whether seed is packed after receipt of germination results or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="seedPackedAfterGermination"
                  question=""
                  errorMessage={errors.seedPackedAfterGermination?.message}
                  hideNotApplicable={true}
                />

                {/* 15. Whether germination register is available/maintained */}
                <Text style={styles.fieldsheader}>
                  For conducting germination tests required equipment/facilities are available or
                  not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="germinationRegisterAvailable"
                  question=""
                  errorMessage={errors.germinationRegisterAvailable?.message}
                  hideNotApplicable={true}
                />

                {/* 16. Whether Form-D is submitted or not */}
                <Text style={styles.fieldsheader}>
                  Whether Form-D is submitted or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="formDSubmitted"
                  question=""
                  errorMessage={errors.formDSubmitted?.message}
                  hideNotApplicable={true}
                />

                {/* 17. Whether processing of own seed or custom processing */}
                <Text style={styles.fieldsheader}>
                  Whether processing of own seed or custom processing, If so, for whom they are
                  processing
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSSelectField
                  control={control}
                  name="processingType"
                  label="Processing Type"
                  data={[
                    { label: 'Own', value: 'Own' },
                    { label: 'Custom', value: 'Custom' },
                  ]}
                  errorMessage={errors.processingType?.message}
                />
                {processingType === 'Custom' && (
                  <OLMSInputField
                    control={control}
                    label="For whom they are processing"
                    name="customProcessingFor"
                    errorMessage={errors.customProcessingFor?.message}
                  />
                )}

                {/* 18. Whether sufficient storage space is provided */}
                <Text style={styles.fieldsheader}>
                  Whether sufficient storage space is provided for storage of raw seed/processed
                  seed or not (indicate the storage space available in Sq.ft.)
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="sufficientStorageSpace"
                  question=""
                  errorMessage={errors.sufficientStorageSpace?.message}
                  hideNotApplicable={true}
                />
                {sufficientStorageSpace === true && (
                  <OLMSInputField
                    control={control}
                    label="Storage space available (in Sq.ft.)"
                    name="storageSpaceAvailable"
                    placeholder="Enter storage space in Sq.ft."
                    errorMessage={errors.storageSpaceAvailable?.message}
                  />
                )}

                {/* 19. Whether sufficient ventilation is provided or not */}
                <Text style={styles.fieldsheader}>
                  Whether sufficient ventilation is provided or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="sufficientVentilation"
                  question=""
                  errorMessage={errors.sufficientVentilation?.message}
                  hideNotApplicable={true}
                />

                {/* 20. Whether exhaust fans are provided or not */}
                <Text style={styles.fieldsheader}>
                  Whether exhaust fans are provided or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="exhaustFansProvided"
                  question=""
                  errorMessage={errors.exhaustFansProvided?.message}
                  hideNotApplicable={true}
                />

                {/* 21. Whether disposal of treated seed is properly done or not */}
                <Text style={styles.fieldsheader}>
                  Whether disposal of treated seed is properly done or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="disposalOfTreatedSeed"
                  question=""
                  errorMessage={errors.disposalOfTreatedSeed?.message}
                  hideNotApplicable={true}
                />

                {/* 22. Whether stock register is maintained for seed treatment chemical or not */}
                <Text style={styles.fieldsheader}>
                  Whether stock register is maintained for seed treatment chemical or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockRegisterForTreatmentChemical"
                  question=""
                  errorMessage={errors.stockRegisterForTreatmentChemical?.message}
                  hideNotApplicable={true}
                />

                {/* 23. Whether stock register balance is tallying with ground balance or not */}
                <Text style={styles.fieldsheader}>
                  Whether stock register balance is tallying with ground balance or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockRegisterBalanceTallying"
                  question=""
                  errorMessage={errors.stockRegisterBalanceTallying?.message}
                  hideNotApplicable={true}
                />
                {stockRegisterBalanceTallying === false && (
                  <OLMSInputField
                    control={control}
                    label="Reason for stock register balance not tallying with ground balance"
                    name="stockRegisterBalanceTallyingReason"
                    multiline={true}
                    errorMessage={errors.stockRegisterBalanceTallyingReason?.message}
                  />
                )}

                {/* 24. Whether name of processing unit is displayed or not */}
                <Text style={styles.fieldsheader}>
                  Whether name of processing unit is displayed or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="processingUnitNameDisplayed"
                  question=""
                  errorMessage={errors.processingUnitNameDisplayed?.message}
                  hideNotApplicable={true}
                />

                {/* 25. Whether labels on packing material is in prescribed proforma or not */}
                <Text style={styles.fieldsheader}>
                  Whether labels on packing material is in prescribed proforma or not
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="labelsInPrescribedProforma"
                  question=""
                  errorMessage={errors.labelsInPrescribedProforma?.message}
                  hideNotApplicable={true}
                />
                {labelsInPrescribedProforma === false && (
                  <OLMSInputField
                    control={control}
                    label="Reason for labels not being in prescribed proforma"
                    name="labelsInPrescribedProformaReason"
                    multiline={true}
                    errorMessage={errors.labelsInPrescribedProformaReason?.message}
                  />
                )}

                {/* 26. Specific remarks */}
                <Text style={styles.fieldsheader}>
                  Specific remarks
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Specific remarks"
                  name="specificRemarks"
                  multiline={true}
                  errorMessage={errors.specificRemarks?.message}
                />

                {/* 27. Camera and Location Upload */}
                <Text style={styles.fieldsheader}>
                  Camera and Location Upload
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSLocationCameraUploader
                  control={control}
                  setValue={setValue}
                  name="photoAndLocationUpload.photo"
                  latitudeName="photoAndLocationUpload.latitude"
                  longitudeName="photoAndLocationUpload.longitude"
                  title="Upload Photo with Location"
                  subTitle="Capture photo with GPS location"
                  description="Supported formats: .jpeg, .jpg, .png"
                  label="photo"
                  id=""
                  errorMessage={errors.photoAndLocationUpload?.photo?.message}
                  editable={true}
                  enableBackendUpload={false}
                />

                {/* Submit Button */}
                <View style={styles.submitContainer}>
                  <OLMSButton
                    title="Submit"
                    onPress={handleSubmit(onSubmit, onErrors)}
                    buttonStyle={authStyles.buttonText}
                    buttonSizeStyle={authStyles.buttonStyle}
                    disabled={isSubmitting}
                  />
                </View>
              </View>
            </View>
          </View>
          {otpModal && seasonalInspectionId && (
            <OTPModal
              onClose={() => setOtpModal(false)}
              otpModal={otpModal}
              number={staffPhoneNumber || ''}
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
};

export default SeasonalSeedStateInspection;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  required: { color: theme.colors.olms_error_red },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 10,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  textView: {
    flexDirection: 'column',
  },
  mainHeader: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    flex: 1,
    textAlign: 'left',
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
  subFieldsheader: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
    marginBottom: 5,
    marginLeft: 10,
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  submitContainer: {
    marginTop: 30,
    marginBottom: 50,
    alignItems: 'center',
  },
});
