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
import StepThree from '../../steps/StepThree';
import { SeedsStateBothApplication } from '../../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from '../../../../shared/interfaces/seeds/state/both/seedsStateBothFormData.interface';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { RequiredDocumentsForBoth } from '../../../../shared/interfaces/document/requiredDocuments.interface';
import StateBothStepSix from '../../steps/StateBothStepSix';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PreviewStep from '../../../shared/screens/PreviewStep';
import BothStepFourForm from './BothStepFourForm';
import { LicenseType } from '../../../home/ChecklistModal';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'BothLicenceForm'>,
  StackNavigationProp<RootStackParamList>
>;

function BothLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsStateBothApplication>(
    {} as SeedsStateBothApplication,
  );

  const { getBothSeedLicense, updateStateBothSeedLicense } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'BothLicenceForm'>>();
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
        const result = await getBothSeedLicense(id);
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
        const isDelayed = useRef(false);
        const handleStateBothLicence = async (
          newData: Partial<SeedsStateBothFormData>,
          requiredDocuments?: RequiredDocumentsForBoth,
          navigatePreview?: boolean,
        ) => {
          if(isDelayed.current) return ;
          isDelayed.current = true;
          setTimeout(() => {isDelayed.current = false} ,5000);
          const updatedFormData: SeedsStateBothApplication = {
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
              rdGermplasmDetails:
                newData.rdGermplasmDetails ?? application.formData?.rdGermplasmDetails ?? [],
              // rdSeedMultiplicationFarm:
              //   newData.rdSeedMultiplicationFarm ??
              //   application.formData?.rdSeedMultiplicationFarm ??
              //   [],
              // growOutTestingFarmDetails:
              //   newData.growOutTestingFarmDetails ??
              //   application.formData?.growOutTestingFarmDetails ??
              //   [],
              // researchFarm: newData.researchFarm ?? application.formData?.researchFarm ?? [],
              // seedProcessingRegistration:
              //   newData.seedProcessingRegistration ??
              //   application.formData?.seedProcessingRegistration ??
              //   [],
              // seedTestingLaboratories:
              //   newData.seedTestingLaboratories ??
              //   application.formData?.seedTestingLaboratories ??
              //   [],
              nonNotifiedVarieties:
                newData.nonNotifiedVarieties ?? application.formData?.nonNotifiedVarieties ?? [],
              seedTestingLaboratories:
                newData.seedTestingLaboratories ??
                application.formData?.seedTestingLaboratories ??undefined,
              challanDetails: {
                ...application.formData?.challanDetails,
                ...newData.challanDetails,
              },
              requiredDocumenetsForBoth: {
                ...application.formData?.requiredDocumenetsForBoth,
                ...(requiredDocuments ?? newData.requiredDocumenetsForBoth ?? {}),
              },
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

              notifiedKinds: newData.notifiedKinds ?? application.formData?.notifiedKinds ?? [],
            },
          };
          try {
            showLoading();
            const response = await updateStateBothSeedLicense(updatedFormData);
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
                    screen: 'StateBothPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'StateBothPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'bothLicence License',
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

        const fetchStateBothLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getBothSeedLicense(application.id);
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

        const handlePreview = async (data: RequiredDocumentsForBoth) => {
          console.log('required documenst send to back end ***********', data);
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
            morphologicalCharacters: formatDocuments(data?.morphologicalCharacters),
            dateOnYeildEvaluation: formatDocuments(data?.dateOnYeildEvaluation),
            evaluationReports: formatDocuments(data?.evaluationReports),
            germplasmInformation: formatDocuments(data?.germplasmInformation),
            uploadSignedFormA: formatDocuments(data?.uploadSignedFormA),
            bothBioData: formatDocuments(data?.bothBioData)
          };

          await handleStateBothLicence(application.formData, requiredDocuments, true);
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
                  Seed state notified & non notified licence application form
                </Text>
              </View>

              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOne
                        seedsApplication={application}
                        nextStep={handleStateBothLicence}
                        prevStep={fetchStateBothLicense}
                        licenseType={LicenseType.SEED_STATE_NEW}
                        isNotified="both"
                      />
                    );
                  case 2:
                    return (
                      <StateStepTwo
                        seedsStateApplication={application}
                        nextStep={handleStateBothLicence}
                        prevStep={fetchStateBothLicense}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        seedsApplication={application}
                        nextStep={handleStateBothLicence}
                        prevStep={fetchStateBothLicense}
                      />
                    );
                  case 4:
                    return (
                      <BothStepFourForm
                        applicationData={application}
                        nextStep={handleStateBothLicence}
                        prevStep={fetchStateBothLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        Application={application}
                        nextStep={handleStateBothLicence}
                        prevStep={fetchStateBothLicense}
                        onRefreshChallan={fetchData}
                        key={application?.formData?.challanDetails?.paymentStatus}
                      />
                    );
                  case 6:
                    return (
                      <PreviewStep
                        form='FORM-A'
                        seedsApplication={application}
                        path="state/both"
                        nextStep={() => handleStateBothLicence(application.formData)}
                        prevStep={fetchStateBothLicense}
                      />
                    );

                  case 7:
                    return (
                      <StateBothStepSix
                        seedsApplication={application}
                        nextStep={handlePreview}
                        prevStep={fetchStateBothLicense}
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

export default BothLicenseForm;
