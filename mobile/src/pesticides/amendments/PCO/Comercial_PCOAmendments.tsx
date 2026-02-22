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
import { DistrictAmendment, PcoAmendment } from '../../../../shared/utilities/enum/amendments';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSHeader from '../../../shared/components/OLMSHeader';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import ChallanStep from '../../../shared/screens/ChallanStep';
import { ChallanDetails } from '../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import VerificationModal from '../../../shared/modal/VerificationModal';
import { PesticidesFumigationApplication } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PcoAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { ChangeOfFirmNameOrPremises } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface';
import { InclsuionOrDeletionOfOperator, DeletionOfInsecticides,InclusionOfInsecticide, UpdateOfPesticideValidity } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAllAmendment.interface';
import ChangeFirmNameAddress from '../PCOoptions/ChangeFirmName';
import InclusionInsecticide from '../PCOoptions/InclusionInsecticide';
import DeletionInsecticide from '../PCOoptions/DeletionInsecticide';
import UpdatePecticideValidity from '../PCOoptions/UpdatePecticideValidity';
import OperatorInsertion from '../PCOoptions/OperatorInsertion';
import OperatorDeletion from '../PCOoptions/OperatorDeletion';
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticidesPestControlAmendmentLicenseForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;

function Commercial_PCOAmendments(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<PesticidesFumigationApplication>(
    {} as PesticidesFumigationApplication,
  );
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesPestControlAmendmentLicenseForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const {getPCOApplication,updatePCOAmendments} = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    if (id) {
      const options = Object.values(PcoAmendment).map((amendment) => ({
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
        const result = await getPCOApplication(id);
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

  const handleNext = async (newData: Partial<PcoAmendmentType>) => {
    const updatedApplication: PesticidesFumigationApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: selectedOption || '',
        changeOfFirmNameOrPremises : 
          newData.changeOfFirmNameOrPremises ?? amendmentApplication.amendmentData?.changeOfFirmNameOrPremises ?? ({} as ChangeOfFirmNameOrPremises ),
        inclusionOfInsecticides :
          newData.inclusionOfInsecticides ?? amendmentApplication.amendmentData?.inclusionOfInsecticides ?? ({} as InclusionOfInsecticide),
        DeletionOfInsecticides :
          newData.DeletionOfInsecticides ?? amendmentApplication.amendmentData?.DeletionOfInsecticides ?? ({} as DeletionOfInsecticides),
        inclusionOfOperator :
          newData.inclusionOfOperator ?? amendmentApplication.amendmentData?.inclusionOfOperator ?? ({} as InclsuionOrDeletionOfOperator),
        deletionOfOperator:
          newData.deletionOfOperator ?? amendmentApplication.amendmentData?.deletionOfOperator ?? ({} as InclsuionOrDeletionOfOperator),
        updateOfPesticideValidity : 
          newData.updateOfPesticideValidity ?? amendmentApplication.amendmentData?.updateOfPesticideValidity ?? ({} as UpdateOfPesticideValidity),
        challanDetails:
          newData.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? ({} as ChallanDetails)
      },
    };
    try {
      showLoading();
      if (license) {
        const result = await updatePCOAmendments(updatedApplication,license);
        if (result) {
          if (openChallan) {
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
      case PcoAmendment.CHANGE_OF_FIRM_NAME_OR_PREMISES:
        return <ChangeFirmNameAddress application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/> ;
      case PcoAmendment.INCLUSION_OF_INSECTICIDES:
        return <InclusionInsecticide application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/>
      case PcoAmendment.DELETION_OF_INSECTICIDES:
        return <DeletionInsecticide application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/>
      case PcoAmendment.INCLUSION_OF_OPERATOR:
        return <OperatorInsertion application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/>
      case PcoAmendment.DELETION_OF_OPERATOR:
        return <OperatorDeletion application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/>
      case PcoAmendment.UPDATE_OF_PESTICIDE_VALIDITY:
        return <UpdatePecticideValidity application ={amendmentApplication} nextStep ={handleNext} prevStep = {handleBack}/>
      case PcoAmendment.CHALLAN_DETAILS:
        return <Text>CHALLAN_DETAILS</Text>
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
            Application={{} as PesticidesFumigationApplication}
            nextStep={handleNext}
            prevStep={() => setOpenChallan(false)}
            customStyleContainer={styles.challanContainer}
            isAmendment={true}
            onRefreshChallan={fetchData}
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

export default Commercial_PCOAmendments;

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
