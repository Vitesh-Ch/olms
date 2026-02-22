import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, ScrollView, Text, View, Alert } from 'react-native';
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
import { FertilizersManufacturingWholeSaleAmendments } from '../../../../shared/utilities/enum/amendments';
import { AdditionOfFertilizer, AdditionOfFertilizersBasedOnForms, AdditionOfStorageUnit, CancellationOfLicense, ChangeInAddressOfManufacturingDetails, ChangeInNameOfManufacturingUnit, ChangeInResponsiblePerson, DeletionOfStorageUnit, FertilizersManufacturingLicenseAmendments } from '../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import ChallanStep from '../../../shared/screens/ChallanStep';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { theme } from '../../../theme/core';
import VerificationModal from '../../../shared/modal/VerificationModal';
import { useFertilizers } from '../../../composable/fertilizers';
import ChangeInSaleUnit from '../Wholesale/option/ChangeInSaleUnit';
import AdditionStorageUnit from '../Wholesale/option/AdditionStorageUnit';
import DeletionStorageUnit from '../Wholesale/option/DeletionStorageUnit';
import Additionfertilisers from '../Wholesale/option/Additionfertilisers';
import CancellationLicenses from '../Wholesale/option/CancellationLicenses';
import ChangeNameSaleUnit from '../Wholesale/option/ChangeNameSaleUnit';
import { FertilizerRetailApplication } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import ResponsiblePerson from '../Wholesale/option/PersonREsponsible';
import StorageDeletion from '../Wholesale/option/DeletionStorageUnit';
import { FertilizersManufacturingFLicenseApplication } from '../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import ShowModal from '../../../shared/components/ShowModal';
import ContinueToPayModal from '../../amendments/FlicenseOptions/ContinueToPayModal';
import { FertilizersWholesaleApplication } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'FertilizersRetailAmandmentForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;
export interface StepProps {
  nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
  prevStep: () => void;
  application: FertilizerRetailApplication | FertilizersWholesaleApplication ;
  draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
  onDirtyChange: (dirty: boolean) => void;
  registerSubmit?: (submitFn: () => void) => void;
}

type AmendmentKey = keyof FertilizersManufacturingLicenseAmendments;
const amendmentKeyToLabel: Partial<Record<AmendmentKey, string>> = {
  changeInResponsiblePerson: 'Change in Person Responsible',
  changeInAddressOfManufacturingDetails: 'Change in address of Manufacturing Unit',
  changeInNameOfManufacturingUnit: 'Change in name of Manufacturing Unit',
  additionOfStorageUnit: 'Addition of storage unit',
  deletionOfStorageUnit: 'Deletion of storage unit',
  additionOfFertilizers: 'Addition of fertilizers',
  cancellationOfLicense: 'Cancellation of license',
}

const ALL_OPTIONS: { label: string, value: AmendmentKey }[] =
  (Object.keys(amendmentKeyToLabel) as AmendmentKey[]).map((key) => ({
    label: amendmentKeyToLabel[key] ?? key,
    value: key,
  }))


function FertilizersRetailAmandmentForm(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<AmendmentKey | ''>('');
  const [pendingKey, setPendingKey] = useState<AmendmentKey | null>(null);
  const [continueToPayModal, setContinueToPayModal] = useState(false);
  const [draftAmendments, setDraftAmendments] = useState<Partial<FertilizersManufacturingLicenseAmendments>>({});
  const [pendingAmendmentData, setPendingAmendmentData] = useState<Partial<FertilizersManufacturingLicenseAmendments> | null>();
  const [currentFormDirty, setCurrentFormDirty] = useState(false);
  const [openDropdownSignal, setOpenDropdownSignal] = useState(false);
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<typeof ALL_OPTIONS>(ALL_OPTIONS);
  const [amendmentApplication, setAmendmentApplication] = useState<FertilizerRetailApplication>(
    {} as FertilizerRetailApplication,
  );
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
  const [ModalVisible, setModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const childSubmitRef = useRef<() => void>();
  const lastCommittedKey = useRef<AmendmentKey | ''>('');

  const onRegisterSubmit = useCallback((fn: () => void) => {
    childSubmitRef.current = fn;
  }, [])

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'FertilizersRetailAmandmentForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { control, setValue } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const { updateAmandmentWholesale, getWholesaleAmandment } = useFertilizers();

  const { showLoading, hideLoading } = useLoadingSpinner();


  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getWholesaleAmandment(id);
          if (isMounted && JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
            setAmendmentApplication(result as FertilizerRetailApplication);
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (isMounted) {
          hideLoading();
        }
      }
    };

    if (selectedOption) {
      fetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [id, amendmentApplication, selectedOption]);

  // const handleCloseModal = () => {
  //   setModalVisible(false);
  // };

  // const handleOpenOtpModal = (number: string) => {
  //   setModalVisible(false);
  //   setOtpModal(true);
  //   setMobileNumber(number);
  // };

  // const handleConfirmation = () => {
  //   setOtpModal(false);
  //   setIsConfirmation(true);
  // };


  const handlePrevious = async () => {
    try {
      if (id) {
        const result = await getWholesaleAmandment(id);
        console.log('result:', result);
        if (result) {
          setAmendmentApplication(result as FertilizerRetailApplication);
          setOpenChallan(false);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    }
    setOpenChallan(false);
  };

  const handleNext = async (newData: Partial<FertilizersManufacturingLicenseAmendments>) => {
    const updatedApplication: FertilizerRetailApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: newData.firmType ?? amendmentApplication.amendmentData?.firmType ?? [],
        changeInResponsiblePerson:
          newData.changeInResponsiblePerson ??
          amendmentApplication.amendmentData?.changeInResponsiblePerson ??
          ({} as ChangeInResponsiblePerson),
        changeInAddressOfManufacturingDetails:
          newData.changeInAddressOfManufacturingDetails ??
          amendmentApplication.amendmentData?.changeInAddressOfManufacturingDetails ??
          ({} as ChangeInAddressOfManufacturingDetails),
        changeInNameOfManufacturingUnit:
          newData.changeInNameOfManufacturingUnit ??
          amendmentApplication.amendmentData?.changeInNameOfManufacturingUnit ??
          ({} as ChangeInNameOfManufacturingUnit),
        additionOfStorageUnit:
          newData.additionOfStorageUnit ??
          amendmentApplication.amendmentData?.additionOfStorageUnit ??
          ({} as AdditionOfStorageUnit),
        deletionOfStorageUnit:
          newData.deletionOfStorageUnit ??
          amendmentApplication.amendmentData?.deletionOfStorageUnit ??
          ({} as DeletionOfStorageUnit),
        additionOfFertilizers:
          newData.additionOfFertilizers ??
          amendmentApplication.amendmentData?.additionOfFertilizers ??
          ({} as AdditionOfFertilizer),
        cancellationOfLicense:
          newData.cancellationOfLicense ??
          amendmentApplication.amendmentData?.cancellationOfLicense ??
          ({} as CancellationOfLicense),
        additionOfFertilizersBasedOnForms:
          newData.additionOfFertilizersBasedOnForms ??
          amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms ??
          ({} as AdditionOfFertilizersBasedOnForms),
        challanDetails:
          newData.challanDetails ??
          amendmentApplication.amendmentData?.challanDetails ??
          ({} as ChallanDetails),
      },
    };
    try {
      showLoading();
      if (license) {
        console.log('updated retail amendmet from: ' , updatedApplication.amendmentData)
        const result = await updateAmandmentWholesale(updatedApplication);
        if (result) {
          if (openChallan) {
            console.log('Challan:');
            setAmendmentApplication(result as FertilizerRetailApplication);
            setMobileNumber(result.formData.applicantDetails.mobileNumber);
            setModalVisible(true);
            setVerificationModalVisible(true);
            return;
          }
          setAmendmentApplication(result as FertilizerRetailApplication);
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

  const handleModal = (key: AmendmentKey, newData: Partial<FertilizersManufacturingLicenseAmendments>) => {
    setPendingKey(key);
    setPendingAmendmentData(newData);
    setContinueToPayModal(true);
  }

  const handleInvalidate = (key: AmendmentKey) => {
    if (!selectedOption) return;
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
  }

  const onContinue = () => {
    if (!pendingKey || !pendingAmendmentData) {
      setContinueToPayModal(false);
      return;
    }

    const section = pendingAmendmentData[pendingKey];
    const updatedDraft = {
      ...draftAmendments,
      [pendingKey]: section
    }

    const firmType = Object.keys(updatedDraft).filter(
      (k) => updatedDraft[k as keyof typeof updatedDraft] != null
    );

    if (pendingKey && pendingAmendmentData) {
      setDraftAmendments(updatedDraft);
      handleNext({ ...updatedDraft, firmType });
      setPendingKey(null);
      setPendingAmendmentData(null);
    }

    setContinueToPayModal(false);
  }
  const renderForm = () => {
    switch (selectedOption) {
      case "changeInResponsiblePerson":
        return (
          <ResponsiblePerson
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        );
      case "changeInAddressOfManufacturingDetails":
        return (
          <ChangeInSaleUnit
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit}
          />
        )
      case "changeInNameOfManufacturingUnit":
        return (
          <ChangeNameSaleUnit
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit} />
        )
      case "additionOfStorageUnit":
        return (
          <AdditionStorageUnit
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit} />
        )
      case "deletionOfStorageUnit":
        return (
          <StorageDeletion
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit} />
        )
      case "additionOfFertilizers":
        return (
          <Additionfertilisers
            key={JSON.stringify(draftAmendments ?? {})}
            nextStep={(selectedOption: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) =>
              handleModal(selectedOption, data)}
            prevStep={handlePrevious}
            application={amendmentApplication}
            draftApplication={draftAmendments}
            onDirtyChange={setCurrentFormDirty}
            registerSubmit={onRegisterSubmit} />
        )
      case "cancellationOfLicense":
        return (
          <CancellationLicenses
            nextStep={handleNext}
            prevStep={handlePrevious}
            application={amendmentApplication} />
        )

      default:
        return <Text>Please select amendment...</Text>;
    }
  };

  const commitSelection = (key: AmendmentKey) => {
    if (key === 'cancellationOfLicense') {
      setAmendmentOptions(ALL_OPTIONS.filter(o => o.value === 'cancellationOfLicense'));
    } else {
      setAmendmentOptions(ALL_OPTIONS.filter(o => o.value !== 'cancellationOfLicense'));
    }
    setSelectedOption(key);

    setValue('amendmentType', key, { shouldValidate: false, shouldDirty: false });
    setCurrentFormDirty(false);
    lastCommittedKey.current = key;

  }
  const onSelectAttempt = (nextKey: AmendmentKey) => {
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
              }
              commitSelection(nextKey);
            }
          },
          {
            text: 'Save',
            onPress: () => {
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
              setValue('amendmentType', lastCommittedKey.current, {
                shouldValidate: false,
                shouldDirty: false,
              })
            }
          }
        ]
      )
    } else {
      commitSelection(nextKey);
    }
  }

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Retail Marketing Amendment Form</Text>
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
            onSelectAttempt(value as AmendmentKey);
          }}
          isDisabled={openChallan}
          openOnSignal={openDropdownSignal}
        />
        {openChallan ? (
          <ChallanStep
            Application={{} as FertilizerRetailApplication}
            nextStep={handleNext as any}
            prevStep={handlePrevious}
            customStyleContainer={styles.challanContainer}
          // isAmendment={true}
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

export default FertilizersRetailAmandmentForm;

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
