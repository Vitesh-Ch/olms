import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Alert, StyleSheet, ScrollView, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { FertilizersManufacturingA2Amendments } from '../../../../shared/utilities/enum/amendments';
import {
  AdditionOfFertilizer,
  AdditionOfFertilizersBasedOnForms,
  AdditionOfStorageUnit,
  CancellationOfLicense,
  ChangeInAddressOfManufacturingDetails,
  ChangeInChemistDetails,
  ChangeInNameOfManufacturingUnit,
  ChangeInResponsiblePerson,
  DeletionOfStorageUnit,
  FertilizersManufacturingLicenseAmendments,
} from '../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import ChallanStep from '../../../shared/screens/ChallanStep';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { theme } from '../../../theme/core';
import VerificationModal from '../../../shared/modal/VerificationModal';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import PersonResponsibleAmendmentScreen from './option/ResponsiblePerson';
import CancellationLicenses from './option/CancellationLicense';
import DeletionStorageUnit from './option/DeletionStorageUnit';
import ChangeManufacturingUnitName from './option/ChangeNameManufacturingUnit';
import AdditionOfGodown from './option/AdditionStorageUnit';
import AdditionofFertilizersBasedOnForm from './option/AdditionofFertilizersBasedOnForm';
import ChangeInAddressOfManufacturingUnit from './option/ChangeInAddressOfManufacturingUnit';
import PersonChemistAmendmentScreen from './option/ChangeInChemistDetails';
import AdditionOfFertlizersAmendment from './option/AdditionOfProducts';
import { SubCategory } from '../../../../shared/utilities/enum/type';
import ShowModal from '../../../shared/components/ShowModal';
import ContinueToPayModal from '../../amendments/FlicenseOptions/ContinueToPayModal';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import OTPModal from '../../../shared/modal/OTPModal';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import { useFertilizers } from '../../../composable/fertilizers';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersManufacturingA2AmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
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
  additionOfFertilizersBasedOnForms: 'Addition of Fertilizers based on form',
};

const ALL_OPTIONS: { label: string; value: AmendmentKey }[] = (
  Object.keys(amendmentKeyToLabel) as AmendmentKey[]
).map((key) => ({
  label: amendmentKeyToLabel[key] ?? key,
  value: key,
}));

function A2Amendment(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<AmendmentKey | ''>('');
  const [pendingKey, setPendingKey] = useState<AmendmentKey | null>(null);
  const [openChallan, setOpenChallan] = useState(false);
  // const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [continueToPayModal, setContinueToPayModal] = useState(false);
  const [draftAmendments, setDraftAmendments] = useState<
    Partial<FertilizersManufacturingLicenseAmendments>
  >({});
  const [pendingAmendmentData, setPendingAmendmentData] =
    useState<Partial<FertilizersManufacturingLicenseAmendments> | null>();
  const [currentFormDirty, setCurrentFormDirty] = useState(false);
  const [openDropdownSignal, setOpenDropdownSignal] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<typeof ALL_OPTIONS>(ALL_OPTIONS);
  const [amendmentApplication, setAmendmentApplication] =
    useState<FertilizerManufacturingA2LicenseApplication>(
      {} as FertilizerManufacturingA2LicenseApplication,
    );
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

  const [heading, setHeading] = useState<string>('');
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'FertilizersManufacturingA2AmendmentLicenseForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { updateA2Amendment } = useFertilizers();

  const { control, setValue } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  // const { updateA2Amendment, getA2Amendment } = useFertilizers();
  const { getFertilizersFlicenseApplication, getFertilizersA2licenseApplication } =
    useFertilizers();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const fetchData = async () => {
    // console.log("API call")
    try {
      showLoading();
      if (id) {
        let response: FertilizerManufacturingA2LicenseApplication;
        if (license.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
          response = await getFertilizersFlicenseApplication(id);
          console.log('data of get api: ', response);
          setAmendmentApplication(response);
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
    }
  };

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
    console.log('Verification Modal Visible:', verificationModalVisible);
  }, [verificationModalVisible]);

  const handleSubmit = async (newData: Partial<FertilizersManufacturingLicenseAmendments>) => {
    console.log('newData :------------->', newData.changeInChemistDetails?.existingChemist);
    console.log('new chemist......->', newData.changeInChemistDetails?.newChemist);
    // console.log('submitting:', selectedOption);
    const updatedApplication: FertilizerManufacturingA2LicenseApplication = {
      ...amendmentApplication,

      amendmentData: {
        ...amendmentApplication?.amendmentData,
        firmType: newData.firmType ?? amendmentApplication?.amendmentData?.firmType ?? [],
        changeInResponsiblePerson:
          newData.changeInResponsiblePerson ??
          amendmentApplication?.amendmentData?.changeInResponsiblePerson ??
          ({} as ChangeInResponsiblePerson),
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
        additionOfFertilizersBasedOnForms:
          newData.additionOfFertilizersBasedOnForms ??
          amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms ??
          ({} as AdditionOfFertilizersBasedOnForms),
        challanDetails:
          newData.challanDetails ??
          amendmentApplication?.amendmentData?.challanDetails ??
          ({} as ChallanDetails),
      },
    };
    try {
      console.log('updated application new: ', updatedApplication);
      showLoading();
      if (license.subCategory) {
        console.log('amendment  :', updatedApplication.amendmentData);
        const result = await updateA2Amendment(updatedApplication, license);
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
  const handleModal = (
    key: AmendmentKey,
    newData: Partial<FertilizersManufacturingLicenseAmendments>,
  ) => {
    setPendingKey(key);
    setPendingAmendmentData(newData);
    setContinueToPayModal(true);
  };
  const handleInvalidate = (key: AmendmentKey) => {
    if (!selectedOption) return;
    console.log('data clearing: ', selectedOption);
    setDraftAmendments((draft) => {
      const copy = { ...draft };
      delete copy[key];
      return copy;
    });
  };
  const onOk = () => {
    console.log('came into ok...');
    if (!pendingAmendmentData || !pendingKey) return;
    const section = pendingAmendmentData[pendingKey];

    console.log('section: ', section);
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

    const section = pendingAmendmentData[pendingKey];
    const updatedDraft = {
      ...draftAmendments,
      [pendingKey]: section,
    };
    const firmType = Object.keys(updatedDraft).filter(
      (k) => updatedDraft[k as keyof typeof updatedDraft] != null,
    );
    console.log('draft s: ', draftAmendments);
    console.log('stripped firmtypes: ', firmType);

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
      case 'changeInResponsiblePerson':
        return (
          <PersonResponsibleAmendmentScreen
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'changeInChemistDetails':
        return (
          <PersonChemistAmendmentScreen
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            fertilizersApplication={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'changeInAddressOfManufacturingDetails':
        return (
          <ChangeInAddressOfManufacturingUnit
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            fertilizersApplication={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'changeInNameOfManufacturingUnit':
        return (
          <ChangeManufacturingUnitName
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'additionOfStorageUnit':
        return (
          <AdditionOfGodown
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
          />
        );
      case 'deletionOfStorageUnit':
        return (
          <DeletionStorageUnit
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'additionOfFertilizersBasedOnForms':
        return (
          <AdditionofFertilizersBasedOnForm
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case 'cancellationOfLicense':
        return (
          <CancellationLicenses
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handlePrevious}
          />
        );
      case 'additionOfFertilizers':
        return (
          <AdditionOfFertlizersAmendment
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(
              selectedOption: keyof FertilizersManufacturingLicenseAmendments,
              data: Partial<FertilizersManufacturingLicenseAmendments>,
            ) => handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            fertilizersApplication={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      default:
        return <Text>Please select amendment...</Text>;
    }
  };

  const handlePrevious = async () => {
    await fetchData();
    setOpenChallan(false);
  };
  console.log('options ', amendmentOptions);
  const onSelectAmendment = (key: AmendmentKey) => {
    if (key === 'cancellationOfLicense') {
      setAmendmentOptions(ALL_OPTIONS.filter((o) => o.value === 'cancellationOfLicense'));
    } else {
      setAmendmentOptions(ALL_OPTIONS.filter((o) => o.value !== 'cancellationOfLicense'));
    }
    setSelectedOption(key);
  };
  const onSelectAttemt = (nextKey: AmendmentKey) => {
    if (currentFormDirty) {
      Alert.alert('Unsaved changes', 'Would you like to save them first ?', [
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            handleInvalidate(nextKey); 
            commitSelection(nextKey); 
          },
        },
        {
          text: 'Save',
          onPress: () => {
            childSubmitRef.current?.();
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setValue('amendmentType', lastCommittedKey.current, {
              shouldValidate: false,
              shouldDirty: false,
            });
          },
        },
      ]);
    } else {
      commitSelection(nextKey);
    }
  };
  const commitSelection = (key: AmendmentKey) => {
    if (key === 'cancellationOfLicense') {
      setAmendmentOptions(ALL_OPTIONS.filter((o) => o.value === 'cancellationOfLicense'));
    } else {
      setAmendmentOptions(ALL_OPTIONS.filter((o) => o.value !== 'cancellationOfLicense'));
    }
    setSelectedOption(key);

    setValue('amendmentType', key, { shouldValidate: false, shouldDirty: false });
    setCurrentFormDirty(false);

    lastCommittedKey.current = key;
  };

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Manufacturing ‘A2’ licence amendment form</Text>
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
            Application={{} as FertilizerManufacturingA2LicenseApplication}
            nextStep={(data) =>
              handleSubmit(data as Partial<FertilizersManufacturingLicenseAmendments>)
            }
            prevStep={handlePrevious}
            customStyleContainer={styles.challanContainer}
          />
        ) : (
          renderForm()
        )}
        {continueToPayModal && (
          <ShowModal visible={continueToPayModal} onClose={() => setContinueToPayModal(false)}>
            <ContinueToPayModal
              handleOk={onOk}
              handleContinueToPay={onContinue}
              handleCloseModal={() => setContinueToPayModal(false)}
            />
          </ShowModal>
        )}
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

export default A2Amendment;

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
