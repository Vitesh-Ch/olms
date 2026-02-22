import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { CompositeNavigationProp, useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useState, useRef, useEffect } from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { LicenceStackParamList, RootStackParamList } from "../../../../routes/RootStackParam";
import { LegacyFertilizerDetails } from "../../../../../shared/interfaces/legacy/legacy.interface";
import { useLoadingSpinner } from "../../../../shared/components/OLMSLoading";
import { useFertilizers } from "../../../../composable/fertilizers";
import { useKeychain } from "../../../../shared/utilities/async-storage";
import { UserResponse } from "../../../../shared/interfaces/user-response.interface";
import { getLegacyFertilizerById } from "../../../../composable/fertilizers";
import PesticidesLicense from "../../../../pesticides/manufacturing/ManufacturingLicenseForm";
import { theme } from "../../../../theme/core";
import A2StepOne from "./A2StepOne";
import A2LegacyChecklist from "./A2Checklist";
import ConfirmationModal from "../../../../shared/modal/ConfirmationModal";
import { LegacyStatus } from "../../../../../shared/interfaces/staff/staff.interface";
import { FertilizersManufacturingA2LicenseFormData, RequiredDocsForA2License } from "../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import StepTwoScreen from "../../../manufacturing/a2License/steps/StepTwoScreen";

import StepFourScreen from "../../../manufacturing/a2License/steps/StepFourScreen";
import StepFiveScreen from "../../../manufacturing/a2License/steps/StepFiveScreen";
import StepThreeScreen from "../../../manufacturing/a2License/steps/StepThreeScreen";




type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'FertilizerA2LicenseLegacyForm'>,
    StackNavigationProp<RootStackParamList>
>;

function ManufacturingA2LicenseLegacy(): React.JSX.Element {
    const [application, setApplication] = useState<LegacyFertilizerDetails>(
        {} as LegacyFertilizerDetails,
    );
    const navigation = useNavigation<PreviewScreenNavigationProp>();
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false)
    const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerA2LicenseLegacyForm'>>();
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
    const handleBack = () => {
        navigation.navigate('UserTabs', {
            screen: 'Licence'
        })
    }

    return (
        <PesticidesLicense
            stepCount={6}
            renderStep={(step, handleNext, handlePrevious) => {
                const handleFertilizersA2 = async (
                    data: Partial<FertilizersManufacturingA2LicenseFormData>,
                    requiredDocuments?: RequiredDocsForA2License,
                ) => {
                    const mergedDocs = {
                        ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.requiredDocsForA2License,
                        ...data.requiredDocsForA2License,
                    };
                    const isFormA2Completed = mergedDocs?.existingFormA2 && mergedDocs?.existingFormA2?.length > 0;
                    const updatedFormData: LegacyFertilizerDetails = {
                        ...application,
                        status: isFormA2Completed ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
                        formData:{
                            ...application.formData,
                            applicantDetails: {
                                ...application.formData?.applicantDetails,
                                ...data.applicantDetails,
                            },
                            applicantAddress: {
                                ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.applicantAddress,
                                ...data.applicantAddress,
                            },
                            businessDetails: {
                                ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails,
                                ...data.businessDetails,
                            },
                            productDetails:
                                data.productDetails ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.productDetails ??
                                [],
                            fertilizersType:
                                data.fertilizersType ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.fertilizersType ??
                                [],
                            formODetails:
                                data.formODetails ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails ??
                                [],
                            formFDetails:
                                data.formFDetails ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails ??
                                [],
                            importedProducts:
                                data.importedProducts ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.importedProducts ??
                                [],
                            additionalImportedProducts:
                                data.additionalImportedProducts ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.additionalImportedProducts ??
                                [],
                            formA2Details:
                                data.formA2Details ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details ??
                                [],
                            addressOfManufacturingUnit:
                                data.addressOfManufacturingUnit ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit ??
                                {},
                            storageAddress:
                                data.storageAddress ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.storageAddress ??
                                [],
                            responsiblePerson:
                                data.responsiblePerson ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.responsiblePerson ??
                                [],
                            chemistDetails:
                                data.chemistDetails ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails ??
                                [],
                            challanDetails:
                                data.challanDetails ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.challanDetails ??
                                {},
                            requiredDocsForA2License: requiredDocuments ?? (application.formData as FertilizersManufacturingA2LicenseFormData)?.requiredDocsForA2License ?? {} as RequiredDocsForA2License,
                            a2LicenseSubCategories:
                                data.a2LicenseSubCategories ??
                                (application.formData as FertilizersManufacturingA2LicenseFormData)?.a2LicenseSubCategories ??
                                [],
                        } as FertilizersManufacturingA2LicenseFormData,
                    };
                    try {
                        showLoading();
                        const response = await updateLegacyFertilizers(id, applicantId, updatedFormData);
                        if (isFormA2Completed) {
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
                                Manufacturing 'A2' License Application Form
                            </Text>
                        </View>

                        {(() => {
                            switch (step) {
                                case 1:
                                    return (

                                        <A2StepOne
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    );
                                case 2:
                                    return (
                                        <StepTwoScreen
                                            fertilizersData={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}

                                        />
                                    );
                                case 3:
                                    return(
                                        <StepThreeScreen
                                            application={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    )

                                case 4:
                                    return(
                                        <StepFourScreen
                                            fertilizersData={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    )
                                case 5:
                                    return(
                                        <StepFiveScreen
                                        fertilizersApplication={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    )
                                case 6:
                                    return (
                                        <A2LegacyChecklist
                                            Application={application}
                                            nextStep={handleFertilizersA2}
                                            prevStep={fetchManufactureLicense}
                                        />
                                    );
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

export default ManufacturingA2LicenseLegacy;
