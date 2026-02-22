import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import StaffManufacturingStepOne from './step-forms/StaffManufacturingStepOne';
import StaffManufacturingStepTwo from './step-forms/StaffManufacturingStepTwo';
import StaffEquipmentForm from './equipment-forms/StaffEquipmentForm';
import StaffGodownForm from './godown/StaffGodownForm';
import VerificationModal from '../../../shared/modal/VerificationModal';
import { Type } from '../../../../shared/utilities/enum/type';
import { Application } from '../../../../shared/interfaces/application/Application.interface';
import InspectionHeaderWrapper from '../../helpers/InspectionHeaderWrapper';
import { useFertilizerInspection } from '../../../composable/fertilizerInspection';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { showErrorToast } from '../../../shared/utilities/toasts';
import SomethingWentWrong from '../../../shared/components/SomethingWentWrong';

// Import the three specialized components for complex categories
import StaffBioFertilizersEquipmentForm from './equipment-forms/StaffBioFertilizersEquipmentForm';
import StaffNonEdibleEquipmentForm from './equipment-forms/StaffNonEdibleEquipmentForm';
import StaffOrganicFertilizersEquipmentForm from './equipment-forms/StaffOrganicFertilizersEquipmentForm';

// Component mapping for specialized components (only the 3 complex ones)
// Using human-readable names to match web version exactly
const specificationComponentMap: Record<string, React.FC<{
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}>> = {
  'Bio Fertilizers': StaffBioFertilizersEquipmentForm,
  'Non Edible De-oiled Cake Fertilizer': StaffNonEdibleEquipmentForm,
  'Organic Fertilizers': StaffOrganicFertilizersEquipmentForm,
};

type FertilizerInspectionRoute = RouteProp<StaffStackParamList, 'FertilizerInspection'>;

export default function FertilizerInspectionFlow() {
  const route = useRoute<FertilizerInspectionRoute>();
  const navigation = useNavigation<any>();
  const { id } = route.params || {};

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Create a ref that can trigger the modal
  const modalTriggerRef = useRef<(() => void) | null>(() => {
    setIsModalOpen(true);
  });

  // Pass the modalTriggerRef to the hook
  const {
    applicationData,
    loading,
    currentStep,
    equipmentIndex,
    equipmentCategories,
    fetchApplicationData,
    handleNextStep,
    handlePreviousStep,
    handleEquipmentPrevious,
    getNextValidStep,
    areAddressesEqual,
  } = useFertilizerInspection(modalTriggerRef);
  
  // Set the ref with our modal opening function AFTER currentStep is available
  useEffect(() => {
    modalTriggerRef.current = () => {
      setIsModalOpen(true);
    };
  }, [currentStep]);

  const { showLoading, hideLoading } = useLoadingSpinner();

  // Fetch application data on component mount
  useEffect(() => {
    if (id) {
      fetchApplicationData(id).catch((error) => {
        console.error('Failed to fetch application data:', error);
        showErrorToast('Failed to load application data');
      });
    }
  }, [id, fetchApplicationData]);


  // Show/hide loading spinner based on API loading state
  useEffect(() => {
    if (loading) {
      showLoading();
    } else {
      hideLoading();
    }
  }, [loading, showLoading, hideLoading]);

  // Debug logging for application data
  useEffect(() => {
    if (applicationData) {
    }
  }, [applicationData, currentStep, equipmentCategories, equipmentIndex]);

  const handleInspectionComplete = useCallback(async (data: Partial<FertilizerFandA2InspectionReport>) => {
    // For final completion, use the final step type
    await handleNextStep(data, { type: 'final' });
  }, [handleNextStep]);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
  }, [currentStep]);

  // Handle navigation to inspection dashboard after verification completion
  const handleNavigateToDashboard = useCallback(() => {
    setIsModalOpen(false);
    navigation.replace('InspectionDashboard');
  }, [navigation]);

  // Use the functions from the hook directly - no duplicate declarations needed

  const renderStep = useMemo(() => {
    if (!applicationData) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading application data...</Text>
        </View>
      );
    }
    
    
    switch (currentStep) {
      case 1:
        return (
          <StaffManufacturingStepOne 
            applicationData={applicationData} 
            onNext={(data) => handleNextStep(data, { type: 'manufacturing' })} 
          />
        );
      case 2:
        return (
          <StaffManufacturingStepTwo
            applicationData={applicationData}
            onNext={(data) => handleNextStep(data, { type: 'manufacturing' })}
            onPrevious={handlePreviousStep}
          />
        );
      case 3: {
        const currentCategory = equipmentCategories[equipmentIndex];
        
        if (!currentCategory) {
          return (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading next step...</Text>
            </View>
          );
        }
        
        // Check if this is a specification component category
        if (currentCategory in specificationComponentMap) {
          const Component = specificationComponentMap[currentCategory];
          return (
            <Component
              applicationData={applicationData}
              onNext={(data) => handleNextStep(data, { type: 'equipment' })}
              onPrevious={handleEquipmentPrevious}
            />
          );
        }
        
        // Fallback to default equipment form for other categories
        return (
          <StaffEquipmentForm
            applicationData={applicationData}
            onNext={(data) => handleNextStep(data, { type: 'equipment' })}
            category={currentCategory}
          />
        );
      }
      case 4:
        // EXACT WEB LOGIC: Only render godown form if godown inspection details exist
        if (applicationData?.verificationData &&
            (applicationData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails &&
            Array.isArray((applicationData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails)) {
          return (
            <StaffGodownForm
              applicationData={applicationData}
              onNext={(data) => handleNextStep(data, { type: 'godown' })}
              onPrevious={handlePreviousStep}
            />
          );
        }
      
      default:
        return (
          <SomethingWentWrong />
        );
    }
  }, [applicationData, currentStep, equipmentCategories, equipmentIndex, handleNextStep, handlePreviousStep, handleEquipmentPrevious, handleInspectionComplete, getNextValidStep]);

  return (
    <InspectionHeaderWrapper>
      {renderStep} 
      <VerificationModal
        visible={isModalOpen}
        onClose={handleModalClose}
        onCloseNavigation={handleNavigateToDashboard}
        mobileNumber={''}
        applicationId={applicationData?.id || ''}
        isInspectionReport={true} // Add flag to indicate this is an inspection report
      />
    </InspectionHeaderWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 },
  title: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  subTitle: {
    marginTop: 4,
    color: theme.colors.olms_primary_black,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
  },
  prevBtn: { marginTop: 12 },
});



