import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Keyboard, TouchableWithoutFeedback } from 'react-native';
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
import { InsecticideApplication } from '../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideFormData } from '../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { LicenseType } from '../../home/ChecklistModal';
import StepTwoScreen from './steps/StepTwoRetailScreen';
import StepThreeScreen from './steps/StepThreeRetailScreen';
import { InsecticideRequiredDocs } from '../../../shared/interfaces/pesticides/insecticide/insecticideRequiredDocs.interface';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import ChallanStep from '../../shared/screens/ChallanStep';
import StepSixScreen from './steps/StepSixRetailScreen';
import StepFourScreen from './steps/StepFourRetailScreen';
import StepOneScreen from '../steps/StepOneScreen';

type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'PesticidesRetailForm'>,
    StackNavigationProp<RootStackParamList>
>;

function PesticidesRetailForm(): React.JSX.Element {
    const [application, setApplication] = useState<InsecticideApplication>(
        {} as InsecticideApplication
    );
    const { updateInsecticideLicense, getInsecticideLicense } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesRetailForm'>>();
    const id = route.params?.id;

    const navigation = useNavigation<PreviewScreenNavigationProp>();
    const licenseType = LicenseType.PESTICIDE_RETAIL;

    const isNotified = false;

    const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

    const scrollToTop = () => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToPosition(0, 0, true);
        }
    };

    const fetchData = async () => {
        try {
            if (id) {
                const result = await getInsecticideLicense(id);
                if ( JSON.stringify(application) !== JSON.stringify(result)) {
                    setApplication(result);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        let isMounted = true;
        fetchData();
        return () => {
            isMounted = false;
        };
    }, [id, application]);
    return (
        <PesticidesLicense
            stepCount={6}
            renderStep={(step, handleNext, handlePrevious) => {
                const handleRetailLicense = async (
                    data: Partial<InsecticideFormData>,
                    requiredDocuments?: InsecticideRequiredDocs,
                    navigatePreview?: boolean
                ) => {
                    const updatedRetailData: InsecticideApplication = {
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
                            stockedAddress: {
                                ...application.formData?.stockedAddress,
                                ...data.stockedAddress,
                            },
                            insecticideFirmDetails: {
                                ...application.formData?.insecticideFirmDetails,
                                ...data.insecticideFirmDetails,
                            },
                            // exhibitedAddress: {
                            //     ...application.formData?.exhibitedAddress,
                            //     ...data.exhibitedAddress,
                            // },
                            insecticideApplicantQualification: {
                                ...application.formData.insecticideApplicantQualification,
                                ...data.insecticideApplicantQualification,
                            },
                            salePointAddress: {
                                ...application.formData?.salePointAddress,
                                ...data.salePointAddress,
                            },
                            challanDetails: {
                                ...application.formData.challanDetails,
                                ...data.challanDetails,
                            },
                            insecticideRequiredDocs: {
                                ...application.formData?.insecticideRequiredDocs,
                                ...(requiredDocuments ?? data.insecticideRequiredDocs ?? {}),
                            },
                            godownAddress: data.godownAddress ?? application.formData.godownAddress,
                            // pesticides: data.pesticides ?? application.formData.pesticides,
                            partnerDetails: data.partnerDetails ?? application.formData.partnerDetails,
                            insecticideResponsiblePerson:
                                data.insecticideResponsiblePerson ?? application.formData.insecticideResponsiblePerson,
                        },
                    };
                    try {
                        showLoading();
                        const response = await updateInsecticideLicense(updatedRetailData);
                        if (response.id) {
                            setApplication(response);
                            if (!navigatePreview) {
                                handleNext();
                            } else {
                                navigation.navigate('UserTabs', {
                                    screen: 'Licence',
                                    params: {
                                        screen: 'RetailPreviewScreen',
                                        params: { id: response.id, navigationToScreen: 'RetailPreviewScreen', referenceID: response.referenceNo, title: 'Retail License' },
                                    },
                                });
                            }
                        }
                    } catch (error) {
                        console.error(error);
                    } finally {
                        hideLoading();
                    }
                };

                const fetchRetailLicense = async () => {
                    try {
                        showLoading();
                        if (application.id) {
                            const result = await getInsecticideLicense(application.id);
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

                const handlePreview = async (data: InsecticideRequiredDocs) => {
                    const formatDocuments = (docs?: { id?: string; name?: string; url?: string }[]) =>
                        Array.isArray(docs)
                            ? docs.map((doc) => ({
                                id: doc?.id || '',
                                name: doc?.name || '',
                                url: doc?.url || '',
                            }))
                            : [];

                    const retailRequiredDocuments = {
                        formII: formatDocuments(data?.formII),
                        declaration: formatDocuments(data?.declaration),
                        salePointDoc: formatDocuments(data?.salePointDoc),
                        godownDoc: formatDocuments(data?.godownDoc),
                    }
                    await handleRetailLicense(application.formData, retailRequiredDocuments, true);
                };
                return (
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <KeyboardAwareScrollView
                            ref={scrollViewRef}
                            enableOnAndroid={true}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ flexGrow: 1 }}
                            enableResetScrollToCoords={false}>
                            <View style={style.helpTextContainer}>
                                <Text style={style.helpText}>Insecticide license application form</Text>
                            </View>
                            {(() => {
                                switch (step) {
                                    case 1:
                                        return (
                                            <StepOneScreen
                                                nextStep={handleRetailLicense}
                                                pesticidesData={application}
                                                isMarketing={false}
                                                licenseType={licenseType}
                                                isNotified={isNotified}
                                            />
                                        );
                                    case 2:
                                        return (
                                            <StepTwoScreen
                                                nextStep={handleRetailLicense}
                                                prevStep={fetchRetailLicense}
                                                pesticidesData={application}
                                            />
                                        );
                                    case 3:
                                        return (
                                            <StepThreeScreen
                                                nextStep={handleRetailLicense}
                                                prevStep={fetchRetailLicense}
                                                pesticidesData={application}
                                            />
                                        );
                                    case 4:
                                        return (
                                            <StepFourScreen
                                                nextStep={handleRetailLicense}
                                                prevStep={fetchRetailLicense}
                                                pesticidesData={application}
                                            />
                                        );
                                    case 5:
                                        return (
                                            <ChallanStep
                                            key={application?.formData?.challanDetails?.paymentStatus}
                                                Application={application}
                                                nextStep={handleRetailLicense}
                                                prevStep={fetchRetailLicense}
                                                isSeed={false}
                                                isAmendment={false}
                                                onRefreshChallan={fetchData}
                                            />
                                        );
                                    case 6:
                                        return (
                                            <StepSixScreen
                                                nextStep={handlePreview}
                                                prevStep={fetchRetailLicense}
                                                pesticidesData={application}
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

export default PesticidesRetailForm;