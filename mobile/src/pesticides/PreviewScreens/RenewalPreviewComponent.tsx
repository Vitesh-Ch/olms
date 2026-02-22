import { Image, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import image from '../../shared/assets/gradient-header.png';
import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { LicenceStackParamList, RootStackParamList } from "../../routes/RootStackParam";
import { theme } from "../../theme/core";
import DocumentsList from "../../seeds/components/DocumentList";
import OLMSPreviewCheck from "../../shared/components/OLMSPreviewCheck";
import { BASE_URL } from "@env";
import { useState } from "react";
import axiosInstance from "../../shared/utilities/axios-interceptor";
import OLMSButton from "../../shared/components/OLMSButton";
import VerificationModal from "../../shared/modal/VerificationModal";
import OLMSButtonField from "../../shared/components/OLMSButtonField";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { StackNavigationProp } from "@react-navigation/stack";

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'MyLicense'>,
  StackNavigationProp<RootStackParamList>
>;


const RenewalPreviewComponent = () => {


  const route = useRoute<RouteProp<LicenceStackParamList, 'RenewalPreviewScreen'>>();
  const { docs } = route?.params ?? {};
  const { mobile, referenceNo, id } = route?.params;

  console.log("mob , ref , app ", mobile, referenceNo)
  const documentUrl = Array.isArray(docs?.applicationInFormC) && docs.applicationInFormC.length > 0 
    ? docs.applicationInFormC[0]?.url 
    : Array.isArray(docs?.uploadFormAWithSignature) && docs.uploadFormAWithSignature.length > 0 
      ? docs.uploadFormAWithSignature[0]?.url 
      : null;

  const [data, setData] = useState<string | null>(null);
  const [verificationModalVisible, setVerificationModalVisible] = useState(false);
  // console.log("documents :" , docs)
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const handlePreview = async (url: string | null) => {
    if (!url) {
      console.warn("Document URL is null or undefined.");
      return;
    }
    try {
      console.log("API call initiated with URL:", url);
      const data = await fetchPdf(url);
      console.log("type :", typeof data)
      setData(data.base64);
      console.log(' data has been set:', data.base64);
    } catch (error) {
      console.error("Error fetching preview data:", error);
      setData(null);
    }
  }

  const fetchPdf = async (endpoint: string) => {


    const url = `${BASE_URL}/files/${endpoint}`
    console.log("request stated :")
    const response = await axiosInstance.get(url);
    // console.log("data : ", response.data);
    return response.data;
  }
  const handleSubmit = () => {
    setVerificationModalVisible(true);
  };

  const handleModalClose = () => {
    navigation.navigate('UserTabs', {
      screen: 'Licence'
    })
    setVerificationModalVisible(false);

  };

  return (
    <>
      <Image source={image} />
      <View style={{ alignSelf: 'flex-end', marginRight: 14, }}>


        <OLMSButton
          title="Submit"
          onPress={handleSubmit}
          buttonSizeStyle={{ paddingHorizontal: 26, marginTop: 10 }}
          buttonStyle={{}}
        />
      </View>
      <View style={styles.horizontalLine} />
      <View style={{ paddingHorizontal: 20, alignSelf: 'flex-start' }}>
        <OLMSButtonField
          title={'Back'}
          onPress={() => navigation.goBack()}
        />
      </View>
      <View style={styles.check}>
        <OLMSPreviewCheck
          text={'From-C preview'}
          onPress={() => {
            console.log("onPress triggered");
            console.log("Document URL:", documentUrl);
            handlePreview(documentUrl);
          }}
          fileName="PreviewDocument"
          pdfBase64Input={data ?? ''}
        />
      </View>
      {/* <PreviewCheck
              text={`Form-C preview`}
              pdfBase64Input={}
              fileName={(formData as FormPdfWithData)?.formName || ''}
            /> */}
      <Text style={styles.title}>List of submitted documents</Text>
      <ScrollView>
        <View style={{paddingHorizontal:10}}>
        <DocumentsList allDocs={docs ?? {}} type='formulation' />
        </View>
        {verificationModalVisible && (
          <VerificationModal

            visible={verificationModalVisible}
            mobileNumber={mobile}
            applicationId={id ?? ''}
            onClose={() => setVerificationModalVisible(false)}
            onCloseNavigation={handleModalClose}
            isAmendment={false}
            referenceNo={referenceNo}
          />
        )}
      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  check: {
    paddingHorizontal: 14,

  },
  horizontalLine: {

    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '100%',
    marginTop: Platform.OS === 'android' ? 10 : 5,
    marginBottom: Platform.OS === 'android' ? 20 : 5,
  },
  title: {
    color: theme.colors.olms_charcol,
    fontSize: theme.fontSizes.olms_normal,
    paddingHorizontal: 20,
  },
})
export default RenewalPreviewComponent;