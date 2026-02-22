import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { CompositeNavigationProp, useNavigation, useIsFocused, useFocusEffect } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ApplicationFormSearchParams } from "../../../../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { Form } from "../../../../../shared/interfaces/license/myLicense.interface";
import { SeedsReportsApplication } from "../../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface";
import { Department } from "../../../../../shared/utilities/enum/department";
import { FormStatus } from "../../../../../shared/utilities/enum/formStatus";
import { Type } from "../../../../../shared/utilities/enum/type";
import { useReports } from "../../../../composable/reports";
import { LicenceStackParamList, RootStackParamList } from "../../../../routes/RootStackParam";
import { formStyles } from "../../../../seeds/steps/formstyles";
import OLMSButton from "../../../../shared/components/OLMSButton";
import { useLoadingSpinner } from "../../../../shared/components/OLMSLoading";
import OLMSReportItem from "../../../../shared/components/OLMSReportItem";
import { UserResponse } from "../../../../shared/interfaces/user-response.interface";
import { useKeychain } from "../../../../shared/utilities/async-storage";
import { theme } from "../../../../theme/core";
import { SeedsReportType } from "../../../../../shared/interfaces/seeds/reports/SeedsReportsData";
import { ScrollView } from "react-native-gesture-handler";
import { usePreview } from "../../../../composable/Pdf";
import ReportPreview from "../../utils/OLMSReportPreview";
import { seasonData } from '../../utils/ReportsConstants';
import React from "react";


interface MarketPlanReportProps {
    license: Form;
}

type ReportsScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'Reports'>,
    StackNavigationProp<RootStackParamList>
>;

const MarketPlan: React.FC<MarketPlanReportProps> = ({ license }) => {
    const [reports, setReports] = useState<SeedsReportsApplication[]>([]);
    const [refreshReports, setRefreshReports] = useState(false);
    const { getSeedReports, createSeedReport } = useReports();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { getItem } = useKeychain();
    const { UploadDocumentPreview } = usePreview();
    const id = license.id;

    const navigation = useNavigation<ReportsScreenNavigationProp>();

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                showLoading();
                if (license?.id) {
                    if (license.department === Department.SEEDS) {
                        const result = await getSeedReports(SeedsReportType.MARKET_PLAN, id);
                        if (isMounted && JSON.stringify(reports) !== JSON.stringify(result)) {
                            setReports(result);
                        }
                    }
                }
            } catch (error) {
                console.error('Errorrrrr:', error);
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
    }, [license, refreshReports]);

    const loadReports = async () => {
        try {
            showLoading();
            const result = await getSeedReports(SeedsReportType.MARKET_PLAN, id);
            setReports(result);
        } catch (err) {
            console.error('Error fetching reports:', err);
        } finally {
            hideLoading();
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            loadReports();
        }, [])
    );

    const addNewReport = async () => {
        try {
            showLoading();
            const rawUserId = (await getItem('responseData')) as UserResponse;
            const data: ApplicationFormSearchParams = {
                department: license.department,
                level: license.level,
                category: license.category,
                type: Type.REPORTS,
                applicantId: rawUserId.userId,
                licenseId: license.id,
                reportType: SeedsReportType.MARKET_PLAN,
                subCategory: license.subCategory,
            };
            const result = await createSeedReport(data);
            if (result.id) {
                setRefreshReports((prev) => !prev);
                navigation.navigate('UserTabs', {
                    screen: 'Licence',
                    params: {
                        screen: 'AddSeedMarketPlanReport',
                        params: {
                            license: license,
                            id: result?.id,
                        },
                    },
                });
            }
        } catch (error) {
            console.error('Errorrrrr:', error);
        } finally {
            hideLoading();
        }
    };

    const updateSeedReportData = (id: string) => {
        navigation.navigate('UserTabs', {
            screen: 'Licence',
            params: {
                screen: 'AddSeedMarketPlanReport',
                params: {
                    id: id,
                    license: license,
                },
            },
        });
    };


    const resumeReports = reports.filter(
        r => r.status === FormStatus.IN_PROGRESS && r.reportsData?.reportType === SeedsReportType.MARKET_PLAN
    );

    const submittedReports = reports.filter(
        r => r.status === FormStatus.APPROVED && r.reportsData?.reportType === SeedsReportType.MARKET_PLAN
    );

    // const today = new Date();
    // const currentMonth = today.getMonth();
    // const currentYear = today.getFullYear();

    // const isApril = currentMonth === 3;

    // const aprilReportExists =
    //     resumeReports.some((report) => {
    //         const createdDate = new Date(report.createdTimeStamp);
    //         return createdDate.getMonth() === 3 && createdDate.getFullYear() === currentYear;
    //     }) ||
    //     submittedReports.some((report) => {
    //         const createdDate = new Date(report.createdTimeStamp);
    //         return createdDate.getMonth() === 3 && createdDate.getFullYear() === currentYear;
    //     });

    // const isDisabled = !isApril || aprilReportExists;

    const today = new Date();
    const currentDateString = today.toDateString(); // Get today's date as a string

    // Check if a report was created today
    const reportCreatedToday = reports.some((report) => {
        const createdDate = new Date(report.createdTimeStamp);
        return createdDate.toDateString() === currentDateString; // Compare dates as strings
    });

    // Disable the button if a report was created today
    const isDisabled = reportCreatedToday;
    const getSeasonName = (season?: string) => {
        if (!season) return '';
        const found = seasonData.find(s => s.value === season);
        return found ? found.label : season;
    };

    return (
        <ScrollView>
            <View>
                <Text style={styles.helpText}>
                    The Marketng plan is to be submited in the month of April every year and marketng plan should be in consonance with the producton programme of the previous year.</Text>
                <View style={styles.buttonContainer}>
                    <OLMSButton
                        title="+ New Report"
                        onPress={addNewReport}
                        buttonSizeStyle={formStyles.nextButtonSize}
                        disabled={isDisabled}
                        buttonStyle={formStyles.PreviewButton}
                    />
                </View>
                <Text style={styles.title}>Resume Reports</Text>
                {resumeReports.length === 0 ? (
                    <Text style={styles.helpText}>No reports found</Text>
                ) : (
                    resumeReports.map((report) => {
                        const seasonLabel = getSeasonName(report.reportsData?.season);
                        const year = report.reportsData?.year ?? '';
                        return (
                            <View key={report.id}>
                                <OLMSReportItem
                                    text={`${seasonLabel} ${year}`}
                                    isDraft
                                    onPress={() => updateSeedReportData(report.id!)}
                                />
                            </View>
                        );
                    })
                )}
                <Text style={styles.title}>Submitted Reports</Text>
                {/* {submittedReports.length === 0 ? (
                    <Text style={styles.helpText}>No reports found</Text>
                ) : (
                    submittedReports.map(report => {
                        const marketDetails = report.reportsData?.marketDetails?.map(item => ({
                            ...item,
                            nameOfDistrict: Array.isArray(item.nameOfDistrict)
                                ? item.nameOfDistrict
                                : [item.nameOfDistrict?.toString()],
                            nameOfDistrict: item.nameOfDistrict?.toString(),
                        }));

                        const updatedReportsData = {
                            ...report.reportsData,
                            marketDetails: marketDetails,
                        };

                        return (
                            <ReportPreview
                                key={report?.id}
                                data={updatedReportsData}
                                text={`${report.reportsData?.month} ${report.reportsData?.year}`}
                                fileName="Marketing Plan Report.pdf"
                                previewFunction={d => seedsReportMarketPlanPdfPreview(d)}
                            />
                        );
                    })
                )} */}
                {submittedReports.length === 0 ? (
                    <Text style={styles.helpText}>No submitted reports found</Text>
                ) : (
                    submittedReports.map((report) => {
                        const formDUrl = report.reportsData.uploadSignedFormD?.[0]?.url;
                        const seasonLabel = getSeasonName(report.reportsData?.season);
                        const year = report.reportsData?.year ?? '';
                        return (
                            <ReportPreview
                                key={report.id}
                                data={report.reportsData!}
                                text={`${seasonLabel} ${year}`}
                                fileName="Market Plan Report"
                                previewFunction={() => {
                                    if (!formDUrl) {
                                        return Promise.reject(new Error('No Market Plan URL available'));
                                    }
                                    return UploadDocumentPreview(formDUrl);
                                }}
                            />
                        );
                    })
                )}
            </View>
        </ScrollView>
    );

};

export default MarketPlan;

const styles = StyleSheet.create({
    helpText: {
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
        fontSize: theme.fontSizes.olms_small,
    },
    buttonContainer: {
        flexDirection: 'row-reverse',
        marginTop: 10,
    },
    draftReports: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 5,
        padding: 10,
    },
    title: {
        color: theme.colors.olms_primary_black,
        fontWeight: '500',
        fontSize: theme.fontSizes.olms_normal,
        marginTop: 10,
    },
});