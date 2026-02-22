import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableWithoutFeedback, Keyboard } from 'react-native';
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
import { usePesticides } from '../../../composable/pesticides';
import { LicenseType } from '../../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import StepThreeScreen from '../../steps/StepThreeScreen';
import StepTwoScreen from '../../steps/StepTwoScreen';
import ManufactureStepFourScreen from '../ManufactureStepFourScreen';
import PesticidesLicense from '../ManufacturingLicenseForm';
import ManufactureStepSevenScreen from '../commonSteps/ManufactureStepSevenScreen';
import ManufactureStepSixScreen from '../commonSteps/ManufactureStepSixScreen';
import { PesticidesFormulationsApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticideFormulations } from '../../../../shared/interfaces/pesticides/manufacturing/pesticideFormulations.interface';
import ManufactureStepNineScreen from '../ManufactureStepNineScreen';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingFormualtionsLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function FormulationsLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesFormulationsApplication>(
    {} as PesticidesFormulationsApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route =
    useRoute<RouteProp<LicenceStackParamList, 'ManufacturingFormualtionsLicenseForm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateFormulationsNewLicense, getFormulationsNewLicense } = usePesticides();
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const fetchData = async () => {
    try {
      if (id) {
        const result = await getFormulationsNewLicense(id);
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
    <PesticidesLicense
      stepCount={8}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesLicense = async (
          data: Partial<PesticidesFormulationsFormData>,
          requiredDocuments?: PesticideManufactureReqDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: PesticidesFormulationsApplication = {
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
              cibrcDetails: data.cibrcDetails ?? application.formData?.cibrcDetails ?? [],
              manufacturingAddress: {
                ...application.formData?.manufacturingAddress,
                ...data.manufacturingAddress,
              },
              storageAddress: {
                ...application.formData?.storageAddress,
                ...data.storageAddress,
              },
              applicantQualification: {
                ...application.formData?.applicantQualification,
                ...data.applicantQualification,
              },
              chemistQualification:
                data.chemistQualification ?? application.formData?.chemistQualification ?? [],
              responsiblePersonQualification: data.responsiblePersonQualification ??
                application.formData?.responsiblePersonQualification ?? [],
              pesticidesFormulations: {
                ...application.formData?.pesticidesFormulations,
                ...data.pesticidesFormulations,
              } as PesticideFormulations,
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
            const response = await updateFormulationsNewLicense(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'ManufacturingPreviewScreen',
                    params: { id: response.id, navigationToScreen: 'ManufacturingPreviewScreen', referenceID: response.referenceNo, title: 'Formulations License' },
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
              const result = await getFormulationsNewLicense(application.id);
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
                label: doc?.label || '',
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
          <ScrollView>
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>
                Pesticide Manufacturing Licence Application Form
              </Text>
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
                    <ManufactureStepFourScreen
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

export default FormulationsLicenseForm;
