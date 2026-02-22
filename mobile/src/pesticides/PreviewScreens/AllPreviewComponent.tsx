import {
  Image,
  InteractionManager,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React from 'react';
import image from '../../shared/assets/gradient-header.png';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import {
  FormPdfWithData,
  PesticidesFormPdfWithData,
} from '../../../shared/interfaces/additionalInterfaces/formPdfWithData.interface';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import {
  LicenceStackParamList,
  RootStackParamList,
  UserTabsParamList,
} from '../../routes/RootStackParam';
import { useEffect, useState } from 'react';
import DocumentsList from '../../seeds/components/DocumentList';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { previewConfig } from './previewConfig';
import NumberModal from '../../shared/modal/PhoneNumberModal';
import OTPModal from '../../shared/modal/OTPModal';
import ConfirmationModal from '../../shared/modal/ConfirmationModal';
import { StackNavigationProp } from '@react-navigation/stack';
import { FertilizerLicenseType } from '../../../shared/utilities/enum/fertilizerLicense';
import { Type } from '../../../shared/utilities/enum/type';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';

const AllPreviewComponent = () => {
  type PreviewScreens = {
    [K in keyof LicenceStackParamList]: LicenceStackParamList[K] extends {
      navigationToScreen: keyof typeof previewConfig;
    }
    ? K
    : never;
  }[keyof LicenceStackParamList];

  const route = useRoute<RouteProp<LicenceStackParamList, PreviewScreens>>();
  const { id, navigationToScreen, referenceID, title, isRenewal, licenseType, type } = route.params as {
    id: string;
    navigationToScreen: keyof typeof previewConfig;
    referenceID: string;
    title: string;
    isRenewal?: boolean;
    licenseType?: FertilizerLicenseType;
    type?: Type;
  };
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const config = previewConfig[navigationToScreen];
  const [formData, setFormData] = useState<FormPdfWithData | PesticidesFormPdfWithData | null>(
    null,
  );
  const [application, setApplication] = useState<{ formData?: any; referenceNo?: string }>({});
  const [snap, setSnap] = useState<string>();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [ModalVisible, setModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);

  const handleEdit = () => {
    if (id) {
      config?.onEdit(navigation, id);
    }
  };
  const handleFinish = () => {
    setModalVisible(true);
  };

  const fetchData = async () => {
    showLoading();
    try {
      if (id) {
        let response;
        if (licenseType !== undefined && type !== undefined) {
          // both have been passed
          response = await config.fetchForm(id, type, licenseType);

        } else if (licenseType === undefined && type !== undefined) {
          // only type was passed
          response = await config.fetchForm(id, type);

        } else {
          // neither was passed
          response = await config.fetchForm(id);
        }

        // console.log('response', response);
        const form: FormPdfWithData | PesticidesFormPdfWithData =
          'formName' in response ? response : (response.data as FormPdfWithData);
        setFormData(form);
        setApplication(form);
      }
    } catch (err) {
      console.error(err);
    }
    finally {
      hideLoading();
    }
  };

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      fetchData();
    });
    return () => task.cancel();
  }, []);

  const fetchSnapData = async () => {
    showLoading();
    try {
      if (id) {
        const snapShot = config.fetchSnapshot ? await config.fetchSnapshot(id) : null;
        // console.log( snapShot,'snapShot');
        setSnap(snapShot??''); 
      }
    } catch (e) {
      console.error(e);
    } finally {
      hideLoading();
    }
  };

  const documents = application.formData ? config.extractDocuments(application.formData) : {};

  const handlePress1 = () => {
    if (config.fetchSnapshot) {
      fetchSnapData();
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

  const handleHome = () => {
    setIsConfirmation(false);
    navigation.navigate('UserTabs', {
      screen: 'Home',
    });
  };

  return (
    <>

      <OLMSLogoHeader isGradient={true}>
        <View style={styles.buttonContainer}>
          {!isRenewal && (
            <OLMSButton
              title={'Edit'}
              onPress={handleEdit}
              buttonSizeStyle={styles.editButtonContainer}
              linearColors={['#fff', '#fff']}
              buttonStyle={styles.editText}
              isPrev={true}
            />
          )}
          <OLMSButton
            title="Next"
            onPress={handleFinish}
            buttonSizeStyle={styles.finishButtonContainer}
            buttonStyle={styles.finishText}
          />
        </View>
        <View style={styles.horizontalLine} />
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.listContainer}>
            {Array.isArray((formData as PesticidesFormPdfWithData)?.pdfs) &&
              (formData as PesticidesFormPdfWithData)?.pdfs.length > 0 ? (
              (formData as PesticidesFormPdfWithData).pdfs.map((pdf, index) => (
                <PreviewCheck
                  key={index}
                  text={`View ${pdf.formName ?? ''}`}
                  pdfBase64Input={pdf.base64}
                  fileName={pdf.formName}
                />
              ))
            ) : (
              <PreviewCheck
                text={`View ${(formData as FormPdfWithData)?.formName ?? ''}`}
                pdfBase64Input={(formData as FormPdfWithData)?.base64}
                fileName={(formData as FormPdfWithData)?.formName || ''}
              />
            )}
            {config?.fetchSnapshot && (
              <PreviewCheck
                text={`View Snapshot`}
                onPress={handlePress1}
                pdfBase64Input={snap}
                fileName={'Snapshot'}
              />
            )}
          </View>

          <Text style={styles.title}>List of submitted documents</Text>
          <DocumentsList allDocs={documents} type="formulation" />
        </ScrollView>
        <NumberModal
          onClose={handleCloseModal}
          onGetOtp={handleOpenOtpModal}
          ModalVisible={ModalVisible}
          mobileNumber={application.formData?.applicantDetails?.mobileNumber}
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
            onClose={handleHome}
            isConfirmation={isConfirmation}
            id={referenceID || ''}
            fileName="Form-A"
            title={title}
          />
        )}
      </OLMSLogoHeader>
    </>
  );
};
const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 120,
    marginTop: 10,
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
  horizontalLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '100%',
    marginTop: Platform.OS === 'android' ? 10 : 5,
  },
  listContainer: {
    marginHorizontal: 20,
    marginVertical: 20,
  },
  upload_documents: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 5,
    padding: 10,
    width: '90%',
    marginHorizontal: 20,
    gap: 10,
    marginTop: 10,
  },
  upload_text: {
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '700',
    flex: 1,
    fontFamily: theme.fonts.olms_regular,
    letterSpacing: 0,
    textAlign: 'left',
    opacity: 1,
  },
  dataBox: {
    borderWidth: 1,
    borderColor: '#000',
    marginBottom: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.olms_primary_white,
  },
  title: {
    color: theme.colors.olms_charcol,
    fontSize: theme.fontSizes.olms_normal,
    paddingHorizontal: 20,
  },
});

export default AllPreviewComponent;
