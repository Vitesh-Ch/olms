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
import { usePreview } from '../../../composable/Pdf';
import { usePesticides } from '../../../composable/pesticides';
import { LicenseType } from '../../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import PesticidesLicense from '../../manufacturing/ManufacturingLicenseForm';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideMarketingByOthersRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersRequiredDocs.interface';
import StepTwoMarketing from './StepTwoMarketing';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import StepThree from './StepThree';
import StepFourmbo from './StepFourmbo';
import StepFivembo from './StepFivembo';
import StepSix from './StepSixmbo';
import StepFive from '../common-steps/stepFive';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import StepFourOtherApmbo from './StepFourOtherAP';
import { Document } from '../../../../shared/interfaces/document/document.interface';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesMarketingByOthersForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesMarketingByOthersForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticideMarketingByOthersApplication>(
    {} as PesticideMarketingByOthersApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'ManufacturingNocLicenseofrm'>>();
  const id = route.params?.id;

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { pesticidesManufacturePreview } = usePreview();
  const {
    updateOwnMarketingOtherApplication,
    getOwnMarketingOtherApplication,
    getOwnMarketingbyOtherApplication,
  } = usePesticides();

  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };

  const fetchData = async () => {
    try {
      showLoading();
      if (id) {
        const result = await getOwnMarketingbyOtherApplication(id);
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

    if (isMounted) {
      fetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  return (
    <PesticidesLicense
      stepCount={8}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleOwnAndOtherMarketingForm = async (
          data: Partial<PesticideMarketingByOthersFormData>,
          marketingByOthersRequiredDocs?: PesticideMarketingByOthersRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updateManufacturingUnits = (
            newUnits: ManufacturingUnitDetails[] | undefined,
            existingUnits: ManufacturingUnitDetails[] | undefined,
          ): ManufacturingUnitDetails[] => {
            if (!newUnits) return existingUnits || [];
            if (!existingUnits) return newUnits;

            return newUnits.map((newUnit, index) => {
              const existingUnit = existingUnits[index] || {};
              return {
                ...existingUnit,
                ...newUnit,
                pesticides:
                  newUnit.pesticides !== undefined ? newUnit.pesticides : existingUnit.pesticides,
              };
            });
          };

          const updatedFormData: PesticideMarketingByOthersApplication = {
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
              applicantQualification: {
                ...application.formData?.applicantQualification,
                ...data.applicantQualification,
              },
              chemistQualification:
                data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              responsibleQualityPerson:
                data.responsibleQualityPerson ?? application.formData?.responsibleQualityPerson ?? [],
              responsibleDayToDayPerson: data.responsibleDayToDayPerson ?? application.formData?.responsibleDayToDayPerson ?? [],
              responsibleAuthorizedPerson: data.responsibleAuthorizedPerson ?? application.formData?.responsibleAuthorizedPerson ?? [],
              mainManufacturingUnitWithinAp: {
                ...application.formData?.mainManufacturingUnitWithinAp,
                ...data.mainManufacturingUnitWithinAp,
              },
              manufacturingUnitWithinAp: updateManufacturingUnits(
                data.manufacturingUnitWithinAp,
                application.formData?.manufacturingUnitWithinAp,
              ),
              manufacturingUnitsOtherThanAp: updateManufacturingUnits(
                data.manufacturingUnitsOtherThanAp,
                application.formData?.manufacturingUnitsOtherThanAp,
              ),
              coMarketingbyOthersManufacturingUnit: updateManufacturingUnits(
                data.coMarketingbyOthersManufacturingUnit,
                application.formData?.coMarketingbyOthersManufacturingUnit,
              ),
              marketingByOthersRequiredDocs: {
                ...application.formData?.marketingByOthersRequiredDocs,
                ...(marketingByOthersRequiredDocs ?? data.marketingByOthersRequiredDocs ?? {}),
              },

              distributors: data.distributors ?? application.formData?.distributors ?? [],
              saleAddress: data.saleAddress ?? application.formData?.saleAddress ?? [],

            },
          };

          try {
            showLoading();
            const response = await updateOwnMarketingOtherApplication(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
                scrollToTop();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'MarketedbyothersPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'MarketedbyothersPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'Marketed by others License',
                    },
                  },
                });
              }
            }
          } catch (error: unknown) {
            console.error('Submission error:', error);
          } finally {
            hideLoading();
          }
        };

        const fetchOwnAndOtherMarketingForm = async () => {
          await fetchData();
          handlePrevious();
          if (scrollViewRef.current) {
            scrollToTop();
          }
        };
        const handlePreview = async (data: PesticideMarketingByOthersRequiredDocs) => {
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
            ...application.formData?.marketingByOthersRequiredDocs,
            ...data,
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
            addressOfOffice: formatDocuments(data?.addressOfOffice),
            leaflets: formatDocuments(data?.leaflets),
            declaration: formatDocuments(data?.declaration),
            copiesOfPCs: formatDocuments(data?.copiesOfPCs),
            districtLicense: formatDocuments(data?.districtLicense),
          };

          await handleOwnAndOtherMarketingForm(application.formData, requiredDocuments, true);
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
                  Pesticide marketing permission license application form
                </Text>
              </View>

              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOneScreen
                        nextStep={handleOwnAndOtherMarketingForm}
                        pesticidesData={application}
                        isMarketing
                        licenseType={LicenseType.PESTICIDE_MARKETING_OWNANDOTHERAP}
                        isNotified={false}
                      />
                    );
                  case 2:
                    return (
                      <StepThree
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                      />
                    );
                  case 3:
                    return (
                      <StepTwoMarketing
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                        downloadDocs={false}
                      />
                    );
                  case 4:
                    return (
                      <StepFourmbo
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                      />
                    );

                  case 5:
                    return (
                      <StepFourOtherApmbo
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                      />
                    )
                  case 6:
                    return (
                      <StepFivembo
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                      />
                    );
                  case 7:
                    return (
                      <StepFive
                        pesticidesData={application}
                        nextStep={handleOwnAndOtherMarketingForm}
                        prevStep={fetchOwnAndOtherMarketingForm}
                      />
                    );
                  case 8:
                    return (
                      <StepSix
                        pesticidesData={application}
                        nextStep={(data) =>
                          handlePreview(data as PesticideMarketingByOthersRequiredDocs)
                        }
                        prevStep={fetchOwnAndOtherMarketingForm}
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
    marginBottom: 10,
  },
});

export default PesticidesMarketingByOthersForm;
