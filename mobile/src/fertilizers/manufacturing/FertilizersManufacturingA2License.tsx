import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { FertilizerManufacturingA2LicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import PesticidesLicense from '../../pesticides/manufacturing/ManufacturingLicenseForm';
import {
  FertilizersManufacturingA2LicenseFormData,
  RequiredDocsForA2License,
} from '../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { useFertilizers } from '../../composable/fertilizers';
import StepOneScreen from './a2License/steps/StepOneScreen';
import StepTwoScreen from './a2License/steps/StepTwoScreen';
import StepFourScreen from './a2License/steps/StepFourScreen';
import StepFiveScreen from './a2License/steps/StepFiveScreen';
import ChallanStep from '../../shared/screens/ChallanStep';
import StepSeven from './a2License/steps/StepSeven';
import StepThreeScreen from './a2License/steps/StepThreeScreen';
import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../shared/utilities/enum/type';
import { Document } from '../../../shared/interfaces/document/document.interface';
import PreviewStep from '../../shared/screens/PreviewStep';
import UploadedFormA1Preview from './a2License/steps/UploadedFormA1Preview';
import ShowModal from '../../shared/components/ShowModal';
import OLMSButton from '../../shared/components/OLMSButton';
import { FormStatus } from '../../../shared/utilities/enum/formStatus';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersManufacturingA2License'>,
  StackNavigationProp<RootStackParamList>
>;

function FertilizersManufacturingA2License(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizerManufacturingA2LicenseApplication>(
    {} as FertilizerManufacturingA2LicenseApplication,
  );
  const [isRemarksOpen, setIsRemarksOpen] = useState(false);
  const { updateFertilizerManufacturingA2License, getFertilizerManufacturingA2License } =
    useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizersManufacturingA2License'>>();
  const id = route.params?.id;

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.FERTILIZER_MANUFACTURING_A2;
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };

  const fetchApplicationData = useCallback(async () => {
    try {
      if (id) {
        const result = await getFertilizerManufacturingA2License(id);
        if (JSON.stringify(application) !== JSON.stringify(result)) {
          setApplication(result);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      hideLoading();
    }
  }, [id])

  useEffect(() => {
    let isMounted = true;
    showLoading();
    const fetchData = async () => {
      await fetchApplicationData();
    }
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (
      application?.status === FormStatus.REJECTED ||
      application?.status === FormStatus.RETURNED
    ) {
      setIsRemarksOpen(true);
    } else {
      setIsRemarksOpen(false);
    }
  }, [application?.status]);

  return (
    <>
      <ShowModal
        visible={isRemarksOpen}
        onClose={() => {
          setIsRemarksOpen(false);
          navigation.goBack();
        }}
      >
        <View style={{ gap: 12 }}>
          <Text style={{
            color: theme.colors.olms_primary_dark_cyan,
            fontWeight: 'bold',
            fontSize: theme.fontSizes.olms_large,
            textAlign: 'center'
          }}>Remarks</Text>
          {!!application?.status && (
            <Text style={{
              fontWeight: 'bold',
              color:
                application.status === FormStatus.APPROVED ? '#16a34a' :
                  (application.status === FormStatus.RETURNED || application.status === FormStatus.REJECTED) ? '#dc2626' : '#ca8a04'
            }}>Status: {application.status}</Text>
          )}
          <View style={{ maxHeight: 300 }}>
            {(application?.formData?.remarks?.trim()?.split('\n')?.filter(Boolean) || ['No remarks available.']).map((line, idx) => (
              <Text key={idx} style={{ color: theme.colors.olms_primary_black, marginBottom: 6 }}>{line}</Text>
            ))}
          </View>
          <OLMSButton
            title="Close"
            onPress={() => {
              setIsRemarksOpen(false);
              navigation.goBack();
            }}
            buttonSizeStyle={{ width: 120, alignSelf: 'center' }}
          />
        </View>
      </ShowModal>

      <PesticidesLicense
        stepCount={9}
        renderStep={(step, handleNext, handlePrevious) => {
          const handleFertilizersA2License = async (
            data: Partial<FertilizersManufacturingA2LicenseFormData>,
            requiredDocsForA2License?: RequiredDocsForA2License,
            navigatePreview?: boolean,
          ) => {
            const updatedLicenseData: FertilizerManufacturingA2LicenseApplication = {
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
                productDetails: data.productDetails ?? application.formData.productDetails,
                fertilizerType: data.fertilizerType ?? application.formData.fertilizerType,
                formODetails: data.formODetails ?? application.formData.formODetails,
                formFDetails: data.formFDetails ?? application.formData.formFDetails,
                addressOfManufacturingUnit: {
                  ...application.formData.addressOfManufacturingUnit,
                  ...data.addressOfManufacturingUnit!,
                },
                storageAddress: data.storageAddress ?? application.formData.storageAddress,
                importedProducts: data.importedProducts ?? application.formData.importedProducts,
                formA2Details: data.formA2Details ?? application.formData.formA2Details,
                responsiblePerson: data.responsiblePerson ?? application.formData.responsiblePerson,
                chemistDetails: data.chemistDetails ?? application.formData.chemistDetails,
                challanDetails: {
                  ...application.formData.challanDetails,
                  ...data.challanDetails,
                },
                requiredDocsForA2License: {
                  ...application.formData.requiredDocsForA2License,
                  ...(requiredDocsForA2License ?? {}),
                },
                a2LicenseSubCategories:
                  data.a2LicenseSubCategories ?? application.formData.a2LicenseSubCategories,
              },
            };
            try {
              showLoading();
              const response = await updateFertilizerManufacturingA2License(updatedLicenseData);
              if (response.id) {
                setApplication(response);
                if (!navigatePreview) {
                  handleNext();
                } else {
                  navigation.navigate('UserTabs', {
                    screen: 'Licence',
                    params: {
                      screen: 'FertilizersManufacturingA2LicensePreview',
                      params: {
                        id: response.id,
                        navigationToScreen: 'FertilizersManufacturingA2LicensePreview',
                        referenceID: response.referenceNo,
                        title: 'Fertilizers Manufacturing A2 License',
                        licenseType: FertilizerLicenseType.A2,
                        type: Type.NEW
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

          const fetchFertilizersA2License = async () => {
            try {
              showLoading();
              if (application.id) {
                const result = await getFertilizerManufacturingA2License(application.id);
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

          const handlePreview = async (data: RequiredDocsForA2License, navigatePreview?: boolean) => {
            const formatDocuments = (docs?: Document[]) =>
              Array.isArray(docs)
                ? docs.map((doc) => ({
                  id: doc?.id || '',
                  name: doc?.name || '',
                  url: doc?.url || '',
                  label: doc?.label || ''
                }))
                : [];
            const requiredDocsForA2License = {
              requestLetter: formatDocuments(data?.requestLetter),
              memorandumFormD: formatDocuments(data?.memorandumFormD),
              challan: formatDocuments(data?.challan),
              responsiblePerson: formatDocuments(data?.responsiblePerson),
              chemistDetailsDoc: formatDocuments(data?.chemistDetailsDoc),
              proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
              copyOfSSICertificate: formatDocuments(data?.copyOfSSICertificate),
              listofLabEquipment: formatDocuments(data?.listofLabEquipment),
              listOfProductsToBeManufactured: formatDocuments(data?.listOfProductsToBeManufactured),
              listOfSourceOfRawMaterial: formatDocuments(data?.listOfSourceOfRawMaterial),
              chemistAppointment: formatDocuments(data?.chemistAppointment),
              additionalDocuments: formatDocuments(data?.additionalDocuments),
              intimationLetterToAllDAO: formatDocuments(data?.intimationLetterToAllDAO),
              intimationLetterToSecretary: formatDocuments(data?.intimationLetterToSecretary),
              intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
              intimationLetterToSecretaryIntegratedNutrient: formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
              intimationLetterToDepartmentOfFertilizers: formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
              intimationLetterToCentralfertilizerQualityControl: formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
              advertisementInTwoLocal: formatDocuments(data?.advertisementInTwoLocal),
            };
            if (navigatePreview) {
              await handleFertilizersA2License(application.formData, requiredDocsForA2License);
              return;
            }
            await handleFertilizersA2License(application.formData, requiredDocsForA2License, true);
          };
          const getPdfUrl = useCallback((application: FertilizerManufacturingA2LicenseApplication) => {
            return application.formData?.requiredDocsForA2License?.memorandumFormD?.[0]?.url;
          }, []);
          const buildNextPayload = useCallback(() => {
            return application?.formData?.requiredDocsForA2License;
          }, [application?.formData?.requiredDocsForA2License]);
          return (
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <KeyboardAwareScrollView
                ref={scrollViewRef}
                enableOnAndroid={true}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ flexGrow: 1 }}
                enableResetScrollToCoords={false}>
                <View style={style.helpTextContainer}>
                  <Text style={style.helpText}>Manufacturing ‘A2’ licence application form</Text>
                </View>
                {(() => {
                  switch (step) {
                    case 1:
                      return (
                        <StepOneScreen
                          nextStep={handleFertilizersA2License}
                          fertilizersData={application}
                          isMarketing={false}
                          licenseType={licenseType}
                        />
                      );
                    case 2:
                      return (
                        <StepTwoScreen
                          nextStep={handleFertilizersA2License}
                          prevStep={fetchFertilizersA2License}
                          fertilizersData={application}
                        />
                      );
                    case 3:
                      return (
                        <StepThreeScreen
                          nextStep={handleFertilizersA2License}
                          prevStep={fetchFertilizersA2License}
                          application={application as FertilizerManufacturingA2LicenseApplication}
                          isMarketing={false}
                          licenseType={licenseType}
                        />
                      );
                    case 4:
                      return (
                        <StepFourScreen
                          nextStep={handleFertilizersA2License}
                          prevStep={fetchFertilizersA2License}
                          fertilizersData={application}
                        />
                      );
                    case 5:
                      return (
                        <StepFiveScreen
                          nextStep={handleFertilizersA2License}
                          prevStep={fetchFertilizersA2License}
                          fertilizersApplication={application}
                        />
                      );

                    case 6:
                      return (
                        <ChallanStep
                          prevStep={fetchFertilizersA2License}
                          nextStep={(data) => handleFertilizersA2License(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                          Application={application}
                          isFertilizerA2={true}
                          onRefreshChallan={fetchApplicationData}
                        />
                      );
                    case 7:
                      return (
                        <PreviewStep
                          form='FORM-A1'
                          seedsApplication={application}
                          nextStep={() => handleFertilizersA2License(application.formData)}
                          prevStep={fetchFertilizersA2License}
                        />
                      );
                    case 8:
                      return (
                        <StepSeven
                          prevStep={handlePrevious}
                          nextStep={(data) => handlePreview(data as RequiredDocsForA2License, true)}
                          fertilizersData={application}
                        />
                      );
                    case 9:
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
    </>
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

export default FertilizersManufacturingA2License;
