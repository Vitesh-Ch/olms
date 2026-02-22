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
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { theme } from '../../../../theme/core';
import PreviewStep from '../../../../shared/screens/PreviewStep';
import RenewalChallan from '../../RenewalChallan';
import {

  SeedsRenewalApplication,
  SeedsRenewalFormData,
  StateRenewalDocs,
  RenewalDistrictDocs,
} from '../../../../../shared/interfaces/seeds/renewal/renewalAmendment';
import StateListOfDocuments from './StateListOfDocuments';
import ListOfDocuments from '../district/ListOfDocuments';
import { LicenseType } from '../../../../home/ChecklistModal';
import { useSeeds } from '../../../../composable/seeds';
import ConformationModal from '../ConfirmationModel';
import { License } from '../../../../../shared/interfaces/checkList/checkListType';
import { SeedsApplicationType } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { FirmDetails } from '../../../../../shared/interfaces/additionalInterfaces/firmDetails.interface';
import { ChallanDetails } from '../../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { RenewalStepOne } from './RenewalStep1';
import { Level } from '../../../../../shared/utilities/enum/level';
import ChallanStep from '../../../../shared/screens/ChallanStep';


type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'SeedsStateRenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function SeedsStateRenewalForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsApplicationType>(
    {} as SeedsApplicationType,
  );
  // const { seedsPdfPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateSeedsRenewalData, getSeedsRenewalData } = useSeeds();
  const route = useRoute<RouteProp<LicenceStackParamList, 'SeedsStateRenewalForm'>>();
  const id = route.params?.id;
  const license = route.params?.license;
  const level = route.params?.level || Level.STATE; // Default to STATE if not provided
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const [showVerificationModal, setShowVerificationModal] = useState<boolean>(true);
  const [shouldProceed, setShouldProceed] = useState(false);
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
            const handleStateRenewal = async (
              newData: Partial<SeedsRenewalApplication>,
              requiredDocuments?: StateRenewalDocs | RenewalDistrictDocs,
              navigatePreview?: boolean,
            ) => {
              // Early return if no application data
              if (!application) return;
              if (!application.id) return;

              const updatedFormData: SeedsApplicationType = {
                ...application,
                renewalData: {
                  ...application.renewalData,
                  id: application.renewalData?.id || '',
                  challanDetails: application.renewalData?.challanDetails ?? newData.challanDetails ?? {} as ChallanDetails,
                  formData: {
                    // Ensure formData exists by providing a fallback object
                    ...(application.renewalData?.formData || {}),
                    // Merge applicantDetails safely
                    applicantDetails: {
                        ...(application.renewalData?.formData?.applicantDetails || {}),
                        ...(newData.formData?.applicantDetails || {}),
                    } as Applicant,
                    // Merge postalAddress safely
                    postalAddress: {
                        ...(application.renewalData?.formData?.postalAddress || {}),
                        ...(newData.formData?.postalAddress || {}),
                    } as Address,
                    // Merge firmDetails safely
                    firmDetails: {
                        ...(application.renewalData?.formData?.firmDetails || {}),
                        ...(newData.formData?.firmDetails || {}),
                    } as FirmDetails,
                    // Merge saleAddress safely
                    saleAddress: {
                        ...(application.renewalData?.formData?.saleAddress || {}),
                        ...(newData.formData?.saleAddress || {}),
                    } as Address,
                    // Use new storage addresses directly to prevent duplication
                    storageAddresses:
                        newData.formData?.storageAddresses ||
                        application.renewalData?.formData?.storageAddresses ||
                        [],

                    responsiblePersons:
                        newData.formData?.responsiblePersons ||
                        application.renewalData?.formData?.responsiblePersons ||
                        [],
                    notifiedKinds:
                        newData.formData?.notifiedKinds || application.renewalData?.formData?.notifiedKinds || [],

                    nonNotifiedVarieties:
                        newData.formData?.nonNotifiedVarieties ||
                        application.renewalData?.formData?.nonNotifiedVarieties ||
                        [],
                    // Use new processing addresses directly to prevent duplication
                    processingAddresses:
                        newData.formData?.processingAddresses ||
                        application.renewalData?.formData?.processingAddresses ||
                        [],
                    // Merge rdPersonalDetails safely
                    rdPersonalDetails: {
                        ...(application.renewalData?.formData?.rdPersonalDetails || {}),
                        ...(newData.formData?.rdPersonalDetails || {}),
                    },
                    // Use new rAndDFarm data directly to prevent duplication
                    rAndDFarm: newData.formData?.rAndDFarm || application.renewalData?.formData?.rAndDFarm || [],
                    // Merge requiredDocsForDistrict safely
                    requiredDocsForDistrict: {
                        ...(application.renewalData?.formData?.requiredDocsForDistrict || {}),
                        ...(newData.formData?.requiredDocsForDistrict || {}),
                    },
                    isVerified:
                        newData.formData?.isVerified ?? application.renewalData?.formData.isVerified ?? undefined,
                    // Merge requiredDocsForState safely
                    requiredDocsForState: {
                        ...(application.renewalData?.formData?.requiredDocsForState || {}),
                        ...(newData.formData?.requiredDocsForState || {}),
                    },
                } as SeedsRenewalFormData,
              },
            };

              // Handle legacy applications - copy form data to main application structure
              // This matches the web implementation for legacy handling
              // Since this is SeedsStateRenewalForm, we know it's state level
              if ((application as any).isLegacy && step === 1) {
                updatedFormData.formData = {
                  ...application.formData,
                  firmDetails: {
                    ...application.formData?.firmDetails,
                    ...(newData.formData?.firmDetails as FirmDetails),
                  } as FirmDetails,
                  postalAddress: newData.formData?.postalAddress as Address,
                  saleAddress: newData.formData?.saleAddress as Address,
                  applicantDetails: {
                    ...application.formData?.applicantDetails,
                    ...(newData.formData?.applicantDetails as Applicant),
                  } as Applicant,
                  storageAddresses: newData.formData?.storageAddresses || [],
                };
              }
              try {
                showLoading();
                const response = await updateSeedsRenewalData(updatedFormData);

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
                        screen: 'RenewalPreviewScreen',
                        params: {
                          id: response.id,
                          docs: level === Level.DISTRICT ? response?.renewalData?.formData.requiredDocsForDistrict : response?.renewalData?.formData.requiredDocsForState,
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

            const fetchStateRenewal = async () => {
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
              const formatDocuments = (docs?: Document[]) =>
                Array.isArray(docs)
                  ? docs.map((doc) => ({
                    id: doc?.id || '',
                    name: doc?.name || '',
                    url: doc?.url || '',
                    label: doc?.label || '',
                  }))
                  : [];

              let requiredDocuments: StateRenewalDocs | RenewalDistrictDocs;
              let renewalData: Partial<SeedsRenewalApplication>;

              if (level === Level.DISTRICT) {
                const documents = data?.requiredDocsForDistrict;
                requiredDocuments = {
                  requestLetter: formatDocuments(documents?.requestLetter),
                  proofOfOwnership: formatDocuments(documents?.proofOfOwnership),
                  rentalPremises: formatDocuments(documents?.rentalPremises),
                  selfCertified: formatDocuments(documents?.selfCertified),
                  seedSale: formatDocuments(documents?.seedSale),
                  originalLicense: formatDocuments(documents?.originalLicense),
                  formC: formatDocuments(documents?.formC),
                  otherDocs: formatDocuments(documents?.otherDocs),
                } as RenewalDistrictDocs;

                renewalData = {
                  formData: {
                    ...data,
                    requiredDocsForDistrict: requiredDocuments,
                    // Ensure required fields are present
                    applicantDetails: data.applicantDetails || application.renewalData?.formData?.applicantDetails || {} as Applicant,
                    postalAddress: data.postalAddress || application.renewalData?.formData?.postalAddress || {} as Address,
                    firmDetails: data.firmDetails || application.renewalData?.formData?.firmDetails || {} as FirmDetails,
                    saleAddress: data.saleAddress || application.renewalData?.formData?.saleAddress || {} as Address,
                  } as SeedsRenewalFormData,
                };
              } else {
                const documents = data?.requiredDocsForState;
                requiredDocuments = {
                  requestLetterOfTheFirm: formatDocuments(documents?.requestLetterOfTheFirm),
                  formC: formatDocuments(documents?.formC),
                  originalSeedLicense: formatDocuments(documents?.originalSeedLicense),
                  seedSales: formatDocuments(documents?.seedSales),
                  nonConvictionCertificate: formatDocuments(documents?.nonConvictionCertificate),
                  rentalPremises: formatDocuments(documents?.rentalPremises),
                  proofOfOwnership: formatDocuments(documents?.proofOfOwnership),
                  validRandDCertificate: formatDocuments(documents?.validRandDCertificate),
                  RandDFacilities: formatDocuments(documents?.RandDFacilities),
                  validLeaseAgreement: formatDocuments(documents?.validLeaseAgreement),
                  otherDocs: formatDocuments(documents?.otherDocs),
                } as StateRenewalDocs;

                renewalData = {
                  formData: {
                    ...data,
                    requiredDocsForState: requiredDocuments,
                    // Ensure required fields are present
                    applicantDetails: data.applicantDetails || application.renewalData?.formData?.applicantDetails || {} as Applicant,
                    postalAddress: data.postalAddress || application.renewalData?.formData?.postalAddress || {} as Address,
                    firmDetails: data.firmDetails || application.renewalData?.formData?.firmDetails || {} as FirmDetails,
                    saleAddress: data.saleAddress || application.renewalData?.formData?.saleAddress || {} as Address,
                  } as SeedsRenewalFormData,
                };
              }

              await handleStateRenewal(renewalData, requiredDocuments, true);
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
                      Seed {level === Level.DISTRICT ? 'District' : 'State'} license application form
                    </Text>
                  </View>

                  {(() => {
                    switch (step) {
                      case 1:
                        return (
                          <RenewalStepOne
                          renewalApplicationData={application}
                          onNext={handleStateRenewal}
                          onPrevious={fetchStateRenewal}
                          level={application.applicationForm?.level as Level}
                          />
                        );
                      case 2:
                        return (
                          <PreviewStep
                            form='FORM-C'
                            license={license as License}
                            seedsApplication={application}
                            path={level === Level.DISTRICT ? "district" : "state"}
                            nextStep={() => handleStateRenewal({ formData: application.renewalData?.formData })}
                            prevStep={fetchStateRenewal}
                            isRenewal={true}
                            level={level as Level}
                            licenseType={level === Level.DISTRICT ? LicenseType.SEED_DISTRICT_RENEWAL : LicenseType.SEED_STATE_RENEWAL}
                          />
                        );
                      case 3:
                        return (
                            // <RenewalChallan
                            //   Application={application as any}
                            //   nextStep={handleStateRenewal as any}
                            //   prevStep={fetchStateRenewal}
                            // />
                          <ChallanStep
                            Application={application}
                            nextStep={handleStateRenewal as any}
                            prevStep={fetchStateRenewal}
                            onRefreshChallan={fetchStateRenewal}
                            //isRenewal={true}
                          />
                        );
                      case 4:
                        return level === Level.DISTRICT ? (
                          <ListOfDocuments
                            seedsApplication={application}
                            nextStep={handlePreview}
                            prevStep={fetchStateRenewal}
                          />
                        ) : (
                          <StateListOfDocuments
                            seedsApplication={application}
                            nextStep={handlePreview}
                            prevStep={fetchStateRenewal}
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

export default SeedsStateRenewalForm;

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
