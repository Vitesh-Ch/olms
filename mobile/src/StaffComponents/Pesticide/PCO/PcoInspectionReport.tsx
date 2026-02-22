import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidePcoInspectionReport,
  PcoInspectionReportData,
} from '../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import { FormStatus } from '../../../../shared/utilities/enum/formStatus';
import { theme } from '../../../theme/core';
import {
  updateApplicationStatusById,
  findApplicationStatusById,
} from '../../../api/staff/staffInspections';
import VerificationModal from '../../../shared/modal/VerificationModal';
import PcoFumigationStepOne from './steps/PcoFumigationStepOne';
import PcoFumigationStepTwo from './steps/PcoFumigationStepTwo';
import { SeasonalInspection } from '../../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useSeasonalInspections } from '../../../composable/seasonalInspection';
import { ApplicationStageStatus } from '../../../../shared/utilities/enum/applicationStageStatus';
import { PesticidesFumigationFormData } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { FirmStatus } from '../../../../shared/interfaces/pesticides/Fumigation/FumigationFirmDetails';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OTPModal from '../../../shared/modal/OTPModal';
import { Department } from '../../../../shared/utilities/enum/department';
import { Category } from '../../../../shared/utilities/enum/category';
import { Level } from '../../../../shared/utilities/enum/level';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { TechnicalExpertise } from '../../../../shared/interfaces/pesticides/Fumigation/TechnicalExpertise';
import { DeclarationDetails } from '../../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import {
  InsecticideDetails,
  PesticideCategory,
} from '../../../../shared/interfaces/pesticides/Fumigation/InsecticideDetails';
import { RestrictedInsecticidePossession } from '../../../../shared/interfaces/pesticides/Fumigation/RestrictedInsecticidePossession';
import { RequiredDocsForPesticidesFumigation } from '../../../../shared/interfaces/pesticides/Fumigation/RequiredDocsForPesticidesFumigation';

type PcoInspectionNavigationProp = StackNavigationProp<StaffStackParamList, 'PcoInspection'>;
type PcoInspectionRouteProp = RouteProp<StaffStackParamList, 'PcoInspection'>;

// interface PcoInspectionStepProps {
//   onNext: (data: Partial<PesticidePcoInspectionReport>) => void;
//   onPrev: () => void;
//   applicationData: ApplicationStatus;
// }

// Simple step navigation component without circle animations
interface SimpleStepNavigationProps {
  stepCount: number;
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
  applicationData: ApplicationStatus;
}

interface RouteParams {
  id: string;
  type: string;
  isSeasonal?: boolean;
}

const SimpleStepNavigation: React.FC<SimpleStepNavigationProps> = ({
  stepCount,
  renderStep,
  applicationData,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const navigation = useNavigation<PcoInspectionNavigationProp>();

  const handleNext = () => {
    if (currentStep < stepCount) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleBack = () => {
    if (currentStep !== 1) {
      handlePrevious();
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <OLMSLogoHeader isGradient={true}>
        <View style={styles.headerContainer}>
          <View style={styles.backButtonContainer}>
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
            <Text style={styles.referenceNumber}>
              {applicationData.application?.referenceNo || 'N/A'}
            </Text>
          </Text>

          {/* <View style={styles.stepIndicator}>
            <Text style={styles.stepIndicatorText}>
              Step {currentStep} of {stepCount}
            </Text>
          </View> */}
        </View>

        <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
          {renderStep(currentStep, handleNext, handlePrevious)}
        </ScrollView>
      </OLMSLogoHeader>
    </SafeAreaView>
  );
};

export default function PcoInspectionReport() {
  const navigation = useNavigation<PcoInspectionNavigationProp>();
  const route = useRoute<PcoInspectionRouteProp>();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { id, isSeasonal } = route.params as RouteParams;
  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus,
  );
  const [inspectionData, setInspectionData] = useState<Partial<PesticidePcoInspectionReport>>({});
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [pendingFinalData, setPendingFinalData] =
    useState<Partial<PesticidePcoInspectionReport> | null>(null);
  const [seasonalApplicationData, setSeasonalApplicationData] = useState<SeasonalInspection>(
    {} as SeasonalInspection,
  );
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');
  const { submitSeasonalInspection, getSeasonalInspectionData } = useSeasonalInspections();
  console.log('applicationData', route.params.id);
  console.log('applicationData', applicationData?.applicant?.mobileNumber);

  const mapSeasonalInspectionToApplicationStatus = (
    seasonalData: SeasonalInspection,
  ): ApplicationStatus => {
    const inspectionData = seasonalData.inspectionData as PesticidePcoInspectionReport;

    const formData: PesticidesFumigationFormData = {
      applicantDetails: {
        fullName: '',
        mobileNumber: '',
        aadharNumber: '',
      },
      applicantAddress: seasonalData.saleAddress || ({} as Address),
      fumigationFirmDetails: {
        firmName: seasonalData.firmName || '',
        firmStatus: 'PROPRIETORSHIP' as FirmStatus,
      },
      premisesAddress: seasonalData.saleAddress || ({} as Address),
      addressOfPremises: seasonalData.saleAddress || ({} as Address),
      premisesDoc: { name: '', url: '' } as Document,
      operatorTrainingDetails: [],
      safteyEpquipmemtDoc: { name: '', url: '' } as Document,
      addressOfRegisteredOffice: seasonalData.saleAddress || ({} as Address),
      approvalOfTechnicalExpertise: {
        technicalExpertiseType: undefined,
      } as TechnicalExpertise,
      insecticidesRelevantInfo: '',
      detailsOfDeclarationForm: {
        name: '',
        fatherName: '',
        capacity: '',
        attestedBy: '',
      } as DeclarationDetails,
      challanDetails: {} as ChallanDetails,
      insecticideDetails: {
        pesticideCategory: PesticideCategory.METHYL_BROMIDE,
      } as InsecticideDetails,
      restrictedInsecticidePosssession: {
        quantityOfRestrictedInsecticide: '',
        copyOfStatementInsecticides: { name: '', url: '' } as Document,
      } as RestrictedInsecticidePossession,
      requiredDocsForPesticidesFumigation: {
        alpRegistrationCertificate: [],
        alpAccreditationCertificate: [],
        mbrRegistrationCertificate: [],
        mbrAccreditationCertificate: [],
        qualification: [],
        traningCertificate: [],
        rentalAgreement: [],
        sourceSupply: [],
        safetyEquipment: [],
        routeMap: [],
      } as RequiredDocsForPesticidesFumigation,
      snapShot: { name: '', url: '' } as Document,
      pdf: { name: '', url: '' } as Document,
    };

    // Create Application object
    const application = {
      id: seasonalData.licenseId || '',
      applicantId: '',
      formData: formData as PesticidesFumigationFormData,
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
        ...inspectionData,
        saleInspectionDetails: inspectionData?.saleInspectionDetails,
      } as PesticidePcoInspectionReport,
    };

    return applicationStatus;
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
            department: Department.PESTICIDES,
            category: Category.PCO,
            level: Level.STATE,
          });
        },
      },
    ]);
  };

  // Fetch application data from API
  // useEffect(() => {
  //   const fetchApplicationData = async () => {
  //     if (!route.params?.id) {
  //       Alert.alert('Error', 'Inspection ID is required');
  //       return;
  //     }

  //     try {
  //       showLoading();

  //       // Fetch real application data from API
  //       const response = await findApplicationStatusById(route.params.id);
  //       console.log('response', response?.verificationData);
  //       setApplicationData(response);
  //     } catch (error) {
  //       console.error('Error fetching application data:', error);
  //       Alert.alert('Error', 'Failed to load application data');
  //     } finally {
  //       hideLoading();
  //     }
  //   };

  //   fetchApplicationData();
  // }, [route.params?.id]);

  useEffect(() => {
    const fetchApplicationData = async () => {
      if (!route.params?.id) {
        Alert.alert('Error', 'Inspection ID is required');
        return;
      }

      try {
        showLoading();
        console.log('is seasonal', isSeasonal);

        if (isSeasonal) {
          console.log('Fetching seasonal inspection with ID:', id, isSeasonal);
          const seasonalData = await getSeasonalInspectionData(route.params.id);
          console.log('seasonalData', seasonalData);
          const mappedApplicationStatus = mapSeasonalInspectionToApplicationStatus(seasonalData);
          setApplicationData(mappedApplicationStatus);
          setSeasonalApplicationData(seasonalData);
          // Still fetch regular ApplicationStatus for UI consistency
        } else {
          const response = await findApplicationStatusById(route.params.id);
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
  }, [route.params?.id, isSeasonal]);

  // const handleNextStep = async (data: Partial<PesticidePcoInspectionReport>) => {
  //   try {
  //     showLoading();

  //     // Merge the new data with existing inspection data
  //     const updatedInspectionData = {
  //       ...inspectionData,
  //       ...data,
  //     };
  //     setInspectionData(updatedInspectionData);

  //     // Update local application data with new inspection data
  //     const updatedApplicationData = {
  //       ...applicationData,
  //       verificationData: {
  //         ...applicationData.verificationData,
  //         ...data,
  //         saleInspectionDetails: {
  //           ...applicationData.verificationData?.saleInspectionDetails,
  //           ...data.saleInspectionDetails,
  //         },
  //       } as PesticidePcoInspectionReport,
  //     };

  //     // Update local state
  //     setApplicationData(updatedApplicationData);

  //     // Call the API to update the inspection status
  //     const response = await updateApplicationStatusById(
  //       route.params?.id || '',
  //       updatedApplicationData,
  //     );

  //     console.log('Step data saved successfully:', response);
  //   } catch (error) {
  //     console.error('Error saving inspection data:', error);
  //     Alert.alert('Error', 'Failed to save inspection data');
  //   } finally {
  //     hideLoading();
  //   }
  // };

  // const handleFinalSubmit = async (data: Partial<PesticidePcoInspectionReport>) => {
  //   try {
  //     showLoading();

  //     const finalInspectionData = {
  //       ...inspectionData,
  //       ...data,
  //     };
  //     if(isSeasonal) {
  //       if (isSeasonal) {
  //         const seasonalInspection: SeasonalInspection = {
  //           ...seasonalApplicationData,
  //           inspectionData: {
  //             ...seasonalApplicationData.inspectionData,
  //             saleInspectionDetails: {
  //               ...(seasonalApplicationData.inspectionData as PesticidesNonFumigationInspectionReport)
  //                 .saleInspectionDetails,
  //               ...data.saleInspectionDetails,
  //             },
  //           },
  //         };

  //         console.log('seasonalInspection', seasonalInspection);

  //         // Call the API to update the inspection status
  //         response = await submitSeasonalInspection(id, seasonalInspection);
  //         console.log('response erererer', response);
  //       }
  //     } else {

  //     }

  //     // Update local application data with final inspection data
  //     const updatedApplicationData = {
  //       ...applicationData,
  //       verificationData: {
  //         ...applicationData.verificationData,
  //         ...data,
  //         saleInspectionDetails: {
  //           ...applicationData.verificationData?.saleInspectionDetails,
  //           ...data.saleInspectionDetails,
  //         },
  //       } as PesticidePcoInspectionReport,
  //     };

  //     // Update local state
  //     setApplicationData(updatedApplicationData);

  //     // Call the API to update the inspection status to completed
  //     const response = await updateApplicationStatusById(
  //       route.params?.id || '',
  //       updatedApplicationData,
  //     );

  //     console.log('Final inspection data saved successfully:', response);

  //     // Store the data and show verification modal
  //     setPendingFinalData(data);
  //     setIsVerificationModalVisible(true);
  //   } catch (error) {
  //     console.error('Error saving inspection data:', error);
  //     Alert.alert('Error', 'Failed to save inspection data');
  //   } finally {
  //     hideLoading();
  //   }
  // };
  const handleNextStep = async (data: Partial<PesticidePcoInspectionReport>) => {
    try {
      showLoading();

      // Properly merge inspectionData with new data, especially saleInspectionDetails
      const existingSaleDetails = (inspectionData?.saleInspectionDetails ||
        {}) as Partial<PcoInspectionReportData>;
      const newSaleDetails = (data?.saleInspectionDetails ||
        {}) as Partial<PcoInspectionReportData>;

      const updatedInspectionData: Partial<PesticidePcoInspectionReport> = {
        ...inspectionData,
        ...data,
        saleInspectionDetails: {
          ...existingSaleDetails,
          ...newSaleDetails,
          // Preserve siteAddress - ensure it's always an Address object
          siteAddress: (newSaleDetails.siteAddress ||
            existingSaleDetails.siteAddress || {
              doorNo: '',
              location: '',
              district: '',
              subDivision: '',
              mmc: '',
              vtc: '',
              state: '',
              pinCode: '',
            }) as Address,
          // Preserve arrays - handle both single Document and Document[] formats
          premisesPhoto: (() => {
            // Check newSaleDetails first (from current step)
            if (
              Array.isArray(newSaleDetails.premisesPhoto) &&
              newSaleDetails.premisesPhoto.length > 0
            ) {
              return newSaleDetails.premisesPhoto;
            }
            // Handle single Document object in newSaleDetails
            if (
              newSaleDetails.premisesPhoto &&
              typeof newSaleDetails.premisesPhoto === 'object' &&
              'url' in newSaleDetails.premisesPhoto &&
              !Array.isArray(newSaleDetails.premisesPhoto)
            ) {
              return [newSaleDetails.premisesPhoto as Document];
            }
            // Check existingSaleDetails (from previous steps)
            if (
              Array.isArray(existingSaleDetails.premisesPhoto) &&
              existingSaleDetails.premisesPhoto.length > 0
            ) {
              return existingSaleDetails.premisesPhoto;
            }
            // Handle single Document object in existingSaleDetails
            if (
              existingSaleDetails.premisesPhoto &&
              typeof existingSaleDetails.premisesPhoto === 'object' &&
              'url' in existingSaleDetails.premisesPhoto &&
              !Array.isArray(existingSaleDetails.premisesPhoto)
            ) {
              return [existingSaleDetails.premisesPhoto as Document];
            }
            return [];
          })(),
          inspectionDetails: Array.isArray(newSaleDetails.inspectionDetails)
            ? newSaleDetails.inspectionDetails
            : Array.isArray(existingSaleDetails.inspectionDetails)
              ? existingSaleDetails.inspectionDetails
              : [],
          // Preserve other arrays
          listofRegisters: Array.isArray(newSaleDetails.listofRegisters)
            ? newSaleDetails.listofRegisters
            : Array.isArray(existingSaleDetails.listofRegisters)
              ? existingSaleDetails.listofRegisters
              : [],
          fumigationAndSafetyEquipmentDoc: (() => {
            // Check newSaleDetails first (from current step)
            if (
              Array.isArray(newSaleDetails.fumigationAndSafetyEquipmentDoc) &&
              newSaleDetails.fumigationAndSafetyEquipmentDoc.length > 0
            ) {
              return newSaleDetails.fumigationAndSafetyEquipmentDoc;
            }
            // Handle single Document object in newSaleDetails
            if (
              newSaleDetails.fumigationAndSafetyEquipmentDoc &&
              typeof newSaleDetails.fumigationAndSafetyEquipmentDoc === 'object' &&
              'url' in newSaleDetails.fumigationAndSafetyEquipmentDoc &&
              !Array.isArray(newSaleDetails.fumigationAndSafetyEquipmentDoc)
            ) {
              return [newSaleDetails.fumigationAndSafetyEquipmentDoc as Document];
            }
            // Check existingSaleDetails (from previous steps)
            if (
              Array.isArray(existingSaleDetails.fumigationAndSafetyEquipmentDoc) &&
              existingSaleDetails.fumigationAndSafetyEquipmentDoc.length > 0
            ) {
              return existingSaleDetails.fumigationAndSafetyEquipmentDoc;
            }
            // Handle single Document object in existingSaleDetails
            if (
              existingSaleDetails.fumigationAndSafetyEquipmentDoc &&
              typeof existingSaleDetails.fumigationAndSafetyEquipmentDoc === 'object' &&
              'url' in existingSaleDetails.fumigationAndSafetyEquipmentDoc &&
              !Array.isArray(existingSaleDetails.fumigationAndSafetyEquipmentDoc)
            ) {
              return [existingSaleDetails.fumigationAndSafetyEquipmentDoc as Document];
            }
            return [];
          })(),
        } as PcoInspectionReportData,
      };
      setInspectionData(updatedInspectionData);

      console.log('handleNextStep - Step one data received:', data);
      console.log(
        'handleNextStep - premisesPhoto in data:',
        data?.saleInspectionDetails?.premisesPhoto,
      );
      console.log(
        'handleNextStep - premisesPhoto type:',
        typeof data?.saleInspectionDetails?.premisesPhoto,
        Array.isArray(data?.saleInspectionDetails?.premisesPhoto),
      );
      console.log(
        'handleNextStep - premisesPhoto in inspectionData:',
        inspectionData?.saleInspectionDetails?.premisesPhoto,
      );
      console.log('handleNextStep - Updated inspectionData:', updatedInspectionData);
      console.log(
        'handleNextStep - saleInspectionDetails:',
        updatedInspectionData.saleInspectionDetails,
      );
      console.log(
        'handleNextStep - Updated premisesPhoto:',
        updatedInspectionData.saleInspectionDetails?.premisesPhoto,
      );

      let response;

      if (isSeasonal && seasonalApplicationData) {
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...(seasonalApplicationData.inspectionData as PesticidePcoInspectionReport),
            ...updatedInspectionData,
            saleInspectionDetails: {
              ...(seasonalApplicationData.inspectionData as PesticidePcoInspectionReport)
                ?.saleInspectionDetails,
              ...updatedInspectionData.saleInspectionDetails,
            },
          } as PesticidePcoInspectionReport,
        };
        console.log('seasonalInspection', seasonalInspection);
        response = await submitSeasonalInspection(id, seasonalInspection);

        // Update seasonalApplicationData with saved data
        setSeasonalApplicationData(seasonalInspection);

        // Update applicationData with saved data so form repopulates when navigating back
        // Merge the saved inspection data into applicationData.verificationData
        const existingSaleDetails = (
          applicationData.verificationData as PesticidePcoInspectionReport
        )?.saleInspectionDetails;
        const newSaleDetails = updatedInspectionData.saleInspectionDetails;

        const updatedApplicationStatus: ApplicationStatus = {
          ...applicationData,
          verificationData: {
            ...(applicationData.verificationData as PesticidePcoInspectionReport),
            ...updatedInspectionData,
            saleInspectionDetails: {
              ...existingSaleDetails,
              ...newSaleDetails,
              // Ensure premisesPhoto is properly merged (preserve array if it exists)
              premisesPhoto: Array.isArray(newSaleDetails?.premisesPhoto)
                ? newSaleDetails.premisesPhoto
                : Array.isArray(existingSaleDetails?.premisesPhoto)
                  ? existingSaleDetails.premisesPhoto
                  : [],
            },
          } as PesticidePcoInspectionReport,
        };
        setApplicationData(updatedApplicationStatus);
      } else {
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...updatedInspectionData,
          } as PesticidePcoInspectionReport,
        };

        setApplicationData(updatedApplicationData);
        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );
      }

      console.log('Step saved:', response);
    } catch (error) {
      console.error('Error saving step:', error);
      Alert.alert('Error', 'Failed to save data');
    } finally {
      hideLoading();
    }
  };
  const handleFinalSubmit = async (data: Partial<PesticidePcoInspectionReport>) => {
    try {
      showLoading();

      // Properly merge inspectionData (from step one) with data (from step two)
      // Ensure saleInspectionDetails from both steps are merged correctly
      const existingSaleDetails = (inspectionData?.saleInspectionDetails ||
        {}) as Partial<PcoInspectionReportData>;
      const newSaleDetails = (data?.saleInspectionDetails ||
        {}) as Partial<PcoInspectionReportData>;

      const finalInspectionData: Partial<PesticidePcoInspectionReport> = {
        ...inspectionData,
        ...data,
        saleInspectionDetails: {
          ...existingSaleDetails,
          ...newSaleDetails,
          // Preserve siteAddress if it exists
          siteAddress: (newSaleDetails.siteAddress ||
            existingSaleDetails.siteAddress ||
            {}) as Address,
          // Preserve arrays like premisesPhoto and inspectionDetails - handle both single Document and Document[] formats
          premisesPhoto: (() => {
            // Check newSaleDetails first (from step two - should be empty, but check anyway)
            if (
              Array.isArray(newSaleDetails.premisesPhoto) &&
              newSaleDetails.premisesPhoto.length > 0
            ) {
              return newSaleDetails.premisesPhoto;
            }
            // Handle single Document object in newSaleDetails
            if (
              newSaleDetails.premisesPhoto &&
              typeof newSaleDetails.premisesPhoto === 'object' &&
              'url' in newSaleDetails.premisesPhoto &&
              !Array.isArray(newSaleDetails.premisesPhoto)
            ) {
              return [newSaleDetails.premisesPhoto as Document];
            }
            // Check existingSaleDetails (from step one - this should have the data)
            if (
              Array.isArray(existingSaleDetails.premisesPhoto) &&
              existingSaleDetails.premisesPhoto.length > 0
            ) {
              return existingSaleDetails.premisesPhoto;
            }
            // Handle single Document object in existingSaleDetails
            if (
              existingSaleDetails.premisesPhoto &&
              typeof existingSaleDetails.premisesPhoto === 'object' &&
              'url' in existingSaleDetails.premisesPhoto &&
              !Array.isArray(existingSaleDetails.premisesPhoto)
            ) {
              return [existingSaleDetails.premisesPhoto as Document];
            }
            return [];
          })(),
          inspectionDetails: Array.isArray(newSaleDetails.inspectionDetails)
            ? newSaleDetails.inspectionDetails
            : Array.isArray(existingSaleDetails.inspectionDetails)
              ? existingSaleDetails.inspectionDetails
              : [],
          // Preserve other arrays
          listofRegisters: Array.isArray(newSaleDetails.listofRegisters)
            ? newSaleDetails.listofRegisters
            : Array.isArray(existingSaleDetails.listofRegisters)
              ? existingSaleDetails.listofRegisters
              : [],
          fumigationAndSafetyEquipmentDoc: (() => {
            // Check newSaleDetails first (from step two - should be empty, but check anyway)
            if (
              Array.isArray(newSaleDetails.fumigationAndSafetyEquipmentDoc) &&
              newSaleDetails.fumigationAndSafetyEquipmentDoc.length > 0
            ) {
              return newSaleDetails.fumigationAndSafetyEquipmentDoc;
            }
            // Handle single Document object in newSaleDetails
            if (
              newSaleDetails.fumigationAndSafetyEquipmentDoc &&
              typeof newSaleDetails.fumigationAndSafetyEquipmentDoc === 'object' &&
              'url' in newSaleDetails.fumigationAndSafetyEquipmentDoc &&
              !Array.isArray(newSaleDetails.fumigationAndSafetyEquipmentDoc)
            ) {
              return [newSaleDetails.fumigationAndSafetyEquipmentDoc as Document];
            }
            // Check existingSaleDetails (from step one - this should have the data)
            if (
              Array.isArray(existingSaleDetails.fumigationAndSafetyEquipmentDoc) &&
              existingSaleDetails.fumigationAndSafetyEquipmentDoc.length > 0
            ) {
              return existingSaleDetails.fumigationAndSafetyEquipmentDoc;
            }
            // Handle single Document object in existingSaleDetails
            if (
              existingSaleDetails.fumigationAndSafetyEquipmentDoc &&
              typeof existingSaleDetails.fumigationAndSafetyEquipmentDoc === 'object' &&
              'url' in existingSaleDetails.fumigationAndSafetyEquipmentDoc &&
              !Array.isArray(existingSaleDetails.fumigationAndSafetyEquipmentDoc)
            ) {
              return [existingSaleDetails.fumigationAndSafetyEquipmentDoc as Document];
            }
            return [];
          })(),
        } as PcoInspectionReportData,
      };

      let response;

      if (isSeasonal && seasonalApplicationData) {
        // Build SeasonalInspection object with proper merging
        const existingInspectionData =
          seasonalApplicationData.inspectionData as PesticidePcoInspectionReport;
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...existingInspectionData,
            ...finalInspectionData,
            saleInspectionDetails: {
              ...(existingInspectionData?.saleInspectionDetails || {}),
              ...(finalInspectionData?.saleInspectionDetails || {}),
              // Preserve arrays - handle both single Document and Document[] formats
              premisesPhoto: (() => {
                const finalPhoto = finalInspectionData?.saleInspectionDetails?.premisesPhoto;
                const existingPhoto = existingInspectionData?.saleInspectionDetails?.premisesPhoto;

                // Check finalInspectionData first
                if (Array.isArray(finalPhoto) && finalPhoto.length > 0) {
                  return finalPhoto;
                }
                // Handle single Document object in finalInspectionData
                if (
                  finalPhoto &&
                  typeof finalPhoto === 'object' &&
                  'url' in finalPhoto &&
                  !Array.isArray(finalPhoto)
                ) {
                  return [finalPhoto as Document];
                }
                // Check existingInspectionData
                if (Array.isArray(existingPhoto) && existingPhoto.length > 0) {
                  return existingPhoto;
                }
                // Handle single Document object in existingInspectionData
                if (
                  existingPhoto &&
                  typeof existingPhoto === 'object' &&
                  'url' in existingPhoto &&
                  !Array.isArray(existingPhoto)
                ) {
                  return [existingPhoto as Document];
                }
                return [];
              })(),
              inspectionDetails: Array.isArray(
                finalInspectionData?.saleInspectionDetails?.inspectionDetails,
              )
                ? finalInspectionData.saleInspectionDetails.inspectionDetails
                : Array.isArray(existingInspectionData?.saleInspectionDetails?.inspectionDetails)
                  ? existingInspectionData.saleInspectionDetails.inspectionDetails
                  : [],
              // Preserve fumigationAndSafetyEquipmentDoc - handle both single Document and Document[] formats
              fumigationAndSafetyEquipmentDoc: (() => {
                const finalDoc =
                  finalInspectionData?.saleInspectionDetails?.fumigationAndSafetyEquipmentDoc;
                const existingDoc =
                  existingInspectionData?.saleInspectionDetails?.fumigationAndSafetyEquipmentDoc;

                // Check finalInspectionData first
                if (Array.isArray(finalDoc) && finalDoc.length > 0) {
                  return finalDoc;
                }
                // Handle single Document object in finalInspectionData
                if (
                  finalDoc &&
                  typeof finalDoc === 'object' &&
                  'url' in finalDoc &&
                  !Array.isArray(finalDoc)
                ) {
                  return [finalDoc as Document];
                }
                // Check existingInspectionData
                if (Array.isArray(existingDoc) && existingDoc.length > 0) {
                  return existingDoc;
                }
                // Handle single Document object in existingInspectionData
                if (
                  existingDoc &&
                  typeof existingDoc === 'object' &&
                  'url' in existingDoc &&
                  !Array.isArray(existingDoc)
                ) {
                  return [existingDoc as Document];
                }
                return [];
              })(),
            },
          } as PesticidePcoInspectionReport,
          status: FormStatus.PENDING,
          processedById: seasonalApplicationData.processedById,
          updatedTimestamp: new Date(),
        };

        console.log('Submitting seasonal PCO inspection:', seasonalInspection);
        console.log('Final inspectionData (step one):', inspectionData);
        console.log(
          'Final inspectionData premisesPhoto:',
          inspectionData?.saleInspectionDetails?.premisesPhoto,
        );
        console.log('Step two data:', data);
        console.log('Step two data premisesPhoto:', data?.saleInspectionDetails?.premisesPhoto);
        console.log('Merged finalInspectionData:', finalInspectionData);
        console.log('Merged saleInspectionDetails:', finalInspectionData.saleInspectionDetails);
        console.log(
          'Merged premisesPhoto:',
          finalInspectionData.saleInspectionDetails?.premisesPhoto,
        );
        console.log(
          'Seasonal inspection premisesPhoto:',
          (seasonalInspection.inspectionData as PesticidePcoInspectionReport)?.saleInspectionDetails
            ?.premisesPhoto,
        );
        console.log(
          'Seasonal inspection fumigationAndSafetyEquipmentDoc:',
          (seasonalInspection.inspectionData as PesticidePcoInspectionReport)?.saleInspectionDetails
            ?.fumigationAndSafetyEquipmentDoc,
        );

        response = await submitSeasonalInspection(id, seasonalInspection);
        if (response.success) {
          setSeasonalInspectionId(seasonalApplicationData.id);
          setOtpModal(true);
          console.log('Seasonal inspection submitted successfully:', response.data);
        } else {
          const errorMessage = response.error?.message || 'Failed to submit inspection report';
          console.error('Failed to submit seasonal inspection:', response.error);
          Alert.alert('Error', errorMessage);
        }
        console.log('Seasonal PCO inspection submitted:', response);
      } else {
        // Regular flow
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...finalInspectionData,
          } as PesticidePcoInspectionReport,
          status: ApplicationStageStatus.PENDING, // or appropriate status
        };

        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );
        setApplicationData(updatedApplicationData);
        setPendingFinalData(finalInspectionData);
        setIsVerificationModalVisible(true);
      }

      // Store pending data for OTP verification
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
  };
  // const handleVerificationSuccess = async () => {
  //   try {
  //     showLoading();

  //     if (!pendingFinalData) {
  //       Alert.alert('Error', 'No pending data to submit');
  //       return;
  //     }

  //     // Final submission after OTP verification
  //     const finalApplicationData = {
  //       ...applicationData,
  //       verificationData: {
  //         ...applicationData.verificationData,
  //         ...pendingFinalData,
  //         saleInspectionDetails: {
  //           ...applicationData.verificationData?.saleInspectionDetails,
  //           ...pendingFinalData.saleInspectionDetails,
  //         },
  //       } as PesticidePcoInspectionReport,
  //     };

  //     const response = await updateApplicationStatusById(
  //       route.params?.id || '',
  //       finalApplicationData,
  //     );

  //     console.log('Final inspection report submitted successfully:', response);

  //     // Close modal and navigate back
  //     setIsVerificationModalVisible(false);
  //     setPendingFinalData(null);
  //     navigation.goBack();
  //   } catch (error) {
  //     console.error('Error submitting final inspection report:', error);
  //     Alert.alert('Error', 'Failed to submit inspection report');
  //   } finally {
  //     hideLoading();
  //   }
  // };

  const handleVerificationClose = () => {
    setIsVerificationModalVisible(false);
    setPendingFinalData(null);
  };

  const renderStep = (step: number, handleNext: () => void, handlePrevious: () => void) => {
    const stepProps = {
      onNext: (data: Partial<PesticidePcoInspectionReport>) => {
        handleNextStep(data);
        handleNext();
      },
      onPrev: handlePrevious,
      applicationData,
    };

    const finalStepProps = {
      onNext: (data: Partial<PesticidePcoInspectionReport>) => {
        handleFinalSubmit(data);
      },
      onPrev: handlePrevious,
      applicationData,
    };

    switch (step) {
      case 1:
        return <PcoFumigationStepOne {...stepProps} />;
      case 2:
        return <PcoFumigationStepTwo {...finalStepProps} />;
      default:
        return <Text style={styles.errorText}>Invalid step</Text>;
    }
  };

  return (
    <>
      <SimpleStepNavigation
        stepCount={2}
        renderStep={renderStep}
        applicationData={applicationData}
      />

      <VerificationModal
        visible={isVerificationModalVisible}
        onClose={handleVerificationClose}
        onCloseNavigation={() => navigation.goBack()}
        mobileNumber={applicationData?.applicant?.mobileNumber || ''}
        applicationId={applicationData?.id || ''}
        isAmendment={false}
        isInspectionReport={true}
        referenceNo={applicationData.application?.referenceNo}
        isSeasonal={isSeasonal}
        seasonalInspectionId={isSeasonal ? seasonalApplicationData?.id : undefined}
      />
      {otpModal && seasonalInspectionId && (
        <OTPModal
          onClose={() => setOtpModal(false)}
          otpModal={otpModal}
          number={''}
          applicationId={undefined}
          onConfirmation={() => handleConfirmation()}
          isSeasonal={true}
          isInspectionReport={false}
          seasonalInspectionId={seasonalInspectionId}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backIcon: {
    marginRight: 8,
  },
  backText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
  },
  title: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  referenceNumber: {
    fontWeight: 'bold',
  },
  stepIndicator: {
    marginBottom: 20,
  },
  stepIndicatorText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: '500',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepContainer: {
    flex: 1,
    paddingVertical: 20,
  },
  stepTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 32,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    gap: 16,
  },
  primaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
  },
  primaryButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  secondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
  },
  secondaryButtonStyle: {
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  errorText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_error_red,
    textAlign: 'center',
    marginTop: 50,
  },
});
