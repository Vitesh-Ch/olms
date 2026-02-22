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
import { usePesticides } from '../../../composable/pesticides';
import { LicenseType } from '../../../home/ChecklistModal';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { theme } from '../../../theme/core';
import StepOneScreen from '../../steps/StepOneScreen';
import StepThreeScreen from '../../steps/StepThreeScreen';
import StepTwoScreen from '../../steps/StepTwoScreen';
import PesticidesLicense from '../ManufacturingLicenseForm';
import ManufactureStepSevenScreen from '../commonSteps/ManufactureStepSevenScreen';
import ManufactureStepSixScreen from '../commonSteps/ManufactureStepSixScreen';
import { PesticidesLeaveLicenseApplcation } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesLeaveLicenseFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { PesticidesLeaveLicenseReqDocs } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseReqDocs.interface';
import LeaveSTepSeven from './LeaveStepSeven';
import {Document} from '../../../../shared/interfaces/document/document.interface';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingLeaveLicenseofrm'>,
  StackNavigationProp<RootStackParamList>
>;

function LeaveLicenseForm(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesLeaveLicenseApplcation>(
    {} as PesticidesLeaveLicenseApplcation,
  );
  const navigation = useNavigation<PreviewScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'ManufacturingLeaveLicenseofrm'>>();
  const id = route.params?.id;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { updateLeaveLicense, getLeaveLicense } = usePesticides();

  const fetchData = async () => {
    try {
      if (id) {
        const result = await getLeaveLicense(id);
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
      stepCount={7}
      renderStep={(step, handleNext, handlePrevious) => {
        const handlePesticidesLicense = async (
          data: Partial<PesticidesLeaveLicenseFormData>,
          requiredDocuments?: PesticidesLeaveLicenseReqDocs,
          navigatePreview?: boolean,
        ) => {
          const updatedFormData: PesticidesLeaveLicenseApplcation = {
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
              responsiblePersonQualification: data.responsiblePersonQualification ?? application.formData?.responsiblePersonQualification ?? [],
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
              leaveLicenseRequiredDocs: {
                ...application.formData?.leaveLicenseRequiredDocs,
                ...(requiredDocuments ?? data.leaveLicenseRequiredDocs ?? {}),
              },
            },
          };
          try {
            showLoading();
            const response = await updateLeaveLicense(updatedFormData);
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'ManufacturingLeaveLicensePreviewScreen',
                    params: {
                      id: response.id, navigationToScreen: 'ManufacturingLeaveLicensePreviewScreen',
                      referenceID: response.referenceNo, title: 'Leave License'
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

        const fetchManufactureLicense = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getLeaveLicense(application.id);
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

        const handlePreview = async (data: PesticidesLeaveLicenseReqDocs) => {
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
            declaration: formatDocuments(data?.declaration),
            manufacturingLicense: formatDocuments(data?.manufacturingLicense),
            formII: formatDocuments(data?.formII),
            affidavit: formatDocuments(data?.affidavit),
            md_undertaking: formatDocuments(data?.md_undertaking),
            leaveLicenseAgreement: formatDocuments(data?.leaveLicenseAgreement),
            cibrcCertificate: formatDocuments(data?.cibrcCertificate),
            doctorLetter: formatDocuments(data?.doctorLetter),
            udyamCertificate: formatDocuments(data?.udyamCertificate),
            formFour: formatDocuments(data?.formFour),
            pcb: formatDocuments(data?.pcb),
          };

          await handlePesticidesLicense(application.formData, requiredDocuments, true);
        };

        return (
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled={true}>
            <View style={pesticdesStyles.helpTextContainer}>
              <Text style={pesticdesStyles.helpText}>Pesticide leave licence application form</Text>
            </View>

            {(() => {
              switch (step) {
                case 1:
                  return (
                    <StepOneScreen
                      nextStep={handlePesticidesLicense}
                      pesticidesData={application}
                      licenseType={LicenseType.PESTICIDE_MANUFACTURING_LEAVELICENSE}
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
                    <ManufactureStepSixScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 5:
                  return (
                    <ManufactureStepSevenScreen
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      pesticidesData={application}
                    />
                  );
                case 6:
                  return (
                    <ChallanStep
                    key={application?.formData?.challanDetails?.paymentStatus}
                      nextStep={handlePesticidesLicense}
                      prevStep={fetchManufactureLicense}
                      Application={application}
                      onRefreshChallan={fetchData}
                    />
                  );
                case 7:
                  return (
                    <LeaveSTepSeven
                      nextStep={handlePreview}
                      pesticidesData={application}
                      prevStep={fetchManufactureLicense}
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

export default LeaveLicenseForm;
