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
import { PesticidesManufacturingAmendments } from '../../../../shared/utilities/enum/amendments';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import { Category } from '../../../../shared/utilities/enum/category';
import { PesticidesBothApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import ChangeFirmNameAddress from '../options/ChangeFirmNameAddress';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { ChangeOfFirmNameOrPremises } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface';
import { updationOfPCBConsentFormulation, updationOfPCBConsentTechnicals, } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface';
import { DeletionOfStorageStockPoint, InclusionOfInsecticidePesticideFormulation, InclusionOfStorageStockPoint, DeletionOfInsecticidePesticideFormulation, DeletionOfResponsibleAndLegalPerson, InclusionOfResponsibleAndLegalPerson, InclusionOrDeletionOfChemist } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { InclusionOfMarketerLicense } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionOfMarketerLicenseFormulation';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../composable/pesticides';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { SubCategory } from '../../../../shared/utilities/enum/type';
import InclusionChemist from '../options/InclusionChemist';
import InclusionOfStorage from '../options/inclusionofStorage';
import DeletionOfStorage from '../options/DeletionofStorage';
import InclusionofPesticideFormulation from '../options/InclusionofPesticideFormulation';
import VerificationModal from '../../../shared/modal/VerificationModal';
import DeletionofPesticideFormulation from '../options/DeletionofPesticideformulation';
import UpdatingPCBFormulation from '../options/UpdatingPCBFormulation';
import UpdatingPCBTechnical from '../options/UpdatingPCBTechnical';
import DeletionOftheChemist from '../options/DeletionChemist';
import DeletionofPesticideTechnical from '../options/DeletionofPesticideTechnical';
import InclusionofPesticideTechnical from '../options/InclusionofPesticideTechnical';
import InclusionPersonLegal from '../options/InclusionPersonLegal';
import DeletionPersonLegal from '../options/DeletionPersonLegal';
import InclusionOfMarket from '../options/InclusionOfMarketer';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import OTPModal from '../../../shared/modal/OTPModal';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import { pesticideManufacturingAmendmentSchema } from '../../../../shared/validation/pesticidesManufacturingAmendmentSchema';


type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesManufacturingAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function ManufacturingAmendmentsForm(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [amendmentApplication, setAmendmentApplication] = useState<PesticidesManufacturingApplication>({} as PesticidesManufacturingApplication);
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const [ModalVisible, setModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'PesticidesManufacturingAmendmentLicenseForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { getLeaveLicense, getFormulationsNewLicense, getTechnicalNewLicense, getNocFormB, getPesticidesManufactureNewLicense,
    updatePesticideManufacturingAmendment } = usePesticides();

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const { showLoading, hideLoading } = useLoadingSpinner();
  const getTypeOfApplication = () => {
    if (!license) return;

    switch (license.subCategory) {
      case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
        return getFormulationsNewLicense;
      case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
        return getTechnicalNewLicense;
      case SubCategory.NOC_FORM_B:
        return getNocFormB;
      case SubCategory.LEAVE_LICENSE:
        return getLeaveLicense;

    }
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


  const fetchData = async () => {
    try {
      //  showLoading();
      if (id) {
        const apiCall = getTypeOfApplication();

        let result;
        if (apiCall) {
          result = await apiCall(id);
          if (JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
            setAmendmentApplication(result);
          }
        } else {
          console.error('Error: apiCall is undefined');
        }
        if (result) {
          if ( JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
            setAmendmentApplication(result);
          }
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

    fetchData();
  }, [id, amendmentApplication]);

  useEffect(() => {
    if (license) {

      if (license.category === Category.MANUFACTURING) {
        const options = Object.values(PesticidesManufacturingAmendments).map((amendment) => ({
          label: amendment,
          value: amendment,
        }));
        if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS) {
          const excludedValues = [
            PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS,
            PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS,
            PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS,
            PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS,
            PesticidesManufacturingAmendments.LEAVE_LICENSE,
            PesticidesManufacturingAmendments.LOAN_LICENSE,
            PesticidesManufacturingAmendments.SPARE_CAPACITY_UTILIZATION,
          ];

          const data = options.filter(
            (amendment) => !excludedValues.includes(amendment.value)
          );
          setAmendmentOptions(data);
        }
        else if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS) {
          const excludedValues1 = [
            PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION,
            PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION,
            PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION,
            PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS,
            PesticidesManufacturingAmendments.LEAVE_LICENSE,
            PesticidesManufacturingAmendments.LOAN_LICENSE,
            PesticidesManufacturingAmendments.SPARE_CAPACITY_UTILIZATION,
          ];

          const data = options.filter(
            (amendment) => !excludedValues1.includes(amendment.value)
          );
          console.log('data', data);
          setAmendmentOptions(data);
        }
       
        else {
          const excludedValues2 = [
            PesticidesManufacturingAmendments.LEAVE_LICENSE,
            PesticidesManufacturingAmendments.LOAN_LICENSE,
            PesticidesManufacturingAmendments.SPARE_CAPACITY_UTILIZATION,
            PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_TECHNICALS,
          ]
          const data = options.filter(
            (amendment) => !excludedValues2.includes(amendment.value)
          );
          setAmendmentOptions(data);
        }
      }
    }
  }, [license]);


  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        //   showLoading();
        if (license) {
          if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS) {
            const result = await getFormulationsNewLicense(id);
            if (isMounted && JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
              setAmendmentApplication(result);
            }
          } else if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS) {
            const result = await getTechnicalNewLicense(id);
            if (isMounted && JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
              setAmendmentApplication(result);
            }
          } else if (license.subCategory === SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS) {
            const result = await getPesticidesManufactureNewLicense(id);
            if (isMounted && JSON.stringify(amendmentApplication) !== JSON.stringify(result)) {
              setAmendmentApplication(result);
            }
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (isMounted) {
          //  hideLoading();
        }
      }
    };
    if (selectedOption) {
      fetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [license, amendmentApplication, selectedOption]);

  const handleSubmit = async (newData: Partial<ManufacturingAmendmentType>) => {
    const updatedApplication: PesticidesManufacturingApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: selectedOption || '',
        changeOfFirmNameOrPremises:
          newData.changeOfFirmNameOrPremises ?? amendmentApplication.amendmentData?.changeOfFirmNameOrPremises ?? ({} as ChangeOfFirmNameOrPremises),
        inclusionOfStorageStockPoint:
          newData.inclusionOfStorageStockPoint ?? amendmentApplication.amendmentData?.inclusionOfStorageStockPoint ?? ({} as InclusionOfStorageStockPoint),
        deletionOfStorageStockPoint:
          newData.deletionOfStorageStockPoint ?? amendmentApplication.amendmentData?.deletionOfStorageStockPoint ?? ({} as DeletionOfStorageStockPoint),
        inclusionOfPesticide:
          newData.inclusionOfPesticide ?? amendmentApplication.amendmentData?.inclusionOfPesticide ?? ({} as InclusionOfInsecticidePesticideFormulation),
        deletionOfPesticide:
          newData.deletionOfPesticide ?? amendmentApplication.amendmentData?.deletionOfPesticide ?? ({} as DeletionOfInsecticidePesticideFormulation),
        inclusionOfChemist:
          newData.inclusionOfChemist ?? amendmentApplication.amendmentData?.inclusionOfChemist ?? ({} as InclusionOrDeletionOfChemist),
        deletionOfChemist:
          newData.deletionOfChemist ?? amendmentApplication.amendmentData?.deletionOfChemist ?? ({} as InclusionOrDeletionOfChemist),
        inclusionOfResponsibleAndLegalPerson:
          newData.inclusionOfResponsibleAndLegalPerson ?? amendmentApplication.amendmentData?.inclusionOfResponsibleAndLegalPerson ?? {} as InclusionOfResponsibleAndLegalPerson,
        deletionOfResponsibleAndLegalPerson:
          newData.deletionOfResponsibleAndLegalPerson ?? amendmentApplication.amendmentData?.deletionOfResponsibleAndLegalPerson ?? {} as DeletionOfResponsibleAndLegalPerson,
        updationOfPCBConsentFormulation:
          newData.updationOfPCBConsentFormulation ?? amendmentApplication.amendmentData?.updationOfPCBConsentFormulation ?? {} as updationOfPCBConsentFormulation,
        updationOfPCBConsentTechnicals:
          newData.updationOfPCBConsentTechnicals ?? amendmentApplication.amendmentData?.updationOfPCBConsentTechnicals ?? {} as updationOfPCBConsentTechnicals,
        inclusionOfMarketerLicense:
          newData.inclusionOfMarketerLicense ?? amendmentApplication.amendmentData?.inclusionOfMarketerLicense ?? {} as InclusionOfMarketerLicense,
        challanDetails:
          newData.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? {} as ChallanDetails,
      },
    };
    try {
      //  showLoading();
      if (license) {
        const response = await updatePesticideManufacturingAmendment(updatedApplication, license);
        if (response) {
          if (openChallan) {
            setAmendmentApplication(response);
            setMobileNumber(response.formData.applicantDetails.mobileNumber);
            //  setVerificationModalVisible(true);
            console.log('response', response);
            setModalVisible(true);
            return;
          }
          setAmendmentApplication(response);
          setOpenChallan(true);
        }
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
    finally {
      hideLoading();
    }
  }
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
      case PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS:
        return <ChangeFirmNameAddress application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT:
        return <InclusionOfStorage application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT:
        return <DeletionOfStorage application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION:
        return <InclusionofPesticideFormulation application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS:
        return <DeletionofPesticideTechnical application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
      case PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST:
        return <InclusionChemist application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION:
        return <DeletionofPesticideFormulation application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS:
        return <InclusionofPesticideTechnical application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
      case PesticidesManufacturingAmendments.DELETION_OF_CHEMIST:
        return <DeletionOftheChemist application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON:
        return <InclusionPersonLegal application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON:
        return <DeletionPersonLegal application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION:
        return <UpdatingPCBFormulation application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS:
        return <UpdatingPCBTechnical application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      case PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE:
        return <InclusionOfMarket application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />;
      default:
        return <Text>Please select amendment...</Text>;
    }
  };

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Pesticide manufacturing amendment form</Text>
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
            Application={amendmentApplication ??{} as PesticidesBothApplication}
            nextStep={handleSubmit}
            prevStep={() => setOpenChallan(false)}
            customStyleContainer={styles.challanContainer}
            isAmendment={true}
            onRefreshChallan={fetchData}
            key={amendmentApplication?.amendmentData?.challanDetails?.paymentStatus}
          />
        ) : (
          renderForm()
        )}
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

export default ManufacturingAmendmentsForm;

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



