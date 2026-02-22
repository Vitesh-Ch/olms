import React from "react";
import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LicenceStackParamList, RootStackParamList } from "../../../routes/RootStackParam";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { StackNavigationProp } from "@react-navigation/stack";
import { useEffect, useState } from "react";
import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { useForm } from "react-hook-form";
import { Category } from "../../../../shared/utilities/enum/category";
import { Pesticides_BIO_PESTICIDESAmendments } from "../../../../shared/utilities/enum/amendments";
import { InclusionOfInsecticidePesticideFormulation, InclusionOrDeletionOfChemist } from "../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import OLMSHeader from "../../../shared/components/OLMSHeader";
import OLMSSelectField from "../../../shared/components/OLMSSelectField";
import { Messages } from "../../../../shared/utilities/messages";
import ChallanStep from "../../../shared/screens/ChallanStep";
import { theme } from "../../../theme/core";
import { usePesticides } from "../../../composable/pesticides";
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ChallanDetails } from "../../../../shared/interfaces/additionalInterfaces/challanDetails.interface";
import VerificationModal from "../../../shared/modal/VerificationModal";
import { BioPesticidesApplication } from "../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { BioPesticideTypes } from "../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface";
import { ChangeOfFirmNameOrPremises } from "../../../../shared/interfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface";
import { InclusionOfStorageStockPoint, DeletionOfStorageStockPoint, DeletionOfInsecticidePesticideFormulation,InclusionOfResponsibleAndLegalPerson, DeletionOfResponsibleAndLegalPerson } from "../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface";
import { InclusionOfMarketerLicense } from "../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation";
import ChangeFirmNameAddress from "../options/ChangeFirmNameAddress";
import DeletionOfStorage from "../options/DeletionofStorage";
import InclusionOfStorage from "../options/inclusionofStorage";
import DeletionOfLegal from "../options/DeletionPersonLegal";
import InclusionChemist from "../options/InclusionChemist";
import InclusionPersonLegal from "../options/InclusionPersonLegal";
import InclusionofPesticide from "../Biopesticideoptions/inclusionOfPesticide";
import DeletionofPesticide from "../Biopesticideoptions/DeletionOfPesticide";
import DeletionoftheChemist from "../Biopesticideoptions/DeletionChemist";
import InclusionOfLicense from "../Biopesticideoptions/InclusionOfMarketerLicense";

type HomeScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'PesticidesBioPesticidesAmendmentLicenseForm'>,
    StackNavigationProp<RootStackParamList>
>;

function BioPesticideAmendmentsForm(): React.JSX.Element {
    const [selectedOption, setSelectedOption] = useState<string>();
    const [openChallan, setOpenChallan] = useState(false);
    const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
    const [amendmentApplication, setAmendmentApplication] = useState<BioPesticidesApplication>({} as BioPesticidesApplication);
    const [mobileNumber, setMobileNumber] = useState<string>();
    const [verificationModalVisible, setVerificationModalVisible] = useState(false);
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const route =
        useRoute<RouteProp<LicenceStackParamList, 'PesticidesBioPesticidesAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const id = route.params?.id as string;
    const { control } = useForm({
        mode: 'onChange',
        defaultValues: {
            amendmentType: '',
        },
    });

    const {
        getBIOPesticidesApplication,
        updateBIOPesticideAmendement,
    } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();

    const fetchData = async () => {
        try {
            showLoading();
            if (id) {
                let response: BioPesticidesApplication = {} as BioPesticidesApplication;
                if (license) {
                    response = await getBIOPesticidesApplication(id);
                    setAmendmentApplication(response);
                }
                if (JSON.stringify(amendmentApplication) !== JSON.stringify(response)) {
                    setAmendmentApplication(response);
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        if (selectedOption) {
            fetchData();
        }
    }, [id, license, selectedOption]);

    useEffect(() => {
        console.log('Updated amendmentApplication:', amendmentApplication?.amendmentData);
    }, [amendmentApplication]);

    useEffect(() => {
        if (license) {
            if (license.category === Category.BIO_PESTICIDES) {
                const options = Object.values(Pesticides_BIO_PESTICIDESAmendments).map((amendment) => ({
                    label: amendment,
                    value: amendment,
                }));
                setAmendmentOptions(options);
            }
        }
    }, [license]);
    useEffect(() => {
        console.log("Verification Modal Visible:", verificationModalVisible);
    }, [verificationModalVisible]);


    const handleSubmit = async (newData: Partial<BioPesticideTypes>) => {
        const updatedApplication: BioPesticidesApplication = {
            ...amendmentApplication,
            amendmentData: {
                ...amendmentApplication.amendmentData,
                firmType: selectedOption || '',
                changeOfFirmNameOrPremises:newData.changeOfFirmNameOrPremises || amendmentApplication.amendmentData?.changeOfFirmNameOrPremises || {} as ChangeOfFirmNameOrPremises,
                inclusionOfStorageStockPoint: newData.inclusionOfStorageStockPoint || amendmentApplication.amendmentData?.inclusionOfStorageStockPoint || {} as InclusionOfStorageStockPoint,
                deletionOfStorageStockPoint: newData.deletionOfStorageStockPoint || amendmentApplication.amendmentData?.deletionOfStorageStockPoint || {} as DeletionOfStorageStockPoint,
                inclusionOfPesticide: newData.inclusionOfPesticide || amendmentApplication.amendmentData?.inclusionOfPesticide || {} as InclusionOfInsecticidePesticideFormulation,
                deletionOfPesticide: newData.deletionOfPesticide || amendmentApplication.amendmentData?.deletionOfPesticide || {} as DeletionOfInsecticidePesticideFormulation,
                inclusionOfChemist: newData.inclusionOfChemist || amendmentApplication.amendmentData?.inclusionOfChemist || {} as InclusionOrDeletionOfChemist,
                deletionOfChemist: newData.deletionOfChemist || amendmentApplication.amendmentData?.deletionOfChemist || {} as InclusionOrDeletionOfChemist,
                inclusionOfResponsibleAndLegalPerson: newData.inclusionOfResponsibleAndLegalPerson || amendmentApplication.amendmentData?.inclusionOfResponsibleAndLegalPerson || {} as InclusionOfResponsibleAndLegalPerson,
                deletionOfResponsibleAndLegalPerson: newData.deletionOfResponsibleAndLegalPerson || amendmentApplication.amendmentData?.deletionOfResponsibleAndLegalPerson || {} as DeletionOfResponsibleAndLegalPerson,
                inclusionOfMarketerLicense: newData.inclusionOfMarketerLicense || amendmentApplication.amendmentData?.inclusionOfMarketerLicense || {} as InclusionOfMarketerLicense,
                challanDetails:
                    newData.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? {} as ChallanDetails,
            },
        };
        try {
            showLoading();
            if (license) {
                const result = await updateBIOPesticideAmendement(updatedApplication,license);
                if (result) {
                    if (openChallan) {
                        setAmendmentApplication(result);
                        setMobileNumber(result.formData.applicantDetails.mobileNumber);
                        setVerificationModalVisible(true);
                        return;
                    }
                    setOpenChallan(true);
                }
            }
        } catch (error: unknown) {
            console.error('Error:', error);
        } finally {
            hideLoading();
        }
    };


    const handleBack = () => {
        navigation.navigate('UserTabs', {
            screen: 'Licence',
            params: {
                screen: 'MyLicense',
            },
        });
    };

    const renderForm = () => {
       
        if (!amendmentApplication) return null;
        switch (selectedOption) {
            case Pesticides_BIO_PESTICIDESAmendments.CHANGE_OF_FIRM_NAME_ADDRESS:
                return (
                <ChangeFirmNameAddress application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_STORAGE_STOCK_POINT:
                return(
               <InclusionOfStorage application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_STORAGE_STOCK_POINT:
                return (<DeletionOfStorage application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_INSECTICIDE:
                return(
                    <InclusionofPesticide application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_INSECTICIDE:
                return(
                    <DeletionofPesticide application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_CHEMIST:
                return(
                    <InclusionChemist application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_CHEMIST:
                return(
                    <DeletionoftheChemist application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY:
                return(
                    <InclusionPersonLegal application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.DELETION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY:
                return(
                    <DeletionOfLegal application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            case Pesticides_BIO_PESTICIDESAmendments.INCLUSION_OF_MARKETER_LICENSE:
                return(
                    <InclusionOfLicense application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
                )
            default:
                return <Text>Please select amendment...</Text>;
        }
    };
    const handlePrevious = async () => {
        await fetchData();
        setOpenChallan(false);
    }

    return (
        <OLMSHeader>
            <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
                <Text style={styles.helpText}>Bio-Pesticide amendment form</Text>
                <View style={styles.textView}>
                    <Text style={styles.fieldsheader}>Choose amendment</Text>
                    <Text style={styles.requiredIcon}>*</Text>
                </View>

                <OLMSSelectField
                    label={Messages.DisplayMessages.chooseAmendment}
                    data={amendmentOptions}
                    control={control}
                    name="amendmentType"
                    onSelect={(value) => setSelectedOption(value)}
                    isDisabled={openChallan}
                />
                {openChallan ? (
                    <ChallanStep
                        Application={amendmentApplication ||{} as BioPesticidesApplication} //check ?
                        nextStep={handleSubmit}
                        prevStep={handlePrevious}
                        customStyleContainer={styles.challanContainer}
                        onRefreshChallan={fetchData}
                        isAmendment={true}
                        key={amendmentApplication?.amendmentData?.challanDetails?.paymentStatus}
                    />
                ) : (
                    renderForm()
                )}
                {verificationModalVisible && (
                    <VerificationModal
                        visible={verificationModalVisible}
                        mobileNumber={mobileNumber || ''}
                        applicationId={amendmentApplication.id || ''}
                        onClose={() => setVerificationModalVisible(false)}
                        onCloseNavigation={handleBack}
                        isAmendment={true}
                        referenceNo={amendmentApplication.referenceNo || ''}
                    />
                )}
            </ScrollView>
        </OLMSHeader>
    );
}

export default BioPesticideAmendmentsForm;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 30,
        backgroundColor: theme.colors.olms_primary_white,
    },
    scrollContentContainer: {
        flexGrow: 1,
        paddingBottom: 40,
    },
    helpText: {
        color: theme.colors.olms_primary_dark_cyan,
        fontWeight: 'bold',
        fontSize: theme.fontSizes.olms_small,
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    challanContainer: { paddingHorizontal: 0 },
});



