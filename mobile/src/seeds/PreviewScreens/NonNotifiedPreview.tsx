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
// import base64 from 'react-native-base64';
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
  germplasmDetailsFieldOrder,
  GermplasmDetailsMapping,
  nonNotifiedVarietiesFieldOrder,
  NonNotifiedVarietiesMapping,
  personFieldOrder,
  randDPersonnalDetailsFieldOrder,
  randDPersonnalFacilitiesFieldOrder,
  RandDPersonnalFacilitiesMapping,
  RDPersonnalDetailsMapping,
  ResidentialAddressMapping,
  responsiblePersons,
  seedMultiplicationFarmFieldOrder,
  SeedMultiplicationFarmMapping,
  seedProcessingRegistrationFieldOrder,
  SeedProcessingRegistrationMapping,
  seedsTestingLaboratoriesFieldOrder,
  SeedsTestingLaboratoriesMapping,
} from '../components/LabelName';
import ConfirmationModal from '../../shared/modal/ConfirmationModal';
import OTPModal from '../../shared/modal/OTPModal';
import NumberModal from '../../shared/modal/PhoneNumberModal';
import preview from '../../shared/assets/PreviewIcon.png';
import { SeedsStateNonNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { usePreview } from '../../composable/Pdf';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';

// interface RouteParams {
//   previewData?: {
//     pdf?: string;
//     formData?: {
//       applicantDetails?: Record<string, unknown>;
//       postalAddress?: Record<string, unknown>;
//       permanentAddress?: Record<string, unknown>;
//       firmDetails?: Record<string, unknown>;
//       saleAddress?: Record<string, unknown>;
//       storageAddresses?: Record<string, unknown>[];
//       processingAddresses?: Record<string, unknown>[];
//       convictedDetails?: Record<string, unknown>;
//       responsiblePersons?: Record<string, unknown>[];
//       rdPersonalDetails?: Record<string, unknown>;
//       rdPersonalFacilities?: Record<string, unknown>;
//       rdGermplasmDetails?: Record<string, unknown>[];
//       rdSeedMultiplicationFarm?: Record<string, unknown>[];
//       growOutTestingFarmDetails?: Record<string, unknown>[];
//       researchFarm?: Record<string, unknown>[];
//       seedProcessingRegistration?: Record<string, unknown>[];
//       seedTestingLaboratories?: Record<string, unknown>[];
//       nonNotifiedVarieties?: Record<string, unknown>[];
//       nonNotifiedRequiredDocuments?: RequiredDocumentsForNonNotified;
//       challanDetails?: Record<string, unknown>;
//     };
//   };
//   id: string;
// }

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'StateNonNotifiedPreview'>,
  StackNavigationProp<RootStackParamList>
>;

const NonNotifiedPreview = () => {
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const [otpModal, setOtpModal] = useState(false);
  const [isConfirmation, setIsConfirmation] = useState(false);
  const [mobileNumber, setMobileNumber] = useState<string | null>(null);

  const [application, setApplication] = useState<SeedsStateNonNotifiedApplication>(
    {} as SeedsStateNonNotifiedApplication,
  );

  const { getStateNonNotifiedSeedLicense } = useSeeds();
  const { getPDF } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const navigation = useNavigation<HomeScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'StateNonNotifiedPreview'>>();
  const id = route.params.id as string;
  // const id = params?.id;
  // const formData = params?.previewData?.formData;
  // const number = (formData?.applicantDetails?.mobileNumber as string) || '';
  // const pdfBytes = params?.previewData?.pdf;
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);

  const handleEdit = () => {
    if (id) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: {
          screen: 'NonNotifiedLicenseForm',
          params: { id: id },
        },
      });
    }
  };

  // useEffect(() => {
  //   if (pdfBytes) {
  //     try {
  //       const base64String = base64.encode(
  //         String.fromCharCode(...(Object.values(pdfBytes) as unknown as number[])),
  //       );

  //       setPdfBase64(`data:application/pdf;base64,${base64String}`);
  //     } catch (error) {
  //       console.error('Error converting PDF bytes to Base64:', error);
  //     }
  //   }
  // }, [pdfBytes]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getStateNonNotifiedSeedLicense(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
            const document = result.formData?.nonNotifiedRequiredDocuments.uploadSignedFormA;
            if (document?.length > 0) {
              const pdfResponse = await getPDF(document[0].url);
              if (pdfResponse) {
                setPdfBase64(`data:${pdfResponse.contentType};base64,${pdfResponse.base64}`);
              }
            }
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

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, application]);

  if (!pdfBase64) {
    return <ActivityIndicator size="large" color="blue" />;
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

  const handleFormA = () => {
    navigation.navigate('FormAScreen', { base64: pdfBase64,fileName:'PDF' });
  };

  return (
    <>
      <OLMSLogoHeader isGradient={true}>
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={'Prev'}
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

      <ScrollView
        style={styles.scrollViewContainer}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollViewContent}>
        <View>
          <View style={styles.formAContainer}>
            <Text style={styles.formAText}>Form A preview</Text>
          </View>

          <TouchableOpacity style={styles.upload_documents} onPress={handleFormA}>
            <Text style={styles.upload_text}>View the Form-A Document</Text>
            <TouchableOpacity onPress={handleFormA}>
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
                  data={application.formData?.postalAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Permanent Address</Text>
            <View style={styles.dataBox}>
              {application.formData?.permanentAddress && (
                <RenderDetailsSection
                  data={
                    application.formData?.permanentAddress as unknown as Record<string, unknown>
                  }
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Firm Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.firmDetails && (
                <RenderDetailsSection
                  data={application.formData?.firmDetails as unknown as Record<string, unknown>}
                  mapping={FirmDeatils}
                  fieldOrder={firmDetailsFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Place of Sale Address</Text>
            <View style={styles.dataBox}>
              {application.formData?.saleAddress && (
                <RenderDetailsSection
                  data={application.formData?.saleAddress as unknown as Record<string, unknown>}
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>Storage Addresses</Text>
            <View style={styles.dataBox}>
              {application.formData?.storageAddresses && (
                <RenderDetailsSection
                  data={
                    application.formData?.storageAddresses as unknown as Record<string, unknown>
                  }
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                  sectionTitle="Storage Address"
                />
              )}
            </View>
            <Text style={styles.title}>Processing Addresses Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.processingAddresses && (
                <RenderDetailsSection
                  data={
                    application.formData?.processingAddresses as unknown as Record<string, unknown>
                  }
                  mapping={ResidentialAddressMapping}
                  fieldOrder={addressFieldOrder}
                  sectionTitle="Processing Address"
                />
              )}
            </View>
            <Text style={styles.title}>Convicted Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.convictedDetails && (
                <RenderDetailsSection
                  data={
                    application.formData?.convictedDetails as unknown as Record<string, unknown>
                  }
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
                    application.formData?.responsiblePersons as unknown as Record<string, unknown>
                  }
                  mapping={responsiblePersons}
                  fieldOrder={personFieldOrder}
                  sectionTitle="Responsible Person"
                />
              )}
            </View>
            <Text style={styles.title}>RD Personal Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.rdPersonalDetails && (
                <RenderDetailsSection
                  data={
                    application.formData?.rdPersonalDetails as unknown as Record<string, unknown>
                  }
                  mapping={RDPersonnalDetailsMapping}
                  fieldOrder={randDPersonnalDetailsFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>RD Personal Facilities Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.rdPersonalFacilities && (
                <RenderDetailsSection
                  data={
                    application.formData?.rdPersonalFacilities as unknown as Record<string, unknown>
                  }
                  mapping={RandDPersonnalFacilitiesMapping}
                  fieldOrder={randDPersonnalFacilitiesFieldOrder}
                />
              )}
            </View>
            <Text style={styles.title}>RD Germplasm Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.rdGermplasmDetails && (
                <RenderDetailsSection
                  data={
                    application.formData?.rdGermplasmDetails as unknown as Record<string, unknown>
                  }
                  mapping={GermplasmDetailsMapping}
                  fieldOrder={germplasmDetailsFieldOrder}
                  sectionTitle="RD Germplasm"
                />
              )}
            </View>
            <Text style={styles.title}>RD SeedMultiplicationFarm Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.rdSeedMultiplicationFarm && (
                <RenderDetailsSection
                  data={
                    application.formData?.rdSeedMultiplicationFarm as unknown as Record<
                      string,
                      unknown
                    >
                  }
                  mapping={SeedMultiplicationFarmMapping}
                  fieldOrder={seedMultiplicationFarmFieldOrder}
                  sectionTitle="RD SeedMultiplicationFarm"
                />
              )}
            </View>
            <Text style={styles.title}>GrowOut Testing Farm Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.growOutTestingFarmDetails && (
                <RenderDetailsSection
                  data={
                    application.formData?.growOutTestingFarmDetails as unknown as Record<
                      string,
                      unknown
                    >
                  }
                  mapping={SeedMultiplicationFarmMapping}
                  fieldOrder={seedMultiplicationFarmFieldOrder}
                  sectionTitle="GrowOut Testing Farm"
                />
              )}
            </View>
            <Text style={styles.title}>Research Form Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.researchFarm && (
                <RenderDetailsSection
                  data={application.formData?.researchFarm as unknown as Record<string, unknown>}
                  mapping={SeedMultiplicationFarmMapping}
                  fieldOrder={seedMultiplicationFarmFieldOrder}
                  sectionTitle="Research Form"
                />
              )}
            </View>
            <Text style={styles.title}>Seed Processing Registration Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.seedProcessingRegistration && (
                <RenderDetailsSection
                  data={application.formData?.researchFarm as unknown as Record<string, unknown>}
                  mapping={SeedProcessingRegistrationMapping}
                  fieldOrder={seedProcessingRegistrationFieldOrder}
                  sectionTitle="Seed Processing Registration"
                />
              )}
            </View>
            <Text style={styles.title}>Seed Testing Laboratories Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.seedTestingLaboratories && (
                <RenderDetailsSection
                  data={
                    application.formData?.seedTestingLaboratories as unknown as Record<
                      string,
                      unknown
                    >
                  }
                  mapping={SeedsTestingLaboratoriesMapping}
                  fieldOrder={seedsTestingLaboratoriesFieldOrder}
                  sectionTitle="Seed Testing Laboratories"
                />
              )}
            </View>
            <Text style={styles.title}>NonNotified Varieties Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.nonNotifiedVarieties && (
                <RenderDetailsSection
                  data={
                    application.formData?.nonNotifiedVarieties as unknown as Record<string, unknown>
                  }
                  mapping={NonNotifiedVarietiesMapping}
                  fieldOrder={nonNotifiedVarietiesFieldOrder}
                  sectionTitle="NonNotified Varieties"
                />
              )}
            </View>
            <Text style={styles.title}>Challana Details</Text>
            <View style={styles.dataBox}>
              {application.formData?.challanDetails && (
                <RenderDetailsSection
                  data={application.formData?.challanDetails as unknown as Record<string, unknown>}
                  mapping={ChallanDetailsMapping}
                  fieldOrder={challanDetailsFieldOrder}
                />
              )}
            </View>
          </View>
          {/* <DocumentsList
            type="stateNotified"
            challanDoc={application.formData?.challanDetails?.uploadChallanFile}
            requiredDocuments={
              application.formData?.nonNotifiedRequiredDocuments ??
              ({} as RequiredDocumentsForNonNotified)
            }
          /> */}
        </View>
      </ScrollView>
      <NumberModal
        onClose={handleCloseSeedModal}
        onGetOtp={handleOpenOtpModal}
        seedModalVisible={seedModalVisible}
        mobileNumber={application.formData?.applicantDetails?.mobileNumber}
        applicationId={id}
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
          id={id}
        />
      )}
      </OLMSLogoHeader>
    </>
  );
};

const styles = StyleSheet.create({
  scrollViewContainer: {
    flexGrow: 1,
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
  pdfContainer: {
    height: Dimensions.get('window').height * 0.6,
    width:
      Platform.OS === 'ios'
        ? Dimensions.get('window').width * 0.9
        : Dimensions.get('window').width * 0.93,
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: 'transparent',
    marginLeft: Platform.OS === 'android' ? 10 : 15,
  },
  pdfScrollView: {
    flexDirection: 'column',
  },
  pdf: {
    width: Dimensions.get('window').width,
    height: '100%',
    backgroundColor: 'transparent',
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
  scrollViewContent: {
    paddingBottom: 20,
  },
  title: {
    color: theme.colors.olms_charcol,
    fontSize: theme.fontSizes.olms_normal,
    marginBottom: 15,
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

export default NonNotifiedPreview;
