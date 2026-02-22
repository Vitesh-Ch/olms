import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { theme } from '../../theme/core';
import { LicenseType } from '../../home/ChecklistModal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useFertilizers } from '../../composable/fertilizers';
import { FertilizersWholesaleApplication } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import PesticidesLicense from '../../pesticides/manufacturing/ManufacturingLicenseForm';
import { FertilizersWholesaleFormData } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersWholesaleRequiredDocs } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface';
import StepOneScreen from '../manufacturing/a2License/steps/StepOneScreen';
import StepTwoScreen from './steps/StepTwo';
import StepThree from './steps/StepThree';
import ChallanStep from '../../shared/screens/ChallanStep';
import StepFour from './steps/StepFour';
import StepSix from './steps/StepSix';
import { Type } from '../../../shared/utilities/enum/type';
import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';
import PreviewStep from '../../shared/screens/PreviewStep';
import UploadedFormA1Preview from '../manufacturing/a2License/steps/UploadedFormA1Preview';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersWholesaleLicense'>,
  StackNavigationProp<RootStackParamList>
>;

function FertilizersWholesaleLicense(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizersWholesaleApplication>(
    {} as FertilizersWholesaleApplication,
  );
  const { updateFertilizerWholesaleLicense, getFertilizerWholesaleLicense } =
    useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizersWholesaleLicense'>>();
  const id = route.params?.id;

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.FERTILIZER_WHOLESALE;
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        if (id) {
          const result = await getFertilizerWholesaleLicense(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
            console.log('License fetched:', result);
          }
        }
      } catch (error) {
        console.error('Error:', error);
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
  }, [id]);

  return (
    <PesticidesLicense
      stepCount={8}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleWholesaleLicense = async (
          data: Partial<FertilizersWholesaleFormData>,
          requiredDocs?: FertilizersWholesaleRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedLicenseData: FertilizersWholesaleApplication = {
            ...application,
            formData: {
              ...application.formData,
              ...data,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application.formData.applicantAddress,
                ...data.applicantAddress,
              },
              businessDetails: {
                ...application.formData.businessDetails,
                ...data.businessDetails,
              },
              saleAddress: {
                ...application.formData.saleAddress,
                ...data.saleAddress,
              },
              storageAddress: data.storageAddress ?? application.formData.storageAddress,
              formODetails: data.formODetails ?? application.formData.formODetails,
              formFDetails: data.formFDetails ?? application.formData.formFDetails,
              importedProducts: data.importedProducts ?? application.formData.importedProducts,
              formA2Details: data.formA2Details ?? application.formData.formA2Details,
              responsiblePerson: data.responsiblePerson ?? application.formData.responsiblePerson,
              challanDetails: {
                ...application.formData.challanDetails,
                ...data.challanDetails,
              },
              requiredDocsForWholesale: {
                ...application.formData.requiredDocsForWholesale,
                ...(requiredDocs ?? {}),
              },
              wholesaleLicenseType: data.wholesaleLicenseType ?? application.formData.wholesaleLicenseType,
            },
          };
          try {
            showLoading();
            const response = await updateFertilizerWholesaleLicense(updatedLicenseData);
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
                      navigationToScreen: 'FertilizersWholesaleLicensePreview',
                      referenceID: response.referenceNo,
                      licenseType: FertilizerLicenseType.WHOLESALE,
                      type: Type.NEW,
                      title: 'Fertilizers Wholesale License',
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
              const result = await getFertilizerWholesaleLicense(application.id);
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

        const handlePreview = async (data: FertilizersWholesaleRequiredDocs, navigatePreview?: boolean) => {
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
            memorandomOfIntimation: formatDocuments(data?.memorandomOfIntimation),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            existingFormA2: formatDocuments(data?.existingFormA2),
            intimationLetterToAllDAO: formatDocuments(data?.intimationLetterToAllDAO),
            intimationLetterToSecretary: formatDocuments(data?.intimationLetterToSecretary),
            intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
            intimationLetterToSecretaryIntegratedNutrient: formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
            intimationLetterToDepartmentOfFertilizers: formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
            intimationLetterToCentralfertilizerQualityControl: formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
            AdvertisementInTwoLocal: formatDocuments(data?.AdvertisementInTwoLocal),
          };
          if(navigatePreview){
            await handleWholesaleLicense(application.formData, requiredDocs);
            return;
          }
          await handleWholesaleLicense(application.formData, requiredDocs, true);
        };

        // Memoized functions to prevent infinite re-renders
        const getPdfUrl = useCallback((application: FertilizersWholesaleApplication) => {
          return application.formData?.requiredDocsForWholesale?.memorandomOfIntimation?.[0]?.url;
        }, []);

        const buildNextPayload = useCallback(() => {
          return application?.formData?.requiredDocsForWholesale;
        }, [application?.formData?.requiredDocsForWholesale]);

        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={style.helpTextContainer}>
                <Text style={style.helpText}>Wholesale Marketing License Application Form</Text>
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
                        prevStep={fetchWholesaleLicense}
                        formData={application}
                        isFromLegacy={false}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        nextStep={handleWholesaleLicense}
                        prevStep={fetchWholesaleLicense}
                        application={application}
                        isLegacy={false}
                      />
                    )
                  case 4:
                    return (
                      <StepFour
                        nextStep={handleWholesaleLicense}
                        prevStep={fetchWholesaleLicense}
                        fertilizersApplication={application}
                      />
                    )
                  case 5:
                    return (
                      <ChallanStep
                        nextStep={(data) => handleWholesaleLicense(data as Partial<FertilizersWholesaleFormData>)}
                        prevStep={fetchWholesaleLicense}
                        Application={application}
                        isFertilizerA2={true}
                      />
                    );
                  case 6: 
                  return (
                    <PreviewStep
                      form='FORM-A1'
                      seedsApplication={application}
                      nextStep={() => handleWholesaleLicense(application.formData)}
                      prevStep={fetchWholesaleLicense}
                    />
                  );
                  case 7:
                    return (
                      <StepSix
                        nextStep={() =>handlePreview(application.formData.requiredDocsForWholesale, true)}
                        prevStep={fetchWholesaleLicense}
                        fertilizersApplication={application}
                      />
                    );
                    case 8:
                      return (
                        <UploadedFormA1Preview
                          formType='Form-A1'
                          application={application}
                          onPrevious={handlePrevious}
                          onNext={handlePreview}
                          getPdfUrl={getPdfUrl}
                          buildNextPayload={buildNextPayload}
                        />
                      ); 
                  default:
                    return <Text>Invalid step</Text>;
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

export default FertilizersWholesaleLicense;