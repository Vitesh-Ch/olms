import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { PesticidesManufacturingInspectionReport } from '../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import { theme } from '../../../theme/core';
import {
  updateApplicationStatusById,
  findApplicationStatusById,
} from '../../../api/staff/staffInspections';
import VerificationModal from '../../../shared/modal/VerificationModal';
import { SeasonalInspection } from '../../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useSeasonalInspections } from '../../../composable/seasonalInspection';
import { ApplicationStageStatus } from '../../../../shared/utilities/enum/applicationStageStatus';
import { FormStatus } from '../../../../shared/utilities/enum/formStatus';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
// import { ArrowLeft } from 'lucide-react-native';
import ManufacturingInspectionStepOne from './steps/ManufacturingInspectionStepOne';
import ManufacturingInspectionStepTwo from './steps/ManufacturingInspectionStepTwo';
import ManufacturingInspectionStepThree from './steps/ManufacturingInspectionStepThree';
import ManufacturingInspectionStepFour from './steps/ManufacturingInspectionStepFour';
import ManufacturingInspectionStepFive from './steps/ManufacturingInspectionStepFive';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type ManufacturingInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'PesticidesInspection'
>;
type ManufacturingInspectionRouteProp = RouteProp<StaffStackParamList, 'PesticidesInspection'>;

// interface ManufacturingInspectionStepProps {
//   onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
//   onPrev: () => void;
//   applicationData: ApplicationStatus;
// }

interface RouteParams {
  id: string;
  type: string;
  isSeasonal?: boolean;
}

// Simple step navigation component without circle animations
interface SimpleStepNavigationProps {
  stepCount: number;
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
  applicationData: ApplicationStatus;
}

const SimpleStepNavigation: React.FC<SimpleStepNavigationProps> = ({
  stepCount,
  renderStep,
  applicationData,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const navigation = useNavigation<ManufacturingInspectionNavigationProp>();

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

export default function ManufacturingInspectionReport() {
  const navigation = useNavigation<ManufacturingInspectionNavigationProp>();
  const route = useRoute<ManufacturingInspectionRouteProp>();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { id, isSeasonal } = route.params as RouteParams;

  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus,
  );
  const [inspectionData, setInspectionData] = useState<
    Partial<PesticidesManufacturingInspectionReport>
  >({});
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  const [pendingFinalData, setPendingFinalData] =
    useState<Partial<PesticidesManufacturingInspectionReport> | null>(null);
  const [seasonalApplicationData, setSeasonalApplicationData] = useState<SeasonalInspection>(
    {} as SeasonalInspection,
  );
  const { submitSeasonalInspection, getSeasonalInspectionData } = useSeasonalInspections();

  console.log('applicationData', route.params.id);
  console.log('applicationData', applicationData?.applicant?.mobileNumber);

  const mapSeasonalInspectionToApplicationStatus = (
    seasonalData: SeasonalInspection,
  ): ApplicationStatus => {
    const inspectionData = seasonalData.inspectionData as PesticidesManufacturingInspectionReport;

    const formData: PesticidesFormulationsFormData = {
      applicantAddress: seasonalData.saleAddress || ({} as Address),
      firmDetails: {
        firmName: seasonalData.firmName || '',
        idNumber: '',
      },
      manufacturingAddress: seasonalData.saleAddress || ({} as Address),
      storageAddress: seasonalData.storageAddresses?.[0] || ({} as Address),
      additionalStockPointAddress: seasonalData.storageAddresses || [],
      cibrcDetails: [],
      snapShot: {} as Document,
      pdf: {} as Document,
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
      verificationData: inspectionData,
    };

    return applicationStatus;
  };
  // Fetch application data from API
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
          const mappedApplicationStatus = mapSeasonalInspectionToApplicationStatus(seasonalData);
          setApplicationData(mappedApplicationStatus);
          setSeasonalApplicationData(seasonalData);
        } else {
          // Fetch real application data from API
          const response = await findApplicationStatusById(route.params.id);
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
  }, [route.params?.id, isSeasonal]);

  const handleNextStep = async (data: Partial<PesticidesManufacturingInspectionReport>) => {
    try {
      showLoading();

      // Merge the new data with existing inspection data
      const updatedInspectionData = {
        ...inspectionData,
        ...data,
      };
      setInspectionData(updatedInspectionData);

      let response;

      if (isSeasonal && seasonalApplicationData) {
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...seasonalApplicationData.inspectionData,
            ...updatedInspectionData,
            saleInspectionDetails: {
              ...(seasonalApplicationData.inspectionData as PesticidesManufacturingInspectionReport)
                .saleInspectionDetails,
              ...updatedInspectionData.saleInspectionDetails,
            },
          } as PesticidesManufacturingInspectionReport,
        };

        response = await submitSeasonalInspection(id, seasonalInspection);
      } else {
        // Update local application data with new inspection data
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...data,
            saleInspectionDetails: {
              ...applicationData.verificationData?.saleInspectionDetails,
              ...data.saleInspectionDetails,
            },
          } as PesticidesManufacturingInspectionReport,
        };

        // Update local state
        setApplicationData(updatedApplicationData);

        // Call the API to update the inspection status
        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );
      }

      console.log('Step data saved successfully:', response);
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
  };

  const handleFinalSubmit = async (data: Partial<PesticidesManufacturingInspectionReport>) => {
    try {
      showLoading();

      const finalInspectionData = {
        ...inspectionData,
        ...data,
      };

      let response;

      if (isSeasonal && seasonalApplicationData) {
        // Build SeasonalInspection object
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: finalInspectionData as PesticidesManufacturingInspectionReport,
          status: FormStatus.COMPLETED,
          processedById: seasonalApplicationData.processedById,
          updatedTimestamp: new Date(),
        };

        console.log('Submitting seasonal Manufacturing inspection:', seasonalInspection);

        response = await submitSeasonalInspection(id, seasonalInspection);
        console.log('Seasonal Manufacturing inspection submitted:', response);
      } else {
        // Regular flow
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...data,
            saleInspectionDetails: {
              ...applicationData.verificationData?.saleInspectionDetails,
              ...data.saleInspectionDetails,
            },
          } as PesticidesManufacturingInspectionReport,
          status: ApplicationStageStatus.PENDING,
        };

        // Update local state
        setApplicationData(updatedApplicationData);

        // Call the API to update the inspection status to completed
        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );
      }

      console.log('Final inspection data saved successfully:', response);

      // Store the data and show verification modal
      setPendingFinalData(finalInspectionData);
      setIsVerificationModalVisible(true);
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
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
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            ...pendingFinalData.saleInspectionDetails,
          },
        } as PesticidesManufacturingInspectionReport,
      };

      const response = await updateApplicationStatusById(
        route.params?.id || '',
        finalApplicationData,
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

  const renderStep = (step: number, handleNext: () => void, handlePrevious: () => void) => {
    const stepProps = {
      onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => {
        handleNextStep(data);
        handleNext();
      },
      onPrev: handlePrevious,
      applicationData,
    };

    const finalStepProps = {
      onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => {
        handleFinalSubmit(data);
      },
      onPrev: handlePrevious,
      applicationData,
    };

    switch (step) {
      case 1:
        return <ManufacturingInspectionStepOne {...stepProps} />;
      case 2:
        return <ManufacturingInspectionStepTwo {...stepProps} />;
      case 3:
        return <ManufacturingInspectionStepThree {...stepProps} />;
      case 4:
        return <ManufacturingInspectionStepFour {...stepProps} />;
      case 5:
        return <ManufacturingInspectionStepFive {...finalStepProps} />;
      default:
        return <Text style={styles.errorText}>Invalid step</Text>;
    }
  };

  return (
    <>
      <SimpleStepNavigation
        stepCount={5}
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
      />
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
  backButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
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
