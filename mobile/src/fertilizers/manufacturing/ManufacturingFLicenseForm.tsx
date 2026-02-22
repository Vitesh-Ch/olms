import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Document } from '../../../shared/interfaces/document/document.interface';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenseType } from '../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import ChallanStep from '../../shared/screens/ChallanStep';
import { theme } from '../../theme/core';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import PesticidesLicense from '../../pesticides/manufacturing/ManufacturingLicenseForm';
import StepOne from '../steps/StepOne';
import { useFertilizers } from '../../composable/fertilizers';
import { FertilizersManufacturingFLicenseFormData, RequiredDocsForFLicense } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import PersonResponsibleScreen from '../steps/StepThree';
import ChemistDetailsScreen from '../steps/StepFour';
import SixthForm from '../steps/StepSix';
import StepTwo from '../steps/StepTwo';
import StepFive from '../steps/StepFive';
import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';

import { Type } from '../../../shared/utilities/enum/type';
import { FirmDetails } from '../../../shared/interfaces/additionalInterfaces/firmDetails.interface';
import DocumentsFnew from '../steps/StepSix';
import PreviewStep from '../../shared/screens/PreviewStep';
import UploadedFormA1Preview from './a2License/steps/UploadedFormA1Preview';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingFLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function ManufacturingFLicense(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizersManufacturingFLicenseApplication>(
    {} as FertilizersManufacturingFLicenseApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route =
    useRoute<RouteProp<LicenceStackParamList, 'ManufacturingFLicenseForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getPesticideManufacturingFLicense, updatePesticideManufacturingFLicense } = useFertilizers();


  const fetchApplicationData = async () => {
    try {
      showLoading();
      if (id) {
        const result = await getPesticideManufacturingFLicense(id);
        if (JSON.stringify(application) !== JSON.stringify(result)) {
          console.log('result', result);
          setApplication(result);
        }
      }
    } catch (error) {
      console.error('iOS: Error:', error);
    } finally {
      hideLoading();
    }
  }

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      await fetchApplicationData();
    }
    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <PesticidesLicense
      stepCount={9}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleFertilizersF1 = async (
          data: Partial<FertilizersManufacturingFLicenseFormData>,
          requiredDocuments?: RequiredDocsForFLicense,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: FertilizersManufacturingFLicenseApplication = {
            ...application,
            formData: {
              ...application.formData,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              firmName: data.firmName ?? application.formData?.firmName,
              firmDetails: {
                ...(application.formData?.firmDetails ?? {}),
                ...(data.firmDetails ?? {}),
              } as FirmDetails,
              fertilizersQualificationPremisesInfo: {
                ...application.formData?.fertilizersQualificationPremisesInfo,
                ...data.fertilizersQualificationPremisesInfo,
              },
              applicantAddress: {
                ...application.formData?.applicantAddress,
                ...data.applicantAddress,
              },
              premisesAddress: {
                ...application.formData?.premisesAddress,
                ...data.premisesAddress,
              },
              storageAddress: data.storageAddress ?? application.formData?.storageAddress ?? [],
              isNewComer: data.isNewComer ?? false,
              order1985: data.order1985 ?? false,
              productWithInAPStore: data.productWithInAPStore ??
                application?.formData?.productWithInAPStore ?? [],
              productWithOtherThanAP: data.productWithOtherThanAP ??
                application?.formData?.productWithOtherThanAP ?? [],
              responsiblePerson: {
                ...application.formData?.responsiblePerson,
                ...data.responsiblePerson,
              },
              chemistDetails: {
                ...application.formData?.chemistDetails,
                ...data.chemistDetails,
              },
              registrationAuthority: {
                ...application.formData?.registrationAuthority,
                ...data.registrationAuthority,
              },
              businessExperience: {
                ...application.formData?.businessExperience,
                ...data.businessExperience,
              },
              fertilizersQuantity: {
                ...application.formData?.fertilizersQuantity,
                ...data.fertilizersQuantity,
              },
              fertilizerPreparationDetails: {
                ...application.formData?.fertilizerPreparationDetails,
                ...data.fertilizerPreparationDetails,
              },
              fertilizerYearlyUsages: {
                ...application.formData?.fertilizerYearlyUsages,
                ...data.fertilizerYearlyUsages,
              },
              certificateRenewalReason: {
                ...application.formData?.certificateRenewalReason,
                ...data.certificateRenewalReason,
              },

              challanDetails: {
                ...application.formData?.challanDetails,
                ...data.challanDetails,
              },
              // requiredDocsForFLicense: {
              //   ...application.formData?.requiredDocsForFLicense,
              //   ...data.requiredDocsForFLicense,
              // },
              fLicenseSubCategories: data.fLicenseSubCategories
                ?? application.formData.fLicenseSubCategories
                ?? [],
              fertilizersMixture: {
                ...application.formData?.fertilizersMixture,
                ...data.fertilizersMixture,
              },
              requiredDocsForFLicense: requiredDocuments ?? application.formData?.requiredDocsForFLicense ?? {} as RequiredDocsForFLicense
            },
          };
          try {
            showLoading();
            const response = await updatePesticideManufacturingFLicense(updatedFormData);
            if (response.id) {
              setApplication(response);

              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'FertilizerFLicensePreviewScreen',
                    params: {
                      id: response.id,
                      type: Type.NEW,
                      referenceID: response.referenceNo,
                      navigationToScreen: 'FertilizerFLicensePreviewScreen',
                      title: 'Fertilizers Manufacturing F License',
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
              const result = await getPesticideManufacturingFLicense(application.id);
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

        const handlePreview = async (data: RequiredDocsForFLicense, navigatePreview?: boolean) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
                label: doc?.label || '',
              }))
              : [];

          const requiredDocuments = {
            uploadFormD: formatDocuments(data?.uploadFormD),
            requestLetter: formatDocuments(data?.requestLetter),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            copyOfSSI: formatDocuments(data?.copyOfSSI),
            listofLabEquipment: formatDocuments(data?.listofLabEquipment),
            listOfProductsToBeManufactured: formatDocuments(data?.listOfProductsToBeManufactured),
            listOfSourceOfRawMaterial: formatDocuments(data?.listOfSourceOfRawMaterial),
            chemistAppointment: formatDocuments(data?.chemistAppointment),
            gazetteNotification: formatDocuments(data?.gazetteNotification),
            aadharOfApplicant: formatDocuments(data?.aadharOfApplicant),
            challan: formatDocuments(data?.challan),
            chemistPerson: formatDocuments(data?.chemistPerson),
            copyOfExixtingFormF: formatDocuments(data?.copyOfExixtingFormF),
            productWiseSale: formatDocuments(data?.productWiseSale),
            detailsOfSamples: formatDocuments(data?.detailsOfSamples),
            nonConvictionCertificate: formatDocuments(data?.nonConvictionCertificate)
          };
          if (navigatePreview) {
            await handleFertilizersF1(application.formData, requiredDocuments);
            return;
          }
          await handleFertilizersF1(application.formData, requiredDocuments, true);
        };
        const getPdfUrl = useCallback((application: FertilizersManufacturingFLicenseApplication) => {
          return application.formData?.requiredDocsForFLicense?.uploadFormD?.[0]?.url;
        }, []);
        const buildNextPayload = useCallback((app: FertilizersManufacturingFLicenseApplication) => {
          return app.formData?.requiredDocsForFLicense ?? {} as RequiredDocsForFLicense;
        }, []);

        return (
          <ScrollView>
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>
                Manufacturing 'F' License Application Form
              </Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOne
                      fertilizersApplication={application}
                      nextStep={handleFertilizersF1}
                      prevStep={fetchManufactureLicense}
                      licenseType={LicenseType.FERTILIZER_MANUFACTURING}
                    />
                  );
                case 2:
                  return (
                    <StepTwo
                      fertilizersApplication={application}
                      nextStep={handleFertilizersF1}
                      prevStep={handlePrevious}
                    />
                  )
                case 3:
                  return (
                    <PersonResponsibleScreen
                      nextStep={handleFertilizersF1}
                      prevStep={handlePrevious}
                      fertilizersApplication={application}

                    />
                  );
                case 4:
                  return (
                    <ChemistDetailsScreen
                      nextStep={handleFertilizersF1}
                      prevStep={handlePrevious}
                      fertilizersApplication={application}
                    />

                  );


                case 5:
                  return (
                    <StepFive
                      Application={application}
                      nextStep={handleFertilizersF1}
                      prevStep={handlePrevious}
                    />
                  )
                case 6:
                  return (
                    <ChallanStep
                      nextStep={(data) => handleFertilizersF1(data as Partial<FertilizersManufacturingFLicenseFormData>)}
                      prevStep={handlePrevious}
                      Application={application}
                      onRefreshChallan={fetchApplicationData}
                    />
                  );
                case 7:
                  return (
                    <PreviewStep
                      form='FORM-D'
                      seedsApplication={application}
                      nextStep={() => handleFertilizersF1(application.formData)}
                      prevStep={handlePrevious}
                    />
                  );
                case 8:
                  return (
                    <SixthForm
                      nextStep={(data) => handlePreview(data, true)}
                      prevStep={handlePrevious}
                      fertilizersApplication={application}
                    />
                  );
                case 9:
                  return (
                    <UploadedFormA1Preview
                      formType='Form-D'
                      application={application}
                      onPrevious={handlePrevious}
                      onNext={handlePreview}
                      getPdfUrl={getPdfUrl}
                      buildNextPayload={buildNextPayload}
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

export default ManufacturingFLicense;