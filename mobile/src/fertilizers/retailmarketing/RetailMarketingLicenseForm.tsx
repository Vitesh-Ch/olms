import React, { useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { FertilizerRetailApplication } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { useFertilizers } from '../../composable/fertilizers';
import PesticidesLicense from '../../pesticides/manufacturing/ManufacturingLicenseForm';
import { FertilizersRetailFormData } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersRetailRequiredDocs } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import ChallanStep from '../../shared/screens/ChallanStep';
import { theme } from '../../theme/core';
import { LicenseType } from '../../home/ChecklistModal';
import StepOneScreen from '../../fertilizers/manufacturing/a2License/steps/StepOneScreen';
import StepTwo from './steps/StepTwo';
import RetailStepSix from './steps/RetailStepSix';
import RetailStepFour from './steps/RetailStepFour';
import RetailStepThree from './steps/RetailStepThree';
import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../shared/utilities/enum/type';
import PreviewStep from '../../shared/screens/PreviewStep';
import UploadedFormA1Preview from '../manufacturing/a2License/steps/UploadedFormA1Preview';


type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersRetailMarketingForm'>,
  StackNavigationProp<RootStackParamList>
>;
function FertilizersRetailMarketingForm(): React.JSX.Element {
  const [application, setApplication] = React.useState<FertilizerRetailApplication>(
    {} as FertilizerRetailApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.FERTILIZER_RETAIL_MARKETING;
  const { updateRetailLicense, getRetailLicense } = useFertilizers();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizersRetailMarketingForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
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
          const result = await getRetailLicense(id);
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
  }, [id, application]);

  return (
    <PesticidesLicense
      stepCount={8}
      renderStep={(step, handleNext, handlePrevious) => {
        const handledRetailLicense = async (
          data: Partial<FertilizersRetailFormData>,
          fertilizersRetailRequiredDocs?: FertilizersRetailRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedLicenseData: FertilizerRetailApplication = {
            ...application,
            formData: {
              ...application.formData,
              ...data,
              applicantDetails: {
                ...application?.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application?.formData?.applicantAddress,
                ...data.applicantAddress,
              },
              retailLicenseType: data.retailLicenseType ?? application?.formData?.retailLicenseType,
              businessDetails: {
                ...application?.formData?.businessDetails,
                ...data.businessDetails,
              },
              saleAddress: {
                ...application?.formData?.saleAddress,
                ...data.saleAddress,
              },
              storageAddress: data.storageAddress ??
                application?.formData?.storageAddress ?? [],
              fertilizerType: data.fertilizerType ?? application.formData.fertilizerType,
              formODetails: data.formODetails ?? application.formData.formODetails,
              formFDetails: data.formFDetails ?? application.formData.formFDetails,
              responsiblePerson: data.responsiblePerson ?? application.formData.responsiblePerson ?? {},
              importedProducts: data.importedProducts ?? application.formData.importedProducts,
              formA2Details: data.formA2Details ?? application.formData.formA2Details,
              challanDetails: {
                ...application.formData.challanDetails,
                ...data.challanDetails,
              },
              fertilizersRetailRequiredDocs: {
                ...application.formData.fertilizersRetailRequiredDocs,
                ...(fertilizersRetailRequiredDocs ?? {}),
              },
            },
          };
          try {
            showLoading();
            const response = await updateRetailLicense(updatedLicenseData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'FertilizerRetailMarketingPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'FertilizerRetailMarketingPreviewScreen',
                      referenceID: response.referenceNo,
                      licenseType: FertilizerLicenseType.RETAIL,
                      type: Type.NEW,
                      title: 'Fertilizer Retail Marketing License',
                    },
                  },
                });
              }
            }
          } catch (error) {
            console.error('Error:', error);
          } finally {
            hideLoading();
          }
        };
        const fetchFertlizerRetailLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getRetailLicense(application.id);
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

        const handlePreview = async (data: FertilizersRetailRequiredDocs, navigatePreview?: boolean) => {
          const formatDocuments = (docs?: { id?: string; name?: string; url?: string }[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
              }))
              : [];

          const fertilizersRetailRequiredDocs = {
            // formD: formatDocuments(data?.formD),
            requestLetter: formatDocuments(data?.requestLetter),
            memorandomOfIntimation: formatDocuments(data?.memorandomOfIntimation),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            qualificatinDoc: formatDocuments(data?.qualificatinDoc),
            challan: formatDocuments(data?.challan),
            appointmentLetter: formatDocuments(data?.appointmentLetter),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            // formA2OandO: formatDocuments(data?.formA2OandO),
            additionalDocuments: formatDocuments(data?.additionalDocuments),
            intimationLetterToAllDAO: formatDocuments(data?.intimationLetterToAllDAO),
            intimationLetterToSecretary: formatDocuments(data?.intimationLetterToSecretary),
            intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
            intimationLetterToSecretaryIntegratedNutrient: formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
            intimationLetterToDepartmentOfFertilizers: formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
            intimationLetterToCentralfertilizerQualityControl: formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
            AdvertisementInTwoLocal: formatDocuments(data?.AdvertisementInTwoLocal),
          };
          if(navigatePreview){
            await handledRetailLicense(application.formData, fertilizersRetailRequiredDocs);
            return;
          }
          await handledRetailLicense(application.formData, fertilizersRetailRequiredDocs, true);
        };
        const getPdfUrl = useCallback((application: FertilizerRetailApplication) => {
          return application.formData?.fertilizersRetailRequiredDocs?.memorandomOfIntimation?.[0]?.url;
        }, []);
        const buildNextPayload = useCallback(() => {
          return application?.formData?.fertilizersRetailRequiredDocs;
        }, [application?.formData?.fertilizersRetailRequiredDocs]);
        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={style.helpTextContainer}>
                <Text style={style.helpText}>Retail Marketing license application form</Text>
              </View>
              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOneScreen
                        nextStep={handledRetailLicense}
                        fertilizersData={application}
                        isMarketing={false}
                        licenseType={licenseType}
                      />
                    );

                  case 2:
                    return (
                      <StepTwo
                        nextStep={handledRetailLicense}
                        fertilizersApplication={application}
                        prevStep={handlePrevious}
                        isLegacy={false}
                      />
                    );
                  case 3:
                    return (
                      <RetailStepThree
                        application={application}
                        nextStep={handledRetailLicense}
                        prevStep={handlePrevious}
                        licenseType={licenseType}
                      />
                    );
                  case 4:
                    return (
                      <RetailStepFour
                        fertilizersData={application}
                        prevStep={fetchFertlizerRetailLicense}
                        nextStep={handledRetailLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        prevStep={fetchFertlizerRetailLicense}
                        nextStep={(data) => handledRetailLicense(data as Partial<FertilizersRetailFormData>)}
                        Application={application}
                        isFertilizerA2={true}
                        isSeed={true}
                      />
                    );
                  case 6:
                    return (
                      <PreviewStep
                        form='FORM-A1'
                        seedsApplication={application}
                        nextStep={() => handledRetailLicense(application.formData)}
                        prevStep={fetchFertlizerRetailLicense}
                      />
                    );
                  case 7:
                    return (
                      <RetailStepSix
                        prevStep={handlePrevious}
                        nextStep={(data) => handlePreview(data as FertilizersRetailRequiredDocs, true)}
                        fertilizersData={application}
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
};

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

export default FertilizersRetailMarketingForm;