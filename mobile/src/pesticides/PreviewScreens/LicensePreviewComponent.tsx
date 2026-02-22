import { Image, InteractionManager, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import image from '../../shared/assets/gradient-header.png';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import { FormPdfWithData, PesticidesFormPdfWithData } from '../../../shared/interfaces/additionalInterfaces/formPdfWithData.interface';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { LicenceStackParamList, RootStackParamList, UserTabsParamList } from '../../routes/RootStackParam';
import { useEffect, useState } from 'react';
import DocumentsList from '../../seeds/components/DocumentList';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { liencePreviewConfig } from './LicensePreviewConfig';
import { StackNavigationProp } from '@react-navigation/stack';
import { getLicense } from '../../Preview/LicensePreview';
import axiosInstance from '../../shared/utilities/axios-interceptor';
import { PesticideCoMarketingFormData } from '../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticidesManufactureFirmDetails } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesManfactureFirmDetails.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { BASE_URL } from '@env';
import { SeedsStateNonNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
const LicensePreviewComponent = () => {
    type PreviewScreens = {
        [K in keyof LicenceStackParamList]: LicenceStackParamList[K] extends { type: keyof typeof liencePreviewConfig }
        ? K
        : never;
    }[keyof LicenceStackParamList];

    const route = useRoute<RouteProp<LicenceStackParamList, PreviewScreens>>();
    const { id, type, referenceID, title } = route.params as { id: string; type: keyof typeof liencePreviewConfig; referenceID: string; title: string };
    console.log('type', type);
    console.log('id', id);
    // console.log('referenceID', referenceID);
    // console.log('title', title);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const config = liencePreviewConfig[type];
    const [formData, setFormData] = useState<FormPdfWithData | PesticidesFormPdfWithData | null>(null);
    const [application, setApplication] = useState<{ formData?: any; referenceNo?: string }>({});
    const [snap, setSnap] = useState<string>();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const [pdfBase64, setPdfBase64] = useState<string | null>(null);
    const [ModalVisible, setModalVisible] = useState(false);
    const handleEdit = () => {
        navigation.goBack();
    };

    // const fetchData = async () => {
    //     showLoading();
    //     try {
    //         if (id) {
    //             const response = await config.fetchForm(id);
    //             console.log('response', response);
    //             const form: FormPdfWithData  = 'formName' in response ? response : (response.data as FormPdfWithData);
    //             console.log('form', form.formName);
    //             setFormData(form);
    //             setApplication(form);
    //         }
    //     } catch (err) {
    //         console.error(err);
    //     } finally {
    //         hideLoading();
    //     }
    // };
const fetchData = async () => {
    showLoading();
    try {
        // Step 1: Attempt to fetch license details
        let pdfurl: string | undefined;
       if(type === "CoMarketingPreviewScreenLC" || type ==="MarketedbyothersPreviewScreenLC" || type ==="OwnOtherWithInApPreviewScreenLC" || type ==="OwnWithInApPreviewScreenLC"){
            const licenseResponse = await getLicense(id);
            const licenseData = licenseResponse?.licenseData?.pdfs as PesticideCoMarketingFormData;
            console.log("license marketing oco", JSON.stringify(licenseData, null, 2));
            
            // Convert array of PDFs to FormPdfWithData format for rendering
            const pdfsArray = licenseData.map(pdf => ({
                formName: pdf.name,
                base64: null, // Will fetch base64 for each PDF
                url: pdf.url
            }));
            
            // Fetch base64 for each PDF
            const pdfsWithBase64 = await Promise.all(
                pdfsArray.map(async (pdf) => {
                    try {
                        const pdfResponse = await axiosInstance.get(`${BASE_URL}/files/${pdf.url}`);
                        return {
                            ...pdf,
                            base64: pdfResponse.data?.base64
                        };
                    } catch (error) {
                        console.error(`Error fetching PDF ${pdf.formName}:`, error);
                        return pdf; // Return pdf without base64 if fetch fails
                    }
                })
            );
            
            setFormData({ pdfs: pdfsWithBase64 } as PesticidesFormPdfWithData);
        }
        else{
        try {
            const licenseResponse = await getLicense(id);
            const licenseData = licenseResponse?.licenseData?.licenseDoc as SeedsStateNonNotifiedFormData;
            pdfurl = licenseData?.url;
        } catch (licenseError) {
            console.error('Error fetching license:', licenseError);
            // Continue with the rest of the logic if license fetch fails
        }

        // Step 2: Check if licenseDoc.url exists and fetch PDF if available
        if (pdfurl) {
            const pdfResponse = await axiosInstance.get(`${BASE_URL}/files/${pdfurl}`, {
                // responseType: 'arraybuffer', // To handle binary data
            });
            console.log('pdfresponse by url', pdfResponse.data);
            setPdfBase64(pdfResponse.data?.base64);
            return;
        }
    }
        
        if (id) {
            const response = await config.fetchForm(id);

            // Case 1: Response is just a base64 string
            if (typeof response === 'string') {
                setPdfBase64(response);
                return;
            }

            // Case 2: Response is an object with form data
            const form: FormPdfWithData = 'formName' in response ? response : (response.data as FormPdfWithData);
            console.log('form', form.formName);
            setFormData(form);
            setApplication(form);
        }
    } catch (err) {
        console.error(err);
    } finally {
        hideLoading();
    }
};

    useEffect(() => {
        const task = InteractionManager.runAfterInteractions(() => {
            fetchData();
        });
        return () => task.cancel();
    }, []);

    if (pdfBase64) {
        return (
            <>
                <Image source={image} />
                <OLMSButton
                    title={'Go Back'}
                    onPress={handleEdit}
                    buttonSizeStyle={styles.editButtonContainer}
                    linearColors={['#fff', '#fff']}
                    buttonStyle={styles.editText}
                    isPrev={true}
                />
                <View style={styles.horizontalLine} />
                <ScrollView keyboardShouldPersistTaps="handled">
                    <View style={styles.listContainer}>
                        <PreviewCheck
                            text="View Document"
                            pdfBase64Input={pdfBase64}
                            fileName="Document"
                        />
                    </View>
                </ScrollView>
            </>
        );
    }
    const fetchSnapData = async () => {
        showLoading();
        try {
            if (id) {
                const snapShot = await config.fetchSnapshot(id);
                // console.log('snapShot', snapShot);
                setSnap(snapShot.toString());
            }
        } catch (e) {
            console.error(e);
        } finally {
            hideLoading();
        }
    };
 
    const documents = application?.formData ? config.extractDocuments(application.formData) : {};
 
    const handlePress1 = () => {
        fetchSnapData();
    };
 
    const handleCloseModal = () => {
        setModalVisible(false);
    };

    return (
        <>
            <Image source={image} />
            {/* <View style={styles.buttonContainer}> */}
            <OLMSButton
                title={'Go Back'}
                onPress={handleEdit}
                buttonSizeStyle={styles.editButtonContainer}
                linearColors={['#fff', '#fff']}
                buttonStyle={styles.editText}
                isPrev={true}
            />
            {/* <OLMSButton
          title="Next"
          onPress={handleFinish}
          buttonSizeStyle={styles.finishButtonContainer}
          buttonStyle={styles.finishText}
        /> */}
            {/* </View> */}
            <View style={styles.horizontalLine} />
            <ScrollView keyboardShouldPersistTaps="handled">
                <View style={styles.listContainer}>
                    {Array.isArray((formData as PesticidesFormPdfWithData)?.pdfs) &&
                        (formData as PesticidesFormPdfWithData)?.pdfs.length > 0 ? (
                        (formData as PesticidesFormPdfWithData).pdfs.map((pdf, index) => (
                            <PreviewCheck
                                key={index}
                                text={`View ${pdf.formName}`}
                                pdfBase64Input={pdf.base64}
                                fileName={pdf.formName}
                            />
                        ))
                    ) : (
                        <PreviewCheck
                            text={`View ${(formData as FormPdfWithData)?.formName}`}
                            pdfBase64Input={(formData as FormPdfWithData)?.base64}
                            fileName={(formData as FormPdfWithData)?.formName || ''}
                        />
                    )}
                    <PreviewCheck
                        text={`View Snapshot`}
                        onPress={handlePress1}
                        pdfBase64Input={snap}
                        fileName={'Snapshot'}
                    />
                </View>
 
                <Text style={styles.title}>List of submitted documents</Text>
                <DocumentsList allDocs={documents} type='formulation' />
            </ScrollView>
        </>
    )
};
const styles = StyleSheet.create({
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        gap: 220,
        marginTop: 10,
    },
    editButtonContainer: {
        width: Platform.OS === 'android' ? 115 : 155,
        marginRight: 220,
        marginTop: 10,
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

export default LicensePreviewComponent;


