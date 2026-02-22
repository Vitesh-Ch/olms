import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { FertilizersWholesaleRequiredDocs } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface';
import { useFertilizers } from '../../../../composable/fertilizers';
import { LicenseType } from '../../../../home/ChecklistModal';
import PesticidesLicense from '../../../../pesticides/manufacturing/ManufacturingLicenseForm';
import StepOneScreen from './RenewalSteps/StepOne';
import StepTwoScreen from './RenewalSteps/StepTwo';
import StepFour from './RenewalSteps/StepFour';
import StepSix from './RenewalSteps/StepSix';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { theme } from '../../../../theme/core';
import ChallanStep from '../../../../shared/screens/ChallanStep';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import {
  FertilizersRenewalData,
  FertilizersWholesaleRenewalApplication,
  FertilizersWholesaleRenewalFormData,
  FertilizersWholesaleRenewalRequiredDocs,
} from '../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import RenewalForm from '../../RenewalForm';
import { FertilizersWholesaleApplication } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleFormData } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import StepThree from './RenewalSteps/StepThree';
import { FertilizerLicenseType } from '../../../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../../../shared/utilities/enum/type';
// import StepThree from './RenewalSteps/StepThree';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersWholesaleRenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function FertilizersWholesaleLicenseReneal(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizersWholesaleApplication>(
    {} as FertilizersWholesaleApplication,
  );
  const { updateWholesaleLicenseRenewal, getWholesaaleLicenseRenewal } = useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizersWholesaleRenewalForm'>>();
  const id = route.params?.id;

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.FERTILIZER_WHOLESALE;
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };

  // Helper function to map form data to renewal data structure
  const mapFormDataToRenewalData = (
    formData: FertilizersWholesaleFormData,
  ): FertilizersRenewalData => {
    return {
      applicantAddress: formData.applicantAddress,
      wholesaleLicenseType: formData.wholesaleLicenseType,
      businessDetails: formData.businessDetails,
      saleAddress: formData.saleAddress,
      storageAddress: formData.storageAddress,
      formODetails: formData.formODetails,
      formFDetails: formData.formFDetails,
      importedProducts: formData.importedProducts,
      formA2Details: formData.formA2Details,
      responsiblePerson: formData.responsiblePerson,
    };
  };

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        if (id) {
          showLoading();
          const result = await getWholesaaleLicenseRenewal(id);

          // Initialize renewalData if it doesn't exist
          if (!result.renewalData && result.formData) {
            result.renewalData = {
              renewalFormData: {
                applicantDetails: result.formData.applicantDetails,
                exsistingData: mapFormDataToRenewalData(result.formData),
                praposedData: {} as FertilizersRenewalData,
                challanDetails: result.formData.challanDetails || {},
                requiredDocsForWholesale: {} as FertilizersWholesaleRenewalRequiredDocs,
              },
            };
          }

          console.log('Fetched renewal License Data:', result);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (isMounted) hideLoading();
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <PesticidesLicense
      stepCount={6}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleWholesaleLicense = async (
          data: Partial<FertilizersWholesaleRenewalFormData>,
          requiredDocs?: FertilizersWholesaleRenewalRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedLicenseData: FertilizersWholesaleApplication = {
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
                challanDetails: {
                  ...application.renewalData?.renewalFormData?.challanDetails,
                  ...data.challanDetails,
                },
                requiredDocsForWholesale: {
                  ...application.renewalData?.renewalFormData?.requiredDocsForWholesale,
                  ...(requiredDocs ?? data.requiredDocsForWholesale ?? {} as FertilizersWholesaleRenewalRequiredDocs),
                },
              },
            },
          };

          try {
            showLoading();

            const response = await updateWholesaleLicenseRenewal(updatedLicenseData);
           
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'FertilizersWholesaleLicensePreview',
                    params: {
                      id: response.id,
                      referenceNo: response?.referenceNo,
                      navigationToScreen: 'FertilizersWholesaleLicensePreview',
                      title: 'Fertilizers Wholesale License',
                      licenseType: FertilizerLicenseType.WHOLESALE,
                      type: Type.RENEWAL,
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

        const fetchWholesaleLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getWholesaaleLicenseRenewal(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
                if (scrollViewRef.current) {
                  scrollToTop();
                }
              }
            }
          } catch (error) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: FertilizersWholesaleRenewalRequiredDocs) => {
          const formatDocuments = (docs?: { id?: string; name?: string; url?: string }[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                  id: doc?.id || '',
                  name: doc?.name || '',
                  url: doc?.url || '',
                }))
              : [];
          const requiredDocs = {
            requestLetter: formatDocuments(data?.requestLetter),
            memorandumOfIntimation: formatDocuments(data?.memorandumOfIntimation),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            formA2AndO: formatDocuments(data?.formA2AndO),
            gst: formatDocuments(data?.gst),
            detailsOfSamples: formatDocuments(data?.detailsOfSamples),
            productWise: formatDocuments(data?.productWise),
            nonConviction: formatDocuments(data?.nonConviction),
            intimationLetterToAllDAO  : formatDocuments(data?.intimationLetterToAllDAO),
            intimationLetterToSecretary : formatDocuments(data?.intimationLetterToSecretary),
            intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
            intimationLetterToSecretaryIntegratedNutrient: formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
            intimationLetterToDepartmentOfFertilizers : formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
            intimationLetterToCentralfertilizerQualityControl : formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
            advertisementInTwoLocal: formatDocuments(data?.advertisementInTwoLocal),
          };
          await handleWholesaleLicense(
            application?.renewalData?.renewalFormData || {},
            requiredDocs,
            true,
          );
        };

        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={style.helpTextContainer}>
                <Text style={style.helpText}>
                  Wholesale Marketing License Renewal Application Form
                </Text>
              </View>
              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOneScreen
                        nextStep={handleWholesaleLicense}
                        fertilizersData={application}
                        isMarketing={false}
                        licenseType={licenseType}
                      />
                    );
                  case 2:
                    return (
                      <StepTwoScreen
                        nextStep={handleWholesaleLicense}
                        formData={application}
                        prevStep={fetchWholesaleLicense}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        nextStep={handleWholesaleLicense}
                        application={application}
                        prevStep={fetchWholesaleLicense}
                      />
                    );
                  case 4:
                    return (
                      <StepFour
                        fertilizersData={application}
                        nextStep={handleWholesaleLicense}
                        prevStep={fetchWholesaleLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        nextStep={handleWholesaleLicense}
                        prevStep={fetchWholesaleLicense}
                        Application={application}
                        isFertilizerA2={true}
                      />
                    );
                  case 6:
                    return (
                      <StepSix
                        nextStep={handlePreview}
                        prevStep={fetchWholesaleLicense}
                        fertilizersApplication={application}
                      />
                    );
                }
              })()}
            </KeyboardAwareScrollView>
          </TouchableWithoutFeedback>
        );
      }}
    />
  );
}

const style = StyleSheet.create({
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

export default FertilizersWholesaleLicenseReneal;
