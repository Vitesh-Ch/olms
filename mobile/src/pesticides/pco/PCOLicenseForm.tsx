import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { usePesticides } from '../../composable/pesticides';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { theme } from '../../theme/core';
import PesticidesLicense from '../manufacturing/ManufacturingLicenseForm';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { RequiredDocsForPesticidesFumigation } from '../../../shared/interfaces/pesticides/Fumigation/RequiredDocsForPesticidesFumigation';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { LicenseType } from '../../home/ChecklistModal';
import StepOne from '../../pesticides/pco/StepOne';
import StepSix from '../../pesticides/pco/StepSix';
import ChallanStep from '../../shared/screens/ChallanStep';
import PCOStepTwo from './StepTwoPCO';
import StepThree from './StepThree';
import StepFour from './StepFour';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesPCOLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PCOLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesFumigationApplication>(
    {} as PesticidesFumigationApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesPCOLicenseForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updatePCOApplication, getPCOApplication } = usePesticides();
 
  const fetchData = async () => {
    try {
      if (id) {
        const result = await getPCOApplication(id);
        if ( JSON.stringify(application) !== JSON.stringify(result)) {
          setApplication(result);
        }
      }
    } catch (error) {
      console.error('iOS: Error:', error);
    } finally {
      
        hideLoading();
      
    }
  };

  useEffect(() => {
    let isMounted = true;

    
    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <PesticidesLicense
      stepCount={6}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesPCOLicense = async (
          data: Partial<PesticidesFumigationFormData>,
          requiredDocuments?: RequiredDocsForPesticidesFumigation,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: PesticidesFumigationApplication = {
            ...application,
            formData: {
              ...application.formData,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application.formData?.applicantAddress,
                ...data.applicantAddress,
              },
              fumigationFirmDetails: {
                ...application.formData?.fumigationFirmDetails,
                ...data.fumigationFirmDetails,
              },
              premisesAddress: {
                ...application.formData?.premisesAddress,
                ...data.premisesAddress,
              },
              premisesDoc: {
                ...application.formData?.premisesDoc,
                ...data.premisesDoc,
              },
              operatorTrainingDetails:
                data.operatorTrainingDetails ?? application.formData?.operatorTrainingDetails ?? [],
              addressOfRegisteredOffice: {
                ...application.formData?.addressOfRegisteredOffice,
                ...data.addressOfRegisteredOffice,
              },
              addressOfPremises: {
                ...application.formData?.addressOfPremises,
                ...data.addressOfPremises,
              },
              approvalOfTechnicalExpertise: {
                ...application.formData?.approvalOfTechnicalExpertise,
                ...data.approvalOfTechnicalExpertise,
              },
              detailsOfDeclarationForm: {
                ...application.formData?.detailsOfDeclarationForm,
                ...data.detailsOfDeclarationForm,
              },
              restrictedInsecticidePosssession: {
                ...application.formData?.restrictedInsecticidePosssession,
                ...data.restrictedInsecticidePosssession,
              },
              safteyEpquipmemtDoc: {
                ...application.formData?.safteyEpquipmemtDoc,
                ...data.safteyEpquipmemtDoc,
              },
              insecticideDetails: {
                ...application.formData?.insecticideDetails,
                ...data.insecticideDetails,
              },
              challanDetails: {
                ...application.formData?.challanDetails,
                ...data.challanDetails,
              },
              requiredDocsForPesticidesFumigation: {
                // ...application.formData?.requiredDocsForPesticidesFumigation,
                // ...(data.requiredDocsForPesticidesFumigation || ({} as RequiredDocsForPesticidesFumigation)),
                 ...application.formData?.requiredDocsForPesticidesFumigation,
                                ...(requiredDocuments ?? data.requiredDocsForPesticidesFumigation ?? {}),
              },
              insecticidesRelevantInfo:
                data.insecticidesRelevantInfo ?? application.formData?.insecticidesRelevantInfo ?? '',
            },
          };

          try {
            showLoading();
            const response = await updatePCOApplication(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'PCOPesticidesPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'PCOPesticidesPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'PCO License',
                    },
                  },
                });
              }
            }
          } catch (error: unknown) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePrev = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getPCOApplication(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
              }
            }
          } catch (error: unknown) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: RequiredDocsForPesticidesFumigation) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                  id: doc?.id || '',
                  name: doc?.name || '',
                  url: doc?.url || '',
                  label: doc?.label || '',
                }))
              : [];

          const requiredDocsForPesticidesFumigation = {
            copyOfSSIM: formatDocuments(data?.copyOfSSIM),
            copyOfAffidavit: formatDocuments(data?.copyOfAffidavit),
            copyOfGST: formatDocuments(data?.copyOfGST),
            copyOfPANCard: formatDocuments(data?.copyOfPANCard),
            copyOfStoreRoomPlan: formatDocuments(data?.copyOfStoreRoomPlan),
            copyOfCertificateOfApproval: formatDocuments(data?.copyOfCertificateOfApproval),
            copyOfCertificateOfRecognition: formatDocuments(data?.copyOfCertificateOfRecognition),
            copyOfOwnerShip: formatDocuments(data?.copyOfOwnerShip),
            copyOfAcademics: formatDocuments(data?.copyOfAcademics),
            copyOfStatementShowStock: formatDocuments(data?.copyOfStatementShowStock),
            copyOfStatementEssentialFumigation: formatDocuments(
              data?.copyOfStatementEssentialFumigation,
            ),
            attestedCopiesOfRegistrationCertificates: formatDocuments(
              data?.attestedCopiesOfRegistrationCertificates,
            ),
            copiesOfPrincipalCertificates: formatDocuments(data?.copiesOfPrincipalCertificates),
            copyOfSignedStatementonLicense: formatDocuments(data?.copyOfSignedStatementonLicense),
            copyOfParticulars: formatDocuments(data?.copyOfParticulars),
            copyofDeclaration: formatDocuments(data?.copyofDeclaration),
          };

          await handlePesticidesPCOLicense(
            application.formData,
            requiredDocsForPesticidesFumigation,
            true,
          );
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>
                Commercial pest control operator fumigation license
              </Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOne
                      nextStep={handlePesticidesPCOLicense}
                      pesticidesData={application}
                      licenseType={LicenseType.PESTICIDE_COMMERCIAL_PCO_FUMIGATION}
                    />
                  );
                case 2:
                  return (
                    <PCOStepTwo
                      nextStep={handlePesticidesPCOLicense}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 3:
                  return (
                    <StepThree
                      nextStep={handlePesticidesPCOLicense}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 4:
                  return (
                    <StepFour
                      nextStep={handlePesticidesPCOLicense}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 5:
                  return (
                    <ChallanStep
                    key={application?.formData?.challanDetails?.paymentStatus}
                      nextStep={handlePesticidesPCOLicense}
                      prevStep={handlePrev}
                      Application={application}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 6:
                  return (
                    <StepSix
                      nextStep={handlePreview}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                default:
                  return <Text>There is no such step</Text>;
              }
            })()}
          </ScrollView>
        );
      }}
    />
  );
}

const pesticdesStyles = StyleSheet.create({
  helpTextContainer: {
    marginLeft: 30,
    marginTop: 20,
  },
  helpText: {
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_small,
  },
});

export default PCOLicenseForm;
