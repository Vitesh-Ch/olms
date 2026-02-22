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

import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { NonFumigationRequiredDocs } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationRequiredDocs.interface';
import StepOneScreen from '../steps/StepOneScreen';
import { LicenseType } from '../../home/ChecklistModal';
import StepTwoScreen from './StepTwoScreen';
import StepThreeScreen from './StepThreeScreen';
import StepFourScreen from './StepFourScreen';
import ChallanStep from '../../shared/screens/ChallanStep';
import StepSixScreen from './StepSixScreen';
import { Document } from '../../../shared/interfaces/document/document.interface';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesHouseholdForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesHouseholdForm(): React.JSX.Element {
  const [application, setApplication] = useState<NonFumigationApplication>(
    {} as NonFumigationApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesHouseholdForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { gethouseholdLicense, updateHouseholdlLicense } = usePesticides();

  const fetchData = async () => {
    try {
      if (id) {
        const result = await gethouseholdLicense(id);
        if ( JSON.stringify(application) !== JSON.stringify(result)) {
          setApplication(result);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    let isMounted = true;
    showLoading();
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <PesticidesLicense
      stepCount={6}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleHouseholdLicense = async (
          data: Partial<NonFumigationFormData>,
          requiredDocuments?: NonFumigationRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: NonFumigationApplication = {
            ...application,
            formData: {
              ...application.formData,
              ...data,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application.formData?.applicantAddress,
                ...data.applicantAddress,
              },
              nonFumigationFirmDetails: {
                ...application.formData?.nonFumigationFirmDetails,
                ...data.nonFumigationFirmDetails,
              },
              premisesAddress: {
                ...application.formData?.premisesAddress,
                ...data.premisesAddress,
              },
              nonFumigationPremisesDoc: {
                ...application.formData?.nonFumigationPremisesDoc,
                ...data.nonFumigationPremisesDoc,
              },
              nonFumigationoperatorTraningDetails:
                data.nonFumigationoperatorTraningDetails ??
                application.formData?.nonFumigationoperatorTraningDetails ??
                [],
              nonFumigationAddressOfPremises: {
                ...application.formData?.nonFumigationAddressOfPremises,
                ...data.nonFumigationAddressOfPremises,
              },
              safteyEpquipmemtDocument: {
                ...application.formData?.safteyEpquipmemtDocument,
                ...data.safteyEpquipmemtDocument,
              },
              nonFumigationInsecticideDetails:
                data.nonFumigationInsecticideDetails ??
                application.formData?.nonFumigationInsecticideDetails ??
                [],
              nonFumigationExistingStockParticulars: {
                ...application.formData?.nonFumigationExistingStockParticulars,
                ...data.nonFumigationExistingStockParticulars,
              },
              declarationDetailsnonFumigation: {
                ...application.formData?.declarationDetailsnonFumigation,
                ...data.declarationDetailsnonFumigation,
              },
              nonFumigationRequiredDocs: {
                ...application.formData?.nonFumigationRequiredDocs,
                ...(requiredDocuments ?? data.nonFumigationRequiredDocs ?? {}),
              },
              responsiblePerson:
                data.responsiblePerson ?? application.formData?.responsiblePerson ?? [],
              challanDetails: {
                ...application.formData.challanDetails,
                ...data.challanDetails,
              },
            },
          };
          // console.log('updatedFormData', updatedFormData);
          try {
            showLoading();
            const response = await updateHouseholdlLicense(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'HouseholdPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'HouseholdPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'Household License',
                    },
                  },
                });
              }
            }
          } catch (error) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: NonFumigationRequiredDocs) => {
          const formatDocuments = (docs? : Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
                label: doc?.label || '',
              }))
              : [];

          const formattedDocs: NonFumigationRequiredDocs = {
            ...application.formData?.nonFumigationRequiredDocs,
            ...data,
            certificateOfIncorporation: formatDocuments(data?.certificateOfIncorporation),
            Affidavit: formatDocuments(data?.Affidavit),
            copyOfGST: formatDocuments(data?.copyOfGST),
            panCard: formatDocuments(data?.panCard),
            trainingCertificate: formatDocuments(data?.trainingCertificate),
            leaseAgreement: formatDocuments(data?.leaseAgreement),
            personResponsibleAffidavit: formatDocuments(data?.personResponsibleAffidavit),
            existingStock: formatDocuments(data?.existingStock),
          };
          await handleHouseholdLicense(application.formData, formattedDocs, true);
        };

        const fetchPreviousStep = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await gethouseholdLicense(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
              }
            }
          } catch (error) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={styles.helpTextContainer}>
              <Text style={styles.helpText}>Pesticide Comercial PCO Non Fumigation Licence Application Form</Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      nextStep={handleHouseholdLicense}
                      pesticidesData={application}
                      isMarketing={false}
                      licenseType={LicenseType.pesticide_household}
                      isNotified={false}
                    />
                  );
                case 2:
                  return (
                    <StepTwoScreen
                      nextStep={handleHouseholdLicense}
                      prevStep={fetchPreviousStep}
                      pesticidesData={application}
                    />
                  );
                case 3:
                  return (
                    <StepThreeScreen
                      nextStep={handleHouseholdLicense}
                      prevStep={fetchPreviousStep}
                      formData={application}
                    />
                  );
                case 4:
                  return (
                    <StepFourScreen
                      nextStep={handleHouseholdLicense}
                      prevStep={fetchPreviousStep}
                      formData={application}
                    />
                  );
                case 5:
                  return (
                    <ChallanStep
                      key={application?.formData?.challanDetails?.paymentStatus}
                      Application={application}
                      nextStep={handleHouseholdLicense}
                      prevStep={fetchPreviousStep}
                      isSeed={false}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 6:
                  return (
                    <StepSixScreen
                      nextStep={handlePreview}
                      prevStep={fetchPreviousStep}
                      pesticidesData={application}
                    />
                  );
                default:
                  return <Text>Invalid step</Text>;
              }
            })()}
          </ScrollView>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  helpTextContainer: {
    marginLeft: 30,
    marginTop: 20,
  },
  helpText: {
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_x_small,
  },
});

export default PesticidesHouseholdForm;
