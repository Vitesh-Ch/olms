import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import SomethingWentWrong from '../../../shared/components/SomethingWentWrong';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import OLMSButton from '../../../shared/components/OLMSButton';
import VerificationModal from '../../../shared/modal/VerificationModal';
import InspectionHeaderWrapper from '../../helpers/InspectionHeaderWrapper';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerRetailInspectionReport } from '../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import StaffRetailStepOne from './step-forms/StaffRetailStepOne';
import StaffRetailStepTwo from './step-forms/StaffRetailStepTwo';
import StaffGodownForm from '../manufacturing/godown/StaffGodownForm';
import { findApplicationStatusById, submitRetailInspectionReport, submitGodownReport } from '../../../api/staff/staffInspections';
import { Type } from '../../../../shared/utilities/enum/type';

type RetailRoute = RouteProp<StaffStackParamList, 'RetailInspection'>;

export default function RetailInspectionFlow() {
  const route = useRoute<RetailRoute>();
  const navigation = useNavigation<any>();
  const { id } = route.params || {};

  const [applicationData, setApplicationData] = useState<ApplicationStatus | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const hasSetInitialStep = useRef(false);
 

  // Fetch application data (mock or real API)
  useEffect(() => {
    try {
       const fetchData = async () =>{
         const data = await findApplicationStatusById(id);
         setApplicationData(data);
       }
         // EXACT WEB LOGIC: Set initial step based on data
       fetchData();
       } catch (error) {
         console.error('Error fetching application data:', error);
         throw error;
       }
     
       
    
  }, [id]);

  // EXACT WEB LOGIC: Set initial step based on verificationData
  useEffect(() => {
    if (applicationData && !hasSetInitialStep.current) {
      const report = applicationData.verificationData as Partial<FertilizerRetailInspectionReport>;
      
      // EXACT WEB LOGIC: If address exists, start at step 1, otherwise start at step 3 (godown)
      // This matches web's logic: const initialStep = reportData.address ? 1 : 3;
      const initial = report?.address ? 1 : 3;
      setCurrentStep(initial);
      hasSetInitialStep.current = true;
    }
  }, [applicationData]);

  // EXACT WEB LOGIC: Step navigation logic
  const getNextValidStep = (step: number): number => {
    const report = applicationData?.verificationData as Partial<FertilizerRetailInspectionReport>;
    // Special case - if on step 2, have address, but no godown details, go to step 3
    if (step === 2 && report?.address && !report?.godownInspectionDetails) {
      return 3;
    }
    // Max step is 3 (no explicit step 4 screen in web)
    return Math.min(step + 1, 3);
  };

  // EXACT WEB LOGIC: Address comparison function
  const areAddressesEqual = (addr1: any, addr2: any): boolean => {
    if (!addr1 && !addr2) return true;
    if (!addr1 || !addr2) return false;
    return (['doorNo', 'location', 'vtc', 'mmc', 'subDivision', 'district', 'state', 'pinCode', 'coordinates'] as (keyof any)[])
      .every(key => addr1[key] === addr2[key]);
  };

  // EXACT WEB LOGIC: Handle next step with proper API integration
  const handleNext = async (data: Partial<FertilizerRetailInspectionReport>, type: 'retail' | 'godown' = 'retail') => {
    if (!applicationData) return;

    try {
      // Create updated data object (don't update state yet - follow web's pessimistic pattern)
      const prevVer = (applicationData.verificationData as FertilizerRetailInspectionReport) || ({} as FertilizerRetailInspectionReport);
      const prevSale = (prevVer?.saleInspectionDetails || {}) as any;
      const incomingSale = (data as any)?.saleInspectionDetails || {};

      // Deep merge helper for array-of-objects by index (preserve existing rows unless overwritten)
      const mergeArrayByIndex = (prevArr?: any[], nextArr?: any[]) => {
        const p = Array.isArray(prevArr) ? prevArr : [];
        const n = Array.isArray(nextArr) ? nextArr : [];
        const len = Math.max(p.length, n.length);
        const out: any[] = [];
        for (let i = 0; i < len; i++) {
          out[i] = { ...(p[i] || {}), ...(n[i] || {}) };
        }
        return out;
      };

      const mergedSale = {
        ...prevSale,
        ...incomingSale,
        samplesInspection: mergeArrayByIndex(prevSale?.samplesInspection, incomingSale?.samplesInspection),
        groundAndEPOsBalance: mergeArrayByIndex(prevSale?.groundAndEPOsBalance, incomingSale?.groundAndEPOsBalance),
        stockSeizedFCO1985: mergeArrayByIndex(prevSale?.stockSeizedFCO1985, incomingSale?.stockSeizedFCO1985),
      };

      const updatedData: ApplicationStatus = {
        ...applicationData,
        verificationData: {
          ...prevVer,
          ...(data as any),
          saleInspectionDetails: mergedSale,
          godownInspectionDetails: (data as any)?.godownInspectionDetails ?? prevVer?.godownInspectionDetails,
        } as FertilizerRetailInspectionReport,
      };

      let response: any;

      if (type === 'retail') {
        // EXACT WEB LOGIC: Use retail route for steps 1 & 2
        response = await submitRetailInspectionReport(updatedData);
        
        if (response?.isSigned === true) {
          // EXACT WEB LOGIC: Handle step progression after successful retail submission
          const reportData = applicationData.verificationData as FertilizerRetailInspectionReport;
          
          // EXACT WEB LOGIC: Special case for renewal applications on step 2
          if (applicationData.application?.applicationForm?.type === Type.RENEWAL && currentStep === 2) {
            if (areAddressesEqual(reportData?.address, reportData?.godownInspectionDetails?.[0]?.address) ||
                !reportData?.godownInspectionDetails?.length) {
              // Addresses are equal or no godown needed - show OTP modal directly
              setIsModalOpen(true);
              return;
            }
            // Addresses are different - go to godown step (step 3)
            setCurrentStep(3);
            setApplicationData(updatedData);
            return;
          }
          
          // EXACT WEB LOGIC: Normal step progression
          const nextStep = getNextValidStep(currentStep);
          // No step 4 in mobile; keep within 1-3
          setCurrentStep(nextStep);
          setApplicationData(updatedData);
        }
      }
       else if (type === 'godown') {
        // EXACT WEB LOGIC: Use godown route for step 3
        const godownDetails = (updatedData.verificationData as FertilizerRetailInspectionReport).godownInspectionDetails;
        if (!updatedData.id || !godownDetails) return;
        
        response = await submitGodownReport(updatedData.id, godownDetails);
        
        if (response?.isSigned === true) {
          // EXACT WEB LOGIC: Handle godown completion - show OTP modal
          setIsModalOpen(true);
        }
      }
    } catch (error) {
      console.error('Error in handleNext:', error);
      throw error;
    }
  };

  // Handle previous step (web parity)
  const handlePrevious = () => {
    const report = applicationData?.verificationData as Partial<FertilizerRetailInspectionReport>;
    if (currentStep === 3 && !report?.godownInspectionDetails) {
      setCurrentStep(2);
      return;
    }
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
  }, [currentStep]);

  // Handle navigation to inspection dashboard after verification completion
  const handleNavigateToDashboard = useCallback(() => {
    setIsModalOpen(false);
    navigation.replace('InspectionDashboard');
  }, [navigation]);

  // EXACT WEB LOGIC: Render step with proper type handling
  const renderStep = useMemo(() => {
    if (!applicationData) return null;
    switch (currentStep) {
      case 1:
        return (
          <StaffRetailStepOne applicationData={applicationData} onNext={(d) => handleNext(d, 'retail')} />
        );
      case 2:
        return (
          <StaffRetailStepTwo applicationData={applicationData} onNext={(d) => handleNext(d, 'retail')} onPrevious={handlePrevious} />
        );
      case 3:
        return (
          <StaffGodownForm
            applicationData={applicationData}
            onNext={(data) => handleNext(data as any, 'godown')}
            onPrevious={handlePrevious}
          />
        );
      default:
        return (
          <SomethingWentWrong />
        );
    }
  }, [applicationData, currentStep]);

  return (
    <InspectionHeaderWrapper>
      {renderStep}
      <VerificationModal
        visible={isModalOpen}
        onClose={handleModalClose}
        onCloseNavigation={handleNavigateToDashboard}
        mobileNumber={''}
        applicationId={applicationData?.id || ''}
        isInspectionReport={true} 
      />
    </InspectionHeaderWrapper>
  );
}

const styles = StyleSheet.create({
  placeholder: { 
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  placeholderText: {
    fontSize: 18,
    color: '#2F4859',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  prevBtn: {
    backgroundColor: '#4BBA5C',
    paddingHorizontal: 32,
    paddingVertical: 12,
  },
});


