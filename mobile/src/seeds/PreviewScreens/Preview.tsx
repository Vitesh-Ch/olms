/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Dimensions,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { StackNavigationProp } from '@react-navigation/stack';
import DocumentsList from '../components/DocumentList';
import { RenderDetailsSection } from '../components/RenderINput';
import {
  addressFieldOrder,
  AddressMapping,
  applicantFieldOrder,
  challanDetailsFieldOrder,
  ChallanDetailsMapping,
  ConvictedDetails,
  convictedDetailsFieldOrder,
  FirmDeatils,
  firmDetailsFieldOrder,
  personFieldOrder,
  ResidentialAddressMapping,
  responsiblePersons,
  sourceCertificate,
  sourceCertificateFieldOrder,
} from '../components/LabelName';
import ConfirmationModal from '../../shared/modal/ConfirmationModal';
import OTPModal from '../../shared/modal/OTPModal';
import NumberModal from '../../shared/modal/PhoneNumberModal';
import preview from '../../shared/assets/PreviewIcon.png';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { useSeeds } from '../../composable/seeds';
import { usePreview } from '../../composable/Pdf';
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'DistrictPreview'>,
  StackNavigationProp<RootStackParamList>
>;

const Preview = () => {
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);

  const [application, setApplication] = useState<SeedsDistrictApplication>(
    {} as SeedsDistrictApplication,
  );
  const { getDistrictSeedLicense } = useSeeds();
  const { getPDF } = usePreview();

  const navigation = useNavigation<HomeScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'DistrictPreview'>>();
  const id = route.params.id as string;

  const [pdfBase64, setPdfBase64] = useState<string | null>(null);

  const handleEdit = () => {
    if (id) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: {
          screen: 'DistrictLicenseForm',
          params: { id: id },
        },
      });
    }
  };

  const extractDocuments = (formData: SeedsDistrictFormData) => {
    const extractedDocs: Record<string, Document | Document[]> = {};

    const traverse = (obj: any, parentKey = '') => {
      Object.keys(obj).forEach((key) => {
        const value = obj[key];
        const currentKey = parentKey ? `${parentKey}.${key}` : key;

        if (Array.isArray(value)) {
          if (value.length > 0 && value[0] instanceof Object && 'url' in value[0]) {
            extractedDocs[currentKey] = value as Document[];
          } else {
            value.forEach((item, index) => {
              if (typeof item === 'object' && item !== null) {
                traverse(item, `${currentKey}[${index}]`);
              }
            });
          }
        } else if (typeof value === 'object' && value !== null) {
          if ('url' in value) {
            extractedDocs[currentKey] = value as Document;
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

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
      
        if (id) {
          const result = await getDistrictSeedLicense(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
            const document = result.formData?.requiredDocuments.uploadSignedFormA;
            if (document?.length > 0) {
              const response = await getPDF(document[0].url);
              if (response) {
                setPdfBase64(`data:${response.contentType};base64,${response.base64}`);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        if (isMounted) {
         console.log("sadf")
        }
      }
    };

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
    navigation.navigate('FormAScreen', { base64: pdfBase64, fileName:name });
  };
  return (
    <>
       <OLMSLogoHeader isGradient={true}>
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
            <Text style={styles.formAText}>Form A preview</Text>
          </View>
          <TouchableOpacity style={styles.upload_documents} onPress={() => handleFormA('Form-A')}>
            <Text style={styles.upload_text}>View signed Form-A document</Text>
            <TouchableOpacity onPress={() => handleFormA('Form-A')}>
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
              {application.formData?.postalAddress && (
                <RenderDetailsSection
                  data={application.formData.postalAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Permanent Address</Text>
            <View style={styles.dataBox}>
              {application.formData?.permanentAddress && (
                <RenderDetailsSection
                  data={application.formData.permanentAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Firm Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.firmDetails && (
                <RenderDetailsSection
                  data={application.formData.firmDetails as unknown as Record<string, unknown>}
                  mapping={FirmDeatils}
                  fieldOrder={firmDetailsFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Place of Sale Address</Text>
            <View style={styles.dataBox}>
              {application.formData?.saleAddress && (
                <RenderDetailsSection
                  data={application.formData.saleAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Storage Addresses</Text>
            <View style={styles.dataBox}>
              {application.formData?.storageAddresses && (
                <RenderDetailsSection
                  data={application.formData.storageAddresses as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                  sectionTitle="Storage Address"
                />
              )}
            </View>
            <Text style={styles.title}>Convicted Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.convictedDetails && (
                <RenderDetailsSection
                  data={application.formData.convictedDetails as unknown as Record<string, unknown>}
                  mapping={ConvictedDetails}
                  fieldOrder={convictedDetailsFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Responsible Persons</Text>
            <View style={styles.dataBox}>
              {application.formData?.responsiblePersons && (
                <RenderDetailsSection
                  data={
                    application.formData.responsiblePersons as unknown as Record<string, unknown>
                  }
                  mapping={responsiblePersons}
                  fieldOrder={personFieldOrder}
                  sectionTitle="Responsible Person"
                />
              )}
            </View>
            <Text style={styles.title}>Source Certificate Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.sourceCertificateDetails && (
                <RenderDetailsSection
                  data={
                    application.formData.sourceCertificateDetails as unknown as Record<
                      string,
                      unknown
                    >
                  }
                  mapping={sourceCertificate}
                  fieldOrder={sourceCertificateFieldOrder}
                  sectionTitle="Source Certificate"
                />
              )}
            </View>
            <Text style={styles.title}>Challan Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.challanDetails && (
                <RenderDetailsSection
                  data={application.formData.challanDetails as unknown as Record<string, unknown>}
                  mapping={ChallanDetailsMapping}
                  fieldOrder={challanDetailsFieldOrder}
                />
              )}
            </View>
          </View>
          <DocumentsList allDocs={documents as Record<string, Document[]>} type="district" />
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
     </OLMSLogoHeader>
      
    
    </>
  );
};

const styles = StyleSheet.create({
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
  scrollView: {
    flex: 1,
    width: '100%',
  },
  pdfScrollView: {
    flexDirection: 'row',
    minWidth: Dimensions.get('window').width,
  },
  backButtonSize: {
    display: 'flex',
    justifyContent: 'flex-start',
    marginRight: Platform.OS === 'android' ? 320 : 358,
    marginTop: Platform.OS === 'android' ? -10 : -10,
  },
  backText: { marginBottom: Platform.OS === 'android' ? 0 : 20 },
  formAContainer: {
    marginLeft: Platform.OS === 'android' ? 22 : 33,
    marginTop: Platform.OS === 'android' ? 10 : 15,
  },
  formAText: {
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_normal,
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
  dataBoxValueContainer: {
    marginTop: 5,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E3E3E3',
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollableDataContainer: {
    marginTop: 20,
    height: Dimensions.get('window').height * 0.4,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#D3D3D3',
    width: 355,
    marginTop: Platform.OS === 'android' ? 30 : 30,
    marginLeft: Platform.OS === 'android' ? 35 : 40,
  },
  sectionContainer: { marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 5, color: '#222' },
  title: {
    color: theme.colors.olms_charcol,
    fontSize: theme.fontSizes.olms_normal,
    marginBottom: 15,
  },
  pdfContainer: {
    height: Dimensions.get('window').height * 0.6,
    width: '100%',
    marginTop: 10,
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f0f0f0',
  },
  button: {
    padding: 10,
    marginHorizontal: 10,
    backgroundColor: '#ddd',
    borderRadius: 5,
  },
  pageText: {
    marginHorizontal: 20,
    fontSize: 16,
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
});

export default Preview;
