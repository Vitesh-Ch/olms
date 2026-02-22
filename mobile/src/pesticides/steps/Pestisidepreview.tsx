import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import NumberModal from '../../shared/modal/PhoneNumberModal';
import OTPModal from '../../shared/modal/OTPModal';
import ConfirmationModal from '../../shared/modal/ConfirmationModal';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../routes/RootStackParam';
import { PesticideMarketingByOthersApplication } from '../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import OLMSHeader from '../../shared/components/OLMSHeader';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
const PesticidePreviewScreen = ({ route }: any) => {
  const navigation = useNavigation() as any;
  const { id, pdfBase64, number } = route.params;
  console.log('📦 Received Params ->', { id, pdfBase64, number });
  const [application, setApplication] = useState<PesticideMarketingByOthersApplication>({} as PesticideMarketingByOthersApplication);
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [mobileNumber, setMobileNumber] = useState('');
  const [isConfirmation, setIsConfirmation] = useState(false);
  useEffect(() => {
    if (number) {
      console.log('📞 Setting received mobile number:', number);
      setMobileNumber(number);
    }
  }, [number]);
  const handleCloseSeedModal = () => {
    setSeedModalVisible(false);
  };

  const handleOpenOtpModal = (number: string) => {
    setSeedModalVisible(false);
    setOtpModal(true);
    setMobileNumber(number);
  };

  const handleConfirmation = () => {
    setOtpModal(false);
    setIsConfirmation(true);
  };

  const handleFinish = () => {
    setSeedModalVisible(true);
  };

  // const handleEdit = () => {
  //   navigation.goBack(); // goes back to previous form screen
  // };
  const handleEdit = () => {
    if (id) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: {
          screen: 'PesticidesMarketingByOthersForm',
          params: { id: id },
        },
      });
    }
  };

  const handleHome = () => {
    setIsConfirmation(false);
    navigation.navigate('UserTabs', {
      screen: 'Home',
    });
  };

  return (
    <OLMSHeader>
      <>
        <View style={styles.buttonRow}>
          <OLMSButton title="Edit" onPress={handleEdit} buttonSizeStyle={styles.editButtonContainer} linearColors={['#fff', '#fff']} buttonStyle={styles.editText} isPrev={true} />
          <OLMSButton title="Finish" onPress={handleFinish} buttonSizeStyle={styles.finishButtonContainer} buttonStyle={styles.finishText} />
        </View>
        <NumberModal
          onClose={handleCloseSeedModal}
          onGetOtp={handleOpenOtpModal}
          ModalVisible={seedModalVisible}
          mobileNumber={mobileNumber || '9392488584'}
          applicationId={id}
          subTitle="Confirm Your Online License Application Now"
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
            onClose={handleHome}
            isConfirmation={isConfirmation}
            id={application.referenceNo || '20'}
            fileName="Form-A"
            title={application.applicationForm?.name || ''}

          />
        )}
      </>
    </OLMSHeader>
  );
};

export default PesticidePreviewScreen;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    flexGrow: 1,

  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#333',
    width: '100%',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 120,
    marginTop: 10,
  },
  buttonContainer: {
    flex: 1,
    marginHorizontal: 25,
    padding: 10,
    //width: '100%',

  },
  editButtonContainer: {
    width: Platform.OS === 'android' ? 115 : 155,
    marginLeft: 150,
    borderColor: 'red',
  },
  editText: {
    color: '#4BBA5C',
    textAlign: 'center',
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    fontFamily: 'poppins',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 40,
  },
  finishButtonContainer: {
    width: Platform.OS === 'android' ? 120 : 150,
    marginRight: 150,
  },
  finishText: {
    color: '#4BBA5C',
    textAlign: 'center',
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    fontFamily: 'poppins',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 40,
  },

});
