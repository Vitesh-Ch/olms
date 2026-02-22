import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import StepOne from '../steps/StepOne';
import { theme } from '../../theme/core';
import SeedLicenseForm from '../license-form/SeedLisenseForm';
import StepThree from '../steps/StepThree';
import StepSix from '../steps/StepSix';
import Step4 from '../steps/StepFour';
import StepTwo from '../steps/StepTwo';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import { useSeeds } from '../../composable/seeds';
import { RequiredDocumentsForDistrict } from '../../../shared/interfaces/document/requiredDocuments.interface';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenseType } from '../../home/ChecklistModal';
import ChallanStep from '../../shared/screens/ChallanStep';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PreviewStep from '../../shared/screens/PreviewStep';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'DistrictLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function DistrictLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsDistrictApplication>(
    {} as SeedsDistrictApplication,
  );
  const { updateDistrictSeedLicense, getDistrictSeedLicense } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const route = useRoute<RouteProp<LicenceStackParamList, 'DistrictLicenseForm'>>();
  const id = route.params?.id;

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.SEED_DISTRICT_NEW;
  const isNotified = false;

  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };
  const fetchData = async () => {
    try {
      if (id) {
        const result = await getDistrictSeedLicense(id);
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
        const handleDistrictLicense = async (
          newData: Partial<SeedsDistrictFormData>,
          requiredDocuments?: RequiredDocumentsForDistrict,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: SeedsDistrictApplication = {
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
              convictedDetails: {
                ...application.formData?.convictedDetails,
                ...newData.convictedDetails,
              },
              sourceCertificateDetails:
                newData.sourceCertificateDetails ??
                application.formData?.sourceCertificateDetails ??
                [],
              saleAddress: {
                ...application.formData?.saleAddress,
                ...newData.saleAddress,
              },
              responsiblePersons:
                newData.responsiblePersons ?? application.formData?.responsiblePersons ?? [],
              challanDetails: {
                ...application.formData.challanDetails,
                ...newData.challanDetails,
              },
              requiredDocuments: {
                ...application.formData?.requiredDocuments,
                ...(requiredDocuments ?? newData.requiredDocuments ?? {}),
              },
              storageAddresses:
                newData.storageAddresses ?? application.formData?.storageAddresses ?? [],
            },
          };
          try {
            showLoading();
            const response = await updateDistrictSeedLicense(updatedFormData);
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
                    screen: 'DistrictPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'DistrictPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'District License',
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

        const fetchDistrictLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getDistrictSeedLicense(application.id);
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

        const handlePreview = async (data: RequiredDocumentsForDistrict) => {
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
            // sourceCertificate: formatDocuments(data?.sourceCertificate),
            uploadSignedFormA: formatDocuments(data?.uploadSignedFormA),
          };


          await handleDistrictLicense(application.formData, requiredDocuments, true);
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
                      <StepOne
                        seedsApplication={application}
                        nextStep={handleDistrictLicense}
                        licenseType={licenseType}
                      />
                    );
                  case 2:
                    return (
                      <StepTwo
                        seedsDistrictApplication={application}
                        nextStep={handleDistrictLicense}
                        prevStep={fetchDistrictLicense}
                      />
                    );
                  case 3:
                    return (
                      <StepThree
                        seedsApplication={application}
                        nextStep={handleDistrictLicense}
                        prevStep={fetchDistrictLicense}
                      />
                    );
                  case 4:
                    return (
                      <Step4
                        seedsDistrictApplication={application}
                        nextStep={handleDistrictLicense}
                        prevStep={fetchDistrictLicense}
                      />
                    );
                  case 5:
                    return (
                      <ChallanStep
                        Application={application}
                        nextStep={handleDistrictLicense}
                        prevStep={fetchDistrictLicense}
                        onRefreshChallan={fetchData}
                        key={application?.formData?.challanDetails?.paymentStatus}
                      />
                    );
                  case 6:
                    return (
                      <PreviewStep
                        form='FORM-A'
                        seedsApplication={application}
                        path="district"
                        nextStep={() => handleDistrictLicense(application.formData)}
                        prevStep={fetchDistrictLicense}
                      />
                    );
                  case 7:
                    return (
                      <StepSix
                        seedsApplication={application}
                        nextStep={handlePreview}
                        prevStep={fetchDistrictLicense}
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

export default DistrictLicenseForm;
