import React, { useEffect, useRef, useState } from 'react';
import { Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import RenewalForm from '../RenewalForm';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { theme } from '../../../theme/core';
import {
  PesticidesRenewalApplication,
  PesticidesRenewalFormData,
  RequiredDocsPesticidesRenewal,
} from '../../../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import RenewalPreview from './requirments/RenewalForm';
import ListOfRenewalDocuments from './requirments/ListOfRenewalDocuments';
import RenewalPesticideChallan from './requirments/ChallanStep';
import ConformationModal from './requirments/ConformationModel';
import { usePesticides } from '../../../composable/pesticides';
import VerificationModal from '../../../shared/modal/VerificationModal';
import PreviewStep from '../../../shared/screens/PreviewStep';
import { License } from '../../../../shared/interfaces/checkList/checkListType';
import { LicenseType } from '../../../home/ChecklistModal';
import { PesticidesApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesRenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesRenewalForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesApplication>(
    {} as PesticidesApplication,
  );
  // const { seedsPdfPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getPesticideRenewal, updatePesticideRenwal } = usePesticides();
  const [shouldProceed, setShouldProceed] = useState(false);
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
   const [mobileNumber, setMobileNumber] = useState<string>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesRenewalForm'>>();
  const id = route.params?.id;
 
  const license = route.params?.license;

  const [showVerificationModal, setShowVerificationModal] = useState(true); // State to control modal visibility
  const [proceedToStep, setProceedToStep] = useState<number | null>(null);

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
          const result = await getPesticideRenewal(id);
          // console.log('result', result);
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
  }, [id]);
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
        id={application?.referenceNo || ''}
        onProceed={() => {
          // Handle OK button press
          setShowVerificationModal(false);
          setShouldProceed(true); // or other action
        }}
      />
        {verificationModalVisible && (
      <VerificationModal
        visible={verificationModalVisible}
        mobileNumber={mobileNumber ||''}
        applicationId={id || ''}
        onClose={() => setVerificationModalVisible(false)}
        onCloseNavigation={() => navigation.goBack()}
        isAmendment={false} // Set to true if this is an amendment
        referenceNo={application?.referenceNo || ''}
      />
    )}
      
      {shouldProceed && (
        <RenewalForm
          renderStep={(step, handleNext, handlePrevious) => {
            const handleRenewal = async (
              newData: Partial<PesticidesRenewalApplication>,
              requiredDocs?: RequiredDocsPesticidesRenewal,
              navigatePreview?: boolean,
            ) => {
              if (!application) return;
              if (!application.id) {
                console.error('Application ID is missing');
                return;
              }
              // console.log('id 2', application.id)
              try {
                const updatedFormData: PesticidesApplication = {
                  ...application,
                  renewalData: {
                    ...application.renewalData,
                    id: application.renewalData?.id || '',
                    challanDetails: {
                      ...(application.renewalData?.challanDetails ?? {}),
                      ...(newData.challanDetails ?? {}),
                    },
                    formData: {
                      ...application.renewalData?.formData,
                      requiredDocs: {
                        ...(application.renewalData?.formData?.requiredDocs ?? {}),
                        ...(requiredDocs ?? newData.formData?.requiredDocs ?? {}),
                      },
                    },
                  },
                };
          
                showLoading();
                const response = await updatePesticideRenwal(updatedFormData);
        
                setApplication(response);
                // if (navigatePreview) {
                //   // For the final submission (case 3)
                //   setMobileNumber(response.formData?.applicantDetails?.mobileNumber || '');
                //   setVerificationModalVisible(true);
                // } else {
                //   // For intermediate steps
                //   handleNext();
                //   if (scrollViewRef.current) {
                //     scrollToTop();
                //   }
                // }
                // }
                
                 if (response.id) {
                  setApplication(response);
                  setMobileNumber(response.formData?.applicantDetails?.mobileNumber || '');
                  if (!navigatePreview) {
                    handleNext();
                    if (scrollViewRef.current) {
                      scrollToTop();
                    }
                  } else {
                    navigation.navigate('UserTabs', {
                      screen: 'Licence',
                      params: {
                        screen: 'RenewalPreviewScreen',
                        params: {
                          id: response?.id,
                          docs: response?.renewalData?.formData?.requiredDocs,
                          mobile: response.formData?.applicantDetails?.mobileNumber,
                          referenceNo: response?.referenceNo,
                        },
                      },
                    });
                  }
                }
              } catch (error: unknown) {
                console.error('Error updating application:', error);
                console.error(error);
              } finally {
                hideLoading();
              }
            };

            const fetchDistrictRenewal = async () => {
              try {
                showLoading();
                if (application?.id) {
                  const result = await getPesticideRenewal(application.id);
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

            const handlePreview = async (data: Partial<PesticidesRenewalFormData>) => {
              const documents = data?.requiredDocs;
              const formatDocuments = (docs?: Document[]) =>
                Array.isArray(docs)
                  ? docs.map((doc) => ({
                      id: doc?.id || '',
                      name: doc?.name || '',
                      url: doc?.url || '',
                    }))
                  : [];

              const requiredDocuments = {
                uploadFormAWithSignature: formatDocuments(documents?.uploadFormAWithSignature),
                requestLetterFirm: formatDocuments(documents?.requestLetterFirm),
                originalSeedLicense: formatDocuments(documents?.originalSeedLicense),
                latestFormD: formatDocuments(documents?.latestFormD),
                selfCertifiedNonConviction: formatDocuments(documents?.selfCertifiedNonConviction),
                bioDataPersonResponsible: formatDocuments(documents?.bioDataPersonResponsible),
                nominationOfAuthorized: formatDocuments(documents?.nominationOfAuthorized),
                copyOfSelfDeclaration: formatDocuments(documents?.copyOfSelfDeclaration),
                proofOfOwnership: formatDocuments(documents?.proofOfOwnership),
                detailsOfProcessingFacility: formatDocuments(
                  documents?.detailsOfProcessingFacility,
                ),
                seedProductionPlan: formatDocuments(documents?.seedProductionPlan),
                districtWiseMarketPlan: formatDocuments(documents?.districtWiseMarketPlan),
                latestAuthenticCopies: formatDocuments(documents?.latestAuthenticCopies),
                inspectionReport: formatDocuments(documents?.inspectionReport),
                otherDocs: formatDocuments(documents?.otherDocs),
              };

              await handleRenewal(application.formData as PesticidesRenewalApplication, requiredDocuments, true);
            };

            return (
              <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAwareScrollView
                  ref={scrollViewRef}
                  enableOnAndroid={true}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ flexGrow: 1 }}
                  enableResetScrollToCoords={false}>
                  {/* <View style={styles.helpTextContainer}>
                <Text style={styles.helpText}>Seed district license application form</Text>
              </View> */}

                  {(() => {
                    if (showVerificationModal) return null;
                    switch (step) {
                      case 1:
                        return (
                        <PreviewStep
                            form='FORM-III'
                            license={license as License}
                            seedsApplication={application}
                            path="district"
                            nextStep={() => handleRenewal(application.formData as PesticidesRenewalApplication)}
                            prevStep={fetchDistrictRenewal}
                            isRenewal={true}
                            licenseType={LicenseType.pesticide_household}
                            url={application?.formData?.licenseDoc?.url}
                          />
                        );
                      case 2:
                        return (
                          <RenewalPesticideChallan
                            Application={application}
                            nextStep={handleRenewal}
                            prevStep={fetchDistrictRenewal}
                          />
                        );
                      case 3:
                        return (
                          <ListOfRenewalDocuments
                            pedesticidesApplication={application}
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

export default PesticidesRenewalForm;