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
// Import retail marketing components from applicant flow
import StepOneScreen from "../../manufacturing/a2License/steps/StepOneScreen";
import StepTwo from "../../retailmarketing/steps/StepTwo";
import RetailStepThree from "../../retailmarketing/steps/RetailStepThree";
import RetailStepFour from "../../retailmarketing/steps/RetailStepFour";
import RetailCheckList from "../../retailmarketing/steps/RetailCheckList";
import { Document } from "../../../../shared/interfaces/document/document.interface";
import { LegacyFertilizerDetails } from "../../../../shared/interfaces/legacy/legacy.interface";
import { LegacyStatus } from "../../../../shared/interfaces/staff/staff.interface";
import { useKeychain } from "../../../shared/utilities/async-storage";
import { UserResponse } from "../../../shared/interfaces/user-response.interface";

import ConfirmationModal from "../../../shared/modal/ConfirmationModal";
import { FertilizersRetailFormData, RetailLicenseType } from "../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface";
import { FertilizersRetailRequiredDocs } from "../../../../shared/interfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface";
import { FertilizerRetailApplication } from "../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface";
import { Address } from "../../../../shared/interfaces/address/address.interface";
import { FertilizersFormDataTypeForRetailAndWholesale } from "../../../../shared/interfaces/seeds/seedsTypes";
import { ImportedProducts } from "../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import StepOne from "../../steps/StepOne";


type PreviewScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'FertilizerRetailLegacyForm'>,
    StackNavigationProp<RootStackParamList>
>;

function FertilizerRetailLegacyForm(): React.JSX.Element {
    const [application, setApplication] = useState<LegacyFertilizerDetails>(
        {} as LegacyFertilizerDetails,
    );
    const navigation = useNavigation<PreviewScreenNavigationProp>();
    const [isConfirmationModalOpen , setIsConfirmationModalOpen] = useState(false)
        const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerRetailLegacyForm'>>();
    const id = route.params?.id ?? '';
    const [applicantId, setApplicantId] = useState<string>('');
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { updateLegacyFertilizers } = useFertilizers();
    const { getItem } = useKeychain();


    // Transform legacy data to match retail form structure
    const transformLegacyData = (result: LegacyFertilizerDetails): LegacyFertilizerDetails => {
        const applicantPremises = (result.formData as any)
            ?.fertilizersQualificationPremisesInfo?.applicantPremises;
        
        const existingSaleAddress = (result.formData as any)
            ?.saleAddress;
        
        // Map legacy subcategory to retail license type
        const mapLegacySubCategoryToRetailLicenseType = (subCategory: string): RetailLicenseType | undefined => {
            switch (subCategory) {
                case 'PRIVATE_RETAIL':
                    return RetailLicenseType.PRIVATE_RETAIL;
                case 'CO_OPERATIVE_SOCIETY':
                    return RetailLicenseType.CO_OPERATIVE_SOCIETY;
                case 'FPO':
                    return RetailLicenseType.FARMER_PRODUCER_ORGANIZATIONS;
                case 'RSK':
                    return RetailLicenseType.RSK;
                default:
                    return undefined;
            }
        };
        
        const existingRetailLicenseType = (result.formData as any)?.retailLicenseType;
        const legacyRetailLicenseType = mapLegacySubCategoryToRetailLicenseType(result?.subCategory ?? '');
        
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
                retailLicenseType: existingRetailLicenseType ?? legacyRetailLicenseType,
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
                    if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
                        const updatedResult = transformLegacyData(result);
                        setApplication(updatedResult);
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
         navigation.replace('UserTabs', {
        screen: 'Licence'})
    }

    return (
        <PesticidesLicense
            stepCount={5}
            renderStep={(step, handleNext, handlePrevious) => {
                const handleFertilizersF1 = async (
                    data: Partial<FertilizersRetailFormData>,
                    requiredDocuments?: FertilizersRetailRequiredDocs,
                ) => {
                    const mergedDocs = {
                        ...(application.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs,
                        ...data.fertilizersRetailRequiredDocs,
                    };
                    const isFormFCompleted = mergedDocs?.existingFormA2 && mergedDocs?.existingFormA2?.length > 0;
                    const updatedFormData: LegacyFertilizerDetails = {
                        ...application,
                        status: isFormFCompleted ? LegacyStatus.COMPLETED : LegacyStatus.PENDING,
                        formData: {
                            ...application.formData,
                            retailLicenseType:
                                data.retailLicenseType ?? (application.formData as FertilizersRetailFormData)?.retailLicenseType,
            
                            applicantDetails: {
                                ...application.formData?.applicantDetails,
                                ...data.applicantDetails,
                            },
                            applicantAddress: {
                                ...application.formData?.applicantAddress,
                                ...data.applicantAddress,
                            },
                            toApplyFor:
                                data.toApplyFor ?? (application.formData as FertilizersRetailFormData)?.toApplyFor ?? undefined,
                            businessDetails: {
                                ...(application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.businessDetails,
                                ...data.businessDetails,
                            },
            
                            saleAddress: {
                                ...(application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.saleAddress,
                                ...data.saleAddress,
                            },
                            storageAddress: data.storageAddress ?? application.formData?.storageAddress ?? [],
                            fertilizerType:
                                data.fertilizerType ??
                                (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType ??
                                [],
                            formODetails:
                                data.formODetails ??
                                (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails ??
                                [],
                            formFDetails:
                                data.formFDetails ??
                                (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails ??
                                [],
                            importedProducts: {
                                ...(application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts,
                                ...(data.importedProducts ?? ({} as ImportedProducts)),
                            },
                            formA2Details:
                                data.formA2Details ??
                                (application.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details ??
                                [],
                            responsiblePerson: data.responsiblePerson ?? application.formData?.responsiblePerson ?? [],
            
                            fertilizersRetailRequiredDocs: requiredDocuments ?? (application.formData as FertilizersRetailFormData)?.fertilizersRetailRequiredDocs ?? {} as FertilizersRetailRequiredDocs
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
                            if (result) {
                                const updatedResult = transformLegacyData(result);
                                setApplication(updatedResult);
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
                                Retail  License Application Form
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
                                            fertilizersApplication={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            isLegacy={true}
                                        />
                                    );
                                case 3:
                                    return (
                                        <RetailStepThree
                                            application={application}
                                            nextStep={handleFertilizersF1}
                                            prevStep={handlePrevious}
                                            licenseType={LicenseType.FERTILIZER_RETAIL_MARKETING}
                                            isLegacy={true}
                                        />
                                    );
                                case 4:
                                    return (
                                        <RetailStepFour
                                            fertilizersData={application}
                                            prevStep={fetchManufactureLicense}
                                            nextStep={handleFertilizersF1}
                                            isLegacy={true}
                                        />
                                    );
                                                                 case 5:
                                     return (
                                         <RetailCheckList
                                             applicationData={application}
                                             onNext={handleFertilizersF1}
                                             onPrevious={handlePrevious}
                                             isLegacy={true}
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

export default FertilizerRetailLegacyForm;