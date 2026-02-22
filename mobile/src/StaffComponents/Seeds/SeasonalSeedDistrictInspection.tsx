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
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import OLMSYesNoNA from '../../shared/components/OLMSYesNoNA';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import { authStyles } from '../../auth/auth.style';
import { SeasonalSeedDealerInspectionReport } from '../../../shared/interfaces/seeds/reports/seasonalSeedDealerInspection.interface';
import { seasonalSeedDistrictInspectionSchema } from '../../../shared/validation/insepection-reports-schema';
import { Address } from '../../../shared/interfaces/address/address.interface';
import OLMSLocationCameraUploader from '../../shared/components/OLMSLocationCameraUploader';
import { StaffStackParamList } from '../../routes/StaffStackParam';
import { SeasonalInspection } from '../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { FormStatus } from '../../../shared/utilities/enum/formStatus';
import { Category } from '../../../shared/utilities/enum/category';
import { Department } from '../../../shared/utilities/enum/department';
import { Level } from '../../../shared/utilities/enum/level';
import { useSeasonalInspections } from '../../composable/seasonalInspection';
import OTPModal from '../../shared/modal/OTPModal';

type SeasonalSeedDealerInspectionRouteProp = RouteProp<
  StaffStackParamList,
  'SeasonalSeedDealerInspection'
>;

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

type SeasonalSeedDealerInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'SeasonalSeedDealerInspection'
>;

const SeasonalSeedDealerInspection = () => {
  const navigation = useNavigation<SeasonalSeedDealerInspectionNavigationProp>();
  const route = useRoute<SeasonalSeedDealerInspectionRouteProp>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const licenseData = route.params?.licenseData;
  const { submitSeasonalInspection } = useSeasonalInspections();
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [staffPhoneNumber, setStaffPhoneNumber] = useState<string>('');

  // Debug: Log route params
  useEffect(() => {
    console.log('Route params:', route.params);
    console.log('License data from route:', licenseData);
  }, [route.params, licenseData]);

  const defaultValues: Partial<SeasonalSeedDealerInspectionReport> = {
    dateOfInspection: new Date(),
    nameOfDealer: '',
    locationAndPlaceOfBusiness: {
      storage: defaultAddress,
      sale: defaultAddress,
    },
    seedLicenseNo: '',
    licenseValidity: undefined,
    licenseDisplayed: undefined,
    stockAndSalePremisesSame: undefined,
    suitabilityOfPremises: '',
    stockAndPriceBoardExhibited: undefined,
    stockRegisterMaintained: undefined,
    groundBalancesTallying: '',
    billsInvoicesVerified: undefined,
    sourceOfSupplyVerified: undefined,
    containersLabeled: undefined,
    coMarketingList: '',
    informingArrivals: undefined,
    formDSubmitted: undefined,
    formDFailureDuration: '',
    properBillsIssued: undefined,
    farmersSignaturesObtained: undefined,
    stockDetainedDetails: '',
    stockSeizedDetails: '',
    seedSamplesDrawn: '',
    remarks: '',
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
    getValues,
  } = useForm<SeasonalSeedDealerInspectionReport>({
    resolver: zodResolver(seasonalSeedDistrictInspectionSchema),
    mode: 'onChange',
    defaultValues,
  });

  const formDSubmitted = watch('formDSubmitted');
  const containersLabeled = watch('containersLabeled');

  // Auto-fill form when license data is received
  useEffect(() => {
    console.log('License data received:', licenseData);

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
        console.log('Mapped address:', mapped);
        return mapped;
      };

      const saleAddress = mapToAddress(licenseData.address);
      const storageAddress = licenseData.storageAddress
        ? mapToAddress(licenseData.storageAddress)
        : saleAddress; // Use sale address if storage address is not available

      // Convert validity string to Date if available
      let validityDate: Date | undefined;
      if (licenseData.validity) {
        validityDate = new Date(licenseData.validity);
        console.log('Validity date converted:', validityDate);
      }

      // Prepare form data with auto-filled values
      const formData: Partial<SeasonalSeedDealerInspectionReport> = {
        ...defaultValues,
        dateOfInspection: today,
        nameOfDealer: licenseData.firmName || '',
        locationAndPlaceOfBusiness: {
          sale: saleAddress,
          storage: storageAddress,
        },
        seedLicenseNo: licenseData.licenseNumber || '',
        licenseValidity: validityDate,
      };

      console.log('Form data to be set:', {
        dateOfInspection: formData.dateOfInspection,
        nameOfDealer: formData.nameOfDealer,
        saleAddress: formData.locationAndPlaceOfBusiness?.sale,
        storageAddress: formData.locationAndPlaceOfBusiness?.storage,
        seedLicenseNo: formData.seedLicenseNo,
        licenseValidity: formData.licenseValidity,
      });

      // Use reset to properly initialize the form with all values at once
      // This ensures all fields are set together and form state is consistent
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
        setValue('nameOfDealer', licenseData.firmName || '', {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('locationAndPlaceOfBusiness.sale', saleAddress, {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('locationAndPlaceOfBusiness.storage', storageAddress, {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
        setValue('seedLicenseNo', licenseData.licenseNumber || '', {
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
      }, 50);

      // Verify values were set using getValues
      setTimeout(() => {
        const currentValues = getValues();
        console.log('Current form values after auto-fill (getValues):', {
          dateOfInspection: currentValues.dateOfInspection,
          nameOfDealer: currentValues.nameOfDealer,
          seedLicenseNo: currentValues.seedLicenseNo,
          licenseValidity: currentValues.licenseValidity,
          saleAddress: currentValues.locationAndPlaceOfBusiness?.sale,
          storageAddress: currentValues.locationAndPlaceOfBusiness?.storage,
        });
      }, 100);

      console.log('Form auto-filled completed');
    } else {
      console.log('No license data available');
    }
  }, [licenseData, setValue, reset]);

  const onSubmit = async (data: SeasonalSeedDealerInspectionReport) => {
    try {
      setIsSubmitting(true);

      // Print all form data to console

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
        inspectionData: data as SeasonalSeedDealerInspectionReport,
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

      console.log('========================================', seasonalInspection);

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
    console.log('Form errors:', errors);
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
                  Inspection Report of Sale/ Storage Premises of Seed Dealer
                </Text>
              </View>
              <Text style={styles.subHeader}>Inspection Report of Sale and Storage Premises</Text>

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
                  errorMessage={errors.dateOfInspection?.message}
                  disabled={true}
                />

                {/* 2. Name of the dealer */}
                <Text style={styles.fieldsheader}>
                  Name of the dealer
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Name of the dealer"
                  name="nameOfDealer"
                  editable={!licenseData}
                  errorMessage={errors.nameOfDealer?.message}
                />

                {/* 3. Location and place of business */}
                <Text style={styles.fieldsheader}>
                  Location and place of business
                  <Text style={styles.required}> *</Text>
                </Text>

                <Text style={styles.subFieldsheader}>a) Storage</Text>
                <OLMSAddressField
                  control={control}
                  namePrefix="locationAndPlaceOfBusiness.storage"
                  editable={!licenseData}
                />

                <Text style={styles.subFieldsheader}>b) Sale</Text>
                <OLMSAddressField
                  control={control}
                  namePrefix="locationAndPlaceOfBusiness.sale"
                  editable={!licenseData}
                />

                {/* 4. Seed License No. and its validity */}
                <Text style={styles.fieldsheader}>
                  Seed License No. and its Validity
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Seed License No."
                  name="seedLicenseNo"
                  editable={!licenseData}
                  errorMessage={errors.seedLicenseNo?.message}
                />
                <OLMSDatePicker
                  control={control}
                  name="licenseValidity"
                  label="License Validity"
                  disabled={!!licenseData}
                  errorMessage={errors.licenseValidity?.message}
                />

                {/* 5. Whether license is displayed in conspicuous place */}
                <Text style={styles.fieldsheader}>
                  Whether license is displayed in conspicuous place
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="licenseDisplayed"
                  question=""
                  errorMessage={errors.licenseDisplayed?.message}
                  hideNotApplicable={true}
                />

                {/* 6. Whether stock and sale premises are the same as mentioned in the Licence */}
                <Text style={styles.fieldsheader}>
                  Whether stock and sale premises are the same as mentioned in the Licence
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockAndSalePremisesSame"
                  question=""
                  errorMessage={errors.stockAndSalePremisesSame?.message}
                  hideNotApplicable={true}
                />

                {/* 7. Suitability of premises for stocking and Sale */}
                <Text style={styles.fieldsheader}>
                  Suitability of premises for stocking and Sale
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Suitability of premises"
                  name="suitabilityOfPremises"
                  multiline={true}
                  errorMessage={errors.suitabilityOfPremises?.message}
                />

                {/* 8. Whether stock and price Board exhibited */}
                <Text style={styles.fieldsheader}>
                  Whether stock and price Board exhibited
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockAndPriceBoardExhibited"
                  question=""
                  errorMessage={errors.stockAndPriceBoardExhibited?.message}
                  hideNotApplicable={true}
                />

                {/* 9. Whether Stock register maintained properly */}
                <Text style={styles.fieldsheader}>
                  Whether Stock register maintained properly
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockRegisterMaintained"
                  question=""
                  errorMessage={errors.stockRegisterMaintained?.message}
                  hideNotApplicable={true}
                />

                {/* 10. Whether ground balances are tallying with Stock Register */}
                <Text style={styles.fieldsheader}>
                  Whether ground balances are tallying with Stock Register. (give brand/Lot wise
                  details separately)
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Ground balances details"
                  name="groundBalancesTallying"
                  multiline={true}
                  errorMessage={errors.groundBalancesTallying?.message}
                />

                {/* 11. Whether all Bills/Invoices verified with received seed stocks */}
                <Text style={styles.fieldsheader}>
                  Whether all Bills/Invoices verified with received seed stocks
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="billsInvoicesVerified"
                  question=""
                  errorMessage={errors.billsInvoicesVerified?.message}
                  hideNotApplicable={true}
                />

                {/* 12. Verify Source of supply certificate for received seed stocks */}
                <Text style={styles.fieldsheader}>
                  Verify Source of supply certificate for received seed stocks
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="sourceOfSupplyVerified"
                  question=""
                  errorMessage={errors.sourceOfSupplyVerified?.message}
                  hideNotApplicable={true}
                />

                {/* 13. Whether containers are labeled as per the provisions of the Seeds Act,1966 */}
                <Text style={styles.fieldsheader}>
                  Whether containers are labeled as per the provisions of the Seeds Act,1966
                  (enclose list if any co-marketing observed in the label)
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="containersLabeled"
                  question=""
                  errorMessage={errors.containersLabeled?.message}
                  hideNotApplicable={true}
                />
                {containersLabeled === false && (
                  <OLMSInputField
                    control={control}
                    label="List of co-marketing observed (if any)"
                    name="coMarketingList"
                    multiline={true}
                    errorMessage={errors.coMarketingList?.message}
                  />
                )}

                {/* 14. Whether the Dealer is informing arrivals of seed before commencement of Sale */}
                <Text style={styles.fieldsheader}>
                  Whether the Dealer is informing arrivals of seed before commencement of Sale
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="informingArrivals"
                  question=""
                  errorMessage={errors.informingArrivals?.message}
                  hideNotApplicable={true}
                />

                {/* 15. Whether the Dealer is submitting Form-D regularly */}
                <Text style={styles.fieldsheader}>
                  Whether the Dealer is submitting Form-D regularly if not since how long he has
                  failed
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="formDSubmitted"
                  question=""
                  errorMessage={errors.formDSubmitted?.message}
                  hideNotApplicable={true}
                />
                {formDSubmitted === false && (
                  <OLMSInputField
                    control={control}
                    label="Duration of failure to submit Form-D"
                    name="formDFailureDuration"
                    errorMessage={errors.formDFailureDuration?.message}
                  />
                )}

                {/* 16. Whether the Dealer issuing proper bills to the farmer */}
                <Text style={styles.fieldsheader}>
                  Whether the Dealer issuing proper bills to the farmer containing details of brand,
                  lot No., Price, Validity etc.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="properBillsIssued"
                  question=""
                  errorMessage={errors.properBillsIssued?.message}
                  hideNotApplicable={true}
                />

                {/* 17. Whether the dealer is obtained farmers signatures on sale bills */}
                <Text style={styles.fieldsheader}>
                  Whether the dealer is obtained farmers signatures on sale bills
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="farmersSignaturesObtained"
                  question=""
                  errorMessage={errors.farmersSignaturesObtained?.message}
                  hideNotApplicable={true}
                />

                {/* 18. Details of stock detained if any */}
                <Text style={styles.fieldsheader}>
                  Details of stock detained if any
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Stock detained details"
                  name="stockDetainedDetails"
                  multiline={true}
                  errorMessage={errors.stockDetainedDetails?.message}
                />

                {/* 19. Details of stock seized if any */}
                <Text style={styles.fieldsheader}>
                  Details of stock seized if any
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Stock seized details"
                  name="stockSeizedDetails"
                  multiline={true}
                  errorMessage={errors.stockSeizedDetails?.message}
                />

                {/* 20. Details of Seed Samples drawn */}
                <Text style={styles.fieldsheader}>
                  Details of Seed Samples drawn Crop/ Variety Lot No
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Seed Samples drawn details"
                  name="seedSamplesDrawn"
                  multiline={true}
                  errorMessage={errors.seedSamplesDrawn?.message}
                />

                {/* 21. Remarks */}
                <Text style={styles.fieldsheader}>
                  Remarks
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Remarks"
                  name="remarks"
                  multiline={true}
                  errorMessage={errors.remarks?.message}
                />

                {/* 22. Camera and Location Upload */}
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

export default SeasonalSeedDealerInspection;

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
  backText: {
    marginLeft: 10,
    color: theme.colors.olms_primary_dark_cyan,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
  },
  textView: {
    flexDirection: 'column',
  },
  mainHeader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    flex: 1,
    textAlign: 'left',
  },
  subHeader: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    textAlign: 'center',
    marginBottom: 15,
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
  signatureNote: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontStyle: 'italic',
    marginBottom: 10,
  },
});
