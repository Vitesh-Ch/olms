import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PcoInspectionReportData,
  PesticidePcoInspectionReport,
  OperatorTrainingDetails,
  InspectionDetails,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import { theme } from '../../../../theme/core';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { pesticidesPCOFumigationStep1Schema } from '../../../../../shared/validation/insepection-reports-schema';
import { PesticidesFormDataType } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { PesticidesFumigationFormData } from '../../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { getDistrictName } from '../../../../shared/utilities/formDataAddress';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { deleteDocument } from '../../../../api/staff/staffInspections';

// Helper function for confirmation dialog
const confirmDelete = (message: string, onConfirm: () => void) => {
  Alert.alert('Confirm Delete', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
};

interface PcoFumigationStepOneProps {
  onNext: (data: Partial<PesticidePcoInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const PcoFumigationStepOne: React.FC<PcoFumigationStepOneProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const addressDetails = (
    applicationData.application?.formData as PesticidesFormDataType as PesticidesFumigationFormData
  )?.addressOfPremises;

  const districtcode = addressDetails?.district;
  const form = useForm<PesticidePcoInspectionReport>({
    resolver: zodResolver(pesticidesPCOFumigationStep1Schema),
    mode: 'all',
    defaultValues: {
      officerName: applicationData?.processedBy || '',
      officerDesignation: applicationData?.designation || '',
      inspectionReportDate: new Date(),
      placeOfInspection: getDistrictName(districtcode ?? '') || '',
      firmName: '',
      applicantName: '',
      applicantMobileNumber: '',
      applicantAddress: {
        doorNo: '',
        location: '',
        district: '',
        subDivision: '',
        mmc: '',
        vtc: '',
        state: '',
        pinCode: '',
      },
      operatorTrainingDetails: [
        {
          operatorFullName: '',
          operatorQualification: '',
          operatorMobileNumber: '',
          fumigationOperator: undefined,
          fumigationAgency: undefined,
          operatorAddress: {
            doorNo: '',
            location: '',
            district: '',
            subDivision: '',
            mmc: '',
            vtc: '',
            state: '',
            pinCode: '',
          },
        },
      ],
      saleInspectionDetails: {
        siteAddress: {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          state: '',
          pinCode: '',
        },
        ALPAndMBStockOnInspection: undefined,
        isFumigationEquipmentWorking: undefined,
        hasSeparateFumigantStorage: undefined,
        arePrincipalCertificatesAttached: undefined,
        registersMaintained: undefined,
        fumigationAndSafetyEquipment: undefined,
        premisesPhoto: [] as Document[],
        additionalInfo: '',
        inspectionDetails: [
          {
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
            reason: '',
          },
        ],
        listofRegisters: [],
        fumigationAndSafetyEquipmentDoc: [],
      },
    },
  });

  const { control, handleSubmit, watch, reset, setValue } = form;
  const {
    fields: operatorFields,
    append: appendOperator,
    remove: removeOperator,
  } = useFieldArray({
    control,
    name: 'operatorTrainingDetails',
  });

  const {
    fields: inspectionFields,
    append: appendInspection,
    remove: removeInspection,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.inspectionDetails',
  });

  // Watch for conditional rendering - corrected variable names to match web code
  const isRegisterMaintained = watch('saleInspectionDetails.registersMaintained');
  const isFumigationEquipmentWorking = watch('saleInspectionDetails.fumigationAndSafetyEquipment');

  // Watch array fields to ensure they're always arrays
  const fumigationAndSafetyEquipmentDocValue = watch(
    'saleInspectionDetails.fumigationAndSafetyEquipmentDoc',
  );

  // Convert fumigationAndSafetyEquipmentDoc from single Document to array when needed
  useEffect(() => {
    if (
      fumigationAndSafetyEquipmentDocValue &&
      !Array.isArray(fumigationAndSafetyEquipmentDocValue)
    ) {
      if (
        typeof fumigationAndSafetyEquipmentDocValue === 'object' &&
        (('url' in fumigationAndSafetyEquipmentDocValue &&
          (fumigationAndSafetyEquipmentDocValue as Document).url) ||
          'file' in fumigationAndSafetyEquipmentDocValue ||
          'uri' in fumigationAndSafetyEquipmentDocValue ||
          'base64Url' in fumigationAndSafetyEquipmentDocValue)
      ) {
        console.log(
          'Converting fumigationAndSafetyEquipmentDoc from object to array:',
          fumigationAndSafetyEquipmentDocValue,
        );
        setValue(
          'saleInspectionDetails.fumigationAndSafetyEquipmentDoc',
          [fumigationAndSafetyEquipmentDocValue as Document],
          {
            shouldValidate: true,
          },
        );
      }
    } else if (
      fumigationAndSafetyEquipmentDocValue === undefined ||
      fumigationAndSafetyEquipmentDocValue === null
    ) {
      setValue('saleInspectionDetails.fumigationAndSafetyEquipmentDoc', [] as Document[], {
        shouldValidate: false,
      });
    }
  }, [fumigationAndSafetyEquipmentDocValue, setValue]);

  useEffect(() => {
    // Reset form with application data when it changes
    if (applicationData) {
      // Extract data from application similar to web code
      const verificationData = applicationData?.verificationData as PesticidePcoInspectionReport;
      const saleData = verificationData?.saleInspectionDetails as PcoInspectionReportData;
      const addressDetails = (
        applicationData?.application?.formData as PesticidesFumigationFormData
      )?.addressOfPremises;
      const firmNameDetails = (
        applicationData?.application?.formData as PesticidesFumigationFormData
      )?.fumigationFirmDetails;
      const operatorDetails = (
        applicationData?.application?.formData as PesticidesFumigationFormData
      )?.operatorTrainingDetails;
      const inspectionData = verificationData?.inspectionReportDate;
      const applicationDetails = (
        applicationData?.application?.formData as PesticidesFumigationFormData
      )?.applicantDetails;
      const applicationAddress = (
        applicationData?.application?.formData as PesticidesFumigationFormData
      )?.applicantAddress;
      console.log(operatorDetails, 'inspectionData');
      reset({
        officerName: verificationData?.officerName || applicationData?.processedBy || '',
        officerDesignation:
          verificationData?.officerDesignation || applicationData?.designation || '',
        inspectionReportDate: inspectionData || new Date(),
        placeOfInspection:
          verificationData?.placeOfInspection || getDistrictName(districtcode ?? '') || '',
        firmName: verificationData?.firmName || firmNameDetails?.firmName || '',
        applicantName: verificationData?.applicantName || applicationDetails?.fullName || '',
        applicantMobileNumber:
          verificationData?.applicantMobileNumber || applicationDetails?.mobileNumber || '',
        applicantAddress: verificationData?.applicantAddress || {
          doorNo: applicationAddress?.doorNo || '',
          location: applicationAddress?.location || '',
          district: applicationAddress?.district || '',
          subDivision: applicationAddress?.subDivision || '',
          mmc: applicationAddress?.mmc || '',
          vtc: applicationAddress?.vtc || '',
          state: applicationAddress?.state || '',
          pinCode: applicationAddress?.pinCode || '',
        },
        operatorTrainingDetails: (() => {
          const existingOperatorDetails = verificationData?.operatorTrainingDetails;
          if (existingOperatorDetails && existingOperatorDetails.length > 0) {
            return existingOperatorDetails;
          }
          if (operatorDetails && operatorDetails.length > 0) {
            return operatorDetails.map(
              (item: OperatorTrainingDetails | Record<string, unknown>) => {
                const operatorItem = item as Record<string, unknown>;
                return {
                  operatorFullName: String(
                    operatorItem.operatorFullName || operatorItem.nameOfOperator || '',
                  ),
                  operatorQualification: String(
                    operatorItem.operatorQualification || operatorItem.qualification || '',
                  ),
                  operatorMobileNumber: String(operatorItem.operatorMobileNumber || ''),
                  fumigationOperator: operatorItem.fumigationOperator as boolean | undefined,
                  fumigationAgency: operatorItem.fumigationAgency as boolean | undefined,
                  operatorAddress:
                    (operatorItem.operatorAddress as OperatorTrainingDetails['operatorAddress']) || {
                      doorNo: '',
                      location: '',
                      district: '',
                      subDivision: '',
                      mmc: '',
                      vtc: '',
                      state: '',
                      pinCode: '',
                    },
                } as OperatorTrainingDetails;
              },
            );
          }
          return [
            {
              operatorFullName: '',
              operatorQualification: '',
              operatorMobileNumber: '',
              fumigationOperator: undefined,
              fumigationAgency: undefined,
              operatorAddress: {
                doorNo: '',
                location: '',
                district: '',
                subDivision: '',
                mmc: '',
                vtc: '',
                state: '',
                pinCode: '',
              },
            },
          ];
        })(),
        saleInspectionDetails: {
          siteAddress: {
            doorNo: addressDetails?.doorNo || '',
            location: addressDetails?.location || '',
            district: addressDetails?.district || '',
            subDivision: addressDetails?.subDivision || '',
            mmc: addressDetails?.mmc || '',
            vtc: addressDetails?.vtc || '',
            state: addressDetails?.state || '',
            pinCode: addressDetails?.pinCode || '',
          },
          ALPAndMBStockOnInspection: saleData?.ALPAndMBStockOnInspection,
          isFumigationEquipmentWorking: saleData?.isFumigationEquipmentWorking,
          hasSeparateFumigantStorage: saleData?.hasSeparateFumigantStorage,
          arePrincipalCertificatesAttached: saleData?.arePrincipalCertificatesAttached,
          registersMaintained: saleData?.registersMaintained,
          fumigationAndSafetyEquipment: saleData?.fumigationAndSafetyEquipment,
          premisesPhoto: (() => {
            const photoData = saleData?.premisesPhoto;
            if (Array.isArray(photoData)) {
              return photoData;
            }
            // Handle case where premisesPhoto might be a single object
            if (photoData && typeof photoData === 'object' && 'url' in photoData) {
              return [photoData as Document];
            }
            return [] as Document[];
          })(),
          additionalInfo: saleData?.additionalInfo || '',
          inspectionDetails:
            saleData?.inspectionDetails?.length > 0
              ? saleData.inspectionDetails.map((detail: InspectionDetails) => ({
                  inspectorName: detail.inspectorName || '',
                  inspectorDesignation: detail.inspectorDesignation || '',
                  recommended: detail.recommended,
                  reason: detail.reason || '',
                }))
              : [
                  {
                    inspectorName: '',
                    inspectorDesignation: '',
                    recommended: undefined,
                    reason: '',
                  },
                ],
          listofRegisters: saleData?.listofRegisters || [],
          fumigationAndSafetyEquipmentDoc: saleData?.fumigationAndSafetyEquipmentDoc || [],
        },
      });
    }
  }, [applicationData, reset]);
  const handleImageDelete = async (label: string, url: string) => {
    if (!url || !applicationData?.id) return;
    showLoading();
    try {
      const id = applicationData?.id;
      console.log('Deleting image with URL:', url, 'for label:', label);

      // Update the form state to remove the image - ensure array fields are set to empty array
      if (
        label === 'premisesPhoto' ||
        label === 'fumigationAndSafetyEquipmentDoc' ||
        label === 'listofRegisters'
      ) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setValue(`saleInspectionDetails.${label}` as any, [] as Document[], {
          shouldValidate: true,
        });
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setValue(`saleInspectionDetails.${label}` as any, undefined, { shouldValidate: true });
      }

      // Update application data for API call - remove the specific field
      const updatedApplicationData = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            [label]:
              label === 'premisesPhoto' ||
              label === 'fumigationAndSafetyEquipmentDoc' ||
              label === 'listofRegisters'
                ? ([] as Document[])
                : ({} as Document[]),
          },
        },
      };

      console.log('Calling deleteDocument with URL:', url);
      const data = await deleteDocument(url, id, updatedApplicationData as ApplicationStatus);
      console.log('Delete response:', data);
    } catch (error) {
      console.error('Error deleting image:', error);
      Alert.alert('Error', 'Failed to delete image');
    } finally {
      hideLoading();
    }
  };

  const onSubmit = (data: Partial<PesticidePcoInspectionReport>) => {
    // Ensure array fields are included and properly formatted
    const currentPremisesPhoto = watch('saleInspectionDetails.premisesPhoto');
    const currentFumigationDoc = watch('saleInspectionDetails.fumigationAndSafetyEquipmentDoc');
    const currentListofRegisters = watch('saleInspectionDetails.listofRegisters');

    // Initialize saleInspectionDetails if it doesn't exist
    if (!data.saleInspectionDetails) {
      data.saleInspectionDetails = {
        siteAddress: {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          state: '',
          pinCode: '',
        },
        premisesPhoto: [],
        inspectionDetails: [],
        listofRegisters: [],
        fumigationAndSafetyEquipmentDoc: [],
      };
    }

    // Helper function to ensure field is an array
    const ensureArray = (value: unknown): Document[] => {
      if (Array.isArray(value) && value.length > 0) {
        return value as Document[];
      }
      if (value && typeof value === 'object' && 'url' in value && !Array.isArray(value)) {
        return [value as Document];
      }
      return [];
    };

    // Ensure premisesPhoto is included and properly formatted
    if (!data.saleInspectionDetails.premisesPhoto && currentPremisesPhoto) {
      data.saleInspectionDetails.premisesPhoto = ensureArray(currentPremisesPhoto);
    } else if (data.saleInspectionDetails.premisesPhoto) {
      data.saleInspectionDetails.premisesPhoto = ensureArray(
        data.saleInspectionDetails.premisesPhoto,
      );
    }

    // Ensure fumigationAndSafetyEquipmentDoc is included and properly formatted
    if (!data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc && currentFumigationDoc) {
      data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc =
        ensureArray(currentFumigationDoc);
    } else if (data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc) {
      data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc = ensureArray(
        data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc,
      );
    }

    // Ensure listofRegisters is included and properly formatted
    if (!data.saleInspectionDetails.listofRegisters && currentListofRegisters) {
      data.saleInspectionDetails.listofRegisters = ensureArray(currentListofRegisters);
    } else if (data.saleInspectionDetails.listofRegisters) {
      data.saleInspectionDetails.listofRegisters = ensureArray(
        data.saleInspectionDetails.listofRegisters,
      );
    }

    console.log('PcoFumigationStepOne data:', data);
    console.log('PcoFumigationStepOne premisesPhoto:', data.saleInspectionDetails.premisesPhoto);
    console.log(
      'PcoFumigationStepOne fumigationAndSafetyEquipmentDoc:',
      data.saleInspectionDetails.fumigationAndSafetyEquipmentDoc,
    );
    console.log(
      'PcoFumigationStepOne listofRegisters:',
      data.saleInspectionDetails.listofRegisters,
    );
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('PcoFumigationStepOne error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View>
        <Text style={styles.sectionTitle}>PCO Fumigation Inspection</Text>
        <Text style={styles.description}>Basic inspection details and firm information</Text>

        <View style={styles.formContainer}>
          <Text style={styles.subSectionTitle}>Inspection Officer Details</Text>

          <OLMSInputField
            control={control}
            name="officerName"
            label="Inspection Officer"
            errorMessage={form.formState.errors.officerName?.message}
          />

          <OLMSInputField
            control={control}
            name="placeOfInspection"
            label="Place of Inspection"
            errorMessage={form.formState.errors.placeOfInspection?.message}
          />

          <OLMSInputField
            control={control}
            name="officerDesignation"
            label="Designation"
            errorMessage={form.formState.errors.officerDesignation?.message}
          />

          <OLMSDatePicker
            control={control}
            name="inspectionReportDate"
            label="Date of Inspection"
            errorMessage={form.formState.errors.inspectionReportDate?.message}
          />

          <Text style={styles.subSectionTitle}>
            Name of the commercial pest control operators (Fumigation) firm
          </Text>

          <OLMSInputField
            control={control}
            name="firmName"
            label="Firm Name"
            errorMessage={form.formState.errors.firmName?.message}
          />

          <Text style={styles.subSectionTitle}>Site Address</Text>
          <OLMSAddressField
            control={control}
            namePrefix="saleInspectionDetails.siteAddress"
            errors={form.formState.errors.saleInspectionDetails?.siteAddress}
          />

          <Text style={styles.subSectionTitle}>Applicant Details</Text>

          <OLMSInputField
            control={control}
            name="applicantName"
            label="Applicant Name"
            errorMessage={form.formState.errors.applicantName?.message}
          />

          <OLMSInputField
            control={control}
            name="applicantMobileNumber"
            label="Mobile Number"
            keyboardType="phone-pad"
            errorMessage={form.formState.errors.applicantMobileNumber?.message}
          />

          <Text style={styles.subSectionTitle}>Applicant Address</Text>
          <OLMSAddressField
            control={control}
            namePrefix="applicantAddress"
            errors={form.formState.errors.applicantAddress}
          />

          <Text style={styles.subSectionTitle}>Fumigation operator / Technical person details</Text>

          {operatorFields.map((field, index) => (
            <View key={field.id} style={styles.dynamicItem}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>Operator {index + 1}</Text>
                {operatorFields.length > 1 && (
                  <TouchableOpacity
                    onPress={() =>
                      confirmDelete(`Are you sure you want to delete Operator ${index + 1}?`, () =>
                        removeOperator(index),
                      )
                    }>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                    />
                  </TouchableOpacity>
                )}
              </View>

              <OLMSInputField
                control={control}
                name={`operatorTrainingDetails.${index}.operatorFullName`}
                label="Name"
                errorMessage={
                  form.formState.errors.operatorTrainingDetails?.[index]?.operatorFullName?.message
                }
              />

              <OLMSInputField
                control={control}
                name={`operatorTrainingDetails.${index}.operatorQualification`}
                label="Qualification"
                errorMessage={
                  form.formState.errors.operatorTrainingDetails?.[index]?.operatorQualification
                    ?.message
                }
              />

              <OLMSInputField
                control={control}
                name={`operatorTrainingDetails.${index}.operatorMobileNumber`}
                label="Mobile Number"
                keyboardType="phone-pad"
                maxLength={10}
                errorMessage={
                  form.formState.errors.operatorTrainingDetails?.[index]?.operatorMobileNumber
                    ?.message
                }
              />

              <OLMSAddressField
                control={control}
                namePrefix={`operatorTrainingDetails.${index}.operatorAddress`}
                errors={form.formState.errors.operatorTrainingDetails?.[index]?.operatorAddress}
              />

              <Text style={styles.subSectionTitle}>
                3.1. Details of certificate of accreditation for fumigation operator by Directorate
                of Plant protection Quarantine & Storage, Faridabad
              </Text>
              <OLMSRadioGroup
                control={control}
                name={`operatorTrainingDetails.${index}.fumigationOperator`}
                label="Fumigation Operator Certificate"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={
                  form.formState.errors.operatorTrainingDetails?.[index]?.fumigationOperator
                    ?.message
                }
              />

              <Text style={styles.subSectionTitle}>
                3.2. Details of Certificate of registration for fumigation agency at Directorate of
                Plant Protection, Quarantine & Storage, Faridabad
              </Text>
              <OLMSRadioGroup
                control={control}
                name={`operatorTrainingDetails.${index}.fumigationAgency`}
                label="Fumigation Agency Certificate"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={
                  form.formState.errors.operatorTrainingDetails?.[index]?.fumigationAgency?.message
                }
              />
            </View>
          ))}

          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add Operator"
              onPress={() =>
                appendOperator({
                  operatorFullName: '',
                  operatorQualification: '',
                  operatorMobileNumber: '',
                  fumigationOperator: undefined,
                  fumigationAgency: undefined,
                  operatorAddress: {
                    doorNo: '',
                    location: '',
                    district: '',
                    subDivision: '',
                    mmc: '',
                    vtc: '',
                    state: '',
                    pinCode: '',
                  },
                })
              }
              buttonSizeStyle={styles.buttonSize}
              buttonStyle={styles.primaryButtonStyle}
            />
          </View>

          <Text style={styles.subSectionTitle}>Inspection Questions</Text>

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.ALPAndMBStockOnInspection"
            label="1. Stock position of ALP/MB on date with the firm (as physically verified) For Renewal"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              form.formState.errors.saleInspectionDetails?.ALPAndMBStockOnInspection?.message
            }
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.isFumigationEquipmentWorking"
            label="2. Whether the fumigation/safety Equipment possessed by the firm are In working condition?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              form.formState.errors.saleInspectionDetails?.isFumigationEquipmentWorking?.message
            }
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.hasSeparateFumigantStorage"
            label="3. Whether the firm possesses separate place for storage of fumigants"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              form.formState.errors.saleInspectionDetails?.hasSeparateFumigantStorage?.message
            }
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.arePrincipalCertificatesAttached"
            label="4. Principal Certificates attached for inclusion"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              form.formState.errors.saleInspectionDetails?.arePrincipalCertificatesAttached?.message
            }
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.registersMaintained"
            label="5. List of the Registers maintained"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={form.formState.errors.saleInspectionDetails?.registersMaintained?.message}
          />

          {isRegisterMaintained && (
            <OlmsFileUploader
              title="List of the Registers"
              id="listofRegisters"
              name="saleInspectionDetails.listofRegisters"
              control={control}
              label="List of Registers"
              errorMessage={form.formState.errors.saleInspectionDetails?.listofRegisters?.message}
            />
          )}

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.fumigationAndSafetyEquipment"
            label="6. List of the Fumigation & Safety equipment"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              form.formState.errors.saleInspectionDetails?.fumigationAndSafetyEquipment?.message
            }
          />

          {isFumigationEquipmentWorking && (
            <OlmsFileUploader
              title="Fumigation & Safety equipment Document"
              id={applicationData.application?.id as string}
              name="saleInspectionDetails.fumigationAndSafetyEquipmentDoc"
              subTitle="passport size photo is preferrable"
              description="Supported formats: .jpeg, .jpg, .png"
              control={control}
              label="Fumigation & Safety Equipment Documents"
              onRemove={(url) => handleImageDelete('fumigationAndSafetyEquipmentDoc', url)}
              errorMessage={
                form.formState.errors.saleInspectionDetails?.fumigationAndSafetyEquipmentDoc
                  ?.message
              }
            />
          )}

          <Text style={styles.subSectionTitle}>Documents</Text>

          <OlmsFileUploader
            title="Upload premises photos"
            id={applicationData.application?.id as string}
            name="saleInspectionDetails.premisesPhoto"
            subTitle="passport size photo is preferrable"
            description="Supported formats: .jpeg, .jpg, .png"
            control={control}
            label="Premises Photos"
            onRemove={(url) => handleImageDelete('premisesPhoto', url)}
            errorMessage={form.formState.errors.saleInspectionDetails?.premisesPhoto?.message}
          />

          <Text style={styles.subSectionTitle}>Inspection Officer Details</Text>

          {inspectionFields.map((field, index) => {
            const recommendedValue = watch(
              `saleInspectionDetails.inspectionDetails.${index}.recommended`,
            );

            return (
              <View key={field.id} style={styles.dynamicItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>Inspector {index + 1}</Text>
                  {inspectionFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(
                          `Are you sure you want to delete Inspector ${index + 1}?`,
                          () => removeInspection(index),
                        )
                      }>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={theme.colors.olms_error_red}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.inspectionDetails.${index}.inspectorName`}
                  label="Inspector Name"
                  errorMessage={
                    form.formState.errors.saleInspectionDetails?.inspectionDetails?.[index]
                      ?.inspectorName?.message
                  }
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.inspectionDetails.${index}.inspectorDesignation`}
                  label="Inspector Designation"
                  errorMessage={
                    form.formState.errors.saleInspectionDetails?.inspectionDetails?.[index]
                      ?.inspectorDesignation?.message
                  }
                />

                <OLMSRadioGroup
                  control={control}
                  name={`saleInspectionDetails.inspectionDetails.${index}.recommended`}
                  label="Recommended"
                  trueLabelText="Yes"
                  falseLabelText="No"
                  errorMessage={
                    form.formState.errors.saleInspectionDetails?.inspectionDetails?.[index]
                      ?.recommended?.message
                  }
                />

                {recommendedValue === false && (
                  <OLMSInputField
                    control={control}
                    name={`saleInspectionDetails.inspectionDetails.${index}.reason`}
                    label="If No, furnish the reason"
                    multiline={true}
                    errorMessage={
                      form.formState.errors.saleInspectionDetails?.inspectionDetails?.[index]
                        ?.reason?.message
                    }
                  />
                )}
              </View>
            );
          })}

          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add Inspector"
              onPress={() =>
                appendInspection({
                  inspectorName: '',
                  inspectorDesignation: '',
                  recommended: undefined,
                  reason: '',
                })
              }
              buttonSizeStyle={styles.buttonSize}
              buttonStyle={styles.primaryButtonStyle}
            />
          </View>

          <OLMSInputField
            control={control}
            name="saleInspectionDetails.additionalInfo"
            label="Specify in detail, if any"
            multiline={true}
            errorMessage={form.formState.errors.saleInspectionDetails?.additionalInfo?.message}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.secondaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.primaryButtonStyle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
  },
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 20,
    lineHeight: 24,
  },
  formContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subSectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 20,
    marginBottom: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dynamicItem: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 16,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  primaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  secondaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButtonContainer: {
    marginBottom: 16,
  },
  addButton: {
    width: '100%',
    height: 40,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_small,
  },
  addButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
    borderRadius: 8,
  },
  removeButtonSize: {
    width: '100%',
    height: 40,
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
  },
  removeButtonStyle: {
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_error_red,
    borderRadius: 8,
    marginTop: 8,
  },
});

export default PcoFumigationStepOne;
