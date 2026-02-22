import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import StepOne from '../../steps/StepOne';
import { theme } from '../../../theme/core';
import SeedLicenseForm from '../../license-form/SeedLisenseForm';
import StateStepTwo from '../../steps/StateStepTwo';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { SeedsStateNonNotifiedApplication } from '../../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateNonNotifiedFormData } from '../../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
import NonNotifiedStepFourForm from './NonNotifiedStepFourForm';
import NonNotifiedStepSix from '../../steps/NonNotifiedStepSix';
import StepThree from '../../steps/StepThree';
import { LicenseType } from '../../../home/ChecklistModal';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { RequiredDocumentsForNonNotified } from '../../../../shared/interfaces/document/requiredDocuments.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PreviewStep from '../../../shared/screens/PreviewStep';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'StateNonNotifiedPreviewScreen'>,
  StackNavigationProp<RootStackParamList>
>;

function NonNotifiedLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsStateNonNotifiedApplication>(
    {} as SeedsStateNonNotifiedApplication,
  );

  const { getStateNonNotifiedSeedLicense, updateStateNonNotifiedSeedLicense } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'NonNotifiedLicenseForm'>>();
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
        const result = await getStateNonNotifiedSeedLicense(id);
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
       let isDelayed = useRef(false);
        const handleStateNonNotifiedLicense = async (
          newData: Partial<SeedsStateNonNotifiedFormData>,
          requiredDocuments?: RequiredDocumentsForNonNotified,
          navigatePreview?: boolean,
        ) => {
          if(isDelayed.current) return ;
          isDelayed.current = true ;
          setTimeout(() => {isDelayed.current = false},5000)

          const updatedFormData: SeedsStateNonNotifiedApplication = {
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
              permanentAddress: {
                ...application.formData?.permanentAddress,
                ...newData.permanentAddress,
              },
              firmDetails: {
                ...application.formData?.firmDetails,
                ...newData.firmDetails,
              },
              saleAddress: {
                ...application.formData?.saleAddress,
                ...newData.saleAddress,
              },
              storageAddresses:
                newData.storageAddresses ?? application.formData?.storageAddresses ?? [],
              processingAddresses:
                newData.processingAddresses ?? application.formData?.processingAddresses ?? [],
              convictedDetails: {
                ...application.formData?.convictedDetails,
                ...newData.convictedDetails,
              },
              responsiblePersons:
                newData.responsiblePersons ?? application.formData?.responsiblePersons ?? [],
              rdPersonalDetails: {
                ...application.formData?.rdPersonalDetails,
                ...newData.rdPersonalDetails,
              },
              rdPersonalFacilities: {
                ...application.formData?.rdPersonalFacilities,
                ...newData.rdPersonalFacilities,
              },
              challanDetails: {
                ...application.formData?.challanDetails,
                ...newData.challanDetails,
              },
               seedTestingLaboratories:
                newData.seedTestingLaboratories ??
                application.formData?.seedTestingLaboratories ??undefined,
              rdGermplasmDetails:
                newData.rdGermplasmDetails ?? application.formData?.rdGermplasmDetails ?? [],
              
              rAndDFarm:
               newData.rAndDFarm ??
                application.formData?.rAndDFarm ??
                [],

              breederDetails:
               newData.breederDetails ??
                application.formData?.breederDetails ??
                [],
              
              detailedRDFacilitiesDoc:{
                ...application.formData?.detailedRDFacilitiesDoc,
                ...newData.detailedRDFacilitiesDoc,
              },
              nonNotifiedVarieties:
                newData.nonNotifiedVarieties ?? application.formData?.nonNotifiedVarieties ?? [],

              nonNotifiedRequiredDocuments: {
                ...application.formData?.nonNotifiedRequiredDocuments,
                ...(requiredDocuments ?? newData.nonNotifiedRequiredDocuments ?? {}),
              },
            },
          };
          try {
            showLoading();
            const response = await updateStateNonNotifiedSeedLicense(updatedFormData);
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
                    screen: 'StateNonNotifiedPreviewScreen',
                    params: { id: response.id, navigationToScreen: 'StateNonNotifiedPreviewScreen', referenceID: response.referenceNo, title: 'non-notified License' },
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

        const fetchStateNonNotifiedLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getStateNonNotifiedSeedLicense(application.id);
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

        const handlePreview = async (data: RequiredDocumentsForNonNotified) => {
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
            morphologicalCharacters: formatDocuments(data?.morphologicalCharacters),
            dateOnYeildEvaluation: formatDocuments(data?.dateOnYeildEvaluation),
            evaluationReports: formatDocuments(data?.evaluationReports),
            germplasmInformation: formatDocuments(data?.germplasmInformation),
            inspectionReport: formatDocuments(data?.inspectionReport),
            uploadSignedFormA: formatDocuments(data?.uploadSignedFormA),
          };
          await handleStateNonNotifiedLicense(application.formData, requiredDocuments, true);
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
                <Text style={styles.helpText}>
                  Seed state non notified license application form
                </Text>
              </View>

              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOne
                        seedsApplication={application}
                        nextStep={handleStateNonNotifiedLicense}
                        licenseType={LicenseType.SEED_STATE_NEW}
                        // isNotified={false}
                        isNotified='nonNotified'
                      />
                    );
                  case 2:
                    return (
                      <StateStepTwo
                        seedsStateApplication={application}
                        nextStep={handleStateNonNotifiedLicense}
                        prevStep={fetchStateNonNotifiedLicense}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        seedsApplication={application}
                        nextStep={handleStateNonNotifiedLicense}
                        prevStep={fetchStateNonNotifiedLicense}
                      />
                    );
                  case 4:
                    return (
                      <NonNotifiedStepFourForm
                        applicationData={application}
                        nextStep={handleStateNonNotifiedLicense}
                        prevStep={fetchStateNonNotifiedLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        Application={application}
                        nextStep={handleStateNonNotifiedLicense}
                        prevStep={fetchStateNonNotifiedLicense}
                        onRefreshChallan={fetchData}
                        key={application?.formData?.challanDetails?.paymentStatus}
                      />
                    );
                  case 6:
                    return (
                      <PreviewStep
                        form='FORM-A'
                        seedsApplication={application}
                        path="state/nonNotified"
                        nextStep={() => handleStateNonNotifiedLicense(application.formData)}
                        prevStep={fetchStateNonNotifiedLicense}
                      />
                    );
                  case 7:
                    return (
                      <NonNotifiedStepSix
                        seedsStateNonNotifiedApplication={application}
                        nextStep={handlePreview}
                        prevStep={fetchStateNonNotifiedLicense}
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
    marginLeft: 25,
    marginTop: 20,
  },
  helpText: {
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_small,
  },
});

export default NonNotifiedLicenseForm;
