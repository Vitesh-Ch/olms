import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import PesticidesMarketingLicense from '../MarketingLicenseForm';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { usePesticides } from '../../../composable/pesticides';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import StepThreeCoMarketing from './StepThreeCoMarketing';
import StepFive from '../common-steps/stepFive';
import StepTwoMarketing from './StepTwoMarketing';
import { LicenseType } from '../../../home/ChecklistModal';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import StepSixCoMarketing from './StepSix';
import StepFourOtherAp from './StepFourCoMarketing';
import { PesticidesCoMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import StepFivembo from '../marketedByOthers/StepFivembo';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesOwnAndCoMarketingForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesOwnAndCoMarketingForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticideCoMarketingApplication>(
    {} as PesticideCoMarketingApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesOwnAndCoMarketingForm'>>();
  const id = route.params?.id;

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateCoMarketingApApplication, getCoMarketingApApplication } = usePesticides();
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
          const result = await getCoMarketingApApplication(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
          }
        }
      } catch (error) {
        console.error('Error fetching applicant:', error);
      } finally {
        hideLoading();
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <PesticidesMarketingLicense
      stepCount={7}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesMarketingLicense = async (
          data: Partial<PesticideCoMarketingFormData>,
          requiredDocuments?: PesticidesCoMarketingRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updateApData: PesticideCoMarketingApplication = {
            ...application,
            formData: {
              ...application.formData,
              applicantDetails: {
                ...application.formData?.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application.formData?.applicantAddress,
                ...data.applicantAddress,
              },
              ownManufactureUnitDetails:
                data.ownManufactureUnitDetails ??
                application.formData?.ownManufactureUnitDetails ??
                [],
              otherManufactureUnitDetails:
                data.otherManufactureUnitDetails ??
                application.formData?.otherManufactureUnitDetails ??
                [],
              coMarketingManufactureUnitDetails:
                data.coMarketingManufactureUnitDetails ??
                application.formData?.coMarketingManufactureUnitDetails ??
                [],
              applicantQualification: {
                ...application.formData?.applicantQualification,
                ...data.applicantQualification,
              },
              mainManufactureUnitDetails: {
                ...application.formData?.mainManufactureUnitDetails,
                ...data.mainManufactureUnitDetails,
              },
              chemistQualification:
                data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              responsibleQualityPerson:
                data.responsibleQualityPerson ?? application.formData?.responsibleQualityPerson ?? [],
              responsibleDayToDayPerson: data.responsibleDayToDayPerson ?? application.formData?.responsibleDayToDayPerson ?? [],
              responsibleAuthorizedPerson: data.responsibleAuthorizedPerson ?? application.formData?.responsibleAuthorizedPerson ?? [],
              saleAddress: data.saleAddress ?? application.formData?.saleAddress ?? [],
              coMarketingApRequiredDocs: {
                ...application.formData?.coMarketingApRequiredDocs,
                ...(requiredDocuments ?? data.coMarketingApRequiredDocs ?? {}),
              },
              distributors: Array.isArray(data.distributors)
                ? data.distributors
                : application.formData?.distributors ?? []
            },
          };
          try {
            const response = await updateCoMarketingApApplication(updateApData);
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
                    screen: 'CoMarketingPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'CoMarketingPreviewScreen',
                      referenceID: response.referenceNo, title: 'Co-Marketing License'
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

        const handlePrev = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getCoMarketingApApplication(application.id);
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

        const handlePreview = async (data: PesticidesCoMarketingRequiredDocs) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
                label: doc?.label || '',
              }))
              : [];

          const requiredDocsForPesticidesCoMarketing = {
            requestLetter: formatDocuments(data?.requestLetter),
            formIII: formatDocuments(data?.formIII),
            affidavit: formatDocuments(data?.affidavit),
            undertakingDocs: formatDocuments(data?.undertakingDocs),
            resolutionCopy: formatDocuments(data?.resolutionCopy),
            responsiblePersonDocs: formatDocuments(data?.responsiblePersonDocs),
            authorizedPersonDocs: formatDocuments(data?.authorizedPersonDocs),
            monthlySalesReport: formatDocuments(data?.monthlySalesReport),
            nonOffenceCertificate: formatDocuments(data?.nonOffenceCertificate),
            qualityPerformanceCertificate: formatDocuments(data?.qualityPerformanceCertificate),
            cibrcDocs: formatDocuments(data?.cibrcDocs),
            leaflets: formatDocuments(data?.leaflets),
            addressOfOffice: formatDocuments(data?.addressOfOffice),
            declaration: formatDocuments(data?.declaration),
            copiesOfPCs: formatDocuments(data?.copiesOfPCs),
            districtLicense: formatDocuments(data?.districtLicense),
          };

          await handlePesticidesMarketingLicense(
            application.formData,
            requiredDocsForPesticidesCoMarketing,
            true,
          );
        };

        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={pesticdesStyles.helpTextContainer}>
                <Text style={pesticdesStyles.helpText}>
                  Pesticide marketing permission licence application form
                </Text>
              </View>

              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOneScreen
                        nextStep={handlePesticidesMarketingLicense}
                        pesticidesData={application}
                        isMarketing
                        licenseType={LicenseType.PESTICIDES_COMARKETING}
                        isNotified={false}
                      />
                    );
                  case 2:
                    return (
                      <StepThreeCoMarketing
                        nextStep={handlePesticidesMarketingLicense}
                        prevStep={handlePrev}
                        pesticidesData={application}
                      />
                    );
                  case 3:
                    return (

                      <StepTwoMarketing
                        nextStep={handlePesticidesMarketingLicense}
                        prevStep={handlePrev}
                        pesticidesData={application}
                      />
                    );
                  case 4:
                    return (
                      // <StepFour
                      //   nextStep={handlePesticidesMarketingLicense}
                      //   prevStep={handlePrev}
                      //   pesticidesData={application}
                      // />
                      <StepFourOtherAp
                        nextStep={handlePesticidesMarketingLicense}
                        prevStep={handlePrev}
                        pesticidesData={application}
                      />
                    );
                  case 5:
                    return (
                      <StepFivembo
                        pesticidesData={application}
                        nextStep={handlePesticidesMarketingLicense}
                        prevStep={handlePrev}
                      />
                    );
                  case 6:
                    return (
                      <StepFive
                        nextStep={handlePesticidesMarketingLicense}
                        prevStep={handlePrev}
                        pesticidesData={application}
                      />
                    );
                  case 7:
                    return (
                      <StepSixCoMarketing
                        nextStep={handlePreview}
                        prevStep={handlePrev}
                        pesticidesData={application}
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

export default PesticidesOwnAndCoMarketingForm;
