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
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { InsecticideAmandment } from '../../../../../shared/utilities/enum/amendments';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSHeader from '../../../../shared/components/OLMSHeader';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { theme } from '../../../../theme/core';
import ChallanStep from '../../../../shared/screens/ChallanStep';
import { ChallanDetails } from '../../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import VerificationModal from '../../../../shared/modal/VerificationModal';
import { usePesticides } from '../../../../composable/pesticides';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { RetailAmendmentType } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideApplication } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import {
  AdditionGodown,
  CancellationAndSurrenderOfLicense,
  ChangeOfFirmName,
  ChangeOfOwnership,
  ChangeOfResponsiblePerson,
  ChangeOfSalePoint,
  DeletionOfGodown,
  DeletionOfSalePoint,
  RentalAgreement,
} from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAllAmendments';
import ChangeFirmName from '../RetailerOption/ChangeFirmName';
import ChangeOfResponsible from '../RetailerOption/ChangeOfResponsible';
import ChangeSalePoint from '../RetailerOption/ChangeSalePoint';
import DeleteSalePoint from '../RetailerOption/DeleteSalePoint';
import AdditionOfGodown from '../RetailerOption/AdditionOfGodown';
import CancellationSurrenderOfLicense from '../RetailerOption/CancellationSurrenderOfLicense';
import ExtensionRentalAgreement from '../RetailerOption/ExtensionRentalAgreement';
import ChangeOwnership from '../RetailerOption/ChangeOwnership';
import DeletionGodown from '../RetailerOption/DeletionOfGodown';
import InclusionOfResponsible from '../RetailerOption/inclusionOfResponsible';
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesPestControlAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;

function PesticidesRetailerAmendments(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<InsecticideApplication>(
    {} as InsecticideApplication,
  );
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'PesticidesRetailAmendmentLicenseForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const {getInsecticideLicense,updateInsecticideAmendments} = usePesticides();

  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    if (id) {
      const options = Object.values(InsecticideAmandment).map((amendment) => ({
        label: amendment,
        value: amendment,
      }));
      setAmendmentOptions(options);
    }
  }, [id]);

  const fetchData = async () => {
    try {
      showLoading();
      if (id) {
        const result = await getInsecticideLicense(id);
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
  const handlePrevious = async () => {
    try {
      if (id) {
        const result = await getInsecticideLicense(id);
        console.log('result:', result);
        if (result) {
          setAmendmentApplication(result);
          setOpenChallan(false);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    }
    setOpenChallan(false);
  };

  const handleNext = async (newData: Partial<RetailAmendmentType>) => {
    const updatedApplication: InsecticideApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType:
          newData.firmType ?? amendmentApplication.amendmentData?.firmType ?? '',
        changeOfFirmName : 
          newData.changeOfFirmName ?? amendmentApplication.amendmentData?.changeOfFirmName ?? ({} as ChangeOfFirmName ),
        changeOfOwnership :
          newData.changeOfOwnership ?? amendmentApplication.amendmentData?.changeOfOwnership ?? ({} as ChangeOfOwnership),
        changeOfSalePoint :
          newData.changeOfSalePoint ?? amendmentApplication.amendmentData?.changeOfSalePoint ?? ({} as ChangeOfSalePoint),

        deletionOfSalePoint:
          newData.deletionOfSalePoint ??
          amendmentApplication.amendmentData?.deletionOfSalePoint ??
          ({} as DeletionOfSalePoint),
        changeOfResponsiblePerson:
          newData.changeOfResponsiblePerson ??
          amendmentApplication.amendmentData?.changeOfResponsiblePerson ??
          ({} as ChangeOfResponsiblePerson),
        inclusionOfResponsiblePerson:
          newData.inclusionOfResponsiblePerson ??
          amendmentApplication.amendmentData?.inclusionOfResponsiblePerson ??
          ({} as ChangeOfResponsiblePerson),
        additionOfGodown:
          newData.additionOfGodown ??
          amendmentApplication.amendmentData?.additionOfGodown ??
          ({} as AdditionGodown),
        deletionOfGodown:
          newData.deletionOfGodown ??
          amendmentApplication.amendmentData?.deletionOfGodown ??
          ({} as DeletionOfGodown),
        cancellationAndSurrenderOfLicense:
          newData.cancellationAndSurrenderOfLicense ??
          amendmentApplication.amendmentData?.cancellationAndSurrenderOfLicense ??
          ({} as CancellationAndSurrenderOfLicense),
        extensionofRentalagreement:
          newData.extensionofRentalagreement ??
          amendmentApplication.amendmentData?.extensionofRentalagreement ??
          ({} as RentalAgreement),

        challanDetails:
          newData.challanDetails ??
          amendmentApplication.amendmentData?.challanDetails ??
          ({} as ChallanDetails),
      },
    };
    try {
      showLoading();
      if (license) {
        const result = await updateInsecticideAmendments(updatedApplication, license);
        if (result) {
          if (openChallan) {
            console.log('Challan:');
            setAmendmentApplication(result);
            setMobileNumber(result.formData.applicantDetails.mobileNumber);
            setVerificationModalVisible(true);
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
    navigation.navigate('UserTabs', {
      screen: 'Licence',
      params: {
        screen: 'MyLicense',
      },
    });
  };

  const renderForm = () => {
    switch (selectedOption) {
      case InsecticideAmandment.CHANGE_OF_FIRM_NAME:
        return (
          <ChangeFirmName
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.CHANGE_OF_OWNERSHIP:
        return (
          <ChangeOwnership
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.CHANGE_OF_RESPONSIBLE_PERSON:
        return (
          <ChangeOfResponsible
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.INCLUSION_OF_RESPONSIBLE_PERSON:
        return (
          <InclusionOfResponsible
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.CHANGE_OF_SALE_POINT:
        return (
          <ChangeSalePoint
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.DELETION_OF_SALE_POINT:
        return (
          <DeleteSalePoint
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE:
        return (
          <AdditionOfGodown
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.CANCELLATION_AND_SURRENDER_OF_LICENSE:
        return (
          <CancellationSurrenderOfLicense
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.EXTENSION_OF_RENTAL_AGREEMENT:
        return (
          <ExtensionRentalAgreement
            application={amendmentApplication}
            nextStep={handleNext}
            prevStep={handleBack}
          />
        );
      case InsecticideAmandment.DELETION_OF_GODOWN:
        return (
          <DeletionGodown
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
        <Text style={styles.helpText}>Commercial pest Control Amendment Form</Text>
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
            Application={amendmentApplication||{} as InsecticideApplication}
            nextStep={handleNext}
            prevStep={handlePrevious}
            customStyleContainer={styles.challanContainer}
            onRefreshChallan={fetchData}
            key={amendmentApplication?.amendmentData?.challanDetails?.paymentStatus}
            isAmendment={true}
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

export default PesticidesRetailerAmendments;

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
