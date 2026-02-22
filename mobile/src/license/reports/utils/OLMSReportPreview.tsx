import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Platform,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { SeedsReportsData } from '../../../../shared/interfaces/seeds/reports/SeedsReportsData';
import OLMSButton from '../../../shared/components/OLMSButton';
import ShowModal from '../../../shared/components/ShowModal';
import { downloadPDF } from '../../../shared/utilities/pdf-download';
import { theme } from '../../../theme/core';
import base64 from 'react-native-base64';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Buffer } from 'buffer';
import { PesticidesReportsData } from '../../../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';

interface ReportPreviewProps {
    data: SeedsReportsData | PesticidesReportsData;
    text?: string;
    fileName?: string;
    previewFunction: (data: SeedsReportsData | PesticidesReportsData) => Promise<Uint8Array>;
}

const ReportPreview: React.FC<ReportPreviewProps> = ({
    data,
    text = 'View Report',
    fileName = 'Report.pdf',
    previewFunction
}) => {
    const [pdfBase64, setPdfBase64] = useState<string>();
    const [isModalVisible, setIsModalVisible] = useState(false);


    // helper to turn Uint8Array into a JS string in small chunks
    const uint8ArrayToString = (bytes: Uint8Array) => {
        let result = '';
        const CHUNK_SIZE = 0x8000; // ~32 KiB
        for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
            const slice = bytes.subarray(i, i + CHUNK_SIZE);
            result += String.fromCharCode(...slice);
        }
        return result;
    };

    const handleOpen = async () => {
        if (!pdfBase64) {
            try {
                // 1) fetch the raw bytes
                const bytes = await previewFunction(data);

                // 2) check PDF header
                // console.log('PDF header bytes:', bytes.slice(0, 4));
                // should log: [37, 80, 68, 70] == "%PDF"

                // 3) build the binary string in chunks
                const binary = uint8ArrayToString(bytes);

                // 4) base64‐encode that binary string
                const b64 = base64.encode(binary);

                // 5) form the data URI
                setPdfBase64(`data:application/pdf;base64,${b64}`);
            } catch (err) {
                console.error('ReportPreview failed:', err);
                return;
            }
        }
        setIsModalVisible(true);
    };

    const handleDownload = async () => {
        if (pdfBase64) {
            await downloadPDF(pdfBase64, fileName);
        }
    };

    const handleClose = () => {
        setIsModalVisible(false);
        setPdfBase64(undefined);
    };

    return (
        <View style={styles.container}>
            <Icon
                name="chart-bar"
                size={theme.fontSizes.olms_x_large}
                color={theme.colors.olms_primary_white}
            />
            <Text style={styles.text}>{text}</Text>
            <TouchableOpacity onPress={handleOpen}>
                <Ionicons
                    name="eye-outline"
                    size={theme.fontSizes.olms_x_large}
                    color={theme.colors.olms_primary_white}
                />
            </TouchableOpacity>

            <ShowModal visible={isModalVisible} onClose={handleClose}>
                <View style={styles.pdfContainer}>
                    {pdfBase64 ? (
                        <Pdf
                            source={{ uri: pdfBase64 }}
                            style={styles.pdf}
                            trustAllCerts={false}
                        />
                    ) : (
                        <Text>Loading PDF…</Text>
                    )}
                </View>
                <View style={styles.buttonContainer}>
                    <OLMSButton
                        title="Cancel"
                        onPress={handleClose}
                        buttonSizeStyle={styles.cancelBtnSize}
                        buttonStyle={styles.cancelBtnText}
                    />
                    <OLMSButton
                        title="Download"
                        onPress={handleDownload}
                        buttonSizeStyle={styles.downloadBtnSize}
                        buttonStyle={styles.downloadBtnText}
                    />
                </View>
            </ShowModal>
        </View>
    );
};

export default ReportPreview;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.olms_primary_dark,
        borderRadius: 5,
        padding: 10,
        marginVertical: 5,
        backgroundColor: theme.colors.olms_dark_teal,
    },
    text: {
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '700',
        flex: 1,
        fontFamily: theme.fonts.olms_regular,
        letterSpacing: 0,
        textAlign: 'left',
        opacity: 1,
        marginLeft: 10,

    },
    pdfContainer: {
        height: Dimensions.get('window').height * 0.6,
        width: '100%',
        alignItems: 'center',
        marginTop: 10,
        backgroundColor: 'transparent',
    },
    pdf: {
        width: Dimensions.get('window').width * 0.8,
        height: '100%',
        backgroundColor: 'transparent',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignContent: 'center',
    },
    downloadBtnSize: {
        width: 100,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    cancelBtnSize: {
        width: 100,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        backgroundColor: theme.colors.olms_primary_white,
        borderColor: theme.colors.olms_success_green,
    },
    downloadBtnText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    cancelBtnText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_black,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
});
