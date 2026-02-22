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
import { theme } from "../../../theme/core";
// Import wholesale marketing components from applicant flow
import StepOneScreen from "../../manufacturing/a2License/steps/StepOneScreen";
import StepTwo from "../../wholesalemarketing/steps/StepTwo";
import StepThree from "../../wholesalemarketing/steps/StepThree";
import StepFour from "../../wholesalemarketing/steps/StepFour";
import StepSix from "../../wholesalemarketing/steps/StepSix";
import { Document } from "../../../../shared/interfaces/document/document.interface";
import { LegacyFertilizerDetails } from "../../../../shared/interfaces/legacy/legacy.interface";
import { LegacyStatus } from "../../../../shared/interfaces/staff/staff.interface";
import { useKeychain } from "../../../shared/utilities/async-storage";
import { UserResponse } from "../../../shared/interfaces/user-response.interface";

import ConfirmationModal from "../../../shared/modal/ConfirmationModal";
import { FertilizersWholesaleFormData, WholeSaleLicenseType } from "../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface";
import { FertilizersWholesaleRequiredDocs } from "../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleRequiredDocs.interface";
import { FertilizersWholesaleApplication } from "../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
import { Address } from "../../../../shared/interfaces/address/address.interface";
import { FertilizersFormDataTypeForRetailAndWholesale } from "../../../../shared/interfaces/seeds/seedsTypes";
import { ImportedProducts } from "../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import StepOne from "../../steps/StepOne";
import WholesaleCheckList from "./WholesaleCheckList";


type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'FertilizerWholesaleLegacyForm'>,
    StackNavigationProp<RootStackParamList>
>;

function FertilizerWholesaleLegacyForm(): React.JSX.Element {
    const [application, setApplication] = useState<LegacyFertilizerDetails>(
        {} as LegacyFertilizerDetails,
    );
    const navigation = useNavigation<PreviewScreenNavigationProp>();
    const [isConfirmationModalOpen , setIsConfirmationModalOpen] = useState(false)
        const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerWholesaleLegacyForm'>>();
    const id = route.params?.id ?? '';
    const [applicantId, setApplicantId] = useState<string>('');
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { updateLegacyFertilizers } = useFertilizers();
    const { getItem } = useKeychain();

    // Transform legacy data to match wholesale form structure
    const transformLegacyData = (result: LegacyFertilizerDetails): LegacyFertilizerDetails => {
        const applicantPremises = (result.formData as any)
            ?.fertilizersQualificationPremisesInfo?.applicantPremises;
        
        const existingSaleAddress = (result.formData as any)
            ?.saleAddress;
        
        // Map legacy subcategory to wholesale license type
        const mapLegacySubCategoryToWholesaleLicenseType = (subCategory: string): WholeSaleLicenseType | undefined => {
            switch (subCategory) {
                case 'WHOLESALE_DISTRICT':
                    return WholeSaleLicenseType.WHOLESALE_DISTRICT;
                case 'WHOLESALE_DIVISIONAL':
                    return WholeSaleLicenseType.WHOLESALE_DIVISIONAL;
                case 'WHOLESALE_STATE':
                    return WholeSaleLicenseType.WHOLESALE_STATE;
                default:
                    return undefined;
            }
        };
        
        const existingWholesaleLicenseType = (result.formData as any)?.wholesaleLicenseType;
        const legacyWholesaleLicenseType = mapLegacySubCategoryToWholesaleLicenseType(result?.subCategory ?? '');
        
        return {
            ...result,
            formData: {
                ...result.formData,
                businessDetails: {
                    ...(result.formData as any)?.businessDetails,
                    nameOfConcern: (result.formData as any)?.firmDetails?.firmName || '',
                },
                saleAddress: existingSaleAddress && Object.keys(existingSaleAddress).length > 0
                    ? existingSaleAddress
                    : applicantPremises,
                wholesaleLicenseType: existingWholesaleLicenseType ?? legacyWholesaleLicenseType,
            },
        };
    };

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                if (id) {
                    const rawUserId = await getItem('responseData') as UserResponse;
                    setApplicantId(rawUserId.userId)
                    const result = await getLegacyFertilizerById(id);
                    if (isMounted) {
                        // Transform legacy data to match wholesale form structure
                        const transformedResult = transformLegacyData(result);
                        setApplication(transformedResult);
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

        fetchData();
        return () => {
            isMounted = false;
        };
    }, [id]);



    const handleOnSign = () => {
        setIsConfirmationModalOpen(true);
    };

    const handleConfirmSign = () => {
        setIsConfirmationModalOpen(false);
        // Navigate to success screen or handle completion
        navigation.replace('UserTabs', { screen: 'Licence' });
    };



    return (
        <PesticidesLicense
            stepCount={5}
            renderStep={(step, handleNext, handlePrevious) => {
                const handleFertilizersF1 = async (
                    data: Partial<FertilizersWholesaleFormData>,
                    requiredDocuments?: FertilizersWholesaleRequiredDocs,
                ) => {
                    try {
                        showLoading();
                        const mergedDocs = {
                            ...(application.formData as FertilizersWholesaleFormData)?.requiredDocsForWholesale,
                            ...requiredDocuments,
                        };

                        const isFormFCompleted = mergedDocs.existingFormA2 && mergedDocs.existingFormA2.length > 0;
                        
                        const updatedFormData: LegacyFertilizerDetails = {
                            ...application,
                            status: isFormFCompleted ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
                            formData: {
                                ...application.formData,
                                applicantDetails: {
                                    ...application.formData?.applicantDetails,
                                    ...data.applicantDetails,
                                },
                                applicantAddress: {
                                    ...(application.formData as any)?.applicantAddress,
                                    ...data.applicantAddress,
                                },
                                wholesaleLicenseType:
                                    data.wholesaleLicenseType ??
                                    (application.formData as FertilizersWholesaleFormData)?.wholesaleLicenseType,
                                businessDetails: {
                                    ...(application.formData as FertilizersWholesaleFormData)?.businessDetails,
                                    ...data.businessDetails,
                                },
                                saleAddress: {
                                    ...(application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress,
                                    ...data.saleAddress,
                                },
                                fertilizerType:
                                    data.fertilizerType ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType ??
                                    [],
                                storageAddress:
                                    data.storageAddress ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.storageAddress ??
                                    [],
                                formODetails:
                                    data.formODetails ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails ??
                                    [],
                                formFDetails:
                                    data.formFDetails ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails ??
                                    [],
                                importedProducts:
                                    data.importedProducts ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts,
                                formA2Details:
                                    data.formA2Details ??
                                    (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details ??
                                    [],
                                responsiblePerson: data.responsiblePerson ?? application.formData?.responsiblePerson ?? [],
                                requiredDocsForWholesale: {
                                    ...(application.formData as FertilizersWholesaleFormData)?.requiredDocsForWholesale,
                                    ...requiredDocuments,
                                },
                                pdf: data.pdf ?? (application.formData as FertilizersWholesaleFormData)?.pdf,
                                snapShot:
                                    data.snapShot ?? (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.snapShot,
                                licenseDoc:
                                    data.licenseDoc ?? (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.licenseDoc,
                            },
                        };

                        const response = await updateLegacyFertilizers(id, applicantId, updatedFormData);
                        if (isFormFCompleted) {
                            handleOnSign();
                        }
                        if (response?.id) {
                            setApplication(response);
                            handleNext();
                        }
                    } catch (error) {
                        console.error('Error updating legacy fertilizer:', error);
                    } finally {
                        hideLoading();
                    }
                };


                return (
                    <ScrollView>
                        <View style={styles.helpTextContainer}>
                            <Text style={styles.helpText}>
                                Wholesale License Application Form
                            </Text>
                        </View>

                        {(() => {
                            switch (step) {
                                case 1:
                                    return (
                                        <StepOneScreen
                                            nextStep={handleFertilizersF1}
                                            fertilizersData={application}
                                            isMarketing={false}
                                        />
                                    );
                                case 2:
                                    return (
                                        <StepTwo
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            formData={application}
                                            isFromLegacy={true}
                                        />
                                    );
                                case 3:
                                    return (
                                        <StepThree
                                            application={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            isLegacy={true}
                                        />
                                    );
                                case 4:
                                    return (
                                        <StepFour
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            fertilizersApplication={application}
                                        />
                                    );
                                case 5:
                                    return (
                                        <WholesaleCheckList
                                            onNext={(data, requiredDocuments) => {
                                                handleFertilizersF1(data, requiredDocuments);
                                            }}
                                            onPrevious={handlePrevious}
                                            applicationData={application}
                                            isLegacy={true}
                                        />
                                    );
                                default:
                                    return <Text>There is no such step</Text>;
                            }
                        })()}
                        <ConfirmationModal
                            onClose={() => handleConfirmSign()}
                            isConfirmation={isConfirmationModalOpen}
                            id={application?.id || ''}
                            title="Wholesale Marketing License"
                            isLegacy={true}
                        />
                    </ScrollView>
                );
            }}
        />
    );
}

const styles = StyleSheet.create({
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

export default FertilizerWholesaleLegacyForm;
