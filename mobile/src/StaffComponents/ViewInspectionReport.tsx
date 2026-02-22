import React, { useEffect, useState } from 'react';
import {
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
} from 'react-native';
import { Dimensions } from 'react-native';
import RNFS from 'react-native-fs';
import { theme } from '../theme/core';
import { SeasonalInspection } from '../../shared/interfaces/seasonal/seasonalInspection.interface';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { useSeasonalInspections } from '../composable/seasonalInspection';
import { showErrorToast } from '../shared/utilities/toasts';
import { Document } from '../../shared/interfaces/document/document.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { usePreview } from '../composable/Pdf';
import { FertilizersSeasonalInspectionReport } from '../../shared/interfaces/fertilizers/reports/fertilizersSeasonalInspection.interface';
import { WholesaleRetailSeasonalInspectionReport, DiversionDetails, DetentionSeizureDiversionDetails, OtherContraventions, WhetherLicenseDetails } from '../../shared/interfaces/fertilizers/reports/wholesaleRetailSeasonalInspection.interface';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../routes/StaffStackParam';
import { MenuProvider } from 'react-native-popup-menu';
import OLMSLogoHeader from '../shared/components/OLMSLogoHeader';
import PreviewCheck from '../shared/components/OLMSPreviewCheck';

type ViewInspectionReportRouteProp = RouteProp<StaffStackParamList, 'ViewInspectionReport'>;
type ViewInspectionReportNavigationProp = StackNavigationProp<StaffStackParamList, 'ViewInspectionReport'>;

function ViewInspectionReport() {
    const route = useRoute<ViewInspectionReportRouteProp>();
    const navigation = useNavigation<ViewInspectionReportNavigationProp>();
    const { id, department, isAddMoreDisabled, licenseNumber } = route.params;
    const [pdfBase64, setPdfBase64] = useState<string | null>(null);
    const [seasonalInspection, setSeasonalInspection] = useState<SeasonalInspection | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [openAccordion, setOpenAccordion] = useState<string>('');
    const [documentPdfBase64, setDocumentPdfBase64] = useState<Record<string, string[]>>({});

    const { showLoading, hideLoading } = useLoadingSpinner();
    const {
        getSeasonalInspectionPdfById,
        fetchFertilizersSeasonalDocsWithInspectionData,
    } = useSeasonalInspections();
    const { getPDF } = usePreview();

    useEffect(() => {
        handleViewInspectionPdf(id);
        if (department === 'fertilizers' && isAddMoreDisabled) {
            handleFertilizersInspection();
        }
    }, [id, department, isAddMoreDisabled])

    const handleViewInspectionPdf = async (id: string) => {
        try {
            showLoading();
            const response = await getSeasonalInspectionPdfById(id);
            console.log('PDF response received:', response ? 'Yes' : 'No');
            if (response?.base64String) {
                await savePdfToFile(response.base64String);
                console.log('PDF base64 set successfully');
            } else {
                console.log('No base64String in response');
            }
        } catch (error: unknown) {
            const errMsg = error instanceof Error ? error.message : 'Error fetching the PDF';
            console.error('Error fetching PDF:', errMsg);
            showErrorToast(`Error: ${errMsg}`);
        } finally {
            hideLoading();
        }
    };

    const savePdfToFile = async (pdfData: string | Uint8Array) => {
        try {
            let cleanBase64: string;

            if (typeof pdfData === 'string') {
                cleanBase64 = pdfData.replace(/^data:application\/pdf;base64,/, '');
            } else if (pdfData instanceof Uint8Array) {
                const binaryString = Array.from(pdfData, (byte) => String.fromCharCode(byte)).join('');
                cleanBase64 = btoa(binaryString);
            } else {
                throw new Error('Invalid PDF data type. Expected string or Uint8Array.');
            }

            // Create a unique filename to avoid conflicts
            const timestamp = Date.now();
            const uniqueFileName = `${timestamp}`;
            const path = `${RNFS.CachesDirectoryPath}${uniqueFileName}`;

            await RNFS.writeFile(path, cleanBase64, 'base64');

            // Verify file exists
            const exists = await RNFS.exists(path);
            if (exists) {
                setPdfBase64(`${cleanBase64}`);
            } else {
                throw new Error('Failed to save PDF file');
            }
        } catch (error: unknown) {
            console.error('Error saving PDF file:', error);
            showErrorToast(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleFertilizersInspection = async () => {
        try {
            showLoading();
            if (id) {
                const response = await fetchFertilizersSeasonalDocsWithInspectionData(id);
                if (response) {
                    setSeasonalInspection(response.inspection);
                    setDocuments(response.docs);
                    await fetchDocumentUrls(response.docs);
                }
            }
        } catch (error: unknown) {
            const errMsg = error instanceof Error ? error.message : 'Error fetching the Inspection';
            console.error('Error fetching fertilizers inspection:', errMsg);
            showErrorToast(`Error: ${errMsg}`);
        } finally {
            hideLoading();
        }
    };

    const fetchDocumentUrls = async (docs: Document[]) => {
        const base64Map: Record<string, string[]> = {};

        for (const doc of docs) {
            if (!doc.label || !doc.url) continue;

            if (!base64Map[doc.label]) {
                base64Map[doc.label] = [];
            }

            try {
                const response = await getPDF(doc.url);
                if (response?.base64) {
                    const base64String = `${response.base64}`;
                    // const base64String = `data:${response.contentType};base64,${response.base64}`;
                    base64Map[doc.label].push(base64String);
                }
            } catch (error) {
                console.error(`Error fetching PDF for ${doc.label}:`, error);
            }
        }

        setDocumentPdfBase64(base64Map);
    };

    const groupedDocs = documents.reduce((acc: Record<string, Document[]>, doc) => {
        if (!doc.label) return acc;
        if (!acc[doc.label]) acc[doc.label] = [];
        acc[doc.label].push(doc);
        return acc;
    }, {});

    const formatBooleanValue = (value: boolean | 'NA' | undefined): string => {
        if (value === undefined) return 'N/A';
        if (value === 'NA') return 'Not Applicable';
        return value ? 'Yes' : 'No';
    };

    const renderWhetherLicenseDetails = (data: WhetherLicenseDetails | undefined, label: string): React.ReactNode => {
        if (!data) return null;

        const isRequiredValue = data.isRequired;
        if (isRequiredValue === false || isRequiredValue === 'NA') {
            return (
                <View style={styles.subDetailContainer}>
                    <Text style={styles.answerHeaderText}>{label}:</Text>
                    <Text style={styles.answerText}>{formatBooleanValue(isRequiredValue)}</Text>
                </View>
            );
        }

        if (isRequiredValue === true) {
            const briefDetailsText = data.briefDetails
                ? `Yes, ${data.briefDetails}.`
                : 'Yes.';
            return (
                <View style={styles.subDetailContainer}>
                    <Text style={styles.answerHeaderText}>{label}:</Text>
                    <Text style={styles.answerText}>{briefDetailsText}</Text>
                </View>
            );
        }

        return (
            <View style={styles.subDetailContainer}>
                <Text style={styles.answerHeaderText}>{label}:</Text>
                <Text style={styles.answerText}>{formatBooleanValue(isRequiredValue)}</Text>
            </View>
        );
    };

    const renderDiversionDetails = (details: DiversionDetails[] | undefined, title: string): React.ReactNode => {
        if (!details || details.length === 0) return null;

        return (
            <View key={title} style={styles.qaContainer}>
                <Text style={styles.questionText}>{title}</Text>
                {details.map((detail, index) => (
                    <View key={index} style={styles.detailContainer}>
                        {detail.detentionSeizure && (
                            <View style={styles.subDetailContainer}>
                                <Text style={styles.answerHeaderText}>Type:</Text>
                                <Text style={styles.answerText}>{detail.detentionSeizure}</Text>
                            </View>
                        )}
                        {detail.category && (
                            <View style={styles.subDetailContainer}>
                                <Text style={styles.answerHeaderText}>Category:</Text>
                                <Text style={styles.answerText}>{detail.category}</Text>
                            </View>
                        )}
                        {detail.grade && (
                            <View style={styles.subDetailContainer}>
                                <Text style={styles.answerHeaderText}>Grade:</Text>
                                <Text style={styles.answerText}>{detail.grade}</Text>
                            </View>
                        )}
                        {detail.quantityInMTs && (
                            <View style={styles.subDetailContainer}>
                                <Text style={styles.answerHeaderText}>Quantity (MTs):</Text>
                                <Text style={styles.answerText}>{detail.quantityInMTs}</Text>
                            </View>
                        )}
                        {detail.valueInLakhs && (
                            <View style={styles.subDetailContainer}>
                                <Text style={styles.answerHeaderText}>Value (Lakhs):</Text>
                                <Text style={styles.answerText}>{detail.valueInLakhs}</Text>
                            </View>
                        )}
                        {renderWhetherLicenseDetails(detail.whetherSCNIssued, 'Whether SCN Issued')}
                        {renderWhetherLicenseDetails(detail.whether6ACaseFiled, 'Whether 6A Case Filed')}
                        {renderWhetherLicenseDetails(detail.whetherFIRCaseFiled, 'Whether FIR Case Filed')}
                        {renderWhetherLicenseDetails(detail.whetherLicenseSuspended, 'Whether License Suspended')}
                        {renderWhetherLicenseDetails(detail.whetherLicenseCancelled, 'Whether License Cancelled')}
                        {detail.remarks && (
                            <Text style={styles.answerText}>Remarks: {detail.remarks}</Text>
                        )}
                    </View>
                ))}
            </View>
        );
    };

    const renderDetentionSeizureDetails = (data: DetentionSeizureDiversionDetails | undefined, title: string): React.ReactNode => {
        if (!data || data.isRequired === false || data.isRequired === 'NA') return null;

        return (
            <View style={styles.qaContainer}>
                <Text style={styles.questionText}>{title}</Text>
                <Text style={styles.answerText}>{formatBooleanValue(data.isRequired)}</Text>
                {data.detentionSeizureDetails && data.detentionSeizureDetails.length > 0 && (
                    <View style={styles.detailsWrapper}>
                        {renderDiversionDetails(data.detentionSeizureDetails, 'Details')}
                    </View>
                )}
            </View>
        );
    };

    const renderOtherContraventions = (data: OtherContraventions | undefined, title: string): React.ReactNode => {
        if (!data || data.isOtherContraventions === false || data.isOtherContraventions === 'NA') return null;

        return (
            <View style={styles.qaContainer}>
                <Text style={styles.questionText}>{title}</Text>
                <Text style={styles.answerText}>{formatBooleanValue(data.isOtherContraventions)}</Text>
                {data.anyOtherContraventionNoticed && (
                    <Text style={styles.answerText}>Details: {data.anyOtherContraventionNoticed}</Text>
                )}
                {data.contraventionDetails && data.contraventionDetails.length > 0 && (
                    <View style={styles.detailsWrapper}>
                        {renderDiversionDetails(data.contraventionDetails, 'Contravention Details')}
                    </View>
                )}
            </View>
        );
    };

    const renderFertilizersInspectionData = (): React.ReactNode => {
        if (!seasonalInspection?.inspectionData) return null;

        const inspectionData = seasonalInspection.inspectionData as FertilizersSeasonalInspectionReport;

        return (
            <View style={styles.inspectionDataContainer}>
                <Text style={styles.sectionTitle}>Inspection Details</Text>

                {inspectionData.productionOfDenotifiedNPK && (
                    <View style={styles.qaContainer}>
                        <Text style={styles.questionText}>Production of Denotified NPK</Text>
                        <Text style={styles.answerText}>
                            {formatBooleanValue(inspectionData.productionOfDenotifiedNPK.isProductionOfDenotifiedNPK)}
                        </Text>
                        {inspectionData.productionOfDenotifiedNPK.contraventionDetails &&
                            inspectionData.productionOfDenotifiedNPK.contraventionDetails.length > 0 && (
                                <View style={styles.detailsWrapper}>
                                    {renderDiversionDetails(
                                        inspectionData.productionOfDenotifiedNPK.contraventionDetails,
                                        'Contravention Details'
                                    )}
                                </View>
                            )}
                    </View>
                )}

                {inspectionData.productionOfFertilizersNotInLicense && (
                    <View style={styles.qaContainer}>
                        <Text style={styles.questionText}>Production of Fertilizers Not in License</Text>
                        <Text style={styles.answerText}>
                            {formatBooleanValue(inspectionData.productionOfFertilizersNotInLicense.isProductionNotInLicense)}
                        </Text>
                        {inspectionData.productionOfFertilizersNotInLicense.contraventionDetails &&
                            inspectionData.productionOfFertilizersNotInLicense.contraventionDetails.length > 0 && (
                                <View style={styles.detailsWrapper}>
                                    {renderDiversionDetails(
                                        inspectionData.productionOfFertilizersNotInLicense.contraventionDetails,
                                        'Contravention Details'
                                    )}
                                </View>
                            )}
                    </View>
                )}

                {renderOtherContraventions(inspectionData.otherContraventions, 'Other Contraventions')}
            </View>
        );
    };

    const renderWholesaleRetailInspectionData = (): React.ReactNode => {
        if (!seasonalInspection?.inspectionData) return null;

        const inspectionData = seasonalInspection.inspectionData as WholesaleRetailSeasonalInspectionReport;

        return (
            <View style={styles.inspectionDataContainer}>
                <Text style={styles.sectionTitle}>Inspection Details</Text>

                {inspectionData.diversion && (
                    <View style={styles.qaContainer}>
                        <Text style={styles.questionText}>Diversion</Text>
                        <Text style={styles.answerText}>
                            {formatBooleanValue(inspectionData.diversion.isRequired)}
                        </Text>
                        {inspectionData.diversion.diversionToOtherStates &&
                            inspectionData.diversion.diversionToOtherStates.length > 0 && (
                                <View style={styles.detailsWrapper}>
                                    {renderDiversionDetails(
                                        inspectionData.diversion.diversionToOtherStates,
                                        'Diversion to Other States'
                                    )}
                                </View>
                            )}
                        {inspectionData.diversion.diversionToNonAgriculturalPurpose &&
                            inspectionData.diversion.diversionToNonAgriculturalPurpose.length > 0 && (
                                <View style={styles.detailsWrapper}>
                                    {renderDiversionDetails(
                                        inspectionData.diversion.diversionToNonAgriculturalPurpose,
                                        'Diversion to Non-Agricultural Purpose'
                                    )}
                                </View>
                            )}
                    </View>
                )}

                {renderDetentionSeizureDetails(inspectionData.excessMRPBlackMarketing, 'Excess MRP/Black Marketing')}
                {renderDetentionSeizureDetails(inspectionData.hoarding, 'Hoarding')}
                {renderDetentionSeizureDetails(inspectionData.tagging, 'Tagging')}
                {renderDetentionSeizureDetails(inspectionData.spuriousFertilizers, 'Spurious Fertilizers')}
                {renderOtherContraventions(inspectionData.otherContraventions, 'Other Contraventions')}
            </View>
        );
    };

    const renderInspectionData = (): React.ReactNode => {
        if (!seasonalInspection?.inspectionData) return null;

        // Check if it's FertilizersSeasonalInspectionReport
        const hasProductionOfDenotifiedNPK = 'productionOfDenotifiedNPK' in seasonalInspection.inspectionData;

        if (hasProductionOfDenotifiedNPK) {
            return renderFertilizersInspectionData();
        } else {
            return renderWholesaleRetailInspectionData();
        }
    };

    const handleBack = () => {
        navigation.goBack();
    };

    return (
        <MenuProvider skipInstanceCheck={true}>
            <SafeAreaView style={styles.container}>
                <OLMSLogoHeader isGradient={true}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={handleBack}
                            style={styles.backButton}
                            activeOpacity={0.7}>
                            <MaterialCommunityIcons
                                name="arrow-left"
                                size={24}
                                color={theme.colors.olms_primary_black}
                            />
                            <Text style={styles.headerTitle}>Back</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={true}
                        nestedScrollEnabled={true}>

                        {/* Main PDF View */}
                        <View style={styles.pdfContainer}>
                            {pdfBase64 ? (
                                <>
                                    <Text style={styles.sectionTitle}>Inspection Report PDF</Text>
                                    <PreviewCheck
                                        text='View Inspection Report PDF'
                                        pdfBase64Input={pdfBase64}
                                        fileName={licenseNumber ? `Inspection_Report_${licenseNumber || id}.pdf` : 'Inspection_Report.pdf'}
                                    />
                                </>
                            ) : (
                                <View style={styles.loadingContainer}>
                                    <Text style={styles.loadingText}>
                                        Loading PDF...
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Grouped Documents Accordion */}
                        {department === 'fertilizers' && Object.keys(groupedDocs).length > 0 && (
                            <View style={styles.documentsContainer}>
                                <Text style={styles.sectionTitle}>Documents</Text>
                                {Object.entries(groupedDocs).map(([label, docs], index) => {
                                    const accordionKey = `doc-${index}`;
                                    const isOpen = openAccordion === accordionKey;

                                    return (
                                        <View key={label} style={styles.accordionItem}>
                                            <TouchableOpacity
                                                style={styles.accordionHeader}
                                                onPress={() => setOpenAccordion(isOpen ? '' : accordionKey)}
                                                activeOpacity={0.7}>
                                                <Text style={styles.accordionTitle}>{label}</Text>
                                                <MaterialCommunityIcons
                                                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                                                    size={24}
                                                    color={theme.colors.olms_primary_dark_cyan}
                                                />
                                            </TouchableOpacity>
                                            {isOpen && (
                                                <View style={styles.accordionContent}>
                                                    {docs.map((doc, docIndex) => {
                                                        const pdfBase64ForDoc = documentPdfBase64[label]?.[docIndex];
                                                        if (!pdfBase64ForDoc) {
                                                            return (
                                                                <Text key={docIndex} style={styles.loadingText}>
                                                                    Loading document...
                                                                </Text>
                                                            );
                                                        }
                                                        return (
                                                            <View key={docIndex} style={styles.documentView}>
                                                                <Text style={styles.documentName}>{doc.name}</Text>
                                                                <PreviewCheck
                                                                    text={doc.label || 'View PDF'}
                                                                    pdfBase64Input={pdfBase64ForDoc}
                                                                    fileName={doc.name}
                                                                />
                                                            </View>
                                                        );
                                                    })}
                                                </View>
                                            )}
                                        </View>
                                    );
                                })}
                            </View>
                        )}

                        {/* Inspection Data */}
                        {department === 'fertilizers' && seasonalInspection && renderInspectionData()}
                    </ScrollView>
                </OLMSLogoHeader>
            </SafeAreaView>
        </MenuProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.olms_primary_white,
    },
    header: {
        paddingHorizontal: 15,
        paddingVertical: 15,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginLeft: 10,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    pdfContainer: {
        width: '100%',
        marginTop: 10,
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    pdfScrollView: {
        width: '100%',
        height: Dimensions.get('window').height * 0.6,
    },
    pdfScrollContent: {
        alignItems: 'center',
    },
    pdf: {
        width: Dimensions.get('window').width * 0.95,
        height: Dimensions.get('window').height * 0.6,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 300,
    },
    loadingText: {
        color: theme.colors.olms_primary_black,
        fontSize: 16,
        textAlign: 'center',
    },
    documentsContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        marginTop: 10,
    },
    accordionItem: {
        backgroundColor: theme.colors.olms_primary_white,
        borderRadius: 8,
        marginBottom: 10,
        overflow: 'hidden',
    },
    accordionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        backgroundColor: theme.colors.olms_off_white,
    },
    accordionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        flex: 1,
    },
    accordionContent: {
        padding: 15,
    },
    documentView: {
        marginBottom: 15,
    },
    documentName: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
        marginBottom: 10,
    },
    documentPdfScrollView: {
        width: '100%',
        height: Dimensions.get('window').height * 0.5,
    },
    documentPdfScrollContent: {
        alignItems: 'center',
    },
    documentPdf: {
        width: '100%',
        height: Dimensions.get('window').height * 0.5,
    },
    inspectionDataContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    qaContainer: {
        backgroundColor: theme.colors.olms_primary_white,
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
    },
    questionText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.olms_primary_dark_cyan,
        marginBottom: 8,
    },
    answerText: {
        flex: 1,
        fontSize: 14,
        color: theme.colors.olms_primary_black,
        marginBottom: 5,
        lineHeight: 20,
        flexWrap: 'wrap',
    },
    answerHeaderText: {
        fontSize: 14,
        fontWeight: 600,
        color: theme.colors.olms_primary_black,
        marginBottom: 5,
        marginRight: 5,
        lineHeight: 20,
        width: 120,
    },
    detailsWrapper: {
        marginTop: 10,
    },
    detailContainer: {
        marginBottom: 10,
        padding: 10,
        backgroundColor: theme.colors.olms_light_gray_3,
        borderRadius: 5,
    },
    subDetailContainer: {
        flex: 1,
        flexDirection: 'row',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    debugContainer: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 10,
        margin: 10,
        borderRadius: 5,
    },
    debugText: {
        color: theme.colors.olms_primary_white,
        fontSize: 12,
        marginBottom: 5,
    },
});

export default ViewInspectionReport;