import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useFertilizers } from '../../../../composable/fertilizers';
import PesticidesLicense from '../../../../pesticides/manufacturing/ManufacturingLicenseForm';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { theme } from '../../../../theme/core';
import {
  FertilizersRetailRenewalApplication,
  FertilizersRetailRenewalFormData,
  FertilizersRetailRenewalRequiredDocs,
} from '../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import StepSix from './steps/StepSix';
import ChallanStep from '../../../../shared/screens/ChallanStep';
import StepOneScreen from './steps/StepOne';
import { LicenseType } from '../../../../home/ChecklistModal';
import StepTwoScreen from './steps/StepTwo';
import { FertilizersRenewalData } from '../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import { FertilizersRetailFormData } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import StepThree from './steps/StepThree';
import RetailStepFour from './steps/RetailStepFour';
import { FertilizerType } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerLicenseType } from '../../../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../../../shared/utilities/enum/type';


type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersRetailRenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function FertilizersRetailLicenseRenewalForm(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizerRetailApplication>(
    {} as FertilizerRetailApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizersRetailRenewalForm'>>();
  const licenseType = LicenseType.FERTILIZER_RETAIL_RENEWAL;
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getRetailLicenseRenewal, updateRetailLicenseRenewal } = useFertilizers();
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const mapFormDataToRenewalData = (
    formData: FertilizersRetailFormData,
  ): FertilizersRenewalData => {
    return {
      applicantAddress: formData?.applicantAddress,
      retailLicenseType: formData?.retailLicenseType,
      businessDetails: formData?.businessDetails,
      saleAddress: formData?.saleAddress,
      storageAddress: formData?.storageAddress,
      formODetails: formData?.formODetails,
      formFDetails: formData?.formFDetails,
      importedProducts: formData?.importedProducts,
      formA2Details: formData?.formA2Details,
      responsiblePerson: formData?.responsiblePerson,
    };
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        if (id) {
          showLoading();
          const result = await getRetailLicenseRenewal(id);
          if (!result.renewalData && result.formData) {
            result.renewalData = {
              renewalFormData: {
                applicantDetails: result.formData.applicantDetails,
                exsistingData: mapFormDataToRenewalData(result.formData),
                praposedData: {} as FertilizersRenewalData,
                challanDetails: result.formData.challanDetails || {},
                requiredDocsForRetailRenewal: {} as FertilizersRetailRenewalRequiredDocs,
              },
            };
          }
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
          }
        }
      } catch (error) {
        console.error('iOS: Error:', error);
      } finally {
        if (isMounted) {
          hideLoading();
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <PesticidesLicense
      stepCount={6}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleFertilizersRetail = async (
          data: Partial<FertilizersRetailRenewalFormData>,
          requiredDocuments?: FertilizersRetailRenewalRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: FertilizerRetailApplication = {
            ...application,
            renewalData: {
              ...application.renewalData,
              renewalFormData: {
                ...application.renewalData?.renewalFormData,
                applicantDetails:
                  application.renewalData?.renewalFormData?.applicantDetails || ({} as Applicant),
                exsistingData: application.renewalData?.renewalFormData?.exsistingData,
                praposedData: {
                  ...application.renewalData?.renewalFormData?.praposedData,
                  ...data.praposedData,
                },
                requiredDocsForRetailRenewal: {
                  ...application.renewalData?.renewalFormData?.requiredDocsForRetailRenewal,
                  ...(data.requiredDocsForRetailRenewal ||
                    ({} as FertilizersRetailRenewalRequiredDocs)),
                },
              },
              challanDetails: {
                ...application.renewalData?.challanDetails,
              },
            },
          };
          try {
            showLoading();
            const response = await updateRetailLicenseRenewal(updatedFormData);
            if (response.id) {
              setApplication(response);
              console.log('Response:', JSON.stringify(response, null, 2));

              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'FertilizersRetailRenewalPreview',
                    params: {
                      id: response.id,
                      navigationToScreen: 'FertilizersRetailRenewalPreview',
                      referenceID: response.referenceNo,
                      licenseType: FertilizerLicenseType.RETAIL,
                      type: Type.RENEWAL,
                      title: 'Fertilizers Retail Renewal License',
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

        const fetchManufactureLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getRetailLicenseRenewal(application.id);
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

        const handlePreview = async (data: FertilizersRetailRenewalRequiredDocs) => {
          const formatDocuments = (docs?: { id?: string; name?: string; url?: string }[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
              }))
              : [];

          const requiredDocuments = {
            requestLetter: formatDocuments(data?.requestLetter),
            memorandumOfIntimation: formatDocuments(data?.memorandumOfIntimation),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            educationQualification: formatDocuments(data?.educationQualification),
            formA2AndO: formatDocuments(data?.formA2AndO),
            challan: formatDocuments(data?.challan),
            additionalDocuments: formatDocuments(data?.additionalDocuments),
            detailsOfSamples: formatDocuments(data?.detailsOfSamples),
            productWise: formatDocuments(data?.productWise),
            nonConviction: formatDocuments(data?.nonConviction),
            copyOfExistingFormA2: formatDocuments(data?.copyOfExistingFormA2),
            intimationLetterToAllDAO: formatDocuments(data?.intimationLetterToAllDAO),
            intimationLetterToSecretary: formatDocuments(data?.intimationLetterToSecretary),
            intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
            intimationLetterToSecretaryIntegratedNutrient: formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
            intimationLetterToDepartmentOfFertilizers: formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
            intimationLetterToCentralfertilizerQualityControl: formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
            advertisementInTwoLocal: formatDocuments(data?.advertisementInTwoLocal)
          };

          await handleFertilizersRetail(application?.formData, requiredDocuments, true);
        };

        return (
          <ScrollView>
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>Retail License Renewal Application Form</Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      fertilizersData={application}
                      nextStep={handleFertilizersRetail}
                      isMarketing={false}
                      licenseType={licenseType}
                    />
                  );
                case 2:
                  return (
                    <StepTwoScreen
                      fertilizersData={application}
                      nextStep={handleFertilizersRetail}
                      prevStep={fetchManufactureLicense}
                    />
                  );
                case 3:
                  return (
                    <StepThree
                      application={application}
                      nextStep={handleFertilizersRetail}
                      prevStep={fetchManufactureLicense}
                    />
                  );
                case 4:
                  return (
                    <RetailStepFour
                      fertilizersData={application}
                      nextStep={handleFertilizersRetail}
                      prevStep={fetchManufactureLicense}
                    />
                  );
                case 5:
                  return (
                    <ChallanStep
                      Application={application}
                      nextStep={handleFertilizersRetail}
                      prevStep={fetchManufactureLicense}
                      isFertilizerA2={true}
                      isSeed={true}
                    />
                  );
                case 6:
                  return (
                    <StepSix
                      nextStep={handlePreview}
                      prevStep={fetchManufactureLicense}
                      fertilizersData={application}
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

export default FertilizersRetailLicenseRenewalForm;
