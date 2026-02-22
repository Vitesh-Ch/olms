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
import {NonFumigation } from '../../../../shared/utilities/enum/amendments';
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
import { NonFumigationApplication } from '../../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { CancellationOfLicense, ChangeOfResponsiblePerson, ChangeOfTechnicalPerson, DuplicateLicense, InclusionOfGodown, NonFumigationAmendmentType, PestControl } from '../../../../shared/interfaces/pesticides/amendment/non-fumigation/NonFumigation';
import TechnicalPerson from './Option/TechnicalPerson';
import ResponsiblePerson from './Option/ResponsiblePerson';
import RentalAgrement from './Option/RentalAgrement';
import DublicateLicense from './Option/DublicateLicense';
import LicenenseCancellation from './Option/LicenenseCancellation';
import Pest from './Option/PestControl';
import InclusionGodown from './Option/GodownInclusion';
type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'PesticideNonFumigationAmendmentForm'>,
  StackNavigationProp<RootStackParamList, 'UserTabs'>
>;

function NonFumigationAmendments(): React.JSX.Element {
  const [selectedOption, setSelectedOption] = useState<string>();
  const [openChallan, setOpenChallan] = useState(false);
  const [amendmentOptions, setAmendmentOptions] = useState<{ label: string; value: string }[]>([]);
  const [amendmentApplication, setAmendmentApplication] = useState<NonFumigationApplication>(
    {} as NonFumigationApplication,
  );
  const [mobileNumber, setMobileNumber] = useState<string>();
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);

  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticideNonFumigationAmendmentForm'>>();
  const id = route.params?.id as string;
  const license = route.params?.license as Form;

  const { control } = useForm({
    mode: 'onChange',
    defaultValues: {
      amendmentType: '',
    },
  });

  const {gethouseholdLicense,updateNonFumigationAmendments} = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    if (id) {
      const options = Object.values(NonFumigation).map((amendment) => ({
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
        const result = await gethouseholdLicense(id);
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

  const handleNext = async (newData: Partial<NonFumigationAmendmentType>) => {
    const updatedApplication: NonFumigationApplication = {
      ...amendmentApplication,
      amendmentData: {
        ...amendmentApplication.amendmentData,
        firmType: selectedOption || '',
        changeOfTechnicalPerson: newData.changeOfTechnicalPerson ?? amendmentApplication.amendmentData?.changeOfTechnicalPerson ?? ({} as ChangeOfTechnicalPerson),
        changeOfResponsibleperson: newData.changeOfResponsibleperson ?? amendmentApplication.amendmentData?.changeOfResponsibleperson ?? ({} as ChangeOfResponsiblePerson),
        rentalAgreement: newData.rentalAgreement ?? amendmentApplication.amendmentData?.rentalAgreement ?? ({} as InclusionOfGodown),
        duplicateLicense: newData.duplicateLicense ?? amendmentApplication.amendmentData?.duplicateLicense ?? ({} as DuplicateLicense),
        inclusionOfGodown: newData.inclusionOfGodown ?? amendmentApplication.amendmentData?.inclusionOfGodown ?? ({} as InclusionOfGodown),
        cancellationOfLicense: newData.cancellationOfLicense ?? amendmentApplication.amendmentData?.cancellationOfLicense ?? ({} as CancellationOfLicense),
        pestControl: newData.pestControl ?? amendmentApplication.amendmentData?.pestControl ?? ({} as PestControl),
        challanDetails:
          newData.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? ({} as ChallanDetails)
      },
    };
    try {
      showLoading();
      if (license) {
        const result = await updateNonFumigationAmendments(updatedApplication,license);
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
      case NonFumigation.CHANGE_OF_TECHNICAL_PERSON:
        return <TechnicalPerson application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />;
      case NonFumigation.CHANGE_OF_RESPONSIBLE_PERSON:
        return <ResponsiblePerson application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />;
      case NonFumigation.RENTAL_AGREEMENT:
        return <RentalAgrement application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />;
      case NonFumigation.DUPLICATE_LICENSE:
        return <DublicateLicense application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />;
      case NonFumigation.CANCELLATION_OF_LICENSE:
        return <LicenenseCancellation application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />; 
      case NonFumigation.PEST_CONTROL:
        return <Pest application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />; 
      case NonFumigation.INCLUSION_OF_GODOWN:
        return <InclusionGodown application={amendmentApplication} nextStep={handleNext} prevStep={handleBack} />;
        default:
        return <Text>Please select amendment...</Text>;
    }
  };

  return (
    <OLMSHeader>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContentContainer}>
        <Text style={styles.helpText}>Commercial Pco Non Fumigation Amendment form</Text>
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
            Application={amendmentApplication || {} as PesticidesFumigationApplication}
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

export default NonFumigationAmendments;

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
