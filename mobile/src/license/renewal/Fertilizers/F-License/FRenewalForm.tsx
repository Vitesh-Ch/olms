import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import {
    CompositeNavigationProp,
    RouteProp,
    useNavigation,
    useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { FertilizersManufacturingFLicenseFormData, FertilizersMixtureInfo, RequiredDocsForFLicense } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { DetailsOfChemist, PersonResponsibleDetails } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerManufacturingFLicenseRenewalApplication, FertilizerManufacturingFLicenseRenewalFormData } from '../../../../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { useFertilizers } from '../../../../composable/fertilizers';
import { LicenseType } from '../../../../home/ChecklistModal';
import PesticidesLicense from '../../../../pesticides/manufacturing/ManufacturingLicenseForm';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import StepOne from './StepOne';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { theme } from '../../../../theme/core';
import { FertilizersManufacturingFLicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import stepThree from './StepThree'
import PersonResponsibleScreen from './StepThree';
import StepTwoRenewal from './StepTwoRenewal';
import { FLicenseEnums } from '../../../../../shared/utilities/enum/fertilizers';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import StepFive from '../../../../fertilizers/steps/StepFive';
import StepFiveFRenewal from './StepFiveFRenewal';
import SixthForm from './DocumentsFrenewal';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import ChemistDetailsScreen from './StepFive';
import { Type } from '../../../../../shared/utilities/enum/type';
import { ChallanDetails } from '../../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import ChallanStep from '../../../../shared/screens/ChallanStep';
import PreviewStep from '../../../../shared/screens/PreviewStep';
import UploadedFormA1Preview from '../../../../fertilizers/manufacturing/a2License/steps/UploadedFormA1Preview';


type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'ManufacturingFLicenseRenewalForm'>,
    StackNavigationProp<RootStackParamList>
>;

function ManufacturingFLicenseRenewalForm(): React.JSX.Element {
    const [application, setApplication] = useState<FertilizersManufacturingFLicenseApplication>(
        {} as FertilizersManufacturingFLicenseApplication,
    );
    const navigation = useNavigation<PreviewScreenNavigationProp>();

    const route =
        useRoute<RouteProp<LicenceStackParamList, 'ManufacturingFLicenseRenewalForm'>>();
    const id = route.params?.id;
    const license = route?.params?.license;

    console.log('license', license);
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { getFLicenseRenewal, updateFLicenseRenewal, } = useFertilizers();
    const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

    const fetchApplicationData = useCallback(async () => {
        try {
            if (id) {
                const result = await getFLicenseRenewal(id);
                if (JSON.stringify(application) !== JSON.stringify(result)) {
                    console.log('result', JSON.stringify(result, null, 2));
                    setApplication(result);
                }
            }
        } catch (error) {
            console.error('iOS: Error:', error);
        } finally {
            hideLoading();
        }
    }, [id])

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
                // Update the handleFertilizersF1 function to properly handle all renewal fields
                const handleFertilizersF1 = async (
                    data: Partial<FertilizerManufacturingFLicenseRenewalFormData>,
                    requiredDocuments?: RequiredDocsForFLicense,
                    navigatePreview?: boolean,
                ) => {
                    const updatedFormData: Partial<FertilizersManufacturingFLicenseApplication> = {
                        ...application,
                        formData: {
                            ...application.formData,
                        },
                        renewalData: {
                            ...application.renewalData,
                            renewalFormData: {
                                ...application.renewalData?.renewalFormData,
                                ...data,
                                fLicenseSubCategories:
                                    data.fLicenseSubCategories ??
                                    application.renewalData?.renewalFormData?.fLicenseSubCategories ??
                                    [],
                                isQualified: data.isQualified ?? application.renewalData?.renewalFormData?.isQualified ?? false,
                                isApplicantNewComer:
                                    data.isApplicantNewComer ?? application.renewalData?.renewalFormData?.isApplicantNewComer ?? false,
                                praposedData: {
                                    ...application.renewalData?.renewalFormData?.praposedData,
                                    ...data.praposedData,
                                    fertilizersMixture:
                                        data.praposedData?.fertilizersMixture ??
                                        application.renewalData?.renewalFormData?.praposedData?.fertilizersMixture ?? {} as FertilizersMixtureInfo
                                },
                                exsistingData: {
                                    ...application.renewalData?.renewalFormData?.exsistingData,
                                    ...data.exsistingData,
                                    fertilizersMixture:
                                        data.exsistingData?.fertilizersMixture ??
                                        application.renewalData?.renewalFormData?.exsistingData?.fertilizersMixture ??
                                        {} as FertilizersMixtureInfo,
                                },
                                applicantDetails: {
                                    ...application.renewalData?.renewalFormData?.applicantDetails,
                                    ...data.applicantDetails ?? {} as Applicant,
                                },
                                chemistDetails: data.chemistDetails ?? application.renewalData?.renewalFormData?.chemistDetails ?? [],
                                responsiblePerson:
                                    data.responsiblePerson ?? application.renewalData?.renewalFormData?.responsiblePerson ?? [],
                                fRenewalRequiredDocs: requiredDocuments ?? application.renewalData?.renewalFormData?.fRenewalRequiredDocs ?? {} as RequiredDocsForFLicense,
                                challanDetails: application?.renewalData?.renewalFormData?.challanDetails ?? {}
                            },
                            challanDetails: application?.renewalData?.challanDetails ?? {} as ChallanDetails,
                        }
                    };

                    // Rest of the submission logic...

                    try {
                        showLoading();
                        // console.log("data in proposed sent: " , updatedFormData.renewalData?.renewalFormData?.praposedData?.businessExperience)
                        const response = await updateFLicenseRenewal(updatedFormData);
                        if (response.id) {
                            setApplication(response);
                            console.log('Response:', JSON.stringify(response.id));

                            if (!navigatePreview) {
                                handleNext();
                            } else {
                                navigation.navigate('UserTabs', {
                                    screen: 'Licence',
                                    params: {
                                        screen: 'FertilizerFLicensePreviewScreen',
                                        params: {
                                            id: response.id,
                                            navigationToScreen: 'FertilizerFLicensePreviewScreen',
                                            mobile: response?.formData?.applicantDetails?.mobileNumber,
                                            referenceNo: response?.referenceNo,
                                            type: Type.RENEWAL,
                                            title: 'Fertilizers Manufacturing F License Renewal',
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
                            const result = await getFLicenseRenewal(application.id);
                            console.log('result', result);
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

                const handlePreview = async (data: RequiredDocsForFLicense , navigatePreview?:boolean) => {
                    const formatDocuments = (docs?: Document[]) =>
                        Array.isArray(docs)
                            ? docs.map((doc) => ({
                                id: doc?.id || '',
                                name: doc?.name || '',
                                url: doc?.url || '',
                                label: doc?.label || ''
                            }))
                            : [];

                    const requiredDocuments = {
                        uploadFormD: formatDocuments(data?.uploadFormD),
                        requestLetter: formatDocuments(data?.requestLetter),
                        proofOfLeaseDeed: formatDocuments(data?.proofOfLeaseDeed),
                        responsiblePerson: formatDocuments(data?.responsiblePerson),
                        copyOfSSI: formatDocuments(data?.copyOfSSI),
                        listofLabEquipment: formatDocuments(data?.listofLabEquipment),
                        listOfProductsToBeManufactured: formatDocuments(data?.listOfProductsToBeManufactured),
                        listOfSourceOfRawMaterial: formatDocuments(data?.listOfSourceOfRawMaterial),
                        chemistAppointment: formatDocuments(data?.chemistAppointment),
                        gazetteNotification: formatDocuments(data?.gazetteNotification),
                        aadharOfApplicant: formatDocuments(data?.aadharOfApplicant),
                        challan: formatDocuments(data?.challan),
                        chemistPerson: formatDocuments(data?.chemistPerson),
                        copyOfExixtingFormF: formatDocuments(data?.copyOfExixtingFormF),
                        productWiseSale: formatDocuments(data?.productWiseSale),
                        detailsOfSamples: formatDocuments(data?.detailsOfSamples),
                        nonConvictionCertificate: formatDocuments(data?.nonConvictionCertificate)

                    };

                    if (navigatePreview) {
                        await handleFertilizersF1(application?.renewalData?.renewalFormData ?? {}, requiredDocuments);
                        return;
                    }
                    await handleFertilizersF1(application?.renewalData?.renewalFormData ?? {}, requiredDocuments, true);
                };
                const getPdfUrl = useCallback((application: FertilizersManufacturingFLicenseApplication) => {
                    return application.renewalData?.renewalFormData?.fRenewalRequiredDocs?.uploadFormD?.[0]?.url ?? '';
                }, []);
                const buildNextPayload = useCallback((app: FertilizersManufacturingFLicenseApplication) => {
                    return app.renewalData?.renewalFormData?.fRenewalRequiredDocs ?? {} as RequiredDocsForFLicense;
                }, []);
                const adaptNext = (
                    data: any,
                    requiredDocuments?: RequiredDocsForFLicense,
                    navigatePreview?: boolean,
                ): void => {
                    const renewalPayload = data?.renewalFormData ?? data ?? {};
                    void handleFertilizersF1(renewalPayload as Partial<FertilizerManufacturingFLicenseRenewalFormData>, requiredDocuments, navigatePreview);
                };
                return (
                    <ScrollView>
                        <View style={pesticdesStyles.helpTextContainer}>
                            <Text style={pesticdesStyles.helpText}>
                                Manufacturing 'F' License Renewal Application Form
                            </Text>
                        </View>

                        {(() => {
                            switch (step) {
                                case 1:
                                    return (
                                        <StepOne
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={fetchManufactureLicense}
                                            licenseType={LicenseType.FERTILIZER_MANUFACTURING_RENEWAL}
                                        />
                                    );
                                case 2:
                                    return (
                                        <StepTwoRenewal
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    );

                                case 3:
                                    return (
                                        <PersonResponsibleScreen
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    )
                                case 4:
                                    return (
                                        <ChemistDetailsScreen
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                        />
                                    )
                                case 5:
                                    return (
                                        <StepFiveFRenewal
                                            Application={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            license={{
                                                ...(license ?? {}),
                                            } as Form}
                                        />
                                    )
                                case 6:
                                    return (
                                        <ChallanStep
                                            key={application?.renewalData?.challanDetails?.paymentStatus}
                                            nextStep={(data) => handleFertilizersF1(data as Partial<FertilizerManufacturingFLicenseRenewalFormData>)}
                                            prevStep={handlePrevious}
                                            Application={application}
                                            onRefreshChallan={fetchApplicationData}
                                            isRenewal={true}
                                        />
                                    );
                                case 7:
                                    return (
                                        <PreviewStep
                                            form='FORM-D'
                                            seedsApplication={application}
                                            nextStep={() => handleFertilizersF1(application.renewalData?.renewalFormData ?? {})}
                                            prevStep={handlePrevious}
                                        />
                                    );
                                case 8:
                                    return (
                                        <SixthForm
                                            Application={application}
                                            nextStep={(data) => handlePreview(data, true)}
                                            prevStep={handlePrevious}
                                        />
                                    )
                                case 9:
                                    return (
                                        <UploadedFormA1Preview
                                            formType='Form-D'
                                            application={application}
                                            onPrevious={handlePrevious}
                                            onNext={handlePreview}
                                            getPdfUrl={getPdfUrl}
                                            buildNextPayload={buildNextPayload}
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

export default ManufacturingFLicenseRenewalForm;