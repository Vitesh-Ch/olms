import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApplicationStatus,
  StepStatus,
} from '../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { StyleSheet, Text, View, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import { ApplicationStageStatus } from '../../../shared/utilities/enum/applicationStageStatus';
import { ProcessingType } from '../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import { SubCategory, Type } from '../../../shared/utilities/enum/type';
import { Action } from '../../../shared/interfaces/applicationForm/applicationForm.interface';
import {
  ApplicationFormDataType,
  SeedsStateFormDataType,
} from '../../../shared/interfaces/seeds/seedsTypes';
import { Department } from '../../../shared/utilities/enum/department';
import { FormStatus } from '../../../shared/utilities/enum/formStatus';
import { Category } from '../../../shared/utilities/enum/category';
import { Level } from '../../../shared/utilities/enum/level';
import {
  AddressInspectionReport,
  SeedsInspectionReport,
} from '../../../shared/interfaces/seeds/reports/seedsInspectionReport.interface';
import { Control, useForm } from 'react-hook-form';
import { getMandalName } from '../../shared/utilities/formDataAddress';
import { Address } from '../../../shared/interfaces/address/address.interface';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { seedInspectionFormSchema } from '../../../shared/validation/insepection-reports-schema';
import { theme } from '../../theme/core';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { ScrollView } from 'react-native-gesture-handler';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import InspectionBlock from './InspectionReport';
import OLMSButton from '../../shared/components/OLMSButton';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { authStyles } from '../../auth/auth.style';
import { findApplicationStatusById,updateApplicationStatusById } from '../../api/staff/staffInspections';
import VerificationModal from '../../shared/modal/VerificationModal';

interface RouteParams {
  id: string;
}

const SeedsInspection = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = route.params as RouteParams;
  
  const [applicationData, setApplicationData] = useState<ApplicationStatus>({} as ApplicationStatus);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  const [pendingFinalData, setPendingFinalData] = useState<any>(null);

  const [isSame, setSame] = useState<boolean>(false);
  const [isSaleStorage, setSaleStorageSame] = useState<boolean>(false);
  const [isSaleProcess, setSaleProcessSame] = useState<boolean>(false);
  const [isStorageProcess, setStorageProcess] = useState<boolean>(false);
  const [isSaleRequired, setSaleRequired] = useState<boolean>(false);
  const [isStorageRequired, setStorageRequired] = useState<boolean>(false);
  const [isProcessRequired, setProcessRequired] = useState<boolean>(false);
  const [isProcessSame, setIsProcessSame] = useState<boolean>(false);
  const [isState, setIsState] = useState<boolean>(false);

  // Fetch application data from API
  useEffect(() => {
    const fetchApplicationData = async () => {
      if (!id) {
        Alert.alert('Error', 'Inspection ID is required');
        return;
      }

      try {
        showLoading();
          const response = await findApplicationStatusById(id);
        setApplicationData(response);
      } catch (error) {
        console.error('Error fetching application data:', error);
        Alert.alert('Error', 'Failed to load application data');
      } finally {
        hideLoading();
      }
    };

    fetchApplicationData();
  }, [id]);

  // Set isState based on application level
  useEffect(() => {
    setIsState(applicationData?.application?.applicationForm?.level === Level.STATE);
  }, [applicationData]);

  const compareAddresses = useCallback(
    (addr1: Address | undefined, addr2: Address | undefined): boolean => {
      if (!addr1 || !addr2) return false;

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

      const normalizedAddr1 = { ...defaultAddress, ...addr1 };
      const normalizedAddr2 = { ...defaultAddress, ...addr2 };

      return (
        normalizedAddr1.doorNo === normalizedAddr2.doorNo &&
        normalizedAddr1.location === normalizedAddr2.location &&
        normalizedAddr1.district === normalizedAddr2.district &&
        normalizedAddr1.mmc === normalizedAddr2.mmc &&
        normalizedAddr1.subDivision === normalizedAddr2.subDivision &&
        normalizedAddr1.vtc === normalizedAddr2.vtc &&
        normalizedAddr1.pinCode === normalizedAddr2.pinCode &&
        normalizedAddr1.coordinates === normalizedAddr2.coordinates
      );
    },
    [],
  );

  const findMatchingProcessingAddress = () => {
    if (!(applicationData.application?.formData as SeedsStateFormDataType)?.processingAddresses)
      return null;

    return (
      applicationData.application?.formData as SeedsStateFormDataType
    ).processingAddresses.find((x) => x.processingTypeDetails);
  };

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

  const defaultValues = {
    nameOfInspector: (applicationData.verificationData as SeedsInspectionReport)?.nameOfInspector || '',
    headQuarters: `${(applicationData.verificationData as SeedsInspectionReport)?.headQuarters || ''} (${getMandalName(
      (applicationData.verificationData as SeedsInspectionReport)?.firmAddress?.district || '',
      (applicationData.verificationData as SeedsInspectionReport)?.firmAddress?.mmc || '',
    )})`,
    dateOfInspection: (applicationData.verificationData as SeedsInspectionReport)?.dateOfInspection
      ? new Date((applicationData.verificationData as SeedsInspectionReport).dateOfInspection as string | Date)
      : new Date(new Date().toDateString()),
    firmName: (applicationData.verificationData as SeedsInspectionReport)?.firmName || '',
    firmAddress: (applicationData.verificationData as SeedsInspectionReport)?.firmAddress || defaultAddress,
    applicationType: (applicationData.verificationData as SeedsInspectionReport)?.applicationType || Type.NEW,
    licenseNumber: (applicationData.verificationData as SeedsInspectionReport)?.licenseNumber || '',
    validity: (applicationData.verificationData as SeedsInspectionReport)?.validity 
      ? new Date((applicationData.verificationData as SeedsInspectionReport).validity as string | Date)
      : undefined,
    // Note: Inspection details are pre-filled with existing data if available
    // This allows users to see and modify existing inspection data
    saleInspectionDetails: (applicationData.verificationData as SeedsInspectionReport)?.saleInspectionDetails
      ? {
          ...(applicationData.verificationData as SeedsInspectionReport).saleInspectionDetails,
          siteAddress: { 
            ...defaultAddress, 
            ...(applicationData.verificationData as SeedsInspectionReport).saleInspectionDetails?.siteAddress 
          },
          usedForSale: (applicationData.verificationData as SeedsInspectionReport).saleInspectionDetails?.usedForSale || 'Sale',
        }
      : undefined,
    storageInspectionDetails:
      (applicationData.verificationData as SeedsInspectionReport)?.storageInspectionDetails?.map((item) => ({
        ...item,
        siteAddress: { ...defaultAddress, ...item.siteAddress },
        usedForSale: item.usedForSale || 'Storage',
      })) || [],
    processingInspectionDetails: (() => {
      const processingDetails = (applicationData.verificationData as SeedsInspectionReport)?.processingInspectionDetails;
      return processingDetails
        ? processingDetails.map((item) => {
            const matchingProcessingAddress = findMatchingProcessingAddress();

            return {
              ...item,
              siteAddress: {
                ...defaultAddress,
                ...(item.siteAddress || {}),
              },
              usedForSale: item.usedForSale || 'Processing & Packing',
              apsscaRegNo: matchingProcessingAddress?.processingTypeDetails?.apsscaNumber || '',
              apsscaValidity: matchingProcessingAddress?.processingTypeDetails?.validityDate
                ? new Date(matchingProcessingAddress.processingTypeDetails.validityDate as string | Date)
                : undefined,
            };
          })
        : [];
    })(),
    inspectionReportDoc: (applicationData.verificationData as SeedsInspectionReport)?.inspectionReportDoc || undefined,
    sameSaleStorageProcessingDetails: (applicationData.verificationData as SeedsInspectionReport)?.sameSaleStorageProcessingDetails
      ? {
          ...(applicationData.verificationData as SeedsInspectionReport).sameSaleStorageProcessingDetails,
          siteAddress: {
            ...defaultAddress,
            ...(applicationData.verificationData as SeedsInspectionReport).sameSaleStorageProcessingDetails?.siteAddress,
          },
          usedForSale: (applicationData.verificationData as SeedsInspectionReport).sameSaleStorageProcessingDetails?.usedForSale || '',
        }
      : undefined,
  };

  // Create resolver with current validation parameters
  const resolver = useMemo(() => {
    console.log('Validation parameters:', {
      isSame,
      isSaleRequired,
      isProcessRequired,
      isStorageRequired,
      isProcessSame,
      isState,
    });
    
    return zodResolver(
      seedInspectionFormSchema(
        isSame,
        isSaleRequired,
        isProcessRequired,
        isStorageRequired,
        isProcessSame,
        isState,
      ),
    );
  }, [isSame, isSaleRequired, isProcessRequired, isStorageRequired, isProcessSame, isState]);

  const { control, watch, setValue, handleSubmit, formState: { errors }, reset } = useForm({
    resolver,
    mode: 'onChange', // Enable real-time validation
    defaultValues,
  });

  // Reset form when application data changes
  useEffect(() => {
    if (applicationData?.verificationData) {
      const data = applicationData.verificationData as SeedsInspectionReport;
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

      reset({
        nameOfInspector: data?.nameOfInspector || '',
        headQuarters: `${data?.headQuarters || ''} (${getMandalName(
          data?.firmAddress?.district || '',
          data?.firmAddress?.mmc || '',
        )})`,
        dateOfInspection: data?.dateOfInspection
          ? new Date(data.dateOfInspection as string | Date)
          : new Date(new Date().toDateString()),
        firmName: data?.firmName || '',
        firmAddress: { ...defaultAddress, ...data?.firmAddress },
        applicationType: data?.applicationType || Type.NEW,
        licenseNumber: data?.licenseNumber || '',
        validity: data?.validity ? new Date(data.validity as string | Date) : undefined,
        saleInspectionDetails: data?.saleInspectionDetails
          ? {
              ...data.saleInspectionDetails,
              siteAddress: { ...defaultAddress, ...data.saleInspectionDetails?.siteAddress },
              usedForSale: data.saleInspectionDetails?.usedForSale || 'Sale',
            }
          : undefined,
        storageInspectionDetails: data?.storageInspectionDetails?.map((item) => ({
          ...item,
          siteAddress: { ...defaultAddress, ...item.siteAddress },
          usedForSale: item.usedForSale || 'Storage',
        })) || [],
        processingInspectionDetails: data?.processingInspectionDetails?.map((item) => {
          const matchingProcessingAddress = findMatchingProcessingAddress();

          return {
            ...item,
            siteAddress: { ...defaultAddress, ...(item.siteAddress || {}) },
            usedForSale: item.usedForSale || 'Processing & Packing',
            apsscaRegNo: matchingProcessingAddress?.processingTypeDetails?.apsscaNumber || '',
            apsscaValidity: matchingProcessingAddress?.processingTypeDetails?.validityDate
              ? new Date(matchingProcessingAddress.processingTypeDetails.validityDate as string | Date)
              : undefined,
          };
        }) || [],
        inspectionReportDoc: data?.inspectionReportDoc || undefined,
        sameSaleStorageProcessingDetails: data?.sameSaleStorageProcessingDetails
          ? {
              ...data.sameSaleStorageProcessingDetails,
              siteAddress: { ...defaultAddress, ...data.sameSaleStorageProcessingDetails?.siteAddress },
              usedForSale: data.sameSaleStorageProcessingDetails?.usedForSale || '',
            }
          : undefined,
      } as SeedsInspectionReport);
    }
  }, [applicationData, reset]);

  const saleAddress = watch('saleInspectionDetails.siteAddress');
  const storageAddress = watch('storageInspectionDetails.0.siteAddress');
  const processingAddress = watch('processingInspectionDetails.0.siteAddress');

  const isAnyAddressSame = useMemo(
    () =>
      saleAddress || storageAddress || processingAddress
        ? compareAddresses(saleAddress, storageAddress) ||
          compareAddresses(saleAddress, processingAddress) ||
          compareAddresses(storageAddress, processingAddress)
        : false,
    [saleAddress, storageAddress, processingAddress, compareAddresses],
  );

  useEffect(() => {
    if (!saleAddress && !storageAddress && !processingAddress) {
      resetSameAddress();
      return;
    }

    const saleEqualsStorage = compareAddresses(saleAddress, storageAddress);
    const saleEqualsProcessing = compareAddresses(saleAddress, processingAddress);
    const storageEqualsProcessing = compareAddresses(storageAddress, processingAddress);

    setSaleProcessSame(saleEqualsProcessing);
    setSaleStorageSame(saleEqualsStorage);
    setStorageProcess(storageEqualsProcessing);

    const data = applicationData.verificationData as SeedsInspectionReport;

    const isSaleRequired =
      !!data?.saleInspectionDetails && !saleEqualsProcessing && !saleEqualsStorage;
    const isStorageRequired =
      !!data?.storageInspectionDetails && !saleEqualsStorage && !storageEqualsProcessing;
    const isProcessRequired =
      !!data?.processingInspectionDetails && !saleEqualsProcessing && !storageEqualsProcessing;

    setSaleRequired(isSaleRequired);
    setStorageRequired(isStorageRequired);
    setProcessRequired(isProcessRequired);

    const isProcessSame = saleEqualsProcessing || storageEqualsProcessing;
    setIsProcessSame(isProcessSame);

    const anyMatch = saleEqualsStorage || saleEqualsProcessing || storageEqualsProcessing;
    if (anyMatch) {
      const selectedAddress = saleAddress || storageAddress || processingAddress;
      const completeAddress: Address = {
        ...selectedAddress,
      };

      setSame(true);

      let usedForSaleValue = '';
      let apsscaRegNo = '';
      let apsscaValidity: Date | undefined;

      // Check if processingAddress exists and matches with sale or storage
      const hasProcessingAddress =
        !!processingAddress && (saleEqualsProcessing || storageEqualsProcessing);

      if (hasProcessingAddress) {
        const matchingProcessingAddress = (
          applicationData.application?.formData as SeedsStateFormDataType
        )?.processingAddresses?.find((x) => x.processingTypeDetails);
        apsscaRegNo = matchingProcessingAddress?.processingTypeDetails?.apsscaNumber || '';
        apsscaValidity = matchingProcessingAddress?.processingTypeDetails?.validityDate
          ? new Date(matchingProcessingAddress.processingTypeDetails.validityDate)
          : undefined;
      }

      if (saleEqualsStorage && saleEqualsProcessing) {
        usedForSaleValue = 'Sale, Storage, Process';
      } else if (saleEqualsStorage) {
        usedForSaleValue = 'Sale, Storage';
      } else if (saleEqualsProcessing) {
        usedForSaleValue = 'Sale, Process';
      } else if (storageEqualsProcessing) {
        usedForSaleValue = 'Storage, Process';
      } else if (saleAddress) {
        usedForSaleValue = 'Sale';
      } else if (storageAddress) {
        usedForSaleValue = 'Storage';
      } else if (processingAddress) {
        usedForSaleValue = 'Processing & Packing';
      }

      setValue('sameSaleStorageProcessingDetails', {
        siteAddress: {
          district: completeAddress.district,
          coordinates: completeAddress.coordinates,
          doorNo: completeAddress.doorNo,
          mmc: completeAddress.mmc,
          location: completeAddress.location,
          subDivision: completeAddress.subDivision,
          vtc: completeAddress.vtc,
          pinCode: completeAddress.pinCode,
        },
        usedForSale: usedForSaleValue,
        ...(hasProcessingAddress && {
          apsscaRegNo,
          apsscaValidity,
        }),
      } as AddressInspectionReport);
    } else {
      resetSameAddress();
    }

    function resetSameAddress() {
      setSame(false);
      setValue('sameSaleStorageProcessingDetails', undefined);
    }
  }, [saleAddress, storageAddress, processingAddress, compareAddresses, applicationData]);



  const applicationTypeDetail = watch('applicationType');
  console.log('applicationTypeDetail', applicationTypeDetail);

  // Submit handler
  const onSubmit = useCallback(async (formData: any) => {
    try {
      showLoading();
      
      // Update the application data with form data
      const updatedData: ApplicationStatus = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          ...formData,
        } as SeedsInspectionReport,
      };
      
      // Update local state
      setApplicationData(updatedData);

      // Call the API to update the inspection status
      const response = await updateApplicationStatusById(
        id || '', 
        updatedData as ApplicationStatus,
      );

      console.log('Inspection data saved successfully:', response);

      // Store the data and show verification modal
      setPendingFinalData(formData);
      setIsVerificationModalVisible(true);
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
  }, [applicationData, id, showLoading, hideLoading]);

  const onErrors = (error: unknown) => {
    console.log("applicationData", applicationData);
    console.log("isSame", isSame);
    console.log("onerrors", error);
    Alert.alert(
      'Validation Error',
      'Please check the form for errors and try again.',
      [{ text: 'OK' }]
    );
  };

  const handleVerificationSuccess = async () => {
    try {
      showLoading();
      
      if (!pendingFinalData) {
        Alert.alert('Error', 'No pending data to submit');
        return;
      }

      // Final submission after OTP verification
      const finalApplicationData = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          ...pendingFinalData,
        } as SeedsInspectionReport,
      };

      const response = await updateApplicationStatusById(
        id || '', 
        finalApplicationData as ApplicationStatus,
      );

      console.log('Final inspection report submitted successfully:', response);
      
      // Close modal and navigate back
      setIsVerificationModalVisible(false);
      setPendingFinalData(null);
      navigation.goBack();
    } catch (error) {
      console.error('Error submitting final inspection report:', error);
      Alert.alert('Error', 'Failed to submit inspection report');
    } finally {
      hideLoading();
    }
  };

  const handleVerificationClose = () => {
    setIsVerificationModalVisible(false);
    setPendingFinalData(null);
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView>
      <OLMSLogoHeader isGradient={true}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.formContainer}>
            {/* Header with back button */}
            <View style={styles.header}>
              <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={24}
                  color={theme.colors.olms_primary_dark_cyan}
                />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.textView}>
              <Text style={styles.header}>Seeds Inspection Report</Text>
              <View style={styles.addressBox}>
                <Text style={styles.fieldsheader}>Name of Seeds Inspector & Head Quarters</Text>
                <OLMSInputField
                  control={control}
                  label="Name of Inspector"
                  name="nameOfInspector"
                  placeholder="Name of Inspector"
                  disabled={true}
                />
                <OLMSInputField
                  control={control}
                  label="Head Quarters"
                  name="headQuarters"
                  //placeholder="Head Quarters"
                  disabled={true}
                />
                <Text style={styles.fieldsheader}>Date of Inspection</Text>
                <OLMSDatePicker
                  control={control}
                  name="dateOfInspection"
                  label="Date of Inspection"
                  disabled={true}
                  allowPastDates={false}
                />
                <Text style={styles.fieldsheader}>Name & Address of the Seed Firm</Text>

                <OLMSInputField
                  control={control}
                  label="Firm Name"
                  name="firmName"
                  //placeholder="Firm Name"
                  disabled={true}
                />
                <OLMSAddressField control={control} namePrefix="firmAddress" editable={false} />

                <Text style={styles.fieldsheader}>
                  Whether the Application is for Fresh/ Renewal/ Amendment
                </Text>
                <OLMSSelectField
                  control={control}
                  name="applicationType"
                  label="Application Type"
                  isDisabled={true}
                  data={[
                    { label: 'Fresh', value: Type.NEW },
                    { label: 'Renewal', value: Type.RENEWAL },
                    { label: 'Amendment', value: Type.AMMENDMENT },
                  ]}
                />
                {applicationTypeDetail !== Type.NEW && (
                  <>
                    <OLMSInputField
                      control={control}
                      label="License Number"
                      name="licenseNumber"
                      placeholder="License Number"
                      disabled={true}
                    />
                    <OLMSDatePicker
                      control={control}
                      name="validity"
                      label="Validity"
                      disabled={true}
                      allowPastDates={false}
                    />
                  </>
                )}

                {/* Sale Inspection Details */}
                {(applicationData?.verificationData as SeedsInspectionReport)?.saleInspectionDetails && 
                 !isSaleProcess && !isSaleStorage && (
                  <InspectionBlock
                    control={control as Control<Partial<SeedsInspectionReport>>}
                    namePrefix="saleInspectionDetails"
                    title="Sale Premises Inspected"
                    applicationData={applicationData}
                    id={applicationData.id}
                    errors={errors}
                  />
                )}

                {/* Storage Inspection Details */}
                {(applicationData?.verificationData as SeedsInspectionReport)?.storageInspectionDetails?.map(
                  (storageAddressDetail, index) =>
                    !isSaleStorage && !isStorageProcess && (
                      <InspectionBlock
                        key={index}
                        control={control as Control<Partial<SeedsInspectionReport>>}
                        namePrefix={`storageInspectionDetails.${index}`}
                        title="Storage Premises Inspected"
                        applicationData={applicationData}
                        id={applicationData.id}
                        errors={errors}
                      />
                    )
                )}

                {/* Processing Inspection Details */}
                {(applicationData?.verificationData as SeedsInspectionReport)?.processingInspectionDetails?.map(
                  (processingAddressDetail, index) => (
                    !isSaleProcess && !isStorageProcess && (
                      <InspectionBlock
                        key={index}
                        control={control as Control<Partial<SeedsInspectionReport>>}
                        namePrefix={`processingInspectionDetails.${index}`}
                        title="Processing Premises Inspected"
                        applicationData={applicationData}
                        id={applicationData.id}
                        errors={errors}
                      />
                    )
                  )
                )}

                {/* Address Comparison Sections */}
                {isSaleStorage && !isStorageProcess && !isSaleProcess && (
                  <>
                    <Text style={styles.fieldsheader}>Sale Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="saleInspectionDetails.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />

                    <Text style={styles.fieldsheader}>Storage Address </Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="storageInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />
                  </>
                )}

                {isStorageProcess && !isSaleStorage && !isSaleProcess && (
                  <>
                    <Text style={styles.fieldsheader}>Storage Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="storageInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />

                    <Text style={styles.fieldsheader}>Process Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="processingInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />
                  </>
                )}

                {isSaleProcess && !isStorageProcess && !isSaleStorage && (
                  <>
                    <Text style={styles.fieldsheader}>Sale Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="saleInspectionDetails.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />

                    <Text style={styles.fieldsheader}>Process Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="processingInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />
                  </>
                )}

                {isSaleProcess && isStorageProcess && isSaleStorage && (
                  <>
                    <Text style={styles.fieldsheader}>Sale Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="saleInspectionDetails.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />

                    <Text style={styles.fieldsheader}>Storage Address </Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="storageInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />

                    <Text style={styles.fieldsheader}>Process Address</Text>
                    <OLMSAddressField
                      control={control}
                      namePrefix="processingInspectionDetails.0.siteAddress"
                      isDisable={true}
                      isGeo={true}
                      editable={false}
                    />
                  </>
                )}

                {/* Same Address Inspection Block */}
                {isAnyAddressSame && (
                  <InspectionBlock
                    control={control as Control<Partial<SeedsInspectionReport>>}
                    namePrefix="sameSaleStorageProcessingDetails"
                    title="Inspection Details"
                    applicationData={applicationData}
                    id={applicationData.id}
                    errors={errors}
                  />
                )}

                {/* Submit Button */}
                <View style={styles.submitContainer}>
                  <OLMSButton
                    title="Submit"
                    onPress={handleSubmit(onSubmit, onErrors)}
                    buttonStyle={authStyles.buttonText}
                    buttonSizeStyle={authStyles.buttonStyle}
                  />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </OLMSLogoHeader>
      <VerificationModal
        visible={isVerificationModalVisible}
        onClose={handleVerificationClose}
        onCloseNavigation={() => navigation.goBack()}
        mobileNumber={applicationData?.applicant?.mobileNumber || ''}
        applicationId={id || ''}
        isAmendment={false}
        isInspectionReport={true}
        referenceNo={applicationData.application?.referenceNo}
      />
    </SafeAreaView>
  );
};
export default SeedsInspection;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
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
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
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
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: theme.colors.olms_success_green,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 200,
  },
  submitButtonText: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
