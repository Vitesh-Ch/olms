import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Text, View } from 'react-native';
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
import { StateAmendment } from '../../../../shared/utilities/enum/amendments';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import { Level } from '../../../../shared/utilities/enum/level';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import BothAmendments from '../options/BothAmendments';
import ChangeFirmName from '../options/ChangeFirmName';
import ChangeFirmSaleAddress from '../options/ChangeFirmSaleAddress';
import ChangeOfResponsiblePerson from '../options/ChangeResponsiblePerson';
import DeletionOfStorageProceesingUnit from '../options/DeletionOfStorageUnit';
import NonNotifiedAmendements from '../options/NonNotifiedAmendements';
import NotifiedVarieties from '../options/NotifiedVarieties';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { SubCategory } from '../../../../shared/utilities/enum/type';
import { SeedsStateApplicationType } from '../../../../shared/interfaces/seeds/seedsTypes';
import NewlyImportedVarieties from '../options/NewlyImportedVarieties';
import StorageUnits from '../options/StorageUnits';
// import PurchaseOrTakenOverOfFirm from '../options/PurchaseOrTakenOverOfFirm';
import LicenseCancellation from '../options/CancellationOfLicense';
import {
  CancelLicenseReqDocs,
  ChangeOfFirmName,
  ChangeOfFirmSaleAddress,
  ChangeResponsiblePerson,
  DeletionOfStorageUnit,
  PurchaseOfTheFirm,
  InclusionOfBothNotifiedNonNotifiedVarities,
  InclusionOfNewlyImportedVarieties,
  InclusionOfNonNotifiedVarietiesForSale,
  InclusionOfNotifiedVarietiesForSale,
  InclusionOfStorageUnitType,
  ProcessingUnitInclusion,
  StateAmendmentType,

} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import VerificationModal from '../../../shared/modal/VerificationModal';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import OTPModal from '../../../shared/modal/OTPModal';
import NumberModal from '../../../shared/modal/PhoneNumberModal';

import InclusionProcessingUnit from '../options/InclusinProcessingUnit';
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'StateAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;

function StateAmendmentLicenseForm(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<SeedsStateApplicationType>(
    {} as SeedsStateApplicationType,
  );
  const [ModalVisible, setModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string>();

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'StateAmendmentLicenseForm'>>();
  const license = route.params?.license as Form;
  const id = route.params?.id as string;

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const {
    getStateNotifiedSeedLicense,
    getStateNonNotifiedSeedLicense,
    getBothSeedLicense,
    updateStateSeedAmendment,
  } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const fetchData = async () => {
    try {
      //  showLoading();
      if (id && license) {
        let response: SeedsStateApplicationType;
        if (license.subCategory === SubCategory.NOTIFIED) {
          response = await getStateNotifiedSeedLicense(id);
          setAmendmentApplication(response);
        } else if (license.subCategory === SubCategory.NON_NOTIFIED) {
          response = await getStateNonNotifiedSeedLicense(id);
          setAmendmentApplication(response);
        } else {
          response = await getBothSeedLicense(id);
          // console.log('response', response.amendmentData);
          setAmendmentApplication(response);
        }
        if ( JSON.stringify(amendmentApplication) !== JSON.stringify(response)) {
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
    let isMounted = true;

    if (selectedOption) {
      fetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [id, license, selectedOption]);

  useEffect(() => {
    console.log('license', license);
    if (license) {
      if (license.level === Level.STATE) {
        const options = Object.values(StateAmendment).map((amendment) => ({
          label: amendment,
          value: amendment,
        }));
        setAmendmentOptions(options);
      }
    }
  }, [license]);

  // const handleSubmit = () => {
  //   console.log('submit');
  // };

// console.log('amendmentApplication', amendmentApplication);
  const handleSubmit = async (newData: Partial<StateAmendmentType>) => {
    console.log('Validated Data for Amendment step:', newData);
    const updatedApplication: SeedsStateApplicationType = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: selectedOption || '',
        inclusionOfNewlyImportedVarieties:
          newData.inclusionOfNewlyImportedVarieties ??
          amendmentApplication.amendmentData?.inclusionOfNewlyImportedVarieties ??
          ({} as InclusionOfNewlyImportedVarieties),
        inclusionOfNonNotifiedVarietiesForSale:
          newData.inclusionOfNonNotifiedVarietiesForSale ??
          amendmentApplication.amendmentData?.inclusionOfNonNotifiedVarietiesForSale ??
          ({} as InclusionOfNonNotifiedVarietiesForSale),
        inclusionOfBothNotifiedNonNotifiedVarieties:
          newData.inclusionOfBothNotifiedNonNotifiedVarieties ??
          amendmentApplication.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties ??
          ({} as InclusionOfBothNotifiedNonNotifiedVarities),
        inclusionOfNotifiedVarietiesForSale:
          newData.inclusionOfNotifiedVarietiesForSale ??
          amendmentApplication.amendmentData?.inclusionOfNotifiedVarietiesForSale ??
          ({} as InclusionOfNotifiedVarietiesForSale),
        inclusionOfTransgenicVarieties:
          newData.inclusionOfTransgenicVarieties ??
          amendmentApplication.amendmentData?.inclusionOfTransgenicVarieties ??
          '',
        inclusionOfProcessingUnit:
          newData.inclusionOfProcessingUnit ??
          amendmentApplication.amendmentData?.inclusionOfProcessingUnit ??
          ({} as ProcessingUnitInclusion),
        changeOfPersonResponsible:
          newData.changeOfPersonResponsible ??
          amendmentApplication.amendmentData?.changeOfPersonResponsible ??
          ({} as ChangeResponsiblePerson),

        changeOfFirmName:
          newData.changeOfFirmName ??
          amendmentApplication.amendmentData?.changeOfFirmName ??
          ({} as ChangeOfFirmName),
        changeOfFirmSaleAddress:
          newData.changeOfFirmSaleAddress ??
          amendmentApplication.amendmentData?.changeOfFirmSaleAddress ??
          ({} as ChangeOfFirmSaleAddress),
        inclusionOfStorageUnit:
          newData.inclusionOfStorageUnit ??
          amendmentApplication.amendmentData?.inclusionOfStorageUnit ??
          ({} as InclusionOfStorageUnitType),
        deletionOfStorageUnit:
          newData.deletionOfStorageUnit ??
          amendmentApplication.amendmentData?.deletionOfStorageUnit ??
          ({} as DeletionOfStorageUnit),
        purchaseOfTheFirm:
          newData.purchaseOfTheFirm ??
          amendmentApplication.amendmentData?.purchaseOfTheFirm ??
          ({} as PurchaseOfTheFirm),
        requestCancellationOfLicense:
          newData.requestCancellationOfLicense ??
          amendmentApplication.amendmentData?.requestCancellationOfLicense ??
          ({} as CancelLicenseReqDocs),
        challanDetails:
          newData.challanDetails ??
          amendmentApplication.amendmentData?.challanDetails ??
          ({} as ChallanDetails),
      },
    };
    try {
      // showLoading();
      console.log(license.subCategory);
      if (license.subCategory) {
        const result = await updateStateSeedAmendment(updatedApplication, license.subCategory);
        if (result.id) {
          if (openChallan) {
            setAmendmentApplication(result);
            setMobileNumber(result.formData.applicantDetails.mobileNumber);
            setModalVisible(true);
          } else {
            setAmendmentApplication(result);
            setOpenChallan(true);
          }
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

  const renderForm = () => {
    switch (selectedOption) {
      case StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES:
        return (
          <NotifiedVarieties
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES:
        return (
          <NonNotifiedAmendements
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE:
        return (
          <NewlyImportedVarieties
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES:
        return (
          <BothAmendments
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.CHANGE_OF_FIRM_NAME:
        return (
          <ChangeFirmName
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS:
        return (
          <ChangeFirmSaleAddress
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.INCLUSION_OF_STORAGE_UNIT:
        return (
          <StorageUnits
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.INCLUSION_OF_PROCESSING_UNIT:
        return (
          <InclusionProcessingUnit
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />);
      // case StateAmendment.PURCHASE_OF_THE_FIRM:
      //   return (
      //     <PurchaseOrTakenOverOfFirm
      //       application={amendmentApplication}
      //       nextStep={handleSubmit}
      //       prevStep={handleBack}
      //     />
      //   );
      case StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE:
        return (
          <ChangeOfResponsiblePerson
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.DELETION_OF_STORAGE_UNIT:
        return (
          <DeletionOfStorageProceesingUnit
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case StateAmendment.REQUEST_CANCELLATION_OF_LICENSE:
        return (
          <LicenseCancellation
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      default:
        return <Text>Please select amendment...</Text>;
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

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Seed State license amendment</Text>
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
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={() => setOpenChallan(false)}
            isAmendment={true}
            customStyleContainer={styles.challanContainer}
            onRefreshChallan={fetchData}
            key={amendmentApplication?.amendmentData?.challanDetails?.paymentStatus}
          />
        ) : (
          renderForm()
        )}
        {/* <VerificationModal
          visible={verificationModalVisible}
          mobileNumber={mobileNumber || ''}
          applicationId={amendmentApplication.id || ''}
          onClose={() => setVerificationModalVisible(false)}
          onCloseNavigation={handleBack}
          isAmendment={true}
          referenceNo={amendmentApplication.referenceNo || ''}
        /> */}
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
export default StateAmendmentLicenseForm;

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
