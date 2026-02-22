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
import { usePreview } from '../../../composable/Pdf';
import { usePesticides } from '../../../composable/pesticides';
import { LicenseType } from '../../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import PesticidesLicense from '../ManufacturingLicenseForm';
import NocStepTwo from './NocStepTwo';
import NocStepThree from './NocStepThree';
import { PesticidesNocFormBApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesNocFormBFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { PesticidesNocFormBReqDocs } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBReqDocs.interface';
import NocStepFive from './NocStepFive';
import { Document } from '../../../../shared/interfaces/document/document.interface';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingNocLicenseofrm'>,
  StackNavigationProp<RootStackParamList>
>;

function NocLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesNocFormBApplication>(
    {} as PesticidesNocFormBApplication,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'ManufacturingNocLicenseofrm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { pesticidesManufacturePreview } = usePreview();
  const { updateNocFormB, getNocFormB } = usePesticides();

  const fetchData = async () => {
    try {
      if (id) {
        const result = await getNocFormB(id);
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
      stepCount={5}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleNocFormBLicense = async (
          data: Partial<PesticidesNocFormBFormData>,
          requiredDocuments?: PesticidesNocFormBReqDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: PesticidesNocFormBApplication = {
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
              nocDetails: {
                ...application.formData?.nocDetails,
                ...data.nocDetails,
              },
              manufacturingAddress: {
                ...application.formData?.manufacturingAddress,
                ...data?.manufacturingAddress,
              },
              companyDetails: data?.companyDetails ?? application?.formData?.companyDetails ?? [],
              challanDetails: {
                ...application.formData?.challanDetails,
                ...data.challanDetails,
              },
              nocRequiredDocs: {
                ...application.formData?.nocRequiredDocs,
                ...(requiredDocuments ?? data.nocRequiredDocs ?? {}),
              },
            },
          };
          try {
            showLoading();
            const response = await updateNocFormB(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'ManufacturingNOCPreviewScreen',
                    params: { id: response.id, navigationToScreen: 'ManufacturingNOCPreviewScreen', referenceID: response.referenceNo, title: 'NOC License' },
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

        const fetchNocFormBLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getNocFormB(application.id);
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

        const handlePreview = async (data: PesticidesNocFormBReqDocs) => {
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
            appliedPersonLicenseCopy: formatDocuments(data?.appliedPersonLicenseCopy),
            premisesProviderLicenseCopy: formatDocuments(data?.premisesProviderLicenseCopy),
            leaveAgreement: formatDocuments(data?.leaveAgreement),
            cibrcCertificate: formatDocuments(data?.cibrcCertificate),
          };

          await handleNocFormBLicense(application.formData, requiredDocuments, true);
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>NOC - Form B licence application form</Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      nextStep={handleNocFormBLicense}
                      pesticidesData={application}
                      licenseType={LicenseType.PESTICIDE_NOC}
                      isNotified={false}
                    />
                  );
                case 2:
                  return (
                    <NocStepTwo
                      nextStep={handleNocFormBLicense}
                      prevStep={fetchNocFormBLicense}
                      pesticidesData={application}
                    />
                  );
                case 3:
                  return (
                    <NocStepThree
                      nextStep={handleNocFormBLicense}
                      prevStep={fetchNocFormBLicense}
                      pesticidesData={application}
                    />
                  );
                case 4:
                  return (
                    <ChallanStep
                    key={application?.formData?.challanDetails?.paymentStatus}
                      nextStep={handleNocFormBLicense}
                      prevStep={fetchNocFormBLicense}
                      Application={application}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 5:
                  return (
                    <NocStepFive
                      nextStep={handlePreview}
                      prevStep={fetchNocFormBLicense}
                      pesticidesData={application} />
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

export default NocLicenseForm;
