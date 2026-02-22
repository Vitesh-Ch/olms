import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useForm, Path, Control, useWatch, FieldErrors } from 'react-hook-form';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import { theme } from '../../../theme/core';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { pesticidesInsecticideInspectionSchema } from '../../../../shared/validation/insepection-reports-schema';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import {
  updateApplicationStatusById,
  findApplicationStatusById,
  deleteDocument,
} from '../../../api/staff/staffInspections';
import VerificationModal from '../../../shared/modal/VerificationModal';
import OTPModal from '../../../shared/modal/OTPModal';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesInsecticideInspectionReport } from '../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OlmsFileUploader from '../../../shared/components/OLMSFileUploader';
import { useSeasonalInspections } from '../../../composable/seasonalInspection';
import { SeasonalInspection } from '../../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { ApplicationStageStatus } from '../../../../shared/utilities/enum/applicationStageStatus';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { InsecticideFormData } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideAddress } from '../../../../shared/interfaces/pesticides/insecticide/insecticideAddress.interface';
import { InsecticideFirmDetails } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFirmDetails.interface';
import { Applicant } from '../../../../shared/interfaces/applicant/Applicant.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { InsecticideRequiredDocs } from '../../../../shared/interfaces/pesticides/insecticide/insecticideRequiredDocs.interface';
import { InsecticideApplicantQualification } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplicantQualification.interface';
import { InsecticidePartnerDetails } from '../../../../shared/interfaces/pesticides/insecticide/insecticidePartnerDetails.interface';
import { InsecticideResponsiblePersonDetails } from '../../../../shared/interfaces/pesticides/insecticide/insecticideResponciblePersonDetails.interface';
import { SalePointAddress } from '../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { RetailerType } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFirmDetails.interface';

interface RouteParams {
  id: string;
  type: string;
  isSeasonal?: boolean;
}

// Map SeasonalInspection to ApplicationStatus format for Insecticide
const mapSeasonalInspectionToApplicationStatus = (
  seasonalData: SeasonalInspection,
): ApplicationStatus => {
  // Extract inspection data
  const inspectionData = seasonalData.inspectionData as PesticidesInsecticideInspectionReport;

  // Map storageAddresses to godownAddress (array of InsecticideAddress)
  const godownAddress: InsecticideAddress[] = (seasonalData.storageAddresses || []).map(
    (address: Address) => ({
      address: address,
      isAddressInResidentialArea: false,
      isFoodArticalsStored: false,
    }),
  );

  // Create formData structure
  const formData: InsecticideFormData = {
    applicantDetails: {} as Applicant,
    applicantAddress: seasonalData.saleAddress || ({} as Address),
    insecticideFirmDetails: {
      firmName: seasonalData.firmName || '',
      concernName: seasonalData.firmName || '',
      dealerType: RetailerType.PROPRIETOR,
      concernAdharNumber: '',
    } as InsecticideFirmDetails,
    stockedAddress: {
      address: seasonalData.saleAddress || ({} as Address),
      isAddressInResidentialArea: false,
      isFoodArticalsStored: false,
    } as InsecticideAddress,
    insecticideApplicantQualification: {} as InsecticideApplicantQualification,
    partnerDetails: [] as InsecticidePartnerDetails[],
    insecticideResponsiblePerson: [] as InsecticideResponsiblePersonDetails[],
    salePointAddress: {
      address: seasonalData.saleAddress || ({} as Address),
    } as SalePointAddress,
    godownAddress: godownAddress,
    challanDetails: {} as ChallanDetails,
    insecticideRequiredDocs: {} as InsecticideRequiredDocs,
  };

  // Create Application object
  const application = {
    id: seasonalData.licenseId || '',
    applicantId: '',
    formData: formData,
    department: seasonalData.department,
    status: seasonalData.status,
    isDeleted: seasonalData.isDeleted,
    createdTimeStamp: seasonalData.createdTimestamp,
    updatedTimeStamp: seasonalData.updatedTimestamp,
    referenceNo: seasonalData.licenseNumber || '',
  };

  // Create ApplicationStatus
  const applicationStatus: ApplicationStatus = {
    id: seasonalData.id,
    applicationId: seasonalData.licenseId || '',
    status: ApplicationStageStatus.PENDING,
    sequenceNumber: 0,
    stepNumber: '1',
    actionTaken: {
      actions: [],
      documents: [],
    },
    designationId: '',
    processedById: seasonalData.processedById,
    application: application,
    isDeleted: seasonalData.isDeleted,
    createdTimeStamp: seasonalData.createdTimestamp,
    updatedTimeStamp: seasonalData.updatedTimestamp,
    verificationData: {
      saleInspectionDetails: inspectionData?.saleInspectionDetails,
      saleAddress: seasonalData.saleAddress,
      godownAddress: seasonalData.storageAddresses,
      licenseNumber: seasonalData.licenseNumber,
    } as PesticidesInsecticideInspectionReport,
  };

  return applicationStatus;
};

// Use the interface type for the form data
type InsecticideInspectionFormData = PesticidesInsecticideInspectionReport;

type InsecticideInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'InsecticideInspection'
>;

const InsecticideInspectionReport: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<InsecticideInspectionNavigationProp>();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus,
  );
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  const [pendingFinalData, setPendingFinalData] = useState<InsecticideInspectionFormData | null>(
    null,
  );
  const [seasonalApplicationData, setSeasonalApplicationData] = useState<SeasonalInspection>(
    {} as SeasonalInspection,
  );
  const { submitSeasonalInspection, getSeasonalInspectionData } = useSeasonalInspections();
  const { id, isSeasonal } = route.params as RouteParams;
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [staffPhoneNumber, setStaffPhoneNumber] = useState<string>('');

  // Fetch application data from API
  useEffect(() => {
    const fetchApplicationData = async () => {
      if (!id) {
        Alert.alert('Error', 'Inspection ID is required');
        return;
      }

      try {
        showLoading();
        if (isSeasonal) {
          const response = await getSeasonalInspectionData(id);

          const mappedApplicationStatus = mapSeasonalInspectionToApplicationStatus(response);

          setApplicationData(mappedApplicationStatus);
          setSeasonalApplicationData(response);
        } else {
          const response = await findApplicationStatusById(id);
          console.log('response', response?.verificationData);
          setApplicationData(response);
        }
      } catch (error) {
        console.error('Error fetching application data:', error);
        Alert.alert('Error', 'Failed to load application data');
      } finally {
        hideLoading();
      }
    };

    fetchApplicationData();
  }, [id]);

  const form = useForm<InsecticideInspectionFormData>({
    resolver: zodResolver(pesticidesInsecticideInspectionSchema),
    mode: 'all',
    defaultValues: {
      nameOfThePerson: '',
      licenseNumber: '',
      godownAddress: undefined,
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
          coordinates: '',
        },
        isEligibleForEducationalExemption: undefined,
        hasResponsiblePersonQualification: undefined,
        hasApplicantPaidChallanFee: undefined,
        // hasApplicantSubmittedNOCForStorage: undefined,
        isGodownSuitableForPesticideStorage: undefined,
        isFoodStoredInPremises: undefined,
        isGodownWellVentilated: undefined,
        hasGodownSufficientStorageSpace: undefined,
        approximateStorageSpaceAreaSqFt: undefined,
        inspectionDetails: [
          {
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
            reason: '',
          },
        ],
        premisesPhoto: [] as Document[],
      },
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = form;

  // Extract addresses from application data - align with web version (for render)
  const formData = applicationData.application?.formData as InsecticideFormData | undefined;
  const godownAddressDetails = (formData?.godownAddress || []).map(
    (item: InsecticideAddress) => item.address,
  );

  useEffect(() => {
    if (applicationData?.application?.formData) {
      // Extract addresses from application data - align with web version
      const currentFormData = applicationData.application.formData as
        | InsecticideFormData
        | undefined;
      const currentSaleAddressDetails = currentFormData?.salePointAddress?.address;
      const currentGodownAddressDetails = (currentFormData?.godownAddress || []).map(
        (item: InsecticideAddress) => item.address,
      );
      const verificationData = applicationData.verificationData as
        | PesticidesInsecticideInspectionReport
        | undefined;

      // For seasonal inspections, get firmName from formData, otherwise from processedBy
      let nameOfThePerson = '';
      if (isSeasonal) {
        // Try to get firmName from formData first
        nameOfThePerson = currentFormData?.insecticideFirmDetails?.firmName ?? '';

        // If not found in formData, try to get from seasonalApplicationData as fallback
        if (!nameOfThePerson && seasonalApplicationData?.firmName) {
          nameOfThePerson = seasonalApplicationData.firmName;
        }

        console.log('Seasonal firmName lookup:', {
          formData: currentFormData,
          insecticideFirmDetails: currentFormData?.insecticideFirmDetails,
          firmNameFromFormData: currentFormData?.insecticideFirmDetails?.firmName,
          firmNameFromSeasonalData: seasonalApplicationData?.firmName,
          finalNameOfThePerson: nameOfThePerson,
        });
      } else {
        nameOfThePerson = applicationData?.processedBy ?? '';
      }

      reset({
        nameOfThePerson,
        licenseNumber: applicationData?.application?.referenceNo || '',
        godownAddress:
          currentGodownAddressDetails.length > 0 ? currentGodownAddressDetails : undefined,
        saleInspectionDetails: {
          siteAddress: currentSaleAddressDetails || {
            doorNo: '',
            location: '',
            district: '',
            subDivision: '',
            mmc: '',
            vtc: '',
            state: '',
            pinCode: '',
            coordinates: '',
          },
          isEligibleForEducationalExemption:
            verificationData?.saleInspectionDetails?.isEligibleForEducationalExemption,
          hasResponsiblePersonQualification:
            verificationData?.saleInspectionDetails?.hasResponsiblePersonQualification,
          hasApplicantPaidChallanFee:
            verificationData?.saleInspectionDetails?.hasApplicantPaidChallanFee,
          // hasApplicantSubmittedNOCForStorage: verificationData?.saleInspectionDetails?.hasApplicantSubmittedNOCForStorage,
          isGodownSuitableForPesticideStorage:
            verificationData?.saleInspectionDetails?.isGodownSuitableForPesticideStorage,
          isFoodStoredInPremises: verificationData?.saleInspectionDetails?.isFoodStoredInPremises,
          isGodownWellVentilated: verificationData?.saleInspectionDetails?.isGodownWellVentilated,
          hasGodownSufficientStorageSpace:
            verificationData?.saleInspectionDetails?.hasGodownSufficientStorageSpace,
          approximateStorageSpaceAreaSqFt:
            verificationData?.saleInspectionDetails?.approximateStorageSpaceAreaSqFt,
          inspectionDetails: verificationData?.saleInspectionDetails?.inspectionDetails || [
            {
              inspectorName: '',
              inspectorDesignation: '',
              recommended: undefined,
              reason: '',
            },
          ],
          premisesPhoto:
            verificationData?.saleInspectionDetails?.premisesPhoto || ([] as Document[]),
        },
      });
    }
  }, [applicationData, reset, isSeasonal, seasonalApplicationData]);

  // Convert premisesPhoto from single Document to array when needed
  const premisesPhotoValue = watch('saleInspectionDetails.premisesPhoto');
  useEffect(() => {
    // If value exists and is not an array (single Document object), convert it to array
    if (
      premisesPhotoValue &&
      !Array.isArray(premisesPhotoValue) &&
      typeof premisesPhotoValue === 'object' &&
      'url' in premisesPhotoValue &&
      (premisesPhotoValue as Document).url
    ) {
      setValue('saleInspectionDetails.premisesPhoto', [premisesPhotoValue as Document], {
        shouldValidate: true,
      });
    }
    // If value is undefined or null, ensure it's an empty array (but don't override if already array)
    else if (premisesPhotoValue === undefined || premisesPhotoValue === null) {
      setValue('saleInspectionDetails.premisesPhoto', [], { shouldValidate: false });
    }
  }, [premisesPhotoValue, setValue]);

  // Helper function to safely get error messages
  const getErrorMessage = (path: string): string | undefined => {
    const pathParts = path.split('.');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let error: any = errors;

    for (const part of pathParts) {
      if (error && typeof error === 'object' && error !== null && part in error) {
        error = error[part];
      } else {
        return undefined;
      }
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return error.message as string | undefined;
    }
    return undefined;
  };

  const onSubmit = async (data: InsecticideInspectionFormData) => {
    try {
      showLoading();
      let response;

      if (isSeasonal) {
        // Handle seasonal inspection submission
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...(seasonalApplicationData.inspectionData as PesticidesInsecticideInspectionReport),
            saleInspectionDetails: data.saleInspectionDetails,
            saleAddress: seasonalApplicationData.saleAddress,
            godownAddress: seasonalApplicationData.storageAddresses,
            licenseNumber: seasonalApplicationData.licenseNumber,
          } as PesticidesInsecticideInspectionReport,
        };

        console.log('seasonalInspection1212', seasonalInspection);

        // Call the API to update the seasonal inspection status
        response = await submitSeasonalInspection(id, seasonalInspection);
        console.log('Seasonal inspection response:', response);

        // For seasonal inspections, show OTP modal instead of verification modal
        if (response.success) {
          setSeasonalInspectionId(id);
          setOtpModal(true);
          hideLoading();
          return; // Exit early, don't show verification modal
        } else {
          const errorMessage = response.error?.message || 'Failed to submit seasonal inspection';
          Alert.alert('Error', errorMessage);
          hideLoading();
          return;
        }
      } else {
        // Handle regular inspection submission
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            saleInspectionDetails: data.saleInspectionDetails,
          } as PesticidesInsecticideInspectionReport,
        };

        // Update local state
        setApplicationData(updatedApplicationData as ApplicationStatus);

        // Call the API to update the inspection status
        response = await updateApplicationStatusById(
          id || '',
          updatedApplicationData as ApplicationStatus,
        );
      }

      console.log('Inspection data saved successfully:', response);

      // Store the data and show verification modal
      setPendingFinalData(data);
      setIsVerificationModalVisible(true);
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
  };

  const handleFileRemove = async (label: string, url: string) => {
    if (!url || !applicationData?.id) return;
    showLoading();
    try {
      const id = applicationData?.id;
      console.log('Deleting image with URL:', url, 'for label:', label);

      // For premisesPhoto, set to empty array; for other fields, set to undefined
      const emptyValue = label === 'premisesPhoto' ? ([] as Document[]) : undefined;

      // Update the form state to remove the image
      setValue(
        `saleInspectionDetails.${label}` as Path<InsecticideInspectionFormData>,
        emptyValue,
        { shouldValidate: true },
      );

      // Update application data for API call - remove the specific field
      const updatedApplicationData = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            [label]: label === 'premisesPhoto' ? ([] as Document[]) : ({} as Document[]),
          },
        },
      };

      console.log('Calling deleteDocument with URL:', url);
      const data = await deleteDocument(url, id, updatedApplicationData as ApplicationStatus);
      console.log('Delete response:', data);

      // Update local state
      setApplicationData(updatedApplicationData as ApplicationStatus);
    } catch (error) {
      console.error('Error deleting image:', error);
      Alert.alert('Error', 'Failed to delete image');
    } finally {
      hideLoading();
    }
  };

  const onError = (error: unknown) => {
    console.log('InsecticideInspectionReport error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
          saleInspectionDetails: pendingFinalData.saleInspectionDetails,
        } as PesticidesInsecticideInspectionReport,
      };

      const response = await updateApplicationStatusById(
        id || '',
        finalApplicationData as ApplicationStatus,
      );

      console.log('Final inspection report submitted successfully:', response);

      // Close modal and navigate to Inspection Dashboard
      setIsVerificationModalVisible(false);
      setPendingFinalData(null);

      // Navigate to inspection reports list (similar to web version)
      navigation.navigate('InspectionReports' as never);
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

  const handleOTPConfirmation = () => {
    setOtpModal(false);
    if (!seasonalApplicationData || !isSeasonal) {
      Alert.alert('Error', 'Seasonal inspection data is missing');
      return;
    }
    Alert.alert('Success', 'Inspection report submitted successfully', [
      {
        text: 'OK',
        onPress: () => {
          // Navigate back with department, category, and level to trigger API call
          navigation.navigate('InspectionDashboard', {
            refreshSeasonalData: true,
            department: seasonalApplicationData.department
              ? String(seasonalApplicationData.department)
              : undefined,
            category: seasonalApplicationData.category
              ? String(seasonalApplicationData.category)
              : undefined,
            level: seasonalApplicationData.level
              ? String(seasonalApplicationData.level)
              : undefined,
          });
        },
      },
    ]);
  };

  const handleBack = () => {
    navigation.goBack();
  };

  interface QuestionBlockProps {
    control: Control<InsecticideInspectionFormData>;
    name: string;
    question: string;
  }

  // eslint-disable-next-line react/prop-types
  const QuestionBlock: React.FC<QuestionBlockProps> = ({ control, name, question }) => {
    return (
      <View style={styles.questionBlock}>
        <Text style={styles.questionText}>{question}</Text>
        <OLMSRadioGroup
          control={control}
          name={name as Path<InsecticideInspectionFormData>}
          label=""
          trueLabelText="Yes"
          falseLabelText="No"
          errorMessage={getErrorMessage(name)}
        />
      </View>
    );
  };

  interface InspectorBlockProps {
    control: Control<InsecticideInspectionFormData>;
    namePrefix: string;
    index: number;
    errors: FieldErrors<InsecticideInspectionFormData>;
  }

  // eslint-disable-next-line react/prop-types, react/display-name
  const InspectorBlock: React.FC<InspectorBlockProps> = React.memo(
    // eslint-disable-next-line react/prop-types
    ({
      // eslint-disable-next-line react/prop-types
      control,
      // eslint-disable-next-line react/prop-types
      namePrefix,
      // eslint-disable-next-line react/prop-types
      index,
      // eslint-disable-next-line react/prop-types
      errors,
    }) => {
      const recommendedValue = useWatch({
        control,
        name: `${namePrefix}.${index}.recommended` as Path<InsecticideInspectionFormData>,
      });

      // Helper function to get error messages
      const getErrorMessageLocal = (path: string): string | undefined => {
        const pathParts = path.split('.');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let error: any = errors;

        for (const part of pathParts) {
          if (error && typeof error === 'object' && error !== null && part in error) {
            error = error[part];
          } else {
            return undefined;
          }
        }

        if (error && typeof error === 'object' && 'message' in error) {
          return error.message as string | undefined;
        }
        return undefined;
      };

      return (
        <View style={styles.inspectorBlock}>
          <Text style={styles.inspectorTitle}>Inspecting Officer {index + 1}</Text>

          <OLMSInputField
            control={control}
            name={`${namePrefix}.${index}.inspectorName` as Path<InsecticideInspectionFormData>}
            label="Name of the Inspector"
            errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.inspectorName`)}
          />

          <OLMSInputField
            control={control}
            name={
              `${namePrefix}.${index}.inspectorDesignation` as Path<InsecticideInspectionFormData>
            }
            label="Designation of the Inspector"
            errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.inspectorDesignation`)}
          />

          <Text style={styles.recommendationTitle}>
            Recommendation of the inspecting officer:
            <Text style={styles.required}>*</Text>
          </Text>

          <OLMSRadioGroup
            control={control}
            name={`${namePrefix}.${index}.recommended` as Path<InsecticideInspectionFormData>}
            label=""
            trueLabelText="Recommended for issue of License"
            falseLabelText="If No, furnish the reason"
            errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.recommended`)}
          />

          {recommendedValue === false && (
            <OLMSInputField
              control={control}
              name={`${namePrefix}.${index}.reason` as Path<InsecticideInspectionFormData>}
              label=""
              multiline={true}
              errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.reason`)}
            />
          )}
        </View>
      );
    },
    (prevProps, nextProps) => {
      // Custom comparison to prevent unnecessary re-renders
      return (
        prevProps.index === nextProps.index &&
        prevProps.namePrefix === nextProps.namePrefix &&
        prevProps.control === nextProps.control &&
        prevProps.errors === nextProps.errors
      );
    },
  );

  InspectorBlock.displayName = 'InspectorBlock';

  interface InspectionOfficerProps {
    form: ReturnType<typeof useForm<InsecticideInspectionFormData>>;
    namePrefix: string;
  }

  // eslint-disable-next-line react/prop-types
  const InspectionOfficer: React.FC<InspectionOfficerProps> = ({ form, namePrefix }) => {
    const { control } = form;
    const inspectionDetails = useWatch({
      control,
      name: namePrefix as Path<InsecticideInspectionFormData>,
      defaultValue: [],
    });

    const inspectionDetailsArray = Array.isArray(inspectionDetails) ? inspectionDetails : [];

    return (
      <View style={styles.inspectionOfficerContainer}>
        <Text style={styles.sectionTitle}>
          Details of inspecting officer
          <Text style={styles.required}>*</Text>
        </Text>

        {inspectionDetailsArray.map((_, index: number) => (
          <InspectorBlock
            key={`${namePrefix}-inspector-${index}`}
            control={control}
            namePrefix={namePrefix}
            index={index}
            errors={errors}
          />
        ))}
      </View>
    );
  };

  return (
    <>
      <SafeAreaView style={styles.container}>
        <OLMSLogoHeader isGradient={true}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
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

              <Text style={styles.title}>
                Inspection form for{' '}
                <Text style={styles.referenceNo}>{applicationData?.application?.referenceNo}</Text>
              </Text>

              <View style={styles.formContainer}>
                {/* Personnel and License Information */}
                <View style={styles.section}>
                  <OLMSInputField
                    control={control}
                    name="nameOfThePerson"
                    label="Name of the Personnel"
                    disabled={true}
                    errorMessage={getErrorMessage('nameOfThePerson')}
                  />

                  <OLMSInputField
                    control={control}
                    name="licenseNumber"
                    label="License Number"
                    disabled={true}
                    errorMessage={getErrorMessage('licenseNumber')}
                  />
                </View>

                {/* Sale point address */}

                <Text style={styles.sectionTitle}>Sale point address</Text>

                <OLMSAddressField
                  control={control}
                  namePrefix={
                    'saleInspectionDetails.siteAddress' as Path<InsecticideInspectionFormData>
                  }
                  editable={false}
                />

                {/* Storage addresses */}
                {godownAddressDetails.map((_address: Address, index: number) => (
                  <View key={index}>
                    <Text style={styles.sectionTitle}>Storage address {index + 1}</Text>

                    <OLMSAddressField
                      control={control}
                      namePrefix={`godownAddress.${index}` as Path<InsecticideInspectionFormData>}
                      editable={false}
                    />
                  </View>
                ))}

                {/* Inspection Questions */}
                <View style={styles.section}>
                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.isEligibleForEducationalExemption"
                    question="1. Whether the applicant is eligible under exemption from educational qualifications as per the Rule 10(1-A) of Insecticide Rule, 1971?"
                  />

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.hasResponsiblePersonQualification"
                    question="2. If No., Whether the Responsible person engaged has prescribed qualification as per the Rule 10 (1-A) of Rule, 1971"
                  />

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.hasApplicantPaidChallanFee"
                    question="3. Whether the Applicant has paid prescribed fee/ submitted challan as per the Rule 10 (2) of Insecticide Rules. 1971?"
                  />

                  {/* <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.hasApplicantSubmittedNOCForStorage"
                    question="4. Whether the Applicant has submitted NOC from Gram Panchayat or Local Administration for pesticide storage godowns in the residential areas?"
                  /> */}

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.isGodownSuitableForPesticideStorage"
                    question="4. Whether the Godown(s) is/are suitable for storage pesticides?"
                  />

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.isFoodStoredInPremises"
                    question="5. Whether food articles are also storage in any of the above premises?"
                  />

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.isGodownWellVentilated"
                    question="6. Whether the Godown(s) is/well ventilated?"
                  />

                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.hasGodownSufficientStorageSpace"
                    question="7. Whether the Godown(s) is/with sufficient storage space?"
                  />

                  {/* Question 9 - Storage area input (conditional on question 8) */}
                  <QuestionBlock
                    control={control}
                    name="saleInspectionDetails.approximateStorageSpaceAreaSqFt"
                    question="8. If Yes, approximate area of storage space in square Foot?"
                  />

                  {/* Premises Photo Upload */}
                  <View style={styles.photoSection}>
                    <Text style={styles.sectionTitle}>
                      Gather the premises
                      <Text style={styles.required}>*</Text>
                    </Text>
                    <OlmsFileUploader
                      control={control}
                      name="saleInspectionDetails.premisesPhoto"
                      label="premisesPhoto"
                      title="Upload Premises Photo"
                      subTitle="passport size photo is preferrable"
                      description="Supported formats: .jpeg, .jpg, .png"
                      id={id || ''}
                      onRemove={(url) => handleFileRemove(`premisesPhoto`, url)}
                      errorMessage={getErrorMessage('saleInspectionDetails.premisesPhoto')}
                    />
                  </View>

                  {/* Inspection Officer Details */}
                  <InspectionOfficer
                    form={form}
                    namePrefix="saleInspectionDetails.inspectionDetails"
                  />
                </View>
              </View>

              {/* Submit Button */}
              <View style={styles.buttonContainer}>
                <OLMSButton
                  title="Submit report"
                  onPress={handleSubmit(onSubmit, onError)}
                  buttonSizeStyle={styles.buttonSize}
                  buttonStyle={styles.primaryButtonStyle}
                />
              </View>
            </View>
          </ScrollView>
        </OLMSLogoHeader>
      </SafeAreaView>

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

      {otpModal && seasonalInspectionId && isSeasonal && (
        <OTPModal
          onClose={() => setOtpModal(false)}
          otpModal={otpModal}
          number={staffPhoneNumber || ''}
          applicationId={undefined}
          onConfirmation={() => handleOTPConfirmation()}
          isSeasonal={true}
          isInspectionReport={false}
          seasonalInspectionId={seasonalInspectionId}
        />
      )}
    </>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    marginLeft: 8,
  },
  title: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 20,
  },
  referenceNo: {
    fontWeight: 'bold',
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
  },
  required: {
    color: theme.colors.olms_error_red,
  },
  addressContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    padding: 16,
  },
  questionBlock: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
  },
  questionText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 12,
    lineHeight: 20,
  },
  photoSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  photoLabel: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    marginTop: 8,
  },
  photoUploadPlaceholder: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    padding: 16,
    marginTop: 8,
    alignItems: 'center',
  },
  photoUploadText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontStyle: 'italic',
  },
  inspectionOfficerContainer: {
    marginTop: 20,
  },
  inspectorBlock: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
  },
  inspectorTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 12,
  },
  recommendationTitle: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 16,
    marginBottom: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 200 : 220,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  primaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 20 : 30,
    paddingRight: Platform.OS === 'android' ? 20 : 30,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default InsecticideInspectionReport;
