/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ActivityIndicator,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../../routes/RootStackParam';
import { ApPesticideMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import {
  AddressMapping,
  applicantFieldOrder,
  ResidentialAddressMapping,
  addressFieldOrder,
} from '../../../seeds/components/LabelName';
import { RenderDetailsSection } from '../../../seeds/components/RenderINput';
import OLMSButton from '../../../shared/components/OLMSButton';
import ConfirmationModal from '../../../shared/modal/ConfirmationModal';
import OTPModal from '../../../shared/modal/OTPModal';
import NumberModal from '../../../shared/modal/PhoneNumberModal';
import { theme } from '../../../theme/core';
import image from '../../../shared/assets/gradient-header.png';
import preview from '../../../shared/assets/PreviewIcon.png';
import { usePreview } from '../../../composable/Pdf';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import DocumentsList from '../../../seeds/components/DocumentList';
import { Document } from '../../../../shared/interfaces/document/document.interface';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'OwnMarketingPreviewScreen'>,
  StackNavigationProp<RootStackParamList>
>;
const OwnPreviewScreen = () => {
  const [documents, setDocuments] = useState<Record<string, Document | Document[]>>({});
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);
  const [application, setApplication] = useState<ApPesticideMarketingOwnProductsApplication>(
    {} as ApPesticideMarketingOwnProductsApplication,
  );
  const [pdfBase64, setPdfBase64] = useState<{ [key: string]: string }>({});
  const { getApPesticideMarketingOwnProductsApplication } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'OwnMarketingPreviewScreen'>>();
  const id = route.params?.id as string;
  const { ownPDf } = usePreview();

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getApPesticideMarketingOwnProductsApplication(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            console.log('resussddflt', result);
            setApplication(result);
          }

          const res = await ownPDf(id);
          if (isMounted) {
            setPdfBase64({
              Endorsement: res.pdfs[1]?.base64 || '',
              Annexure: res.pdfs[2]?.base64 || '',
              Principal: res.pdfs[0]?.base64 || '',
            });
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
    const extractDocuments = (formData: ApPesticideMarketingOwnProductsFormData) => {
      const extractedDocs: Record<string, Document | Document[]> = {};

      const traverse = (obj: any, parentKey = '') => {
        Object.keys(obj).forEach((key) => {
          const value = obj[key];
          const currentKey = parentKey ? `${parentKey}.${key}` : key;

          if (Array.isArray(value)) {
            if (value.length > 0 && value[0] instanceof Object && 'url' in value[0]) {
              // If the key already exists, merge the values into an array
              if (extractedDocs[currentKey]) {
                extractedDocs[currentKey] = [
                  ...(Array.isArray(extractedDocs[currentKey])
                    ? extractedDocs[currentKey]
                    : [extractedDocs[currentKey]]),
                  ...value,
                ];
              } else {
                extractedDocs[currentKey] = value as Document[];
              }
            } else {
              value.forEach((item, index) => {
                if (typeof item === 'object' && item !== null) {
                  traverse(item, `${currentKey}[${index}]`);
                }
              });
            }
          } else if (typeof value === 'object' && value !== null) {
            if ('url' in value) {
              // If the key already exists, merge the values
              if (extractedDocs[currentKey]) {
                extractedDocs[currentKey] = [
                  ...(Array.isArray(extractedDocs[currentKey])
                    ? extractedDocs[currentKey]
                    : [extractedDocs[currentKey]]),
                  value,
                ];
              } else {
                extractedDocs[currentKey] = value as Document;
              }
            } else {
              traverse(value, currentKey);
            }
          }
        });
      };

      traverse(formData);
      return extractedDocs;
    };

    const documents = application.formData ? extractDocuments(application.formData) : {};
    setDocuments(documents);

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  if (!pdfBase64) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="white" />
      </View>
    );
  }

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

  const handleHome = () => {
    setIsConfirmation(false);
    navigation.navigate('UserTabs', {
      screen: 'Home',
    });
  };

  const handleFormA = (name: string) => {
    if (pdfBase64[name]) {
      navigation.navigate('FormAScreen', { base64: pdfBase64[name], fileName: name });
    } else {
      console.warn(`No PDF found for ${name}`);
    }
  };

  const handleEdit = () => {
    if (id) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: {
          screen: 'PesticidesMarketingOwnWithinAPForm',
          params: { id: id },
        },
      });
    }
  };

  return (
    <>
      <Image source={image} />
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={'Edit'}
          onPress={handleEdit}
          buttonSizeStyle={styles.editButtonContainer}
          linearColors={['#fff', '#fff']}
          buttonStyle={styles.editText}
          isPrev={true}
        />
        <OLMSButton
          title="Next"
          onPress={handleFinish}
          buttonSizeStyle={styles.finishButtonContainer}
          buttonStyle={styles.finishText}
        />
      </View>
      <View style={styles.horizontalLine} />
      <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled={true}>
        <View>
          <View style={styles.formAContainer}>
            <Text style={styles.formAText}>Document Previews</Text>
          </View>
          <TouchableOpacity
            style={styles.upload_documents}
            onPress={() => handleFormA('Endorsement')}>
            <Text style={styles.upload_text}>View a Marketing Endorsement document</Text>
            <TouchableOpacity onPress={() => handleFormA('Endorsement')}>
              <Image source={preview} />
            </TouchableOpacity>
          </TouchableOpacity>

          <TouchableOpacity style={styles.upload_documents} onPress={() => handleFormA('Annexure')}>
            <Text style={styles.upload_text}>View an Annexure document</Text>
            <TouchableOpacity onPress={() => handleFormA('Annexure')}>
              <Image source={preview} />
            </TouchableOpacity>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.upload_documents}
            onPress={() => handleFormA('Principal')}>
            <Text style={styles.upload_text}>View an Issue of the Principal Certificate</Text>
            <TouchableOpacity onPress={() => handleFormA('Principal')}>
              <Image source={preview} />
            </TouchableOpacity>
          </TouchableOpacity>

          <View style={styles.dataContainer}>
            <Text style={styles.title}>Applicant Details</Text>
            <View style={styles.dataBox}>
              <RenderDetailsSection
                data={application.formData?.applicantDetails as unknown as Record<string, unknown>}
                mapping={AddressMapping}
                excludeKeys={['photo', 'id', 'isDeleted']}
                fieldOrder={applicantFieldOrder}
              />
            </View>
            <Text style={styles.title}>Postal Address</Text>
            <View style={styles.dataBox}>
              {application.formData?.applicantAddress && (
                <RenderDetailsSection
                  data={application.formData.applicantAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
          </View>
          <DocumentsList allDocs={documents as Record<string, Document[]>} type="withInAp" />
        </View>
      </ScrollView>
      <NumberModal
        onClose={handleCloseSeedModal}
        onGetOtp={handleOpenOtpModal}
        seedModalVisible={seedModalVisible}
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
          id={application.referenceNo || ''}
          fileName="Form-A"
        />
      )}
    </>
  );
};

export default OwnPreviewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  previewContainer: {
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 120,
    marginTop: 20,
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
  formAContainer: {
    marginLeft: Platform.OS === 'android' ? 22 : 33,
    marginTop: Platform.OS === 'android' ? 10 : 15,
  },
  formAText: {
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_normal,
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
  dataContainer: {
    padding: Platform.OS === 'android' ? 20 : 35,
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
    marginBottom: 15,
  },
});
