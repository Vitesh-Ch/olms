import React from "react";
import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LicenceStackParamList, RootStackParamList } from "../../../routes/RootStackParam";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { StackNavigationProp } from "@react-navigation/stack";
import { useCallback, useEffect, useState } from "react";
import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { useForm } from "react-hook-form";
import { Category } from "../../../../shared/utilities/enum/category";
import { InclusionOfStorageStockPointDoc, PesticidesMarketingAmendments } from "../../../../shared/utilities/enum/amendments";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import OLMSHeader from "../../../shared/components/OLMSHeader";
import OLMSSelectField from "../../../shared/components/OLMSSelectField";
import { Messages } from "../../../../shared/utilities/messages";
import ChallanStep from "../../../shared/screens/ChallanStep";
import { theme } from "../../../theme/core";

import InclusionOfPerson from "../marketingoptions/InclusionOfPerson";
import InclusionOfStock from "../marketingoptions/InclusionOfStockPoint";
import DeletionOfStock from "../marketingoptions/DeletionofStockPoint";

import { PesticidesMarketingApplication } from "../../../../shared/interfaces/seeds/seedsTypes"
import { usePesticides } from "../../../composable/pesticides";
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { SubCategory } from '../../../../shared/utilities/enum/type';
import InclusionOfpc from "../marketingoptions/Inclusionofpc";
import DeletionOfpc from "../marketingoptions/Deletionofpc";
import InclusionOfMarketerComponent from '../marketingoptions/InclusionofMarketer';
import DeletionOfMarketerComponent from '../marketingoptions/DeletionofMarketer';
import InclusionOfPersonForQualityControl from "../marketingoptions/InclusionOfPersonResponsibleForQualityControl";
import { MarketingAmendmentType } from "../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType";
import { DeletionOfSalePoint, InclusionOfSalePoint } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint";
import { DeletionOfAuthorizedPerson, DeletionOfPersonResponsibleDayToDay, DeletionOfPersonResponsibleForQualityControl, InclusionOfAuthorizedPerson, InclusionOfPersonResponsibleDayToDay, InclusionOfPersonResponsibleForQualityControl } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay";
import InclusionOfPersonResponsibleDayToDayScreen from "../marketingoptions/InclusionOfPersonResponsibleDayToDay";
import InclusionOfAuthorizedPersonal from "../marketingoptions/InclusionOfAuthorizedPersonal";
import DeletionOfResponsibleDayToDayPerson from "../marketingoptions/DeletionOfResponsibleDayToDayPerson";
import { DeletionOfInsecticide } from "../../../../shared/interfaces/pesticides/amendment/marketing/deletionOfProducts";
import { DeletionOfDistributorsPrincipalCertificate, InclusionOfDistributorsPrincipalCertificate } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfDistributorsPrincipalCertificate";
import { DeletionOfMarketerPesticides, DeletionOfMarketers, InclusionOfMarketerPesticides, InclusionOfMarketers } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer";
import { ChallanDetails } from "../../../../shared/interfaces/additionalInterfaces/challanDetails.interface";
import { ChangeOfFirmName, InclusionOfInsecticides } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionOfProducts";
import DeletionOfAuthorizedPersonToSignOnPc from "../marketingoptions/DeletionOfAuthorizedPersonToSignOnPc";
import VerificationModal from "../../../shared/modal/VerificationModal";
import DeletionOfPerson from "../marketingoptions/DeletionOfPerson";
// import InclusionOfProductsWithInAp from "../marketingoptions/InclusionOfProductsWithInAP"
import InclusionOfProductsOtherThanAP from "../marketingoptions/InclusionOfProductsOtherThanAp";
import InclusionOfProductsBoth from "../marketingoptions/InclusionOfProductsBoth";
import InclusionOfProductsWithInAP from "../marketingoptions/InclusionOfProductsWithInAP";
import DeletionOfProducts from "../marketingoptions/DeletionOfProducts";
import { Pesticide } from "../../../../shared/interfaces/pesticides/pesticide.interface";
import { usePreview } from "../../../composable/Pdf";
import { PesticidesBothApplication } from "../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import NumberModal from "../../../shared/modal/PhoneNumberModal";
import OTPModal from "../../../shared/modal/OTPModal";
import ConfirmationModal from "../../../shared/modal/ConfirmationModal";
import ChangeFirmNameAddress from "../marketingoptions/ChangeOfFirmName";
import DeletionOfwithInAp from "../marketingoptions/DeletionOfPCwithinAP";
import DeletionOutsideAp from "../marketingoptions/DeletionOfPCoutsideAP";
import DeletionCoMarketing from "../marketingoptions/DeletionOfPCComarketing";
import DeletionMarketedByOther from "../marketingoptions/DeletionOfPCMarketdByOther";
import InclusionOfPesticideForMarketer from "../marketingoptions/InclusionOfPesticideForMarketer";
import DeletionOfPesticideForMarketer from "../marketingoptions/DeletionOfPesticideForMarketer";
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesMarketingingAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList>
>;

function ManrketingAmendmentsForm(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<PesticidesMarketingApplication>({} as PesticidesMarketingApplication);
  const [formData, setFormData] = useState<Pesticide[]>([] as Pesticide[]);

  const [endorsementNumber, setEndorsmentNumber] = useState<string>('');
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);

  const [ModalVisible, setModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);


  const [heading, setHeading] = useState<string>('')
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const route =
    useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingingAmendmentLicenseForm'>>();
  const license = route.params?.license as Form;
  const id = route.params?.id as string;


  const { updateMarketigAmendment } = usePesticides()

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const {
    getApPesticideMarketingOwnProductsApplication,
    getNonApPesticidesMarketingOwnProductsApplication,
    getCoMarketingApApplication,
    getOwnMarketingOtherApplication,

  } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const fetchData = async () => {
    // console.log("API call")
    try {
      showLoading();
      if (id) {

        let response: PesticidesMarketingApplication;
        if (license.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
          response = await getApPesticideMarketingOwnProductsApplication(id);
          // console.log("response of : SubCategory.OWN_PRODUCTS_WITH_IN_AP", response)

          setFormData(response?.formData?.manufactureUnitDetail?.pesticides || [])
          // setEndorsmentNumber(response?.formData?.existingMarketerDetails?.marketerDetails?.endorsementNumber ?? '')

          setAmendmentApplication(response);
          // console.log("after set amendmentdata : ", amendmentApplication)

        } else if (license.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
          response = await getNonApPesticidesMarketingOwnProductsApplication(id);
          // console.log("response of : SubCategory.OWN_PRODUCTS_OTHER_THAN_AP", response)
          setFormData(response.formData.mainManufactureUnitDetails.pesticides || [])
          // setEndorsmentNumber(response?.formData?.existingMarketerDetails?.marketerDetails?.endorsementNumber ?? '')

          setAmendmentApplication(response);
        } else if (license.subCategory === SubCategory.OWN_PRODUCTS_AND_CO_MARKETING) {
          // console.log("response of : SubCategory.OWN_PRODUCTS_AND_CO_MARKETING")

          response = await getCoMarketingApApplication(id);
          // setEndorsmentNumber(response?.formData?.marketerDetails?.marketerDetails?.endorsementNumber ?? '')

          setFormData(response.formData.mainManufactureUnitDetails.pesticides || [])
        }
        else {
          response = await getOwnMarketingOtherApplication(id);
          // console.log("response of : SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS", response)
          setAmendmentApplication(response);
          // setEndorsmentNumber(response?.formData?.marketerDetails?.marketerDetails?.endorsementNumber ?? '')

          setFormData(response.formData.mainManufacturingUnitWithinAp.pesticides || [])
        }
        if (JSON.stringify(amendmentApplication) !== JSON.stringify(response)) {
          setAmendmentApplication(response);
          // console.log('set data')
        }
        // console.log("After getting api response :", response?.amendmentData?.inclusionOfPersonResponsibleForQualityControl)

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
    if (selectedOption === 'Inclusion of Products' || selectedOption === 'Deletion of Products') {
      switch (license.subCategory) {
        case SubCategory.OWN_PRODUCTS_WITH_IN_AP:

          setHeading('Pesticide marketing amendment form for own products within AP');
          break;
        case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:

          setHeading('Pesticide marketing amendment form for own products other than AP');
          break;
        case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:

          setHeading('Pesticide marketing amendment form for own products and co-marketing');
          break;
        case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:

          setHeading('Pesticide marketing amendment form for own products - marketing by others');
          break;
        default:
          setHeading('Pesticide marketing amendment form');
      }
    }
    else {
      setHeading('');
    }
  }, [selectedOption]);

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
  if (license) {
    if (license.category === Category.MARKETING) {
      // Get all amendment options
      const allOptions = Object.values(PesticidesMarketingAmendments);
      
      // Filter options based on subCategory
      const filteredOptions = allOptions.filter(amendment => {
        // Always show other amendments
        if (amendment !== PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS && 
            amendment !== PesticidesMarketingAmendments.DELETION_OF_MARKETERS && 
            amendment !== PesticidesMarketingAmendments.INCLUSION_OF_MARKETER_PESTICIDES && 
            amendment !== PesticidesMarketingAmendments.DELETION_OF_MARKETER_PESTICIDES
          ) {
          return true;
        }
        // Only show marketer amendments if subCategory is OWN_PRODUCTS_MARKETING_BY_OTHERS
        return license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS;
      });

      // Map to label-value pairs
      const options = filteredOptions.map((amendment) => ({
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


  const handleSubmit = async (newData: Partial<MarketingAmendmentType>) => {
    // console.log('newData:', newData);
    // console.log('submitting:', selectedOption);
    const updatedApplication: PesticidesMarketingApplication = {
      ...amendmentApplication,

      amendmentData: {
        ...amendmentApplication?.amendmentData,
        firmType: selectedOption || '',
        changeOfFirmName:
          newData.changeOfFirmName ??
          amendmentApplication?.amendmentData?.changeOfFirmName ?? [],
        inclusionOfInsecticideInPC:
          newData.inclusionOfInsecticideInPC ??
          amendmentApplication?.amendmentData?.inclusionOfInsecticideInPC ??
          ({} as InclusionOfInsecticides)
        ,
        deletionOfInsecticideInPC:
          newData.deletionOfInsecticideInPC ??
          amendmentApplication?.amendmentData?.deletionOfInsecticideInPC ??
          ({} as DeletionOfInsecticide)
        ,
        inclusionOfPersonResponsibleForQualityControl:
          newData.inclusionOfPersonResponsibleForQualityControl ??
          amendmentApplication?.amendmentData?.inclusionOfPersonResponsibleForQualityControl ??
          ({} as InclusionOfPersonResponsibleForQualityControl)
        ,
        deletionOfPersonResponsibleForQualityControl:
          newData.deletionOfPersonResponsibleForQualityControl ??
          amendmentApplication?.amendmentData?.deletionOfPersonResponsibleForQualityControl ??
          ({} as DeletionOfPersonResponsibleForQualityControl)
        ,
        inclusionOfPersonResponsibleDayToDay:
          newData.inclusionOfPersonResponsibleDayToDay ??
          amendmentApplication?.amendmentData?.inclusionOfPersonResponsibleDayToDay ??
          ({} as InclusionOfPersonResponsibleDayToDay)

        ,
        deletionOfPersonResponsibleDayToDay:
          newData.deletionOfPersonResponsibleDayToDay ??
          amendmentApplication?.amendmentData?.deletionOfPersonResponsibleDayToDay ??
          ({} as DeletionOfPersonResponsibleDayToDay)

        ,
        inclusionOfAuthorizedPerson:
          newData.inclusionOfAuthorizedPerson ??
          amendmentApplication?.amendmentData?.inclusionOfAuthorizedPerson ??
          ({} as InclusionOfAuthorizedPerson)
        ,
        deletionOfAuthorizedPerson:
          newData.deletionOfAuthorizedPerson ??
          amendmentApplication?.amendmentData?.deletionOfAuthorizedPerson ??
          ({} as DeletionOfAuthorizedPerson)
        ,
        inclusionOfDistributorsPrincipalCertificate:
          newData.inclusionOfDistributorsPrincipalCertificate ??
          amendmentApplication?.amendmentData?.inclusionOfDistributorsPrincipalCertificate ??
          ({} as InclusionOfDistributorsPrincipalCertificate)
        ,
        deletionOfDistributorsPrincipalCertificate:
          newData.deletionOfDistributorsPrincipalCertificate ??
          amendmentApplication?.amendmentData?.deletionOfDistributorsPrincipalCertificate ??
          ({} as DeletionOfDistributorsPrincipalCertificate)
        ,
        inclusionOfSalePoint:
          newData.inclusionOfSalePoint ??
          amendmentApplication?.amendmentData?.inclusionOfSalePoint ??
          ({} as InclusionOfSalePoint)

        ,
        deletionOfSalePoint:
          newData.deletionOfSalePoint ??
          amendmentApplication?.amendmentData?.deletionOfSalePoint ??
          ({} as DeletionOfSalePoint)

        ,
         inclusionOfMarketerPesticides:
          newData.inclusionOfMarketerPesticides ??
          amendmentApplication?.amendmentData?.inclusionOfMarketerPesticides ??
          ({} as InclusionOfMarketerPesticides)
        ,
        deletionOfMarketerPesticides:
          newData.deletionOfMarketerPesticides ??
          amendmentApplication?.amendmentData?.deletionOfMarketerPesticides ??
          ({} as DeletionOfMarketerPesticides)
        ,
        inclusionOfMarketers:
          newData.inclusionOfMarketers ??
          amendmentApplication?.amendmentData?.inclusionOfMarketers ??
          ({} as InclusionOfMarketers)
        ,
        deletionOfMarketers:
          newData.deletionOfMarketers ??
          amendmentApplication?.amendmentData?.deletionOfMarketers ??
          ({} as DeletionOfMarketers)
        ,
        challanDetails:
          newData.challanDetails ??
          amendmentApplication?.amendmentData?.challanDetails ??
          ({} as ChallanDetails)
        ,
      },
    };
    try {
      // console.log("updated application: ", updatedApplication)
      showLoading();
      if (license.subCategory) {
        const result = await updateMarketigAmendment(updatedApplication, license);
        // console.log("result set to application : ", result)
        if (result) {
          setAmendmentApplication(result);
          // console.log("result set to application : ", result.amendmentData)
          if (openChallan) {
            setMobileNumber(result.formData.applicantDetails.mobileNumber);
            // setVerificationModalVisible(true);
            setModalVisible(true);
            return;
          }
          // setAmendmentApplication(result);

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
    if (!amendmentApplication) return null;
    switch (selectedOption) {
      case PesticidesMarketingAmendments.CHANGE_OF_FIRM_NAME:
        return (
          <ChangeFirmNameAddress
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
            subCategory={license.subCategory}
          />
        );
      case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL:
        return (
          <InclusionOfPersonForQualityControl
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION:
        return (
          <InclusionOfPersonResponsibleDayToDayScreen
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE:
        return (
          <InclusionOfAuthorizedPersonal
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL:
        return (
          <DeletionOfPerson
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION:
        return (
          <DeletionOfResponsibleDayToDayPerson
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE:
        return (
          <DeletionOfAuthorizedPersonToSignOnPc
            Application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE:
        return getCategory();
      case PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE:
        // return <DeletionOfProducts endorsmentNumber={endorsementNumber} formdata={formData} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
        return DeletionType();

      case PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT:
        return (
          <InclusionOfStock
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );
      case PesticidesMarketingAmendments.DELETION_OF_SALE_STOCK_POINT:
        return (
          <DeletionOfStock
            application={amendmentApplication}
            nextStep={handleSubmit}
            prevStep={handleBack}
          />
        );

      case PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE:
        return (
          <InclusionOfpc
            nextStep={handleSubmit}
            prevStep={handleBack}
            application={amendmentApplication}
          />
        );
      case PesticidesMarketingAmendments.DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE:
        return (
          <DeletionOfpc
            nextStep={handleSubmit}
            prevStep={handleBack}
            application={amendmentApplication}
          />
        );
      
      case PesticidesMarketingAmendments.INCLUSION_OF_MARKETER_PESTICIDES:
        if (license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
          return(
            <InclusionOfPesticideForMarketer
              nextStep={handleSubmit}
              prevStep={handleBack}
              application={amendmentApplication}
            />
          );
        }
        break;

      case PesticidesMarketingAmendments.DELETION_OF_MARKETER_PESTICIDES:
        if (license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
          return (
            <DeletionOfPesticideForMarketer
              nextStep={handleSubmit}
              prevStep={handleBack}
              application={amendmentApplication}
            />
          );
        }
      break;

      case PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS:
        if (license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
          return (
            <InclusionOfMarketerComponent
              nextStep={handleSubmit}
              prevStep={handleBack}
              application={amendmentApplication}
            />
          );
        }
        break;
      case PesticidesMarketingAmendments.DELETION_OF_MARKETERS:
        if (license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
          return (
            <DeletionOfMarketerComponent
              nextStep={handleSubmit}
              prevStep={handleBack}
              application={amendmentApplication}
            />
          );
        }
        break;
      default:
        return <Text>Please select amendment...</Text>;
    }
  };
const getCategory = () => {

  switch (license.subCategory) {
    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
      return <InclusionOfProductsWithInAP endorsmentNumber={endorsementNumber} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
      return <InclusionOfProductsOtherThanAP endorsmentNumber={endorsementNumber} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
      return <InclusionOfProductsBoth endorsmentNumber={endorsementNumber} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
      return <InclusionOfProductsBoth endorsmentNumber={endorsementNumber} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
  }
}

const DeletionType = ()=>{
  switch (license.subCategory) {
    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
      return <DeletionOfwithInAp endorsmentNumber={endorsementNumber} formdata={formData} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
      return <DeletionOutsideAp endorsmentNumber={endorsementNumber} formdata={formData} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
      return <DeletionCoMarketing endorsmentNumber={endorsementNumber} formdata={formData} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
    case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
      return <DeletionMarketedByOther endorsmentNumber={endorsementNumber} formdata={formData} Application={amendmentApplication} nextStep={handleSubmit} prevStep={handleBack} />
  }
}
const handlePrevious = async () => {
  // console.log("function called  ....")
  await fetchData();
  // console.log("function called  ....")
  setOpenChallan(false);
}


return (
  <OLMSHeader>
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
      {heading ?
        <Text style={styles.helpText}>{heading}</Text>
        : <Text style={styles.helpText}>Pesticide marketing amendment form</Text>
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
        onSelect={(value) => setSelectedOption(value)}
        isDisabled={openChallan}
      />
      {openChallan ? (
        <ChallanStep
          Application={amendmentApplication ?? {} as PesticidesMarketingApplication} //check ?
          nextStep={handleSubmit}
          prevStep={handlePrevious}
          isAmendment={true}
          customStyleContainer={styles.challanContainer}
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

export default ManrketingAmendmentsForm;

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

