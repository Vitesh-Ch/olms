import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../../../routes/StaffStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ApplicationStatus } from '../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesBioPesticidesInspectionReport,
  PesticidesBioPesticidesReportData,
} from '../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import { theme } from '../../../theme/core';
import {
  updateApplicationStatusById,
  findApplicationStatusById,
} from '../../../api/staff/staffInspections';
import VerificationModal from '../../../shared/modal/VerificationModal';
// import { ArrowLeft } from 'lucide-react-native';
import { FormStatus } from '../../../../shared/utilities/enum/formStatus';
import { ApplicationStageStatus } from '../../../../shared/utilities/enum/applicationStageStatus';
import { SeasonalInspection } from '../../../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useSeasonalInspections } from '../../../composable/seasonalInspection';
import { BioPesticidesFormData } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { Applicant } from '../../../../shared/interfaces/applicant/Applicant.interface';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { IdType } from '../../../../shared/utilities/enum/idType';
import { Qualification } from '../../../../shared/interfaces/pesticides/qualification.interface';
import {
  BioPesticidesDetails,
  BotnicalBioPesticidesDetails,
  BaculovirusesDetails,
} from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesDetails.interface';
import { OtherStateLicense } from '../../../../shared/interfaces/pesticides/manufacturing/otherStateLicense.interface';
import { DeclarationDetails } from '../../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { BioPesticidesReqDocs } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface';
import BioPesticidesInspectionStep1 from './steps/BioPesticidesInspectionStep1';
import BioPesticidesInspectionStep2 from './steps/BioPesticidesInspectionStep2';
import BioPesticidesInspectionStep3 from './steps/BioPesticidesInspectionStep3';
import BioPesticidesInspectionStep4 from './steps/BioPesticidesInspectionStep4';
import BioPesticidesInspectionStep5 from './steps/BioPesticidesInspectionStep5';
import BioPesticidesInspectionStep6 from './steps/BioPesticidesInspectionStep6';
import BioPesticidesInspectionStep7 from './steps/BioPesticidesInspectionStep7';
import BioPesticidesInspectionStep8 from './steps/BioPesticidesInspectionStep8';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OTPModal from '../../../shared/modal/OTPModal';
import { Department } from '../../../../shared/utilities/enum/department';
import { Category } from '../../../../shared/utilities/enum/category';
import { Level } from '../../../../shared/utilities/enum/level';

type BioPesticideInspectionNavigationProp = StackNavigationProp<
  StaffStackParamList,
  'BioPesticidesInspection'
>;
type BioPesticideInspectionRouteProp = RouteProp<StaffStackParamList, 'BioPesticidesInspection'>;

// interface BioPesticideInspectionStepProps {
//   onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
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
  const navigation = useNavigation<BioPesticideInspectionNavigationProp>();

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

export default function BioPesticideInspectionReport() {
  const navigation = useNavigation<BioPesticideInspectionNavigationProp>();
  const route = useRoute<BioPesticideInspectionRouteProp>();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { id, isSeasonal } = route.params as RouteParams;

  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus,
  );
  const [inspectionData, setInspectionData] = useState<
    Partial<PesticidesBioPesticidesInspectionReport>
  >({});
  const [isVerificationModalVisible, setIsVerificationModalVisible] = useState<boolean>(false);
  const [pendingFinalData, setPendingFinalData] =
    useState<Partial<PesticidesBioPesticidesInspectionReport> | null>(null);
  const [seasonalApplicationData, setSeasonalApplicationData] = useState<SeasonalInspection>(
    {} as SeasonalInspection,
  );
  const { submitSeasonalInspection, getSeasonalInspectionData } = useSeasonalInspections();
  const [otpModal, setOtpModal] = useState(false);
  const [seasonalInspectionId, setSeasonalInspectionId] = useState<string>('');

  const mapSeasonalInspectionToApplicationStatus = (
    seasonalData: SeasonalInspection,
  ): ApplicationStatus => {
    const inspectionData = seasonalData.inspectionData as PesticidesBioPesticidesInspectionReport;

    const formData = {
      applicantDetails: {
        fullName: '',
        mobileNumber: '',
      } as Applicant,
      applicantAddress: seasonalData.saleAddress || ({} as Address),
      firmDetails: {
        idNumber: '',
        firmName: seasonalData.firmName || '',
        firmType: FirmType.PROPRIETORSHIP,
        idType: IdType.PROPRIETOR,
      },
      manufacturingAddress: seasonalData.saleAddress || ({} as Address),
      storageAddress: seasonalData.storageAddresses?.[0] || ({} as Address),
      additionalStockPointAddress: seasonalData.storageAddresses || [],
      cibrcDetails: [],
      applicantQualification: {} as Qualification,
      chemistQualification: [],
      responsiblePersonQualification: [],
      microbialBioPesticides: {} as BioPesticidesDetails,
      botanicalBioPesticides: {} as BotnicalBioPesticidesDetails,
      baculovirusesDetails: {} as BaculovirusesDetails,
      otherStateLicense: {} as OtherStateLicense,
      declarationDetails: {} as DeclarationDetails,
      challanDetails: {} as ChallanDetails,
      bioRequiredDocs: {} as BioPesticidesReqDocs,
      snapShot: {} as Document,
      pdf: {} as Document,
    } as BioPesticidesFormData;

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

    // Ensure verificationData has nameOfManufacturingUnit and address from seasonal data
    const verificationData: PesticidesBioPesticidesInspectionReport = {
      ...inspectionData,
      nameOfManufacturingUnit:
        inspectionData?.nameOfManufacturingUnit || seasonalData.firmName || '',
      address: inspectionData?.address || seasonalData.saleAddress || ({} as Address),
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
      verificationData: verificationData,
    };

    console.log('Mapped seasonal data for BioPesticides:', {
      firmName: seasonalData.firmName,
      saleAddress: seasonalData.saleAddress,
      verificationData: verificationData,
    });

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
          const seasonalData = await getSeasonalInspectionData(route.params.id);
          const mappedApplicationStatus = mapSeasonalInspectionToApplicationStatus(seasonalData);
          console.log('Fetching seasonal inspection with ID11:', id, mappedApplicationStatus);

          setApplicationData(mappedApplicationStatus);
          setSeasonalApplicationData(seasonalData);
        } else {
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

  // Helper function to deep merge saleInspectionDetails
  const deepMergeSaleInspectionDetails = (
    existingSaleDetails: Partial<PesticidesBioPesticidesReportData>,
    newSaleDetails: Partial<PesticidesBioPesticidesReportData>,
  ): Partial<PesticidesBioPesticidesReportData> => {
    return {
      ...existingSaleDetails,
      ...newSaleDetails,
      // Preserve arrays from both existing and new data
      inspectionsAndSampleDrawnParticulars: Array.isArray(
        newSaleDetails.inspectionsAndSampleDrawnParticulars,
      )
        ? newSaleDetails.inspectionsAndSampleDrawnParticulars
        : Array.isArray(existingSaleDetails.inspectionsAndSampleDrawnParticulars)
          ? existingSaleDetails.inspectionsAndSampleDrawnParticulars
          : [],
      getherPremises: Array.isArray(newSaleDetails.getherPremises)
        ? newSaleDetails.getherPremises
        : Array.isArray(existingSaleDetails.getherPremises)
          ? existingSaleDetails.getherPremises
          : [],
      inspectingOfficer: Array.isArray(newSaleDetails.inspectingOfficer)
        ? newSaleDetails.inspectingOfficer
        : Array.isArray(existingSaleDetails.inspectingOfficer)
          ? existingSaleDetails.inspectingOfficer
          : [],
      expertStaffConnected: Array.isArray(newSaleDetails.expertStaffConnected)
        ? newSaleDetails.expertStaffConnected
        : Array.isArray(existingSaleDetails.expertStaffConnected)
          ? existingSaleDetails.expertStaffConnected
          : [],
      responsiblePersonNominated: Array.isArray(newSaleDetails.responsiblePersonNominated)
        ? newSaleDetails.responsiblePersonNominated
        : Array.isArray(existingSaleDetails.responsiblePersonNominated)
          ? existingSaleDetails.responsiblePersonNominated
          : [],
      laboratoryEquipment: Array.isArray(newSaleDetails.laboratoryEquipment)
        ? newSaleDetails.laboratoryEquipment
        : Array.isArray(existingSaleDetails.laboratoryEquipment)
          ? existingSaleDetails.laboratoryEquipment
          : [],
      internalAnalysis: Array.isArray(newSaleDetails.internalAnalysis)
        ? newSaleDetails.internalAnalysis
        : Array.isArray(existingSaleDetails.internalAnalysis)
          ? existingSaleDetails.internalAnalysis
          : [],
      detailsOfInstalled: Array.isArray(newSaleDetails.detailsOfInstalled)
        ? newSaleDetails.detailsOfInstalled
        : Array.isArray(existingSaleDetails.detailsOfInstalled)
          ? existingSaleDetails.detailsOfInstalled
          : [],
      detailsOfMachinery: {
        ...(existingSaleDetails.detailsOfMachinery || {}),
        ...(newSaleDetails.detailsOfMachinery || {}),
        // Preserve array fields in detailsOfMachinery
        forBotanicalBiopesticides: Array.isArray(
          newSaleDetails.detailsOfMachinery?.forBotanicalBiopesticides,
        )
          ? newSaleDetails.detailsOfMachinery.forBotanicalBiopesticides
          : Array.isArray(existingSaleDetails.detailsOfMachinery?.forBotanicalBiopesticides)
            ? existingSaleDetails.detailsOfMachinery.forBotanicalBiopesticides
            : [],
        forMicrobialBiopesticides: Array.isArray(
          newSaleDetails.detailsOfMachinery?.forMicrobialBiopesticides,
        )
          ? newSaleDetails.detailsOfMachinery.forMicrobialBiopesticides
          : Array.isArray(existingSaleDetails.detailsOfMachinery?.forMicrobialBiopesticides)
            ? existingSaleDetails.detailsOfMachinery.forMicrobialBiopesticides
            : [],
        forBacculoViruses: Array.isArray(newSaleDetails.detailsOfMachinery?.forBacculoViruses)
          ? newSaleDetails.detailsOfMachinery.forBacculoViruses
          : Array.isArray(existingSaleDetails.detailsOfMachinery?.forBacculoViruses)
            ? existingSaleDetails.detailsOfMachinery.forBacculoViruses
            : [],
        forAnyOther: Array.isArray(newSaleDetails.detailsOfMachinery?.forAnyOther)
          ? newSaleDetails.detailsOfMachinery.forAnyOther
          : Array.isArray(existingSaleDetails.detailsOfMachinery?.forAnyOther)
            ? existingSaleDetails.detailsOfMachinery.forAnyOther
            : [],
      },
      quantityOfBioPesticides: (() => {
        const existing = existingSaleDetails.quantityOfBioPesticides;
        const newData = newSaleDetails.quantityOfBioPesticides;
        return {
          bioPesticidesFormulatedList: Array.isArray(newData?.bioPesticidesFormulatedList)
            ? newData.bioPesticidesFormulatedList
            : Array.isArray(existing?.bioPesticidesFormulatedList)
              ? existing.bioPesticidesFormulatedList
              : [],
          periodFrom: newData?.periodFrom ?? existing?.periodFrom ?? new Date(),
          periodTo: newData?.periodTo ?? existing?.periodTo ?? new Date(),
          isQuantity: newData?.isQuantity ?? existing?.isQuantity ?? false,
        };
      })(),
      sourceProcurementOfTGM: {
        ...(existingSaleDetails.sourceProcurementOfTGM || {}),
        ...(newSaleDetails.sourceProcurementOfTGM || {}),
      },
      // Preserve step 5-8 specific fields
      baculovirusesMinimumInfra:
        newSaleDetails.baculovirusesMinimumInfra ?? existingSaleDetails.baculovirusesMinimumInfra,
      botanicalBiopesticides:
        newSaleDetails.botanicalBiopesticides ?? existingSaleDetails.botanicalBiopesticides,
      microbialBiopesticides:
        newSaleDetails.microbialBiopesticides ?? existingSaleDetails.microbialBiopesticides,
    };
  };

  const handleNextStep = async (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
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
        // Deep merge saleInspectionDetails to preserve data from all steps
        const existingInspectionData =
          seasonalApplicationData.inspectionData as PesticidesBioPesticidesInspectionReport;
        const existingSaleDetails = (existingInspectionData?.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;
        const newSaleDetails = (updatedInspectionData.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;

        // Deep merge saleInspectionDetails to preserve all fields from previous steps
        const mergedSaleDetails = deepMergeSaleInspectionDetails(
          existingSaleDetails,
          newSaleDetails,
        );

        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...existingInspectionData,
            ...updatedInspectionData,
            saleInspectionDetails: mergedSaleDetails,
          } as PesticidesBioPesticidesInspectionReport,
        };

        console.log('handleNextStep - Merged saleInspectionDetails:', mergedSaleDetails);
        console.log('handleNextStep - Seasonal inspection to submit:', seasonalInspection);

        response = await submitSeasonalInspection(id, seasonalInspection);

        // Update seasonal application data with the response
        if (response && response.data) {
          const updatedSeasonalData = response.data as SeasonalInspection;
          setSeasonalApplicationData(updatedSeasonalData);

          // Also update applicationData to reflect the saved data
          const mappedApplicationStatus =
            mapSeasonalInspectionToApplicationStatus(updatedSeasonalData);
          setApplicationData(mappedApplicationStatus);

          console.log('handleNextStep - Updated seasonal data:', updatedSeasonalData);
          console.log('handleNextStep - Updated applicationData:', mappedApplicationStatus);
        } else {
          // If no response data, update with what we sent
          setSeasonalApplicationData(seasonalInspection);

          // Update applicationData with saved data so form repopulates when navigating back
          const existingVerificationData =
            applicationData.verificationData as PesticidesBioPesticidesInspectionReport;

          const updatedApplicationStatus: ApplicationStatus = {
            ...applicationData,
            verificationData: {
              ...existingVerificationData,
              ...updatedInspectionData,
              saleInspectionDetails: mergedSaleDetails as PesticidesBioPesticidesReportData,
            } as PesticidesBioPesticidesInspectionReport,
          };

          setApplicationData(updatedApplicationStatus);
          console.log(
            'handleNextStep - Updated applicationData with merged data:',
            updatedApplicationStatus,
          );
        }
      } else {
        // Update local application data with new inspection data
        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...updatedInspectionData,
          } as PesticidesBioPesticidesInspectionReport,
        };

        console.log(
          'handleNextStep - Updated verificationData:',
          updatedApplicationData.verificationData,
        );

        // Call the API to update the inspection status
        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );

        // Update local state with the response to ensure we have the latest saved data
        if (response && response.verificationData) {
          setApplicationData({
            ...updatedApplicationData,
            verificationData: response.verificationData as PesticidesBioPesticidesInspectionReport,
          });
          console.log('handleNextStep - Updated applicationData from API response:', response);
        } else {
          // Fallback: update with what we sent
          setApplicationData(updatedApplicationData);
        }
      }

      console.log('Step data saved successfully:', response);
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
  };

  const handleFinalSubmit = async (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    try {
      showLoading();

      const finalInspectionData = {
        ...inspectionData,
        ...data,
      };

      let response;

      if (isSeasonal && seasonalApplicationData) {
        // Deep merge saleInspectionDetails to preserve data from all 8 steps
        const existingInspectionData =
          seasonalApplicationData.inspectionData as PesticidesBioPesticidesInspectionReport;
        const existingSaleDetails = (existingInspectionData?.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;
        const newSaleDetails = (finalInspectionData.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;

        // Deep merge saleInspectionDetails to preserve all fields from all 8 steps
        const mergedSaleDetails = deepMergeSaleInspectionDetails(
          existingSaleDetails,
          newSaleDetails,
        );

        // Build SeasonalInspection object with merged data
        const seasonalInspection: SeasonalInspection = {
          ...seasonalApplicationData,
          inspectionData: {
            ...existingInspectionData,
            ...finalInspectionData,
            saleInspectionDetails: mergedSaleDetails,
          } as PesticidesBioPesticidesInspectionReport,
          status: FormStatus.PENDING,
          processedById: seasonalApplicationData.processedById,
          updatedTimestamp: new Date(),
        };

        console.log('Submitting seasonal BioPesticides inspection:', seasonalInspection);
        console.log('Merged saleInspectionDetails:', mergedSaleDetails);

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
      } else {
        // Regular flow - also need to merge saleInspectionDetails
        const existingVerificationData =
          applicationData.verificationData as PesticidesBioPesticidesInspectionReport;
        const existingSaleDetails = (existingVerificationData?.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;
        const newSaleDetails = (finalInspectionData.saleInspectionDetails ||
          {}) as Partial<PesticidesBioPesticidesReportData>;

        // Deep merge saleInspectionDetails
        const mergedSaleDetails = deepMergeSaleInspectionDetails(
          existingSaleDetails,
          newSaleDetails,
        );

        const updatedApplicationData = {
          ...applicationData,
          verificationData: {
            ...existingVerificationData,
            ...finalInspectionData,
            saleInspectionDetails: mergedSaleDetails,
          } as PesticidesBioPesticidesInspectionReport,
          status: ApplicationStageStatus.PENDING,
        };

        // Update local state
        setApplicationData(updatedApplicationData);

        // Call the API to update the inspection status to completed
        response = await updateApplicationStatusById(
          route.params?.id || '',
          updatedApplicationData,
        );
        console.log('Final inspection data saved successfully:', response);

        // Store the data and show verification modal
        setPendingFinalData({
          ...finalInspectionData,
          saleInspectionDetails: mergedSaleDetails as PesticidesBioPesticidesReportData,
        });
        setIsVerificationModalVisible(true);
      }
    } catch (error) {
      console.error('Error saving inspection data:', error);
      Alert.alert('Error', 'Failed to save inspection data');
    } finally {
      hideLoading();
    }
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
          ...pendingFinalData,
        } as PesticidesBioPesticidesInspectionReport,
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
      onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        handleNextStep(data);
        handleNext();
      },
      onPrev: handlePrevious,
      applicationData,
    };

    const finalStepProps = {
      onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
        handleFinalSubmit(data);
      },
      onPrev: handlePrevious,
      applicationData,
    };

    switch (step) {
      case 1:
        return <BioPesticidesInspectionStep1 {...stepProps} />;
      case 2:
        return <BioPesticidesInspectionStep2 {...stepProps} />;
      case 3:
        return <BioPesticidesInspectionStep3 {...stepProps} />;
      case 4:
        return <BioPesticidesInspectionStep4 {...stepProps} />;
      case 5:
        return <BioPesticidesInspectionStep5 {...stepProps} />;
      case 6:
        return <BioPesticidesInspectionStep6 {...stepProps} />;
      case 7:
        return <BioPesticidesInspectionStep7 {...stepProps} />;
      case 8:
        return <BioPesticidesInspectionStep8 {...finalStepProps} />;
      default:
        return <Text style={styles.errorText}>Invalid step</Text>;
    }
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
            category: Category.BIO_PESTICIDES,
            level: Level.STATE,
          });
        },
      },
    ]);
  };

  return (
    <>
      <SimpleStepNavigation
        stepCount={8}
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
