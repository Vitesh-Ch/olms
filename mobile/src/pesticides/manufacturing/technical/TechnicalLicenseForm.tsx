import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { PesticideManufactureReqDocs } from '../../../../shared/interfaces/pesticides/manufacturing/PesticideManufactureReqDocs.interface';
import { usePreview } from '../../../composable/Pdf';
import { usePesticides } from '../../../composable/pesticides';
import { LicenseType } from '../../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import StepThreeScreen from '../../steps/StepThreeScreen';
import StepTwoScreen from '../../steps/StepTwoScreen';
import ManufactureStepFiveScreen from '../ManufactureStepFiveScreen';
import PesticidesLicense from '../ManufacturingLicenseForm';
import ManufactureStepSevenScreen from '../commonSteps/ManufactureStepSevenScreen';
import ManufactureStepSixScreen from '../commonSteps/ManufactureStepSixScreen';
import { PesticidesTechnicalApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesTechnical } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnical.interface';
import ManufactureStepNineScreen from '../ManufactureStepNineScreen';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingTechnicalLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function TechnicalLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesTechnicalApplication>(
    {} as PesticidesTechnicalApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'ManufacturingTechnicalLicenseForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { pesticidesManufacturePreview } = usePreview();
  const { updateTechnicalNewLicense, getTechnicalNewLicense } = usePesticides();

  const fetchData = async () => {
    try {
      if (id) {
        const result = await getTechnicalNewLicense(id);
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
      stepCount={8}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesLicense = async (
          data: Partial<PesticidesTechnicalFormData>,
          requiredDocuments?: PesticideManufactureReqDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: PesticidesTechnicalApplication = {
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
              firmDetails: {
                ...application.formData?.firmDetails,
                ...data.firmDetails,
              },
              manufacturingAddress: {
                ...application.formData?.manufacturingAddress,
                ...data.manufacturingAddress,
              },
              storageAddress: {
                ...application.formData?.storageAddress,
                ...data.storageAddress,
              },
              cibrcDetails: data.cibrcDetails ?? application.formData?.cibrcDetails ?? [],
              applicantQualification: {
                ...application.formData?.applicantQualification,
                ...data.applicantQualification,
              },
              chemistQualification: data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              pesticidesTechnical: {
                ...application.formData?.pesticidesTechnical,
                ...data.pesticidesTechnical,
              } as PesticidesTechnical,
              responsiblePersonQualification: data.responsiblePersonQualification ??
                application.formData?.responsiblePersonQualification ?? [],
              otherStateLicense: {
                ...application.formData?.otherStateLicense,
                ...data.otherStateLicense,
              },
              declarationDetails: {
                ...application.formData?.declarationDetails,
                ...data.declarationDetails,
              },
              challanDetails: {
                ...application.formData?.challanDetails,
                ...data.challanDetails,
              },
              requiredDocs: {
                ...application.formData?.requiredDocs,
                ...(requiredDocuments ?? data.requiredDocs ?? {}),
              },
            },
          };
          try {
            showLoading();
            console.log('Updated Form Data:', updatedFormData?.formData?.pesticidesTechnical);
            const response = await updateTechnicalNewLicense(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'ManufacturingTechnicalPreviewScreen',
                    params: { id: response.id, navigationToScreen: 'ManufacturingTechnicalPreviewScreen', referenceID: response.referenceNo, title: 'Technical License' },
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
              const result = await getTechnicalNewLicense(application.id);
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

        const handlePreview = async (data: PesticideManufactureReqDocs) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
              }))
              : [];

          const requiredDocuments = {
            formII: formatDocuments(data?.formII),
            gst: formatDocuments(data?.gst),
            pan: formatDocuments(data?.pan),
            feeDetails: formatDocuments(data?.feeDetails),
            cibrcCertificate: formatDocuments(data?.cibrcCertificate),
            appcbCertificate: formatDocuments(data?.appcbCertificate),
            responsiblePersonDocs: formatDocuments(data?.responsiblePersonDocs),
            responsibleDaytoDayDocs: formatDocuments(data?.responsibleDaytoDayDocs),
            chemistBioData: formatDocuments(data?.chemistBioData),
            qualificationDocs: formatDocuments(data?.qualificationDocs),
            affidavit: formatDocuments(data?.affidavit),
            md_undertaking: formatDocuments(data?.md_undertaking),
            doctorLetter: formatDocuments(data?.doctorLetter),
            statement: formatDocuments(data?.statement),
          };

          await handlePesticidesLicense(application.formData, requiredDocuments, true);
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>Pesticide manufacturing application form</Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      nextStep={handlePesticidesLicense}
                      pesticidesData={application}
                      licenseType={LicenseType.PESTICIDES_MANUFACTURING}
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
                    <ManufactureStepFiveScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 5:
                  return (
                    <ManufactureStepSixScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 6:
                  return (
                    <ManufactureStepSevenScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 7:
                  return (
                    <ChallanStep
                      key={application?.formData?.challanDetails?.paymentStatus}
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      Application={application}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 8:
                  return (
                    <ManufactureStepNineScreen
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
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_small,
  },
});

export default TechnicalLicenseForm;
