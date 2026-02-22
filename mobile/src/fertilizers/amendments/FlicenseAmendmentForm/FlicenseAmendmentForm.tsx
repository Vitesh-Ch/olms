import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LicenceStackParamList, RootStackParamList } from "../../../routes/RootStackParam";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { StackNavigationProp } from "@react-navigation/stack";
import { useCallback, useEffect, useRef, useState } from "react";
import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { useForm } from "react-hook-form";
import { Category } from "../../../../shared/utilities/enum/category";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import OLMSHeader from "../../../shared/components/OLMSHeader";
import OLMSSelectField from "../../../shared/components/OLMSSelectField";
import { Messages } from "../../../../shared/utilities/messages";
import ChallanStep from "../../../shared/screens/ChallanStep";
import { theme } from "../../../theme/core";
import { FertilizersManufacturingFLicenseFormData } from "../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { MarketingAmendmentType } from "../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType";
import { ChangeInAddressOfManufacturingDetails, ChangeInResponsiblePerson, ChangeInNameOfManufacturingUnit, FertilizersManufacturingLicenseAmendments, AdditionOfStorageUnit, ChangeInChemistDetails, DeletionOfStorageUnit, AdditionOfFertilizer, CancellationOfLicense } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";
import { SubCategory } from "../../../../shared/utilities/enum/type";
import { useFertilizers } from "../../../composable/fertilizers";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { FertilizersFLicenseAmendments } from "../../../../shared/utilities/enum/amendments";
import NumberModal from "../../../shared/modal/PhoneNumberModal";
import OTPModal from "../../../shared/modal/OTPModal";
import ConfirmationModal from "../../../shared/modal/ConfirmationModal";
import PersonResponsibleScreen from "../../steps/StepThree";
import ChangeInAddressOfManufacturingUnit from "../FlicenseOptions/ChangeInAddress";

import ChangeInNameOfManufacturingUnitScreen from "../FlicenseOptions/ChangeInName";
import AdditionOfStorageUnitScreen from "../FlicenseOptions/AdditionOfStorageUnit";
import PersonResponsibleAmendmentScreen from "../FlicenseOptions/ChangeInResponsiblePerson";
import PersonChemistAmendmentScreen from "../FlicenseOptions/ChangeInChemist";
import DeletionOfStorageUnits from "../FlicenseOptions/DeletionOfStorageUnits";
import AdditionOfFertlizersAmendment from "../FlicenseOptions/AdditionOfFertilizersAmendment";
import CancellationLicenses from "../FlicenseOptions/CancellationOfFLicense";
import ContinueToPayModal from "../FlicenseOptions/ContinueToPayModal";
import { ChallanDetails } from "../../../../shared/interfaces/additionalInterfaces/challanDetails.interface";
import ShowModal from "../../../shared/components/ShowModal";
import { AmendmentType, FertilizerApplicationDataType } from "../../../../shared/interfaces/seeds/seedsTypes";
import VerificationModal from "../../../shared/modal/VerificationModal";




type HomeScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>,
    StackNavigationProp<RootStackParamList>
>;

type AmendmentKey = keyof FertilizersManufacturingLicenseAmendments;
const amendmentKeyToLabel: Partial<Record<AmendmentKey, string>> = {
    changeInResponsiblePerson: 'Change in Person Responsible',
    changeInChemistDetails: 'Change in Chemist',
    changeInAddressOfManufacturingDetails: 'Change in address of Manufacturing Unit',
    changeInNameOfManufacturingUnit: 'Change in name of Manufacturing Unit',
    additionOfStorageUnit: 'Addition of storage unit',
    deletionOfStorageUnit: 'Deletion of storage unit',
    additionOfFertilizers: 'Addition of fertilizers',
    cancellationOfLicense: 'Cancellation of license',

};

const ALL_OPTIONS: { label: string; value: AmendmentKey }[] =
    (Object.keys(amendmentKeyToLabel) as AmendmentKey[]).map((key) => ({
        label: amendmentKeyToLabel[key] ?? key,
        value: key,
    }));

function FlicenseAmendmentsForm(): React.JSX.Element {

    const [selectedOption, setSelectedOption] = useState<AmendmentKey | ''>('');
    const [pendingKey, setPendingKey] = useState<AmendmentKey | null>(null);
    const [openChallan, setOpenChallan] = useState(false);
    const [continueToPayModal, setContinueToPayModal] = useState(false);
    const [draftAmendments, setDraftAmendments] = useState<Partial<FertilizersManufacturingLicenseAmendments>>({});
    const [pendingAmendmentData, setPendingAmendmentData] = useState<Partial<FertilizersManufacturingLicenseAmendments> | null>();
    const [currentFormDirty, setCurrentFormDirty] = useState(false);
    const [openDropdownSignal, setOpenDropdownSignal] = useState(false);
    const [amendmentOptions, setAmendmentOptions] =
        useState<typeof ALL_OPTIONS>(ALL_OPTIONS);
    const [amendmentApplication, setAmendmentApplication] = useState<FertilizersManufacturingFLicenseApplication>({} as FertilizersManufacturingFLicenseApplication);

    const [mobileNumber, setMobileNumber] = useState<string>();
    const [verificationModalVisible, setVerificationModalVisible] = useState(false);

    const [ModalVisible, setModalVisible] = useState(false);
    const [otpModal, setOtpModal] = useState(false);
    const [isConfirmation, setIsConfirmation] = useState(false);
    const childSubmitRef = useRef<() => void>();
    const lastCommittedKey = useRef<AmendmentKey | ''>('');

    // pass down a registerSubmit:
    const onRegisterSubmit = useCallback((fn: () => void) => {
        childSubmitRef.current = fn;
    }, []);


    const [heading, setHeading] = useState<string>('')
    const navigation = useNavigation<HomeScreenNavigationProp>();

    const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const id = route.params?.id as string;


    const { updateManufacturingAmendment } = useFertilizers()

    const { control, setValue } = useForm({
        mode: 'onChange',
        defaultValues: {
            amendmentType: '',
        },
    });

    const {
        getFertilizersFlicenseApplication,
        getWholesaleAmandment,
        getFertilizersA2licenseApplication

    } = useFertilizers();
    const { showLoading, hideLoading } = useLoadingSpinner();

    const fetchData = async () => {
        // console.log("API call")
        try {
            showLoading();
            if (id) {

                let response: FertilizerApplicationDataType;
                if (license.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                    response = await getWholesaleAmandment(id);
                    console.log('data of get api: ', response)
                    setAmendmentApplication(response as FertilizersManufacturingFLicenseApplication);
                } else if (license.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                    response = await getFertilizersA2licenseApplication(id);
                    setAmendmentApplication(response);

                    if (JSON.stringify(amendmentApplication) !== JSON.stringify(response)) {
                        setAmendmentApplication(response);
                        // console.log('set data')
                    }
                    // console.log("After getting api response :", response?.amendmentData?.inclusionOfPersonResponsibleForQualityControl)

                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            hideLoading();
        };
    }

    const handleCloseModal = () => {
        setModalVisible(false);
    };

    const handleOpenOtpModal = (number: string) => {
        setModalVisible(false);
        setOtpModal(true);
        setMobileNumber(number);
    };

    const handleConfirmation = () => {
        setOtpModal(false);
        setIsConfirmation(true);
    };



    useEffect(() => {
        if (selectedOption) {
            console.log('use effect ran for selected option', selectedOption);
            fetchData();
        }
    }, [id, license, selectedOption]);

    useEffect(() => {
        console.log('Updated amendmentApplication:', amendmentApplication?.amendmentData);
    }, [amendmentApplication]);

    useEffect(() => {
        console.log("Verification Modal Visible:", verificationModalVisible);
    }, [verificationModalVisible]);


    const handleSubmit = async (newData: Partial<FertilizersManufacturingLicenseAmendments>) => {
        console.log('newData :------------->', newData.changeInChemistDetails?.existingChemist);
        console.log('new chemist......->', newData.changeInChemistDetails?.newChemist)
        // console.log('submitting:', selectedOption);
        const updatedApplication: FertilizersManufacturingFLicenseApplication = {
            ...amendmentApplication,

            amendmentData: {
                ...amendmentApplication?.amendmentData,
                firmType: newData.firmType ??
                    amendmentApplication?.amendmentData?.firmType ??
                    [],
                changeInResponsiblePerson:
                    newData.changeInResponsiblePerson ??
                    amendmentApplication?.amendmentData?.changeInResponsiblePerson ??
                    ({} as ChangeInResponsiblePerson)
                ,
                changeInAddressOfManufacturingDetails:
                    newData.changeInAddressOfManufacturingDetails ??
                    amendmentApplication?.amendmentData?.changeInAddressOfManufacturingDetails ??
                    ({} as ChangeInAddressOfManufacturingDetails),
                changeInNameOfManufacturingUnit:
                    newData.changeInNameOfManufacturingUnit ??
                    amendmentApplication?.amendmentData?.changeInNameOfManufacturingUnit ??
                    ({} as ChangeInNameOfManufacturingUnit),
                additionOfStorageUnit:
                    newData.additionOfStorageUnit ??
                    amendmentApplication?.amendmentData?.additionOfStorageUnit ??
                    ({} as AdditionOfStorageUnit),
                changeInChemistDetails:
                    newData.changeInChemistDetails ??
                    amendmentApplication?.amendmentData?.changeInChemistDetails ??
                    ({} as ChangeInChemistDetails),
                deletionOfStorageUnit:
                    newData.deletionOfStorageUnit ??
                    amendmentApplication?.amendmentData?.deletionOfStorageUnit ??
                    ({} as DeletionOfStorageUnit),
                additionOfFertilizers:
                    newData.additionOfFertilizers ??
                    amendmentApplication?.amendmentData?.additionOfFertilizers ??
                    ({} as AdditionOfFertilizer),
                cancellationOfLicense:
                    newData.cancellationOfLicense ??
                    amendmentApplication?.amendmentData?.cancellationOfLicense ??
                    ({} as CancellationOfLicense),
                challanDetails:
                    newData.challanDetails ??
                    amendmentApplication?.amendmentData?.challanDetails ??
                    ({} as ChallanDetails),
                //   additionOfFertilizersBasedOnForms?: AdditionOfFertilizersBasedOnForms; 
                //   challanDetails: ChallanDetails;
            },
        };
        try {
            console.log("updated application new: ", updatedApplication)
            showLoading();
            if (license.subCategory) {
                console.log('amendment  :', updatedApplication.amendmentData)
                const result = await updateManufacturingAmendment(updatedApplication, license);
                if (result) {
                    setAmendmentApplication(result);
                    if (openChallan) {
                        setMobileNumber(result.formData.applicantDetails.mobileNumber);
                        setModalVisible(true);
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
        setIsConfirmation(false);
        navigation.navigate('UserTabs', {
            screen: 'Licence',
            params: {
                screen: 'MyLicense',
            },
        });
    };
    const handleModal = (key: AmendmentKey, newData: Partial<FertilizersManufacturingLicenseAmendments>) => {
        setPendingKey(key);
        setPendingAmendmentData(newData);
        setContinueToPayModal(true);

    }
    const handleInvalidate = (key: AmendmentKey) => {
        if (!selectedOption) return;
        console.log('data clearing: ', selectedOption)
        setDraftAmendments((draft) => {
            const copy = { ...draft };
            delete copy[key];
            return copy;
        })
    }
    const onOk = () => {
        if (!pendingAmendmentData || !pendingKey) return;
        const section = pendingAmendmentData[pendingKey];
        if (!section) return;

        setDraftAmendments((draft) => ({ ...draft, [pendingKey]: section }));
        commitSelection(pendingKey);
        setOpenDropdownSignal(true);
        setPendingKey(null);
        setPendingAmendmentData(null);
        setContinueToPayModal(false);
    };
    const onContinue = () => {

        if (!pendingKey || !pendingAmendmentData) {
            setContinueToPayModal(false);
            return;
        }

        // 1) Merge in the pending section into a new object
        const section = pendingAmendmentData[pendingKey];
        const updatedDraft = {
            ...draftAmendments,
            [pendingKey]: section,
        };
        const firmType = Object.keys(updatedDraft).filter(
            (k) => updatedDraft[k as keyof typeof updatedDraft] != null
        );
        console.log('draft s: ', draftAmendments)
        console.log('stripped firmtypes: ', firmType)

        if (pendingKey && pendingAmendmentData) {
            setDraftAmendments(updatedDraft);
            handleSubmit({ ...updatedDraft, firmType });
            setPendingKey(null);
            setPendingAmendmentData(null);
        }

        setContinueToPayModal(false);

    };


    const renderForm = () => {
        if (!amendmentApplication) return null;
        switch (selectedOption) {
            case "changeInResponsiblePerson":
                return <PersonResponsibleAmendmentScreen
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />;
            case 'changeInAddressOfManufacturingDetails':
                return <ChangeInAddressOfManufacturingUnit
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />
            case 'changeInNameOfManufacturingUnit':
                return <ChangeInNameOfManufacturingUnitScreen
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />
            case 'additionOfStorageUnit':
                return <AdditionOfStorageUnitScreen
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                />
            case 'changeInChemistDetails':
                return <PersonChemistAmendmentScreen
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />
            case 'deletionOfStorageUnit':
                return <DeletionOfStorageUnits
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />
            case 'additionOfFertilizers':
                return <AdditionOfFertlizersAmendment
                    key={JSON.stringify(draftAmendments ?? {})}
                    nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
                        handleModal(selectedOption, data)}
                    prevStep={handlePrevious}
                    fertilizersApplication={amendmentApplication}
                    draftApplication={draftAmendments}
                    onDirtyChange={setCurrentFormDirty}
                    registerSubmit={onRegisterSubmit}
                />
            case 'cancellationOfLicense':
                return <CancellationLicenses
                    nextStep={handleSubmit}
                    prevStep={handlePrevious}
                    application={amendmentApplication}
                />
            default:
                return <Text>Please select an amendment...</Text>;
        }
    };

    const handlePrevious = async () => {
        await fetchData();
        setOpenChallan(false);
    }
    console.log("options ", amendmentOptions)


    const onSelectAttemt = (nextKey: AmendmentKey) => {
        if (currentFormDirty) {
            Alert.alert(
                'Unsaved changes',
                'Would you like to save them first ?',
                [
                    {
                        text: 'Discard',
                        style: 'destructive',
                        onPress: () => {
                            if (lastCommittedKey.current) {
                                handleInvalidate(lastCommittedKey.current);
                            }       // drop the previous draft
                            commitSelection(nextKey);// actually switch forms
                        }
                    },
                    {
                        text: 'Save',
                        onPress: () => {
                            // trigger child’s handleSubmit via your existing modal
                            childSubmitRef.current?.();
                            setTimeout(() => {
                                if (currentFormDirty) {
                                    setValue('amendmentType', lastCommittedKey.current,
                                        { shouldValidate: false, shouldDirty: false }
                                    )
                                } else {
                                    commitSelection(nextKey);
                                }
                            }, 0)
                        }
                    },
                    {
                        text: 'Cancel',
                        style: 'cancel',
                        onPress: () => {
                            // <-- revert the dropdown UI back to the last committed key
                            setValue('amendmentType', lastCommittedKey.current, {
                                shouldValidate: false,
                                shouldDirty: false,
                            });
                        }
                    }
                ]
            )
        } else {
            commitSelection(nextKey);
        }
    }
    const commitSelection = (key: AmendmentKey) => {
        if (key === 'cancellationOfLicense') {
            setAmendmentOptions(ALL_OPTIONS.filter(o => o.value === 'cancellationOfLicense'));
        } else {
            // otherwise hide cancellation
            setAmendmentOptions(ALL_OPTIONS.filter(o => o.value !== 'cancellationOfLicense'));
        }
        setSelectedOption(key);

        // reset your dropdown-options logic if needed…
        setValue('amendmentType', key, { shouldValidate: false, shouldDirty: false });
        setCurrentFormDirty(false);

        lastCommittedKey.current = key;
    };

    return (
        <OLMSHeader>
            <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
                {heading ?
                    <Text style={styles.helpText}>{heading}</Text>
                    : <Text style={styles.helpText}>Manufacturing 'F' license amendment form</Text>
                }
                <View style={styles.textView}>
                    <Text style={styles.fieldsheader}>Choose amendment</Text>
                    <Text style={styles.requiredIcon}>*</Text>
                </View>

                <OLMSSelectField
                    label={Messages.DisplayMessages.chooseAmendment}
                    data={amendmentOptions}
                    control={control}
                    name="amendmentType"
                    onSelect={(value) => {
                        setOpenDropdownSignal(false);
                        onSelectAttemt(value as AmendmentKey);
                    }}
                    isDisabled={openChallan}
                    openOnSignal={openDropdownSignal}
                />
                {openChallan ? (
                    <ChallanStep
                        Application={{} as FertilizersManufacturingFLicenseApplication} //check ?
                        nextStep={(data) => handleSubmit(data as Partial<FertilizersManufacturingLicenseAmendments>)}
                        prevStep={handlePrevious}

                        customStyleContainer={styles.challanContainer}
                    />
                ) : (
                    renderForm()
                )}
                {continueToPayModal &&
                    <ShowModal visible={continueToPayModal} onClose={() => setContinueToPayModal(false)}>
                        <ContinueToPayModal
                            handleOk={onOk}
                            handleContinueToPay={onContinue}
                            handleCloseModal={() => setContinueToPayModal(false)}
                        />
                    </ShowModal>}
                {/* {verificationModalVisible && (
                    <VerificationModal
                        visible={verificationModalVisible}
                        mobileNumber={mobileNumber || ''}
                        applicationId={amendmentApplication.id || ''}
                        onClose={() => setVerificationModalVisible(false)}
                        onCloseNavigation={handleBack}
                        isAmendment={true}
                        referenceNo={amendmentApplication.referenceNo || ''}
                    />
                )} */}
                <NumberModal
                    onClose={handleCloseModal}
                    onGetOtp={handleOpenOtpModal}
                    ModalVisible={ModalVisible}
                    mobileNumber={amendmentApplication.formData?.applicantDetails?.mobileNumber}
                    applicationId={id}
                    subTitle="We will send a One-Time Password (OTP) to your registered phone number to sign the application"
                />
                {otpModal && (
                    <OTPModal
                        onClose={() => setOtpModal(false)}
                        otpModal={otpModal}
                        number={mobileNumber || ''}
                        applicationId={id}
                        onConfirmation={handleConfirmation}
                    />
                )}
                {isConfirmation && (
                    <ConfirmationModal
                        onClose={handleBack}
                        isConfirmation={isConfirmation}
                        id={amendmentApplication.referenceNo || ''}
                        fileName="Form-A"
                        title={amendmentApplication?.applicationForm?.name || ''}
                    />
                )}
            </ScrollView>
        </OLMSHeader>
    );
}

export default FlicenseAmendmentsForm;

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

