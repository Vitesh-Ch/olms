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
import { DistrictAmendment } from '../../../../shared/utilities/enum/amendments';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import ChangeFirmName from '../options/ChangeFirmName';
import ChangeFirmSaleAddress from '../options/ChangeFirmSaleAddress';
import DeletionOfStorageProceesingUnit from '../options/DeletionOfStorageUnit';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import StorageUnits from '../options/StorageUnits';
import PurchaseOrTakenOverOfFirm from '../options/PurchaseOrTakenOverOfFirm';
import LicenseCancellation from '../options/CancellationOfLicense';
import {
  CancelLicenseReqDocs,
  ChangeOfFirmName,
  ChangeOfFirmSaleAddress,
  DeletionOfStorageUnit,
  PurchaseOfTheFirm,
  // DistPurchaseOrTakeoverOfFirm,
  DistrictAmendmentType,
  // DocsForFirmSaleAddressChange,
  InclusionOfStorageUnitType,
  // RequiredDocsForChangeOfFirmName,
  // RequiredDocsForDeletionOfStorageAddress,
  // RequiredDocsForInclusionOfStorageUnit,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
// import { Address } from '../../../../shared/interfaces/address/address.interface';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
// import { ApplicationFormSearchParams } from '../../../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
// import { Type } from '../../../../shared/utilities/enum/type';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
// import NumberModal from '../../../shared/modal/PhoneNumberModal';
// import OTPModal from '../../../shared/modal/OTPModal';
// import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import VerificationModal from '../../../shared/modal/VerificationModal';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import OTPModal from '../../../shared/modal/OTPModal';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'DistrictAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;

function DistrictAmendmentLicenseForm(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<SeedsDistrictApplication>(
    {} as SeedsDistrictApplication,
  );
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
  const [ModalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'DistrictAmendmentLicenseForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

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

  const { getDistrictSeedLicense, updateDistrictSeedAmendment } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    if (id) {
      const options = Object.values(DistrictAmendment).map((amendment) => ({
        label: amendment,
        value: amendment,
      }));
      setAmendmentOptions(options);
    }
  }, [id]);

  const fetchData = async () => {
    try {
      //    showLoading();
      if (id) {
        const result = await getDistrictSeedLicense(id);
        if ( JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
          setAmendmentApplication(result);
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
  }, [id, amendmentApplication, selectedOption]);

  const handleNext = async (newData: Partial<DistrictAmendmentType>) => {
    const updatedApplication: SeedsDistrictApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: selectedOption || '',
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
        // changeOfFirmName: {
        //   oldFirmName:
        //     newData.changeOfFirmName?.oldFirmName ??
        //     amendmentApplication.amendmentData?.changeOfFirmName?.oldFirmName ??
        //     '',
        //   firmName:
        //     newData.changeOfFirmName?.firmName ??
        //     amendmentApplication.amendmentData?.changeOfFirmName?.firmName ??
        //     '',
        //   requiredDocs:
        //     newData.changeOfFirmName?.requiredDocs ??
        //     amendmentApplication.amendmentData?.changeOfFirmName?.requiredDocs ??
        //     ({} as RequiredDocsForChangeOfFirmName),
        // },
        // changeOfFirmSaleAddress: {
        //   oldAddress:
        //     newData.changeOfFirmSaleAddress?.oldAddress ??
        //     amendmentApplication.amendmentData?.changeOfFirmSaleAddress?.oldAddress ??
        //     {} as Address,
        //   address:
        //     newData.changeOfFirmSaleAddress?.address ??
        //     amendmentApplication.amendmentData?.changeOfFirmSaleAddress?.address ??
        //     {} as Address,
        //   requiredDocs:
        //     newData.changeOfFirmSaleAddress?.requiredDocs ??
        //     amendmentApplication.amendmentData?.changeOfFirmSaleAddress?.requiredDocs ??
        //     ({} as DocsForFirmSaleAddressChange),
        // },
        // inclusionOfStorageUnit: {
        //   storageAddresses:
        //     newData.inclusionOfStorageUnit?.storageAddresses ??
        //     amendmentApplication.amendmentData?.inclusionOfStorageUnit?.storageAddresses ??
        //     [],
        //   requiredDocs:
        //     newData.inclusionOfStorageUnit?.requiredDocs ??
        //     amendmentApplication.amendmentData?.inclusionOfStorageUnit?.requiredDocs ??
        //     ({} as RequiredDocsForInclusionOfStorageUnit),
        // },
        // deletionOfStorageUnit: {
        //   addresses:
        //     newData.deletionOfStorageUnit?.addresses ??
        //     amendmentApplication.amendmentData?.deletionOfStorageUnit?.addresses ??
        //     [],
        //   requiredDocs:
        //     newData.deletionOfStorageUnit?.requiredDocs ??
        //     amendmentApplication.amendmentData?.deletionOfStorageUnit?.requiredDocs ??
        //     ({} as RequiredDocsForDeletionOfStorageAddress),
        // },
        // purchaseOfTheFirm: {
        //   oldPurchaseFirm:
        //     newData.purchaseOfTheFirm?.oldPurchaseFirm ??
        //     amendmentApplication.amendmentData?.purchaseOfTheFirm?.oldPurchaseFirm ??
        //     [],
        //   purchaseFirm:
        //     newData.purchaseOfTheFirm?.purchaseFirm ??
        //     amendmentApplication.amendmentData?.purchaseOfTheFirm?.purchaseFirm ??
        //     [],
        //   requiredDocs:
        //     newData.purchaseOfTheFirm?.requiredDocs ??
        //     amendmentApplication.amendmentData?.purchaseOfTheFirm?.requiredDocs ??
        //     ({} as DistPurchaseOrTakeoverOfFirm),
        // },
        // requestCancellationOfLicense: {
        //   requestLetter:
        //     newData.requestCancellationOfLicense?.requestLetter ??
        //     amendmentApplication.amendmentData?.requestCancellationOfLicense?.requestLetter ??
        //     [],
        //     originalSeedLicense:
        //     newData.requestCancellationOfLicense?.originalSeedLicense ??
        //     amendmentApplication.amendmentData?.requestCancellationOfLicense?.originalSeedLicense ??
        //     [],
        // },
        // challanDetails: newData.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? {} as ChallanDetails,
      },
    };
    try {
      //  showLoading();
      if (license) {
        const result = await updateDistrictSeedAmendment(updatedApplication);
        if (result) {
          if (openChallan) {
            setAmendmentApplication(result);
            setMobileNumber(result.formData.applicantDetails.mobileNumber);
            setModalVisible(true);
            return;
          }
          setAmendmentApplication(result);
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

  const renderForm = () => {
    switch (selectedOption) {
      case DistrictAmendment.CHANGE_OF_FIRM_NAME:
        return (
          <ChangeFirmName
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case DistrictAmendment.CHANGE_OF_FIRM_SALE_ADDRESS:
        return (
          <ChangeFirmSaleAddress
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case DistrictAmendment.INCLUSION_OF_STORAGE_UNIT:
        return (
          <StorageUnits
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case DistrictAmendment.DELETION_OF_STORAGE_UNIT:
        return (
          <DeletionOfStorageProceesingUnit
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      // case DistrictAmendment.PURCHASE_OF_THE_FIRM:
      //   return (
      //     <PurchaseOrTakenOverOfFirm
      //       application={amendmentApplication}
      //       nextStep={handleNext}
      //       prevStep={handleBack}
      //     />
      //   );
      case DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE:
        return (
          <LicenseCancellation
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      default:
        return <Text>Please select amendment...</Text>;
    }
  };

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Seed District license amendment</Text>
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
            nextStep={handleNext}
            prevStep={() => setOpenChallan(false)}
            isAmendment={true}
            onRefreshChallan={fetchData}
            key={amendmentApplication?.amendmentData?.challanDetails?.paymentStatus}
            customStyleContainer={styles.challanContainer}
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

export default DistrictAmendmentLicenseForm;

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
