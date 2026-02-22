import React, { useRef } from 'react';
import {
  useRoute,
  RouteProp,
  useFocusEffect,
  CompositeNavigationProp,
  useNavigation,
} from '@react-navigation/native';
import { useState, useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { ApPesticideMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingRequiredDocs.interface';
import { usePesticides } from '../../../composable/pesticides';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import PesticidesMarketingLicense from '../MarketingLicenseForm';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import StepThreeMarketing from '../StepThreeMarketing';
import StepFive from '../common-steps/stepFive';
import StepFour from './StepFour';
import StepSix from './StepSix';
import StepTwoMarketing from '../StepTwoMarketing';
import { LicenseType } from '../../../home/ChecklistModal';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import DistributorStep from './DistributorStep';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesMarketingOwnOtherThanAPForm'>,
  StackNavigationProp<RootStackParamList>
>;

function PesticidesMarketingOwnWithinAPForm(): React.JSX.Element {
  const [application, setApplication] = useState<ApPesticideMarketingOwnProductsApplication>(
    {} as ApPesticideMarketingOwnProductsApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingOwnWithinAPForm'>>();
  const id = route.params?.id;

  const { showLoading, hideLoading } = useLoadingSpinner();
  const {
    updateApPesticideMarketingOwnProductsApplication,
    getApPesticideMarketingOwnProductsApplication,
  } = usePesticides();

  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          //    showLoading();
          if (id) {
            const result = await getApPesticideMarketingOwnProductsApplication(id);
            setApplication(result);
          }
        } catch (error) {
          console.error('Error fetching applicant:', error);
        } finally {
          //  hideLoading();
        }
      };

      fetchData();
    }, [id]),
  );

  return (
    <PesticidesMarketingLicense
      stepCount={7}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleApPesticideMarketingOwnProductsApplication = async (
          data: Partial<ApPesticideMarketingOwnProductsFormData>,
          requiredDocuments?: ApPesticideMarketingRequiredDocs,
          navigatePreview?: boolean,
        ) => {
            const updateApData: ApPesticideMarketingOwnProductsApplication = {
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
              manufactureUnitDetail: {
              ...application.formData?.manufactureUnitDetail,
              ...data.manufactureUnitDetail,
              },
               ownManufactureUnitDetails:
                data.ownManufactureUnitDetails ??
                application.formData?.ownManufactureUnitDetails ??
                [],
              applicantQualification: {
              ...application.formData?.applicantQualification,
              ...data.applicantQualification,
              },
              chemistQualification:data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              responsibleQualityPerson:
              data.responsibleQualityPerson ?? application.formData?.responsibleQualityPerson ?? [],
              responsibleDayToDayPerson: data.responsibleDayToDayPerson ?? application.formData?.responsibleDayToDayPerson ?? [],
              responsibleAuthorizedPerson: data.responsibleAuthorizedPerson ?? application.formData?.responsibleAuthorizedPerson ?? [],
              distributors: Array.isArray(data.distributors)
              ? data.distributors
              : application.formData?.distributors ?? [],
              saleAddress: data.saleAddress ?? application.formData?.saleAddress ?? [],
              apRequiredDocs: {
              ...application.formData?.apRequiredDocs,
              ...(requiredDocuments ?? data.apRequiredDocs ?? {}),
              },
            },
            };
          try {
            const response = await updateApPesticideMarketingOwnProductsApplication(updateApData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
                scrollToTop();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'OwnWithInApPreviewScreen',
                    params: {
                      id: response.id, navigationToScreen: 'OwnWithInApPreviewScreen',
                      referenceID: response.referenceNo, title: 'Own With In Ap License'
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

        const handlePreview = async (data: ApPesticideMarketingRequiredDocs) => {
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
            requestLetter: formatDocuments(data?.requestLetter),
            formIII: formatDocuments(data?.formIII),
            affidavit: formatDocuments(data?.affidavit),
            undertakingDocs: formatDocuments(data?.undertakingDocs),
            resolutionCopy: formatDocuments(data?.resolutionCopy),
            responciblePersonDocs: formatDocuments(data?.responciblePersonDocs),
            authorizedPersonDocs: formatDocuments(data?.authorizedPersonDocs),
            monthlySalesReport: formatDocuments(data?.monthlySalesReport),
            nonOffenceCertificate: formatDocuments(data?.nonOffenceCertificate),
            qualityPerformanceCertificate: formatDocuments(data?.qualityPerformanceCertificate),
            leaflets: formatDocuments(data?.leaflets),
            addressOfOffice: formatDocuments(data?.addressOfOffice),
            declaration: formatDocuments(data?.declaration),
            copiesOfPCs: formatDocuments(data?.copiesOfPCs),
            districtLicense: formatDocuments(data?.districtLicense),
            otherDocs: formatDocuments(data?.otherDocs),
          };

          await handleApPesticideMarketingOwnProductsApplication(
            application.formData,
            requiredDocuments,
            true,
          );
        };

        return (
          <ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps="handled">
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
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      pesticidesData={application}
                      isMarketing
                      licenseType={LicenseType.PESTICIDES_MARKETING_OWNAP}
                      isNotified={false}
                    />

                  );
                case 2:
                  return (
                    <StepThreeMarketing
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />



                  );
                case 3:
                  return (
                    <StepTwoMarketing
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                      manufacureUnitDetails={application?.formData?.ownManufactureUnitDetails ?? []}
                    />
                  );
                case 4:
                  return (
                    <StepFour
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                      manufacureUnitDetails={application?.formData?.ownManufactureUnitDetails ?? []}
                    />
                  );
                case 5:
                  return (

                    <DistributorStep
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  );
                case 6:
                  return (
                    <StepFive
                      nextStep={handleApPesticideMarketingOwnProductsApplication}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />

                  );
                case 7:
                  return (
                    <StepSix
                      nextStep={handlePreview}
                      prevStep={handlePrev}
                      pesticidesData={application}
                    />
                  )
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

export default PesticidesMarketingOwnWithinAPForm;
