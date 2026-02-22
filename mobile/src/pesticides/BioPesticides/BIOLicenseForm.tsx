import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { usePesticides } from '../../composable/pesticides';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { theme } from '../../theme/core';
import PesticidesLicense from '../manufacturing/ManufacturingLicenseForm';
import { Document } from '../../../shared/interfaces/document/document.interface';
import StepOneScreen from '../steps/StepOneScreen';
import { LicenseType } from '../../home/ChecklistModal';
import { BioPesticidesApplication } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { BioPesticidesFormData } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesReqDocs } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface';
import StepTwoScreen from '../steps/StepTwoScreen';
import StepThreeScreen from '../steps/StepThreeScreen';
import BioPesticidesStepFourScreen from './BioPesticideStepFour';
import BioPesticidesStepFiveScreen from './BioPesticideStepFive';
import BioPesticidesStepSixScreen from './BioPesticideStepSix';
import ManufactureStepSixScreen from '../manufacturing/commonSteps/ManufactureStepSixScreen';
import ManufactureStepSevenScreen from '../manufacturing/commonSteps/ManufactureStepSevenScreen';
import ChallanStep from '../../shared/screens/ChallanStep';
import BioPesticideStepTen from './BioPesticideStepTen';
type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesBioPesticidesForm'>,
  StackNavigationProp<RootStackParamList>
>;

function BIOLienceseForm(): React.JSX.Element {
  const [application, setApplication] = useState<BioPesticidesApplication>(
    {} as BioPesticidesApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesBioPesticidesForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateBIOPesticidesApplication, getBIOPesticidesApplication } = usePesticides();

  const fetchData = async () => {
    try {
      if (id) {
        const result = await getBIOPesticidesApplication(id);
        if ( JSON.stringify(application) !== JSON.stringify(result)) {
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
    <PesticidesLicense
      stepCount={10}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesLicense = async (
          data: Partial<BioPesticidesFormData>,
          requiredDocuments?: BioPesticidesReqDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: BioPesticidesApplication = {
            ...application,
            formData: {
              ...application.formData,
              applicantDetails: {
                ...application.formData.applicantDetails,
                ...data.applicantDetails,
              },
              applicantAddress: {
                ...application.formData.applicantAddress,
                ...data.applicantAddress,
              },
              firmDetails: {
                ...application.formData.firmDetails,
                ...data.firmDetails,
              },
              manufacturingAddress: {
                ...application.formData.manufacturingAddress,
                ...data.manufacturingAddress,
              },
              storageAddress: {
                ...application.formData.storageAddress,
                ...data.storageAddress,
              },
              cibrcDetails: data.cibrcDetails ?? application.formData?.cibrcDetails ?? [],
              applicantQualification: {
                ...application.formData.applicantQualification,
                ...data.applicantQualification,
              },
              chemistQualification: data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              responsiblePersonQualification: data.responsiblePersonQualification ?? application.formData?.responsiblePersonQualification ?? [],
              microbialBioPesticides: {
                ...application.formData.microbialBioPesticides,
                ...data.microbialBioPesticides,
              },
              botanicalBioPesticides: {
                ...application.formData.botanicalBioPesticides,
                ...data.botanicalBioPesticides,
              },
              baculovirusesDetails: {
                ...application.formData.baculovirusesDetails,
                ...data.baculovirusesDetails,
              },
              otherStateLicense: {
                ...application.formData.otherStateLicense,
                ...data.otherStateLicense,
              },
              declarationDetails: {
                ...application.formData.declarationDetails,
                ...data.declarationDetails,
              },
              challanDetails: {
                ...application.formData.challanDetails,
                ...data.challanDetails,
              },
              bioRequiredDocs: {
                ...application.formData.bioRequiredDocs,
                ...(requiredDocuments ?? data.bioRequiredDocs ?? {}),
              },
            }
          }
          try {
            showLoading();
            const response = await updateBIOPesticidesApplication(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'BioPesticidesPreviewScreen',
                    params: { id: response.id, navigationToScreen: 'BioPesticidesPreviewScreen', referenceID: response.referenceNo, title: 'BIO License' },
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

        const fetchManufactureLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getBIOPesticidesApplication(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
              }
            }
          } catch (error: unknown) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: BioPesticidesReqDocs) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
                label: doc?.label || '',
              }))
              : [];

          const requiredDocsForBioPesticides: BioPesticidesReqDocs = {
            declaration: formatDocuments(data?.declaration),
            gst: formatDocuments(data?.gst),
            pan: formatDocuments(data?.pan),
            feeDetails: formatDocuments(data?.feeDetails),
            cibrcCertificate: formatDocuments(data?.cibrcCertificate),
            appcbCertificate: formatDocuments(data?.appcbCertificate),
            responsiblePersonDocs: formatDocuments(data?.responsiblePersonDocs),
            responsibleDaytoDayDocs: formatDocuments(data?.responsibleDaytoDayDocs),
            personAge: formatDocuments(data?.personAge),
            chemistBioData: formatDocuments(data?.chemistBioData),
            qualificationDocs: formatDocuments(data?.qualificationDocs),
            affidavit: formatDocuments(data?.affidavit),
            md_undertaking: formatDocuments(data?.md_undertaking),
            doctorLetter: formatDocuments(data?.doctorLetter),
            microbialStatement: formatDocuments(data?.microbialStatement),
            botanicalStatement: formatDocuments(data?.botanicalStatement),
            baculovirusesStatement: formatDocuments(data?.baculovirusesStatement),
          };

          await handlePesticidesLicense(
            application.formData,
            requiredDocsForBioPesticides,
            true,
          );
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>
                Bio-pesticide manufacturing license application form
              </Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      nextStep={handlePesticidesLicense}
                      pesticidesData={application}
                      licenseType={LicenseType.PESTICIDES_BIO_PESTICIDES}
                      isNotified={false}
                    />
                  );
                case 2:
                  return (
                    <StepTwoScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 3:
                  return (
                    <StepThreeScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 4:
                  return (
                    <BioPesticidesStepFourScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 5:
                  return (
                    <BioPesticidesStepFiveScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 6:
                  return (
                    <BioPesticidesStepSixScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 7:
                  return (
                    <ManufactureStepSixScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 8:
                  return (
                    <ManufactureStepSevenScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 9:
                  return (
                    <ChallanStep
                      key={application?.formData?.challanDetails?.paymentStatus}
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      Application={application}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 10:
                  return (
                    <BioPesticideStepTen
                      nextStep={handlePreview}
                      prevStep={fetchManufactureLicense}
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
    fontSize: theme.fontSizes.olms_small,
  },
});

export default BIOLienceseForm;
