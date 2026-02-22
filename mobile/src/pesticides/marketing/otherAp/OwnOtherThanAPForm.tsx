import React, { useCallback, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import PesticidesMarketingLicense from '../MarketingLicenseForm';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import {
  useRoute,
  RouteProp,
  useFocusEffect,
  CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../composable/pesticides';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingRequriedDocs.interface';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import StepFourOtherAp from './StepFourOtherAp';
import StepTwoMarketing from '../StepTwoMarketing';
import { LicenseType } from '../../../home/ChecklistModal';
import StepThreeOtherAp from './StepThreeOtherAP';
import StepSixOtherAP from './StepSix';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import StepFive from '../common-steps/stepFive';
import DistributorStep from '../withInAp/DistributorStep';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesMarketingOwnOtherThanAPForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesMarketingOwnOtherThanAPForm(): React.JSX.Element {
  const [application, setApplication] = useState<NonApPesticidesMarketingOwnProductsApplication>(
    {} as NonApPesticidesMarketingOwnProductsApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingOwnOtherThanAPForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const {
    updateNonApPesticidesMarketingOwnProductsApplication,
    getNonApPesticidesMarketingOwnProductsApplication,
  } = usePesticides();
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          //  showLoading();
          if (id) {
            const result = await getNonApPesticidesMarketingOwnProductsApplication(id);
            setApplication(result);
          }
        } catch (error) {
          console.error('Error fetching applicant:', error);
        } finally {
          //   hideLoading();
        }
      };

      fetchData();
    }, [id]),
  );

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
        pesticides: newUnit.pesticides !== undefined ? newUnit.pesticides : existingUnit.pesticides,
      };
    });
  };

  return (
    <PesticidesMarketingLicense
      stepCount={7}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleNonApPesticidesMarketingOwnProductsApplication = async (
          data: Partial<NonApPesticidesMarketingOwnProductsFormData>,
          requiredDocuments?: NonApPesticidesMarketingRequiredDocs,
          navigatePreview?: boolean,
        ) => {
          const updateApData: NonApPesticidesMarketingOwnProductsApplication = {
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
              responsibleQualityPerson: Array.isArray(data.responsibleQualityPerson)
                ? data.responsibleQualityPerson
                : (application.formData?.responsibleQualityPerson ?? []),
              responsibleDayToDayPerson: Array.isArray(data.responsibleDayToDayPerson)
                ? data.responsibleDayToDayPerson
                : (application.formData?.responsibleDayToDayPerson ?? []),
              responsibleAuthorizedPerson:  Array.isArray(data.responsibleAuthorizedPerson)
                ? data.responsibleAuthorizedPerson
                : (application.formData?.responsibleAuthorizedPerson ?? []),
              saleAddress: data.saleAddress ?? application.formData?.saleAddress ?? [],
              otherApRequiredDocs: {
                ...application.formData?.otherApRequiredDocs,
                ...(requiredDocuments ?? data.otherApRequiredDocs ?? {}),
              },
              mainManufactureUnitDetails: {
                ...application.formData?.mainManufactureUnitDetails,
                ...data.mainManufactureUnitDetails,
              },
              manufactureUnitDetails: updateManufacturingUnits(
                data.manufactureUnitDetails,
                application.formData?.manufactureUnitDetails,
              ),
              distributors: Array.isArray(data.distributors)
                ? data.distributors
                : (application.formData?.distributors ?? []),
            },
          };
          try {
            const response =
              await updateNonApPesticidesMarketingOwnProductsApplication(updateApData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
                scrollToTop();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'OwnOtherWithInApPreviewScreen',
                    params: {
                      id: response.id,
                      navigationToScreen: 'OwnOtherWithInApPreviewScreen',
                      referenceID: response.referenceNo,
                      title: 'Pesticides license',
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
        const handlePrev = () => {
          handlePrevious();
        };

        const handlePreview = async (data: NonApPesticidesMarketingRequiredDocs) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                  id: doc?.id || '',
                  name: doc?.name || '',
                  url: doc?.url || '',
                  label: doc?.label || '',
                }))
              : [];

          const requiredDocuments : NonApPesticidesMarketingRequiredDocs = {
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
            // districtLicense: formatDocuments(data?.districtLicense),
            otherDocs: formatDocuments(data?.otherDocs),
          };

          await handleNonApPesticidesMarketingOwnProductsApplication(
            application.formData,
            requiredDocuments,
            true,
          );
        };

        return (
          <ScrollView ref={scrollViewRef} keyboardShouldPersistTaps="handled">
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
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      pesticidesData={application}
                      isMarketing
                      licenseType={LicenseType.PESTICIDES_MARKETING_OTHERTHANAP}
                      isNotified={false}
                    />
                  );
                case 2:
                  return (
                    <StepThreeOtherAp
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 3:
                  return (
                    <StepTwoMarketing
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                      manufacureUnitDetails={application.formData?.manufactureUnitDetails ?? []}
                    />
                  );
                case 4:
                  return (
                    <StepFourOtherAp
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 5:
                  return (
                    <DistributorStep
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 6:
                  return (
                    <StepFive
                      nextStep={handleNonApPesticidesMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 7:
                  return (
                    <StepSixOtherAP
                      nextStep={(data) =>
                        handlePreview(data as NonApPesticidesMarketingRequiredDocs)
                      }
                      prevStep={handlePrev}
                      pesticidesData={application}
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

export default PesticidesMarketingOwnOtherThanAPForm;
