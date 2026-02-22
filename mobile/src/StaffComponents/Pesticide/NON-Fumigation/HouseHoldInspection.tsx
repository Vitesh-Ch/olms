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
import { useForm, useWatch } from 'react-hook-form';
import { useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  NonFumigationInspectionReportData,
  PesticidesNonFumigationInspectionReport,
} from '../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import {
  deleteDocument,
  findApplicationStatusById,
  updateApplicationStatusById,
} from '../../../api/staff/staffInspections';
import { useSeasonalInspections } from '../../../composable/seasonalInspection';
import { SeasonalInspection } from '../../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { ApplicationStageStatus } from '../../../../shared/utilities/enum/applicationStageStatus';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { zodResolver } from '@hookform/resolvers/zod';
import VerificationModal from '../../../shared/modal/VerificationModal';
import OTPModal from '../../../shared/modal/OTPModal';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { HouseHoldInspection } from '../../../../shared/utilities/enum/houseHoldInspection';
import { usePesticides } from '../../../composable/pesticides';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import OLMSFertilizerUpload from '../../../shared/components/OLMSFertizerUpload';
import OlmsFileUploader from '../../../shared/components/OLMSFileUploader';
import { NonFumigationFormData } from '../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { Applicant } from '../../../../shared/interfaces/applicant/Applicant.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { DeclarationDetails } from '../../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';
import { NonFumigationRequiredDocs } from '../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationRequiredDocs.interface';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { IdType } from '../../../../shared/utilities/enum/idType';
import { Control, FieldErrors, Path } from 'react-hook-form';
import { ApplicationType } from '../../../../shared/interfaces/seeds/seedsTypes';
// Import proper validation schemas
import {
  houseHoldInspectionReport,
  houseHoldInspectionReport2,
} from '../../../../shared/validation/insepection-reports-schema';

interface RouteParams {
  id: string;
  type: string;
  isSeasonal?: boolean;
}

// Use proper validation schema based on inspection type
const getValidationSchema = (type: string) => {
  return type === HouseHoldInspection.STOCK_AND_USE
    ? houseHoldInspectionReport
    : houseHoldInspectionReport2;
};

// Map SeasonalInspection to ApplicationStatus format
const mapSeasonalInspectionToApplicationStatus = (
  seasonalData: SeasonalInspection,
): ApplicationStatus => {
  // Extract inspection data
  const inspectionData = seasonalData.inspectionData as PesticidesNonFumigationInspectionReport;

  // Create formData structure
  const formData: NonFumigationFormData = {
    applicantDetails: {} as Applicant, // Will be populated if needed
    applicantAddress: seasonalData.saleAddress || ({} as Address),
    nonFumigationFirmDetails: {
      firmName: seasonalData.firmName || '',
      firmType: FirmType.PROPRIETORSHIP, // Default value
      idType: IdType.SSI, // Default value
      idNumber: '',
    },
    premisesAddress: seasonalData.saleAddress || ({} as Address),
    nonFumigationAddressOfPremises: seasonalData.storageAddresses?.[0] || ({} as Address),
    godownAddress: [],
    nonFumigationPremisesDoc: {} as Document,
    nonFumigationoperatorTraningDetails: seasonalData.firmName
      ? [
          {
            nameOfOperator: seasonalData.firmName,
            nameOfTrainig: '',
            durationOfTraining: '',
            certificateAwardedDate: '',
            operatorPhoto: {} as Document,
            operatorTrainingDetailsDocs: {
              trainingCertificate: [],
              bioDataCertificate: [],
              appointmentLetter: [],
              affidavitOperatorDoc: [],
            },
          },
        ]
      : [],
    photoOfShop: {} as Document,
    responsiblePerson: [],
    safteyEpquipmemtDocument: {} as Document,
    nonFumigationInsecticideDetails: [],
    nonFumigationExistingStockParticulars: {} as Document,
    declarationDetailsnonFumigation: {} as DeclarationDetails,
    challanDetails: {} as ChallanDetails,
    nonFumigationRequiredDocs: {} as NonFumigationRequiredDocs,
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
    } as PesticidesNonFumigationInspectionReport,
  };

  return applicationStatus;
};

type HouseHoldInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'HouseholdInspection'
>;

const HouseHoldInspectionReport: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<HouseHoldInspectionNavigationProp>();
  const { id, type, isSeasonal } = route.params as RouteParams;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus,
  );
  const [seasonalApplicationData, setSeasonalApplicationData] = useState<SeasonalInspection>(
    {} as SeasonalInspection,
  );
  const [currentStep, setCurrentStep] = useState(1);
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  // State for storing pending data (currently set but not read - may be used in future)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [, setPendingFinalData] = useState<PesticidesNonFumigationInspectionReport | null>(null);
  const { submitSeasonalInspection, getSeasonalInspectionData } = useSeasonalInspections();
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [staffPhoneNumber, setStaffPhoneNumber] = useState<string>('');

  // Get the appropriate validation schema
  const validationSchema = getValidationSchema(type);

  // Fetch application data from API
  useEffect(() => {
    const fetchApplicationData = async () => {
      if (!id) {
        Alert.alert('Error', 'Inspection ID is required');
        return;
      }

      try {
        showLoading();

        // Check if this is a seasonal inspection
        if (isSeasonal) {
          const response = await getSeasonalInspectionData(id);

          const mappedApplicationStatus = mapSeasonalInspectionToApplicationStatus(response);

          setApplicationData(mappedApplicationStatus);
          setSeasonalApplicationData(response);
        } else {
          console.log('Fetching regular application status data for ID:', id);
          // Fetch real application data from API (normal flow)
          const response = await findApplicationStatusById(id);
          console.log('Full API response:', response);
          console.log('Application form data:', response?.application?.formData);
          console.log('Verification data:', response?.verificationData);
          setApplicationData(response);
        }
      } catch (error) {
        console.error('Error fetching inspection data:', error);
        Alert.alert('Error', 'Failed to load inspection data');
      } finally {
        hideLoading();
      }
    };

    fetchApplicationData();
  }, [id, isSeasonal]);

  // Get operator data based on inspection type
  const getOperatorData = () => {
    if (!applicationData?.application?.formData) return [];

    const formData = applicationData.application.formData as NonFumigationFormData;

    if (type === HouseHoldInspection.STOCK_AND_USE) {
      // For STOCK_AND_USE, use operator training details
      return (
        formData?.nonFumigationoperatorTraningDetails
          ?.map((op) => op.nameOfOperator)
          ?.filter((name: string) => !!name)
          ?.sort((a: string, b: string) => a.localeCompare(b))
          ?.map((name: string) => ({ label: name, value: name })) || []
      );
    } else {
      // For SELL_STOCK, use firm details
      const firmName = formData?.nonFumigationFirmDetails?.firmName;
      return firmName ? [{ label: firmName, value: firmName }] : [];
    }
  };

  // Get default values based on inspection type
  const getDefaultValues = (): Partial<PesticidesNonFumigationInspectionReport> => {
    const applicationFormData = applicationData?.application?.formData as NonFumigationFormData;
    const premisesAddress = applicationFormData?.premisesAddress;
    const storageAddress = applicationFormData?.nonFumigationAddressOfPremises;
    const operator = applicationFormData?.nonFumigationFirmDetails;

    // Get operator name based on inspection type
    let nameOfThePerson = '';
    if (type !== HouseHoldInspection.SELL_STOCK) {
      console.log('operator', operator);
      nameOfThePerson = operator?.firmName || '';
    } else {
      console.log('operatorDetails', operator?.firmName);
      // For STOCK_AND_USE or other types, get the first operator name from operator training details
      const operatorDetails = applicationFormData?.nonFumigationoperatorTraningDetails;
      if (operatorDetails && operatorDetails.length > 0) {
        const firstOperator = operatorDetails.find((op) => op.nameOfOperator) || operatorDetails[0];
        nameOfThePerson = firstOperator?.nameOfOperator || '';
      }
    }

    const baseDefaults = {
      saleInspectionDetails: {
        inspectionType: type || HouseHoldInspection.STOCK_AND_USE,
        applicationType: '',
        nameOfThePerson: nameOfThePerson,
        premisesAddress: {
          doorNo: premisesAddress?.doorNo || '',
          location: premisesAddress?.location || '',
          district: premisesAddress?.district || '',
          subDivision: premisesAddress?.subDivision || '',
          mmc: premisesAddress?.mmc || '',
          vtc: premisesAddress?.vtc || '',
          state: premisesAddress?.state || '',
          pinCode: premisesAddress?.pinCode || '',
          coordinates: premisesAddress?.coordinates || '',
        },
        storageUnitAddress: {
          doorNo: storageAddress?.doorNo || '',
          location: storageAddress?.location || '',
          district: storageAddress?.district || '',
          subDivision: storageAddress?.subDivision || '',
          mmc: storageAddress?.mmc || '',
          vtc: storageAddress?.vtc || '',
          state: storageAddress?.state || '',
          pinCode: storageAddress?.pinCode || '',
          coordinates: storageAddress?.coordinates || '',
        },
        isAgencyMaintainingStockRecords: undefined,
        insecticideStockPositionOnInspectionDate: [],
        gatherThePremises: [] as Document[],
        inspectionDetails: [
          {
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
            reason: '',
          },
        ],
      },
    };

    // Add type-specific fields
    if (type === HouseHoldInspection.STOCK_AND_USE) {
      return {
        ...baseDefaults,
        saleInspectionDetails: {
          ...baseDefaults.saleInspectionDetails,
          technicalPerson: undefined,
          saftyApplication: undefined,
          isFirmSubmittingMonthlyActivityReports: undefined,
          gatherThePremises: [] as Document[],
        },
      };
    } else {
      return baseDefaults;
    }
  };

  const form = useForm<Partial<PesticidesNonFumigationInspectionReport>>({
    resolver: zodResolver(validationSchema),
    mode: 'all',
    defaultValues: getDefaultValues(),
  });

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = form;

  // Populate form with application data when it's first loaded
  useEffect(() => {
    if (applicationData?.application?.formData) {
      reset(getDefaultValues());
    }
  }, [applicationData?.application?.formData, reset, type]);

  // Convert gatherThePremises from single Document to array when needed
  const gatherThePremisesValue = useWatch({
    control,
    name: 'saleInspectionDetails.gatherThePremises',
  });

  useEffect(() => {
    // If value exists and is not an array (single Document object), convert it to array
    if (gatherThePremisesValue && !Array.isArray(gatherThePremisesValue)) {
      // Check if it's a Document object (has url property or is an object with file properties)
      if (
        typeof gatherThePremisesValue === 'object' &&
        (('url' in gatherThePremisesValue && (gatherThePremisesValue as Document).url) ||
          'file' in gatherThePremisesValue ||
          'uri' in gatherThePremisesValue)
      ) {
        console.log('Converting gatherThePremises from object to array:', gatherThePremisesValue);
        setValue('saleInspectionDetails.gatherThePremises', [gatherThePremisesValue as Document], {
          shouldValidate: true,
        });
      }
    }
    // If value is undefined or null, ensure it's an empty array
    else if (gatherThePremisesValue === undefined || gatherThePremisesValue === null) {
      setValue('saleInspectionDetails.gatherThePremises', [] as Document[], {
        shouldValidate: false,
      });
    }
  }, [gatherThePremisesValue, setValue, control]);

  // Populate form with inspection data when it's available
  useEffect(() => {
    if (applicationData?.verificationData?.saleInspectionDetails) {
      const saleData = applicationData.verificationData
        .saleInspectionDetails as NonFumigationInspectionReportData;

      const updatedDefaults = getDefaultValues();

      // Update with existing inspection data
      if (saleData && updatedDefaults.saleInspectionDetails) {
        updatedDefaults.saleInspectionDetails = {
          ...updatedDefaults.saleInspectionDetails,
          applicationType: saleData.applicationType || '',
          nameOfThePerson:
            saleData.nameOfThePerson || updatedDefaults.saleInspectionDetails.nameOfThePerson,
          isAgencyMaintainingStockRecords: saleData.isAgencyMaintainingStockRecords,
          insecticideStockPositionOnInspectionDate:
            saleData.insecticideStockPositionOnInspectionDate || [],
          inspectionDetails: saleData.inspectionDetails?.length
            ? saleData.inspectionDetails.map((detail) => ({
                inspectorName: detail.inspectorName || '',
                inspectorDesignation: detail.inspectorDesignation || '',
                recommended: detail.recommended,
                reason: detail.reason || '',
              }))
            : updatedDefaults.saleInspectionDetails.inspectionDetails,
        };

        // Add type-specific fields
        // Ensure gatherThePremises is always an array
        const gatherThePremisesArray = Array.isArray(saleData.gatherThePremises)
          ? saleData.gatherThePremises
          : saleData.gatherThePremises &&
              typeof saleData.gatherThePremises === 'object' &&
              'url' in saleData.gatherThePremises &&
              (saleData.gatherThePremises as Document).url
            ? [saleData.gatherThePremises as Document]
            : ([] as Document[]);

        if (type === HouseHoldInspection.STOCK_AND_USE) {
          updatedDefaults.saleInspectionDetails = {
            ...updatedDefaults.saleInspectionDetails,
            technicalPerson: saleData.technicalPerson,
            saftyApplication: saleData.saftyApplication,
            isFirmSubmittingMonthlyActivityReports: saleData.isFirmSubmittingMonthlyActivityReports,
            gatherThePremises: gatherThePremisesArray,
          };
        } else {
          updatedDefaults.saleInspectionDetails = {
            ...updatedDefaults.saleInspectionDetails,
            isFirmSubmittingMonthlyActivityReports: saleData.isFirmSubmittingMonthlyActivityReports,
            gatherThePremises: gatherThePremisesArray,
          };
        }
      }

      reset(updatedDefaults);
    }
  }, [applicationData?.verificationData?.saleInspectionDetails, reset, type]);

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

  const onSubmit = async (data: Partial<PesticidesNonFumigationInspectionReport>) => {
    try {
      showLoading();
      let response;
      const submissionData = {
        ...data,
        saleInspectionDetails: {
          ...data.saleInspectionDetails,
          inspectionType: type, // Ensure inspection type is set correctly
        },
      };

      if (isSeasonal) {
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...seasonalApplicationData.inspectionData,
            saleInspectionDetails: {
              ...(seasonalApplicationData.inspectionData as PesticidesNonFumigationInspectionReport)
                .saleInspectionDetails,
              ...data.saleInspectionDetails,
            },
          },
        };

        console.log('seasonalInspection', seasonalInspection);

        // Call the API to update the inspection status
        response = await submitSeasonalInspection(id, seasonalInspection);
        console.log('response erererer', response);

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
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            saleInspectionDetails:
              submissionData.saleInspectionDetails as NonFumigationInspectionReportData,
          } as PesticidesNonFumigationInspectionReport,
        };

        // Update local state
        setApplicationData(updatedApplicationData as ApplicationStatus);

        // Call the API to update the inspection status
        response = await updateApplicationStatusById(id, updatedApplicationData);
      }

      // Ensure the inspection type is set correctly

      // Update local application data with new inspection data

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

  const onError = (error: unknown) => {
    console.log('HouseholdInspectionReport error:', error);
    Alert.alert('Error', 'Please check all required fields');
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

  // File upload handlers
  const handleDocumentUpload = async (
    field: keyof NonFumigationInspectionReportData,
    file: Upload,
  ) => {
    console.log('handleDocumentUpload called with field:', field);
    console.log('File to upload:', file);
    console.log('Application ID:', applicationData?.id);

    if (!file || !applicationData?.id) {
      console.log('Missing file or application ID');
      return;
    }

    showLoading();
    try {
      console.log('Calling fileUpload API...');
      const res = await fileUpload(applicationData.id, file);
      console.log('API response:', res);

      if (res && res[field]) {
        console.log('Processing response for field:', field);
        console.log('Response field data:', res[field]);
        const newDocs = res[field].map(({ name, id, url, label }) => ({
          name,
          id,
          url: url || '',
          label: label || '',
        })) as Document[];

        console.log('New docs:', newDocs);

        // Use type assertion to handle dynamic field access
        const fieldPath =
          `saleInspectionDetails.${field}` as Path<PesticidesNonFumigationInspectionReport>;
        const existingDocs = (watch(fieldPath) as Document[] | undefined) || [];
        console.log('Existing docs:', existingDocs);

        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc: Document, index: number, self: Document[]) =>
            index === self.findIndex((d: Document) => d.id === doc.id || d.name === doc.name),
        ) as Document[];

        console.log('Updated docs:', updatedDocs);
        console.log('Setting value for field path:', fieldPath);

        setValue(fieldPath, updatedDocs as Document[], { shouldValidate: true });

        console.log('File upload completed successfully');
      } else if (
        res &&
        res.data &&
        typeof res.data === 'object' &&
        res.data !== null &&
        field in res.data
      ) {
        // Try alternative response structure
        console.log('Processing response with data wrapper for field:', field);
        const dataObj = res.data as unknown as Record<string, unknown>;
        console.log('Response data field:', dataObj[field]);
        const fieldData = dataObj[field];
        const newDocs: Document[] = Array.isArray(fieldData)
          ? fieldData.map((item: unknown) => {
              const doc = item as { name?: string; id?: string; url?: string; label?: string };
              return {
                name: doc.name || '',
                id: doc.id || '',
                url: doc.url || '',
                label: doc.label || '',
              } as Document;
            })
          : [];

        console.log('New docs from data wrapper:', newDocs);

        const fieldPathAlt =
          `saleInspectionDetails.${field}` as Path<PesticidesNonFumigationInspectionReport>;
        const existingDocsAlt = (watch(fieldPathAlt) as Document[] | undefined) || [];
        const existingDocsArray = Array.isArray(existingDocsAlt) ? existingDocsAlt : [];
        const updatedDocsAlt = [...existingDocsArray, ...newDocs].filter(
          (doc: Document, index: number, self: Document[]) =>
            index === self.findIndex((d: Document) => d.id === doc.id || d.name === doc.name),
        ) as Document[];

        setValue(fieldPathAlt, updatedDocsAlt as Document[], { shouldValidate: true });

        console.log('File upload completed successfully with data wrapper');
      } else {
        console.log('No response data for field:', field);
        console.log('Full response:', res);
        console.log('Available response keys:', Object.keys(res || {}));
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload file');
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof NonFumigationInspectionReportData, fileName: string) => {
    console.log('handleRemove called with field:', field, 'fileName:', fileName);

    try {
      showLoading();

      // Use type assertion to handle dynamic field access
      const fieldPath =
        `saleInspectionDetails.${field}` as Path<PesticidesNonFumigationInspectionReport>;
      const docs = (watch(fieldPath) as Document[] | undefined) || [];
      console.log('Current docs for field:', docs);

      const docToRemove = docs.find((doc: Document) => doc.name === fileName);
      console.log('Document to remove:', docToRemove);

      if (docToRemove && applicationData.id) {
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            saleInspectionDetails: {
              ...applicationData.verificationData?.saleInspectionDetails,
              [field]: docs.filter((doc: Document) => doc.name !== fileName),
            },
          },
        };

        console.log('Calling deleteUploadFile...');
        await deleteUploadFile(
          docToRemove.url,
          applicationData.id,
          updatedApplicationData.application as unknown as ApplicationType,
        );

        const updatedDocs = docs.filter((doc: Document) => doc.name !== fileName);
        console.log('Updated docs after removal:', updatedDocs);

        setValue(fieldPath, updatedDocs, { shouldValidate: true });

        console.log('File removal completed successfully');
      } else {
        console.log('Document not found or missing application ID');
      }
    } catch (error) {
      console.error('Remove error:', error);
      Alert.alert('Error', 'Failed to remove file');
    } finally {
      hideLoading();
    }
  };

  const handleImageDelete = async (label: string, url: string) => {
    if (!url || !applicationData?.id) return;
    showLoading();
    try {
      const id = applicationData?.id;
      console.log('Deleting image with URL:', url, 'for label:', label);

      // Update the form state to remove the image
      // For gatherThePremises, always set to empty array
      if (label === 'gatherThePremises') {
        setValue('saleInspectionDetails.gatherThePremises', [] as Document[], {
          shouldValidate: true,
        });
      } else {
        setValue(
          `saleInspectionDetails.${label}` as Path<PesticidesNonFumigationInspectionReport>,
          undefined,
          { shouldValidate: true },
        );
      }

      // Update application data for API call - remove the specific field
      const updatedApplicationData = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            [label]: label === 'gatherThePremises' ? ([] as Document[]) : ({} as Document),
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

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
    }
  };

  const QuestionBlock: React.FC<{
    control: Control<PesticidesNonFumigationInspectionReport>;
    name: string;
    question: string;
  }> = ({ control, name, question }) => {
    return (
      <View style={styles.questionBlock}>
        <Text style={styles.questionText}>{question}</Text>
        <OLMSRadioGroup
          control={control}
          name={name as Path<PesticidesNonFumigationInspectionReport>}
          label=""
          trueLabelText="Yes"
          falseLabelText="No"
          errorMessage={getErrorMessage(name)}
        />
      </View>
    );
  };

  // Memoized Inspector Block component to prevent re-renders
  interface InspectorBlockProps {
    control: Control<PesticidesNonFumigationInspectionReport>;
    namePrefix: string;
    index: number;
    errors: FieldErrors<PesticidesNonFumigationInspectionReport>;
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
        name: `${namePrefix}.${index}.recommended` as Path<PesticidesNonFumigationInspectionReport>,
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
            name={
              `${namePrefix}.${index}.inspectorName` as Path<PesticidesNonFumigationInspectionReport>
            }
            label="Name of the Inspector"
            errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.inspectorName`)}
          />

          <OLMSInputField
            control={control}
            name={
              `${namePrefix}.${index}.inspectorDesignation` as Path<PesticidesNonFumigationInspectionReport>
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
            name={
              `${namePrefix}.${index}.recommended` as Path<PesticidesNonFumigationInspectionReport>
            }
            label=""
            trueLabelText="Recommended for issue of License"
            falseLabelText="If No, furnish the reason"
            errorMessage={getErrorMessageLocal(`${namePrefix}.${index}.recommended`)}
          />

          {recommendedValue === false && (
            <OLMSInputField
              control={control}
              name={
                `${namePrefix}.${index}.reason` as Path<PesticidesNonFumigationInspectionReport>
              }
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
    form: ReturnType<typeof useForm<PesticidesNonFumigationInspectionReport>>;
    namePrefix: string;
  }

  // eslint-disable-next-line react/prop-types
  const InspectionOfficer: React.FC<InspectionOfficerProps> = ({ form, namePrefix }) => {
    const { control } = form;
    const inspectionDetails = useWatch({
      control,
      name: namePrefix as Path<PesticidesNonFumigationInspectionReport>,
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

  InspectionOfficer.displayName = 'InspectionOfficer';

  // Operator dropdown options
  const operatorDropdown = getOperatorData();

  return (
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
              {/* Application Type */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>1. Whether the Application is for</Text>
                <OLMSSelectField
                  control={control}
                  name="saleInspectionDetails.applicationType"
                  label="Choose the application type"
                  data={[
                    { label: 'New', value: 'New' },
                    { label: 'Renewal', value: 'Renewal' },
                  ]}
                  errorMessage={getErrorMessage('saleInspectionDetails.applicationType')}
                />
              </View>

              {/* Operator Details */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {type === HouseHoldInspection.STOCK_AND_USE
                    ? '2. Details of the premises Inspected & operators'
                    : '2. Details of premises inspected'}
                </Text>
                <OLMSSelectField
                  control={control}
                  name="saleInspectionDetails.nameOfThePerson"
                  label={
                    type === HouseHoldInspection.STOCK_AND_USE
                      ? 'Name of the operator'
                      : 'Firm name'
                  }
                  data={operatorDropdown}
                  errorMessage={getErrorMessage('saleInspectionDetails.nameOfThePerson')}
                />
              </View>

              {/* Premises Address */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Premises Address</Text>
                <OLMSAddressField
                  control={control}
                  namePrefix="saleInspectionDetails.premisesAddress"
                  editable={false}
                />
              </View>

              {/* Storage Unit Address */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>3. Details of the storage unit</Text>
                <OLMSAddressField
                  control={control}
                  namePrefix="saleInspectionDetails.storageUnitAddress"
                  editable={false}
                />
              </View>

              {/* Inspection Questions */}
              <View style={styles.section}>
                <QuestionBlock
                  control={control}
                  name="saleInspectionDetails.isAgencyMaintainingStockRecords"
                  question="4. Whether the Agency has been maintaining stock Records or not"
                />

                <View style={styles.stockSection}>
                  <Text style={styles.sectionTitle}>
                    5. Stock position of Insecticides on the date of Inspection
                    <Text style={styles.required}>*</Text>
                  </Text>
                  <OLMSFertilizerUpload
                    control={control}
                    name="saleInspectionDetails.insecticideStockPositionOnInspectionDate"
                    label="insecticideStockPositionOnInspectionDate"
                    text="Stock position of Insecticides"
                    handleSelectFile={(upload: Upload) =>
                      handleDocumentUpload('insecticideStockPositionOnInspectionDate', upload)
                    }
                    handleRemoveFile={(name: string) =>
                      handleRemove('insecticideStockPositionOnInspectionDate', name)
                    }
                    errorMessage={
                      errors?.saleInspectionDetails?.insecticideStockPositionOnInspectionDate
                        ?.message
                    }
                  />
                  <Text style={styles.stockLabel}>
                    Stock position documents will be uploaded here
                  </Text>
                </View>

                {/* Only show these fields for STOCK_AND_USE type */}
                {type === HouseHoldInspection.STOCK_AND_USE && (
                  <>
                    <QuestionBlock
                      control={control}
                      name="saleInspectionDetails.technicalPerson"
                      question="6. Whether the technical person(s) obtained valid training certificate(s) for using insecticides in public places & House hold pest control?"
                    />

                    <QuestionBlock
                      control={control}
                      name="saleInspectionDetails.saftyApplication"
                      question="7. Whether the Safety and Application equipment's are available with the Pest Control Operator?"
                    />
                  </>
                )}

                <QuestionBlock
                  control={control}
                  name="saleInspectionDetails.isFirmSubmittingMonthlyActivityReports"
                  question={
                    type === HouseHoldInspection.STOCK_AND_USE
                      ? '8. Whether the firm is submitting regular monthly activity report and returns on stock/use of Insecticides?'
                      : '6. Whether the firm is submitting regular monthly activity report and returns on stock/use of Insecticides?'
                  }
                />

                {/* Premises Photo Upload */}
                <View style={styles.photoSection}>
                  <Text style={styles.sectionTitle}>
                    Gather the premises
                    <Text style={styles.required}>*</Text>
                  </Text>
                  <Text style={styles.photoLabel}>Upload Premises Photodd</Text>
                  {/* Photo upload component would go here */}
                  <OlmsFileUploader
                    title="Gather the premisesdd"
                    id={applicationData.id || ''}
                    name="saleInspectionDetails.gatherThePremises"
                    subTitle="passport size photo is preferrable"
                    description="Supported formats: .jpeg, .jpg, .png"
                    control={control}
                    onRemove={(url) => {
                      handleImageDelete('gatherThePremises', url);
                      setValue('saleInspectionDetails.gatherThePremises', [], {
                        shouldValidate: true,
                      });
                    }}
                    label="gatherThePremises"
                    errorMessage={errors?.saleInspectionDetails?.gatherThePremises?.message}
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
                title="Submit"
                onPress={handleSubmit(onSubmit, onError)}
                buttonSizeStyle={styles.buttonSize}
                buttonStyle={styles.primaryButtonStyle}
              />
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
    </SafeAreaView>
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
  stockSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  stockLabel: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    marginTop: 8,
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

export default HouseHoldInspectionReport;
