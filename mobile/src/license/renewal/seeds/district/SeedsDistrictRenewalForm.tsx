import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RenewalForm from '../../RenewalForm';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import {

  RenewalDistrictDocs,
  SeedsRenewalFormData,
} from '../../../../../shared/interfaces/seeds/renewal/renewalAmendment';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { theme } from '../../../../theme/core';
import PreviewStep from '../../../../shared/screens/PreviewStep';
import RenewalChallan from '../../RenewalChallan';
import ListOfDocuments from './ListOfDocuments';
import { LicenseType } from '../../../../home/ChecklistModal';
import { useSeeds } from '../../../../composable/seeds';
import { License } from '../../../../../shared/interfaces/checkList/checkListType';
import ConformationModal from '../ConfirmationModel';
import AllPreviewComponent from '../../../../pesticides/PreviewScreens/AllPreviewComponent';
import { SeedsApplicationType } from '../../../../../shared/interfaces/seeds/seedsTypes';



type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'SeedsDistrictRenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function SeedsDistrictRenewalForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsApplicationType>(
    {} as SeedsApplicationType,
  );
  const [showVerificationModal, setShowVerificationModal] = useState<boolean>(true);
  const [shouldProceed, setShouldProceed] = useState(false);
  // const { seedsPdfPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateSeedsRenewalData, getSeedsRenewalData } = useSeeds();
  const route = useRoute<RouteProp<LicenceStackParamList, 'SeedsDistrictRenewalForm'>>();
  const id = route.params?.id;
  const license = route.params?.license;
  console.log("license id: ", license?.id)
  const navigation = useNavigation<PreviewScreenNavigationProp>();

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
        showLoading();
        if (id) {
          const result = await getSeedsRenewalData(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
          }
          console.log("result of get api :", result)
          console.log('id', id);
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

  const handleModalClose = () => {
    setShowVerificationModal(false);
    setShouldProceed(false);
    navigation.goBack();
  };

  return (
    <>
      <ConformationModal
        visible={showVerificationModal}
        onClose={handleModalClose}
        id={id}
        onProceed={() => {
          // Handle OK button press
          setShowVerificationModal(false);
          setShouldProceed(true); // or other action
        }}
      />
      {shouldProceed && (
        <RenewalForm
          renderStep={(step, handleNext, handlePrevious) => {
            const handleDistrictRenewal = async (
              newData: Partial<SeedsRenewalFormData>,
              requiredDocuments?: RenewalDistrictDocs,
              navigatePreview?: boolean,
            ) => {
              const updatedFormData: SeedsApplicationType = {
                ...application,
                renewalData: {
                  ...application.renewalData,
                  formData: {
                    ...application.formData,
                    challanDetails: {
                      ...application.renewalData?.formData?.challanDetails,
                      ...newData.challanDetails,
                    },
                    requiredDocsForDistrict: {
                      ...application.renewalData?.formData?.requiredDocsForDistrict,
                      ...(requiredDocuments ?? newData.requiredDocsForDistrict ?? {}),
                    },
                  },
                }
              };
              try {
                showLoading();
                console.log('documents ', requiredDocuments)
                const response = await updateSeedsRenewalData(updatedFormData);
                console.log("response ", response.id)
                if (response.id) {

                  setApplication(response);
                  if (!navigatePreview) {
                    handleNext();
                    if (scrollViewRef.current) {
                      scrollToTop();
                    }
                  } else {
                    console.log('navigating.............')
                    navigation.navigate('UserTabs', {
                      screen: 'Licence',
                      params: {
                        screen: 'RenewalPreviewScreen',
                        params: {
                          id: response.id,
                          docs: response?.renewalData?.formData?.requiredDocsForDistrict,
                          mobile: response.formData?.applicantDetails?.mobileNumber,
                          referenceNo: response?.referenceNo,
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

            const fetchDistrictRenewal = async () => {
              try {
                showLoading();
                if (application.id) {
                  const result = await getSeedsRenewalData(application.id);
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

            const handlePreview = async (data: Partial<SeedsRenewalFormData>) => {
            
              const documents = data?.requiredDocsForDistrict;
             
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
                applicationInFormB: formatDocuments(documents?.applicationInFormB),
                requestLetter: formatDocuments(documents?.requestLetter),
                applicationInFormC: formatDocuments(documents?.applicationInFormC),
                proofOfOwnership: formatDocuments(documents?.proofOfOwnership),
                legalCorrespondenceBioData: formatDocuments(documents?.legalCorrespondenceBioData),
                dayToDayActivities: formatDocuments(documents?.dayToDayActivities),
                selfDeclaration: formatDocuments(documents?.selfDeclaration),
                sourceCertificate: formatDocuments(documents?.sourceCertificate),
                formD: formatDocuments(documents?.formD),
                inspection: formatDocuments(documents?.inspection),
                otherDocs: formatDocuments(documents?.otherDocs),
              };

              await handleDistrictRenewal(application.formData, requiredDocuments, true);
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
                    <Text style={styles.helpText}>Seed district license application form</Text>
                  </View>

                  {(() => {
                    switch (step) {
                      case 1:
                        return (
                          <PreviewStep
                            form='FORM-C'
                            license={license as License}
                            seedsApplication={application}
                            path="district"
                            nextStep={() => handleDistrictRenewal(application.formData)}
                            prevStep={fetchDistrictRenewal}
                            isRenewal={true}
                            licenseType={LicenseType.SEED_DISTRICT_RENEWAL}
                          />
                        );
                      case 2:
                        return (
                          <RenewalChallan
                            Application={application}
                            nextStep={handleDistrictRenewal}
                            prevStep={fetchDistrictRenewal}
                          />
                        );
                      case 3:
                        return (
                          <ListOfDocuments
                            seedsApplication={application}
                            nextStep={handlePreview}
                            prevStep={fetchDistrictRenewal}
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
      )}
    </>
  );
}

export default SeedsDistrictRenewalForm;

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
