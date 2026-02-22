import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Keyboard, TouchableWithoutFeedback } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useFertilizers } from '../../../../composable/fertilizers';
import { LicenseType } from '../../../../home/ChecklistModal';
import PesticidesLicense from '../../../../pesticides/manufacturing/ManufacturingLicenseForm';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { theme } from '../../../../theme/core';
import { ManufacturingA2RenewalFormData } from '../../../../../shared/interfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { RequiredDocsForFLicense } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingA2LicenseFormData, RequiredDocsForA2License } from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import StepTwoScreen from './steps/StepTwoRenewalScreen';
import { FertilizersRenewalData } from '../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import StepThreeScreen from './steps/StepThreeRenewalScreen';
import StepOneScreenRenewal from './steps/StepOneScreenRenewal';
import StepFourScreen from './steps/StepFourScreenRenewal';
import StepSeven from './steps/StepSevenScreenRenewal';
import StepFiveScreen from './steps/StepFiveScreenRenewal';
import ChallanStep from '../../../../shared/screens/ChallanStep';
import { FertilizerLicenseType } from '../../../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../../../shared/utilities/enum/type';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import PreviewStep from '../../../../shared/screens/PreviewStep';
import UploadedFormA1Preview from '../../../../fertilizers/manufacturing/a2License/steps/UploadedFormA1Preview';

type PreviewScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizerA2RenewalForm'>,
  StackNavigationProp<RootStackParamList>
>;

function FertilizerA2RenewalForm(): React.JSX.Element {
  const [application, setApplication] = useState<FertilizerManufacturingA2LicenseApplication>(
    {} as FertilizerManufacturingA2LicenseApplication,
  );
  const { updateFertilizerManufacturingA2Renewal, getFertilizerManufacturingA2Renewal } =
    useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const route = useRoute<RouteProp<LicenceStackParamList, 'FertilizerA2RenewalForm'>>();
  const id = route.params?.id;

  const navigation = useNavigation<PreviewScreenNavigationProp>();
  const licenseType = LicenseType.FERTILIZER_MANUFACTURING_A2;
  const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToPosition(0, 0, true);
    }
  };

  const mapFormDataToRenewalData = (
    formData: FertilizersManufacturingA2LicenseFormData,
  ): FertilizersRenewalData => {
    return {
      applicantAddress: formData.applicantAddress,
      storageAddress: formData.storageAddress,
      businessDetails: formData.businessDetails,
      formODetails: formData.formODetails,
      formFDetails: formData.formFDetails,
      importedProducts: formData.importedProducts,
      formA2Details: formData.formA2Details,
      responsiblePerson: formData.responsiblePerson,
      productA2Details: formData.productDetails,
      addressOfManufacturingUnit: formData.addressOfManufacturingUnit,
      chemistDetails: formData.chemistDetails,
    };
  };
  const fetchApplicationData = useCallback(async () => {
    try {
      if (!id) return;
      const result = await getFertilizerManufacturingA2Renewal(id);

      if (result.formData) {
        // Normalize applicantDetails: API may return partial applicant; ensure required fields exist
        const rawApplicant = result.formData.applicantDetails ?? ({} as Partial<Applicant>);
        const normalizedApplicant: Applicant = {
          // fullName is required by Applicant interface; provide safe default if missing
          fullName: rawApplicant.fullName ?? '',
          // copy any other fields present on rawApplicant
          ...rawApplicant,
        } as unknown as Applicant;

        // Merge defaults into any existing renewalData instead of overwriting it.
        const existingRenewal = result.renewalData ?? ({} as any);
        const existingFormData = existingRenewal?.renewalFormData ?? ({} as any);

        result.renewalData = {
          ...existingRenewal,
          renewalFormData: {
            // preserve any previously saved fields, but default missing ones from formData
            ...existingFormData,
            applicantDetails: existingFormData.applicantDetails ?? normalizedApplicant,
            responsiblePerson:
              existingFormData.responsiblePerson ?? result.formData.responsiblePerson,
            chemistDetails:
              existingFormData.chemistDetails ?? result.formData.chemistDetails ?? [],
            exsistingData:
              existingFormData.exsistingData ?? mapFormDataToRenewalData(result.formData),
            praposedData:
              existingFormData.praposedData ?? ({} as FertilizersRenewalData),
            a2RenewalRequiredDocs:
              existingFormData.a2RenewalRequiredDocs ?? ({} as RequiredDocsForA2License),
          },
          challanDetails: existingRenewal.challanDetails ?? {},
        };
      }

      if (JSON.stringify(application) !== JSON.stringify(result)) {
        console.log('fetched and set');
        setApplication(result);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      hideLoading();
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      await fetchApplicationData();
    }
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [id, fetchApplicationData]);

  return (
    <PesticidesLicense
      stepCount={9}
      renderStep={(step, handleNext, handlePrevious) => {
        const handleFertilizersA2Renewal = async (
          data: Partial<ManufacturingA2RenewalFormData>,
          requiredDocsForA2License?: RequiredDocsForA2License,
          navigatePreview?: boolean,
        ) => {
          try {
            const updatedApplication: FertilizerManufacturingA2LicenseApplication = {
              ...application,
              renewalData: {
                // keep any existing renewalData.id
                ...application.renewalData,
                renewalFormData: {
                  // start from whatever is already in state
                  ...application.renewalData?.renewalFormData,
                  ...data,
                  // then apply this step’s partial “data”
                  // ...data,
                  // now nested‑spread each object you want to preserve sub‑fields on:
                  applicantDetails: {
                    ...application.renewalData?.renewalFormData?.applicantDetails,
                    ...data.applicantDetails ?? {} as Applicant,
                  },
                  storageAddress:
                    data.storageAddress ?? application.renewalData?.renewalFormData.storageAddress,
                  responsiblePerson:
                    data.responsiblePerson ?? application.renewalData?.renewalFormData.responsiblePerson ?? [],
                  personResponsibleForLegalMatters:
                    data.personResponsibleForLegalMatters ?? application.renewalData?.renewalFormData.personResponsibleForLegalMatters,
                  chemistDetails:
                    data.chemistDetails ?? application.renewalData?.renewalFormData.chemistDetails ?? [],
                  newChemist: data.newChemist ?? application.renewalData?.renewalFormData.newChemist,
                  exsistingData: application.renewalData?.renewalFormData?.exsistingData,
                  praposedData: {
                    ...application.renewalData?.renewalFormData.praposedData,
                    ...data.praposedData,
                  },
                  a2RenewalRequiredDocs: {
                    ...application.renewalData?.renewalFormData?.a2RenewalRequiredDocs ?? {},
                    ...(requiredDocsForA2License ?? data.a2RenewalRequiredDocs ?? {}),
                    requestLetter: requiredDocsForA2License?.requestLetter ?? data.a2RenewalRequiredDocs?.requestLetter ?? [],
                    memorandumFormD: requiredDocsForA2License?.memorandumFormD ?? data.a2RenewalRequiredDocs?.memorandumFormD ?? [],
                    challan: requiredDocsForA2License?.challan ?? data.a2RenewalRequiredDocs?.challan ?? [],
                    proofOfLeaseDeed: requiredDocsForA2License?.proofOfLeaseDeed ?? data.a2RenewalRequiredDocs?.proofOfLeaseDeed ?? [],
                    responsiblePerson: requiredDocsForA2License?.responsiblePerson ?? data.a2RenewalRequiredDocs?.responsiblePerson ?? [],
                    copyOfSSICertificate: requiredDocsForA2License?.copyOfSSICertificate ?? data.a2RenewalRequiredDocs?.copyOfSSICertificate ?? [],
                    listofLabEquipment: requiredDocsForA2License?.listofLabEquipment ?? data.a2RenewalRequiredDocs?.listofLabEquipment ?? [],
                    listOfProductsToBeManufactured: requiredDocsForA2License?.listOfProductsToBeManufactured ?? data.a2RenewalRequiredDocs?.listOfProductsToBeManufactured ?? [],
                    listOfSourceOfRawMaterial: requiredDocsForA2License?.listOfSourceOfRawMaterial ?? data.a2RenewalRequiredDocs?.listOfSourceOfRawMaterial ?? [],
                    chemistAppointment: requiredDocsForA2License?.chemistAppointment ?? data.a2RenewalRequiredDocs?.chemistAppointment ?? [],
                    detailsofSamplesParticulars: requiredDocsForA2License?.detailsofSamplesParticulars ?? data.a2RenewalRequiredDocs?.detailsofSamplesParticulars ?? [],
                    nonConvictionCertificate: requiredDocsForA2License?.nonConvictionCertificate ?? data.a2RenewalRequiredDocs?.nonConvictionCertificate ?? [],
                    ProductWiseSale5Years: requiredDocsForA2License?.ProductWiseSale5Years ?? data.a2RenewalRequiredDocs?.ProductWiseSale5Years ?? [],
                    additionalDocuments: requiredDocsForA2License?.additionalDocuments ?? data.a2RenewalRequiredDocs?.additionalDocuments ?? [],
                    intimationLetterToAllDAO: requiredDocsForA2License?.intimationLetterToAllDAO ?? data.a2RenewalRequiredDocs?.intimationLetterToAllDAO ?? [],
                    intimationLetterToSecretary: requiredDocsForA2License?.intimationLetterToSecretary ?? data.a2RenewalRequiredDocs?.intimationLetterToSecretary ?? [],
                    intimationLetterToDirector: requiredDocsForA2License?.intimationLetterToDirector ?? data.a2RenewalRequiredDocs?.intimationLetterToDirector ?? [],
                    intimationLetterToSecretaryIntegratedNutrient:
                      requiredDocsForA2License?.intimationLetterToSecretaryIntegratedNutrient ?? data.a2RenewalRequiredDocs?.intimationLetterToSecretaryIntegratedNutrient ?? [],
                    intimationLetterToDepartmentOfFertilizers:
                      requiredDocsForA2License?.intimationLetterToDepartmentOfFertilizers ?? data.a2RenewalRequiredDocs?.intimationLetterToDepartmentOfFertilizers ?? [],
                    intimationLetterToCentralfertilizerQualityControl:
                      requiredDocsForA2License?.intimationLetterToCentralfertilizerQualityControl ?? data.a2RenewalRequiredDocs?.intimationLetterToCentralfertilizerQualityControl ?? [],
                    advertisementInTwoLocal: requiredDocsForA2License?.advertisementInTwoLocal ?? data.a2RenewalRequiredDocs?.advertisementInTwoLocal ?? [],
                    chemistDetailsDoc: requiredDocsForA2License?.chemistDetailsDoc ?? data.a2RenewalRequiredDocs?.chemistDetailsDoc ?? [],
                  },
                },
                challanDetails: {
                  ...application.renewalData?.challanDetails,
                },
              },
            };

            // adaptNext will be declared in the outer renderStep scope so child steps can call it.

            showLoading();

            // 2️⃣ call your update API with the new payload
            const response = await updateFertilizerManufacturingA2Renewal(updatedApplication);

            // 3️⃣ on success, update local state & optionally navigate
            if (response.id) {
              setApplication(response);
              if (!navigatePreview) {
                handleNext();
              } else {
                navigation.navigate('UserTabs', {
                  screen: 'Licence',
                  params: {
                    screen: 'FertilizersManufacturingA2RenewalPreview',
                    params: {
                      id: response.id,
                      navigationToScreen: 'FertilizersManufacturingA2RenewalPreview',
                      referenceID: response.referenceNo,
                      title: 'A2 License Renewal',
                      licenseType: FertilizerLicenseType.A2,
                      type: Type.RENEWAL
                    },
                  },
                });
              }
            }
          } catch (err) {
            console.error(err);

          } finally {
            hideLoading();
          }
        };
        // Adapter: child steps expect a simple (data) => void signature with different form-data shapes.
        // adaptNext accepts the child's payload and forwards a normalized payload to the parent async handler.
        const adaptNext = (
          childData: Partial<FertilizersManufacturingA2LicenseFormData>,
          options?: { requiredDocs?: RequiredDocsForA2License; navigatePreview?: boolean },
        ) => {
          // Ensure applicantDetails are normalized before forwarding
          const rawApplicant = (childData)?.applicantDetails ?? ({} as Partial<Applicant>);
          const normalizedApplicant: Applicant = {
            fullName: rawApplicant.fullName ?? '',
            ...rawApplicant,
          } as Applicant;

          const normalized: Partial<ManufacturingA2RenewalFormData> = {
            ...childData,
            applicantDetails: normalizedApplicant,
          } as Partial<ManufacturingA2RenewalFormData>;

          // fire-and-forget the async parent handler (children expect void return)
          void handleFertilizersA2Renewal(normalized, options?.requiredDocs, options?.navigatePreview);
        };

        const fetchFertilizersA2Details = async () => {
          try {
            showLoading();
            if (application.id) {
              const result = await getFertilizerManufacturingA2Renewal(application.id);
              if (result.id) {
                setApplication(result);
                handlePrevious();
                if (scrollViewRef.current) {
                  scrollToTop();
                }
              }
            }
          } catch (error) {
            console.error(error);
          } finally {
            hideLoading();
          }
        };

        const handlePreview = async (data: RequiredDocsForA2License, navigatePreview?: boolean) => {
          const formatDocuments = (docs?: Document[]) =>
            Array.isArray(docs)
              ? docs.map((doc) => ({
                id: doc?.id || '',
                name: doc?.name || '',
                url: doc?.url || '',
                label: doc?.label || ''
              }))
              : [];
          const a2RenewalRequiredDocs = {
            requestLetter: formatDocuments(data?.requestLetter),
            memorandumFormD: formatDocuments(data?.memorandumFormD),
            copyofFormA2: formatDocuments(data?.copyofFormA2),
            challan: formatDocuments(data?.challan),
            proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
            responsiblePerson: formatDocuments(data?.responsiblePerson),
            copyOfSSICertificate: formatDocuments(data?.copyOfSSICertificate),
            listofLabEquipment: formatDocuments(data?.listofLabEquipment),
            listOfProductsToBeManufactured: formatDocuments(data?.listOfProductsToBeManufactured),
            listOfSourceOfRawMaterial: formatDocuments(data?.listOfSourceOfRawMaterial),
            chemistAppointment: formatDocuments(data?.chemistAppointment),
            detailsofSamplesParticulars: formatDocuments(data?.detailsofSamplesParticulars),
            nonConvictionCertificate: formatDocuments(data?.nonConvictionCertificate),
            ProductWiseSale5Years: formatDocuments(data?.ProductWiseSale5Years),
            additionalDocuments: formatDocuments(data?.additionalDocuments),
            intimationLetterToAllDAO: formatDocuments(data?.intimationLetterToAllDAO),
            intimationLetterToSecretary: formatDocuments(data?.intimationLetterToSecretary),
            intimationLetterToDirector: formatDocuments(data?.intimationLetterToDirector),
            intimationLetterToSecretaryIntegratedNutrient:
              formatDocuments(data?.intimationLetterToSecretaryIntegratedNutrient),
            intimationLetterToDepartmentOfFertilizers:
              formatDocuments(data?.intimationLetterToDepartmentOfFertilizers),
            intimationLetterToCentralfertilizerQualityControl:
              formatDocuments(data?.intimationLetterToCentralfertilizerQualityControl),
            advertisementInTwoLocal: formatDocuments(data?.advertisementInTwoLocal),
            chemistDetailsDoc: formatDocuments(data?.chemistDetailsDoc),
          };
          if(navigatePreview){
            await handleFertilizersA2Renewal(application.renewalData?.renewalFormData ?? {}, a2RenewalRequiredDocs);
            return;
          }
          await handleFertilizersA2Renewal(application.renewalData?.renewalFormData ?? {}, a2RenewalRequiredDocs, true);
        };
        const getPdfUrl = useCallback((application: FertilizerManufacturingA2LicenseApplication) => {
          return application.renewalData?.renewalFormData?.a2RenewalRequiredDocs?.memorandumFormD?.[0]?.url;
        }, []);
        const buildNextPayload = useCallback(() => {
          return application?.renewalData?.renewalFormData?.a2RenewalRequiredDocs ?? {};
        }, [application?.renewalData?.renewalFormData?.a2RenewalRequiredDocs]);
        return (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAwareScrollView
              ref={scrollViewRef}
              enableOnAndroid={true}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 1 }}
              enableResetScrollToCoords={false}>
              <View style={style.helpTextContainer}>
                <Text style={style.helpText}>
                  Manufacturing ‘A2’ licence renewal application form
                </Text>
              </View>
              {(() => {
                switch (step) {
                  case 1:
                    return (
                      <StepOneScreenRenewal
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        fertilizersData={application}
                        licenseType={licenseType}
                      />
                    );
                  case 2:
                    return (
                      <StepTwoScreen
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        prevStep={fetchFertilizersA2Details}
                        fertilizersData={application}
                      />
                    );
                  case 3:
                    return (
                      <StepThreeScreen
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        prevStep={fetchFertilizersA2Details}
                        application={application}
                      />
                    );
                  case 4:
                    return (
                      <StepFourScreen
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        prevStep={fetchFertilizersA2Details}
                        fertilizersData={application}
                      />
                    );
                  case 5:
                    return (
                      <StepFiveScreen
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        prevStep={fetchFertilizersA2Details}
                        fertilizersData={application}
                      />
                    );
                  case 6:
                    return (
                      <ChallanStep
                        key={application?.renewalData?.challanDetails?.paymentStatus}
                        nextStep={(data) => adaptNext(data as Partial<FertilizersManufacturingA2LicenseFormData>)}
                        prevStep={fetchFertilizersA2Details}
                        Application={application}
                        onRefreshChallan={fetchApplicationData}
                        isRenewal={true}
                      />
                    );
                  case 7:
                    return (
                      <PreviewStep
                        form='FORM-A1'
                        seedsApplication={application}
                        nextStep={() => handleFertilizersA2Renewal(application.renewalData?.renewalFormData ?? {})}
                        prevStep={fetchFertilizersA2Details}
                      />
                    );
                  case 8:
                    return (
                      <StepSeven
                        nextStep={(data) => handlePreview(data, true)}
                        prevStep={fetchFertilizersA2Details}
                        fertilizersData={application}
                      />
                    );
                  case 9:
                    return (
                      <UploadedFormA1Preview
                        formType='Form-A1'
                        application={application}
                        onPrevious={handlePrevious}
                        onNext={handlePreview}
                        getPdfUrl={getPdfUrl}
                        buildNextPayload={buildNextPayload}
                      />
                    );
                  default:
                    return <Text>Invalid step</Text>;
                }
              })()}
            </KeyboardAwareScrollView>
          </TouchableWithoutFeedback>
        );
      }}
    />
  );
}

const style = StyleSheet.create({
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

export default FertilizerA2RenewalForm;
