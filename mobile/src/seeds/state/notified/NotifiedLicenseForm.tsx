import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import StepOne from '../../steps/StepOne';
import { theme } from '../../../theme/core';
import SeedLicenseForm from '../../license-form/SeedLisenseForm';
import StateStepTwo from '../../steps/StateStepTwo';
import { SeedsStateNotifiedApplication } from '../../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { SeedsStateNotifiedFormData } from '../../../../shared/interfaces/seeds/state/seedsStateNotifiedFormData';
import NotifiedStep4 from '../../steps/NotifiedStepFour';
import StepThree from '../../steps/StepThree';
import NotifiedStepSix from '../../steps/NotifiedStepSix';
import { LicenseType } from '../../../home/ChecklistModal';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { RequiredDocumentsForNotified } from '../../../../shared/interfaces/document/requiredDocuments.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PreviewStep from '../../../shared/screens/PreviewStep';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'NotifiedLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function NotifiedLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsStateNotifiedApplication>(
    {} as SeedsStateNotifiedApplication,
  );

  const { getStateNotifiedSeedLicense, updateStateNotifiedSeedLicense } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'NotifiedLicenseForm'>>();
  const id = route.params?.id;

  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };
  const fetchData = async () => {
    try {
      if (id) {
        const result = await getStateNotifiedSeedLicense(id);
        if (JSON.stringify(application) !== JSON.stringify(result)) {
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
    showLoading();
    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <SeedLicenseForm
      renderStep={(step, handleNext, handlePrevious) => {
        const handleStateNotifiedLicense = async (
          newData: Partial<SeedsStateNotifiedFormData>,
          requiredDocuments?: RequiredDocumentsForNotified,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: SeedsStateNotifiedApplication = {
            ...application,
            formData: {
              ...application.formData,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...newData.applicantDetails,
              },
              postalAddress: {
                ...application.formData?.postalAddress,
                ...newData.postalAddress,
              },
              storageAddresses:
                newData.storageAddresses ?? application.formData?.storageAddresses ?? [],
              permanentAddress: {
                ...application.formData?.permanentAddress,
                ...newData.permanentAddress,
              },
              processingAddresses:
                newData.processingAddresses ?? application.formData?.processingAddresses ?? [],
              firmDetails: {
                ...application.formData?.firmDetails,
                ...newData.firmDetails,
              },
              convictedDetails: {
                ...application.formData?.convictedDetails,
                ...newData.convictedDetails,
              },
              notifiedKinds: newData.notifiedKinds ?? application.formData?.notifiedKinds ?? [],
              saleAddress: {
                ...application.formData?.saleAddress,
                ...newData.saleAddress,
              },
              challanDetails: {
                ...application.formData?.challanDetails,
                ...newData.challanDetails,
              },
              responsiblePersons:
                newData.responsiblePersons ?? application.formData?.responsiblePersons ?? [],
              notifiedRequiredDocuments: {
                ...application.formData?.notifiedRequiredDocuments,
                ...(requiredDocuments ?? newData.notifiedRequiredDocuments ?? {}),
              },
            },
          };
          try {
            showLoading();
            const response = await updateStateNotifiedSeedLicense(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
                if (scrollViewRef.current) {
                  scrollToTop();
                }
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'StateNotifiedPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'StateNotifiedPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'Notified License',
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

        const fetchStateNotifiedLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getStateNotifiedSeedLicense(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
                if (scrollViewRef.current) {
                  scrollToTop();
                }
              }
            }
          } catch (error: unknown) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: RequiredDocumentsForNotified) => {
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
            dayToDayAdminBio: formatDocuments(data?.dayToDayAdminBio),
            legalCorrespondenceBioData: formatDocuments(data?.legalCorrespondenceBioData),
            otherDocs: formatDocuments(data?.otherDocs),
            proofOfOwnership: formatDocuments(data?.proofOfOwnership),
            requestLetter: formatDocuments(data?.requestLetter),
            selfDeclaration: formatDocuments(data?.selfDeclaration),
            copyOfPlantRegistration: formatDocuments(data?.copyOfPlantRegistration),
            processingFacility: formatDocuments(data?.processingFacility),
            detailsOfFarmer: formatDocuments(data?.detailsOfFarmer),
            detailsOfMarketPlan: formatDocuments(data?.detailsOfMarketPlan),
            latestNotifiedBreeder: formatDocuments(data?.latestNotifiedBreeder),
            inspectionReport: formatDocuments(data?.inspectionReport),
            uploadSignedFormA: formatDocuments(data?.uploadSignedFormA),
          };

          await handleStateNotifiedLicense(application.formData, requiredDocuments, true);
        };

        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={styles.helpTextContainer}>
                <Text style={styles.helpText}>Seed state notified license application form</Text>
              </View>

              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOne
                        seedsApplication={application}
                        nextStep={handleStateNotifiedLicense}
                        licenseType={LicenseType.SEED_STATE_NEW}
                        // isNotified={true}
                        isNotified="notified"
                      />
                    );
                  case 2:
                    return (
                      <StateStepTwo
                        seedsStateApplication={application}
                        nextStep={handleStateNotifiedLicense}
                        prevStep={fetchStateNotifiedLicense}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        seedsApplication={application}
                        nextStep={handleStateNotifiedLicense}
                        prevStep={fetchStateNotifiedLicense}
                      />
                    );
                  case 4:
                    return (
                      <NotifiedStep4
                        seedsStateNotifiedApplication={application}
                        nextStep={handleStateNotifiedLicense}
                        prevStep={fetchStateNotifiedLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        Application={application}
                        nextStep={handleStateNotifiedLicense}
                        prevStep={fetchStateNotifiedLicense}
                        onRefreshChallan={fetchData}
                        key={application?.formData?.challanDetails?.paymentStatus}
                      />
                    );
                  case 6:
                    return (
                      <PreviewStep
                        form='FORM-A'
                        seedsApplication={application}
                        path="state/notified"
                        nextStep={() => handleStateNotifiedLicense(application.formData)}
                        prevStep={fetchStateNotifiedLicense}
                      />
                    );
                  case 7:
                    return (
                      <NotifiedStepSix
                        nextStep={handlePreview}
                        prevStep={fetchStateNotifiedLicense}
                        seedsStateNotifiedApplication={application}
                      />
                    );
                  default:
                    return <Text>There is no such step</Text>;
                }
              })()}
            </KeyboardAwareScrollView>
          </TouchableWithoutFeedback>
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
    fontSize: theme.fontSizes.olms_small,
  },
});

export default NotifiedLicenseForm;
