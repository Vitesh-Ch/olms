import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { CompositeNavigationProp, useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useState, useRef, useEffect } from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { FirmDetails } from "../../../../shared/interfaces/additionalInterfaces/firmDetails.interface";
import { FertilizersManufacturingFLicenseFormData, RequiredDocsForFLicense } from "../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { Type } from "../../../../shared/utilities/enum/type";
import { getLegacyFertilizerById, useFertilizers } from "../../../composable/fertilizers";
import { LicenseType } from "../../../home/ChecklistModal";
import PesticidesLicense from "../../../pesticides/manufacturing/ManufacturingLicenseForm";
import { LicenceStackParamList, RootStackParamList } from "../../../routes/RootStackParam";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import ChallanStep from "../../../shared/screens/ChallanStep";
import { theme } from "../../../theme/core";
import StepFive from "../../steps/StepFive";
import ChemistDetailsScreen from "../../steps/StepFour";
import StepOne from "../../steps/StepOne";
import SixthForm from "../../steps/StepSix";
import PersonResponsibleScreen from "../../steps/StepThree";
import StepTwo from "../../steps/StepTwo";
import { Document } from "../../../../shared/interfaces/document/document.interface";
import { LegacyFertilizerDetails } from "../../../../shared/interfaces/legacy/legacy.interface";
import { LegacyStatus } from "../../../../shared/interfaces/staff/staff.interface";
import { useKeychain } from "../../../shared/utilities/async-storage";
import { UserResponse } from "../../../shared/interfaces/user-response.interface";
import FLegacyChecklist from "./FChecklist";
import ConfirmationModal from "../../../shared/modal/ConfirmationModal";


type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'FertilizerFLicenseLegacyForm'>,
    StackNavigationProp<RootStackParamList>
>;

function ManufacturingFLicenseLegacy(): React.JSX.Element {
    const [application, setApplication] = useState<LegacyFertilizerDetails>(
        {} as LegacyFertilizerDetails,
    );
    const navigation = useNavigation<PreviewScreenNavigationProp>();
    const [isConfirmationModalOpen , setIsConfirmationModalOpen] = useState(false)
        const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseLegacyForm'>>();
    const id = route.params?.id ?? '';
    const [applicantId, setApplicantId] = useState<string>('');
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { updateLegacyFertilizers } = useFertilizers();
    const { getItem } = useKeychain();

    const scrollViewRef = useRef<KeyboardAwareScrollView>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                if (id) {
                    const rawUserId = await getItem('responseData') as UserResponse;
                    setApplicantId(rawUserId.userId)
                    const result = await getLegacyFertilizerById(id);
                    if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
                        setApplication(result);
                    }
                }
            } catch (error) {
                console.error('iOS: Error:', error);
            } finally {
                if (isMounted) {
                    hideLoading();
                }
            }
        };
        showLoading();
        fetchData();

        return () => {
            isMounted = false;
        };
    }, [id, application]);

    const handleOnSign = () => {
        setIsConfirmationModalOpen(true);
    };
    const handleBack=() => {
         navigation.navigate('UserTabs', {
        screen: 'Licence'})
    }

    return (
        <PesticidesLicense
            stepCount={6}
            renderStep={(step, handleNext, handlePrevious) => {
                const handleFertilizersF1 = async (
                    data: Partial<FertilizersManufacturingFLicenseFormData>,
                    requiredDocuments?: RequiredDocsForFLicense,
                ) => {
                    const mergedDocs = {
                        ...(application.formData as FertilizersManufacturingFLicenseFormData)?.requiredDocsForFLicense,
                        ...data.requiredDocsForFLicense,
                    };
                    const isFormFCompleted = mergedDocs?.copyOfExixtingFormF && mergedDocs?.copyOfExixtingFormF?.length > 0;
                    console.log('is formFcmpleted: ' ,isFormFCompleted ? LegacyStatus.COMPLETED : LegacyStatus.PENDING )
                    const updatedFormData: LegacyFertilizerDetails = {
                        ...application,
                        status: isFormFCompleted ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
                        formData: {
                            ...application.formData,
                            applicantDetails: {
                                ...application.formData?.applicantDetails,
                                ...data.applicantDetails,
                            },
                            firmName: data.firmName ?? (application.formData as FertilizersManufacturingFLicenseFormData)?.firmName,
                            firmDetails: {
                                ...((application.formData as FertilizersManufacturingFLicenseFormData).firmDetails ?? {}),
                                ...(data.firmDetails ?? {}),
                            } as FirmDetails,
                            fertilizersQualificationPremisesInfo: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersQualificationPremisesInfo,
                                ...data.fertilizersQualificationPremisesInfo,
                            },
                            applicantAddress: {
                                ...application.formData?.applicantAddress,
                                ...data.applicantAddress,
                            },
                            premisesAddress: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.premisesAddress,
                                ...data.premisesAddress,
                            },
                            storageAddress: data.storageAddress ?? application.formData?.storageAddress ?? [],
                            isNewComer: data.isNewComer ?? false,
                            order1985: data.order1985 ?? false,
                            productWithInAPStore: data.productWithInAPStore ??
                                (application?.formData as FertilizersManufacturingFLicenseFormData)?.productWithInAPStore ?? [],
                            productWithOtherThanAP: data.productWithOtherThanAP ??
                                (application?.formData as FertilizersManufacturingFLicenseFormData)?.productWithOtherThanAP ?? [],
                            responsiblePerson: {
                                ...application.formData?.responsiblePerson,
                                ...data.responsiblePerson,
                            },
                            chemistDetails: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails,
                                ...data.chemistDetails,
                            },
                            registrationAuthority: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.registrationAuthority,
                                ...data.registrationAuthority,
                            },
                            businessExperience: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.businessExperience,
                                ...data.businessExperience,
                            },
                            fertilizersQuantity: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.fertilizersQuantity,
                                ...data.fertilizersQuantity,
                            },
                            fertilizerPreparationDetails: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerPreparationDetails,
                                ...data.fertilizerPreparationDetails,
                            },
                            fertilizerYearlyUsages: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.fertilizerYearlyUsages,
                                ...data.fertilizerYearlyUsages,
                            },
                            certificateRenewalReason: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.certificateRenewalReason,
                                ...data.certificateRenewalReason,
                            },

                            challanDetails: {
                                ...application.formData?.challanDetails,
                                ...data.challanDetails,
                            },
                            // requiredDocsForFLicense: {
                            //   ...application.formData?.requiredDocsForFLicense,
                            //   ...data.requiredDocsForFLicense,
                            // },
                            fLicenseSubCategories: {
                                ...(application.formData as FertilizersManufacturingFLicenseFormData)?.fLicenseSubCategories,
                                ...data.fLicenseSubCategories,
                            },
                            requiredDocsForFLicense: requiredDocuments ?? (application.formData as FertilizersManufacturingFLicenseFormData)?.requiredDocsForFLicense ?? {} as RequiredDocsForFLicense
                        },
                    };
                    try {
                        showLoading();
                        const response = await updateLegacyFertilizers(id, applicantId, updatedFormData);
                        if (isFormFCompleted) {
                            handleOnSign();
                        }
                        if (response?.id) {
                            setApplication(response);
                            handleNext();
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
                            const result = await getLegacyFertilizerById(application.id);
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


                return (
                    <ScrollView>
                        <View style={pesticdesStyles.helpTextContainer}>
                            <Text style={pesticdesStyles.helpText}>
                                Manufacturing 'F' License Application Form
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
                                            licenseType={LicenseType.FERTILIZER_MANUFACTURING}
                                            isLegacy={true}
                                        />
                                    );
                                case 2:
                                    return (
                                        <StepTwo
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                        />
                                    )
                                case 3:
                                    return (
                                        <PersonResponsibleScreen
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            fertilizersApplication={application}

                                        />
                                    );
                                case 4:
                                    return (
                                        <ChemistDetailsScreen
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            fertilizersApplication={application}
                                        />
                                    );
                                case 5:
                                    return (
                                        <StepFive
                                            Application={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                        />
                                    )
                                case 6:
                                    return (
                                        <FLegacyChecklist
                                            Application={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious} />
                                    )


                                default:
                                    return <Text>There is no such step</Text>;
                            }
                        })()}
                        <ConfirmationModal
                            onClose={handleBack}
                            isConfirmation={isConfirmationModalOpen}
                            id={application.licenseNumber || ''}
                            title={'Legacy Application'}
                            isLegacy={true}
                        />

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

export default ManufacturingFLicenseLegacy;