import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import SomethingWentWrong from '../../../shared/components/SomethingWentWrong';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import OLMSButton from '../../../shared/components/OLMSButton';
import VerificationModal from '../../../shared/modal/VerificationModal';
import InspectionHeaderWrapper from '../../helpers/InspectionHeaderWrapper';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerWholesaleInspectionReport } from '../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { submitWholesaleInspectionReport, submitGodownReport, findApplicationStatusById } from '../../../api/staff/staffInspections';
import { Type } from '../../../../shared/utilities/enum/type';
import { Address } from '../../../../shared/interfaces/address/address.interface';

// Step components
import StaffWholesaleStepOne from './step-forms/StaffWholesaleStepOne';
import StaffWholesaleStepTwo from './step-forms/StaffWholesaleStepTwo';
import StaffGodownInspection from './step-forms/StaffGodownInspection';
// import StaffInspectionReportForm from './step-forms/StaffInspectionReportForm'; // Commented to mirror web (no explicit Step 4 UI)

type WholesaleRoute = RouteProp<StaffStackParamList, 'WholesaleInspection'>;

export default function WholesaleInspectionFlow() {
  const route = useRoute<WholesaleRoute>();
  const { id } = route.params || {};

  const [applicationData, setApplicationData] = useState<ApplicationStatus | undefined>();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasSetInitialStep = useRef(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      const data = await findApplicationStatusById(id);
      setApplicationData(data);
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!applicationData || hasSetInitialStep.current) return;
    const report = applicationData.verificationData as Partial<FertilizerWholesaleInspectionReport>;
    const initial = report?.address ? 1 : 3; // parity with web wholesale    setCurrentStep(initial);
    hasSetInitialStep.current = true;
  }, [applicationData]);

  const getNextValidStep = (step: number): number => {
    const report = applicationData?.verificationData as Partial<FertilizerWholesaleInspectionReport>;
    if (step === 2 && report?.address && !report?.godownInspectionDetails) {
      return 3;
    }
    return Math.min(step + 1, 3);
  };

  const areAddressesEqual = (a: Address | undefined, b: Address | undefined): boolean => {
    if (!a && !b) return true;
    if (!a || !b) return false;
    const keys: (keyof Address)[] = ['doorNo', 'location', 'vtc', 'mmc', 'district', 'subDivision', 'pinCode', 'coordinates'];
    return keys.every((k) => a[k] === b[k]);
  };

  const handleNext = async (data: Partial<FertilizerWholesaleInspectionReport>, type: 'wholesale' | 'godown' = 'wholesale') => {
    if (!applicationData) return;

    // Deep merge saleInspectionDetails arrays by index
    const prevVer = (applicationData.verificationData as FertilizerWholesaleInspectionReport) || ({} as FertilizerWholesaleInspectionReport);
    const prevSale = (prevVer?.saleInspectionDetails || {}) as any;
    const incomingSale = (data as any)?.saleInspectionDetails || {};
    const mergeArrayByIndex = (prevArr?: any[], nextArr?: any[]) => {
      const p = Array.isArray(prevArr) ? prevArr : [];
      const n = Array.isArray(nextArr) ? nextArr : [];
      const len = Math.max(p.length, n.length);
      const out: any[] = [];
      for (let i = 0; i < len; i++) out[i] = { ...(p[i] || {}), ...(n[i] || {}) };
      return out;
    };
    const mergedSale = {
      ...prevSale,
      ...incomingSale,
      samplesInspection: mergeArrayByIndex(prevSale?.samplesInspection, incomingSale?.samplesInspection),
      // Wholesale parity: merge stocksDetainedSeized; retail-specific keys removed
      stocksDetainedSeized: mergeArrayByIndex(prevSale?.stocksDetainedSeized, incomingSale?.stocksDetainedSeized),
    };

    const updatedData: ApplicationStatus = {
      ...applicationData,
      verificationData: {
        ...prevVer,
        ...(data as any),
        saleInspectionDetails: mergedSale,
        godownInspectionDetails: (data as any)?.godownInspectionDetails ?? prevVer?.godownInspectionDetails,
      } as FertilizerWholesaleInspectionReport,
    };

    if (type === 'wholesale') {
      const res = await submitWholesaleInspectionReport(updatedData);
      if (res?.isSigned === true) {
        // RENEWAL short-circuit parity (web): open OTP if address equal or no godown details
        if (applicationData.application?.applicationForm?.type === Type.RENEWAL && currentStep === 2) {
          const report = updatedData.verificationData as FertilizerWholesaleInspectionReport;
          const manuAddr = report?.address;
          const firstGodownAddr = report?.godownInspectionDetails?.[0]?.address as Address | undefined;
          if (areAddressesEqual(manuAddr, firstGodownAddr) || !report?.godownInspectionDetails?.length) {
            setIsModalOpen(true);
            return;
          }
          setCurrentStep(3);
          setApplicationData(updatedData);
          return;
        }
        const next = getNextValidStep(currentStep);
        const finalStep = applicationData.application?.applicationForm?.type === Type.NEW ? next + 1 : next;
        setCurrentStep(finalStep);
        setApplicationData(updatedData);
      }
      return;
    }

    if (type === 'godown') {
      const godownDetails = (updatedData.verificationData as FertilizerWholesaleInspectionReport)?.godownInspectionDetails;
      if (!updatedData.id || !godownDetails) return;
      const res = await submitGodownReport(updatedData.id, godownDetails);
      if (res?.isSigned === true) {
        setIsModalOpen(true);
      }
      return;
    }
  };
  const navigation = useNavigation<any>();
  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
  }, [currentStep]);

  // Handle navigation to inspection dashboard after verification completion
  const handleNavigateToDashboard = useCallback(() => {
    setIsModalOpen(false);
    navigation.replace('InspectionDashboard');
  }, [navigation]);

  const handlePrevious = () => {
    if (currentStep === 4) {
      const report = applicationData?.verificationData as Partial<FertilizerWholesaleInspectionReport>;
      if (!report?.godownInspectionDetails) {
        setCurrentStep(2);
        return;
      }
    }
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const renderStep = useMemo(() => {
    if (!applicationData) return null;
    switch (currentStep) {
      case 1:
        return (
          <StaffWholesaleStepOne 
            applicationData={applicationData} 
            onNext={(d) => handleNext(d, 'wholesale')} 
          />
        );
      case 2:
        return (
          <StaffWholesaleStepTwo
            applicationData={applicationData}
            onNext={(d) => handleNext(d, 'wholesale')}
            onPrevious={handlePrevious}
          />
        );
      case 3:
        return (
          <StaffGodownInspection
            applicationData={applicationData}
            onNext={(data) => handleNext(data as Partial<FertilizerWholesaleInspectionReport>, 'godown')}
            onPrevious={handlePrevious}
            inspectionData={applicationData.verificationData as FertilizerWholesaleInspectionReport}
          />
        );
      // case 4:
      //   return (
      //     <StaffInspectionReportForm
      //       onNext={() => handleNext(applicationData.verificationData as Partial<FertilizerWholesaleInspectionReport>, 'godown')}
      //       onPrevious={handlePrevious}
      //       type={'wholesale'}
      //       applicationId={applicationData?.id || ''}
      //     />
      //   );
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
});
