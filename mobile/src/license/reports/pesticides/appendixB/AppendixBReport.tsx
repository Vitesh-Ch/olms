import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../../../../theme/core';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { formStyles } from '../../../../seeds/steps/formstyles';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { useReports } from '../../../../composable/reports';
import { FormStatus } from '../../../../../shared/utilities/enum/formStatus';
import OLMSReportItem from '../../../../shared/components/OLMSReportItem';
import { ApplicationFormSearchParams } from '../../../../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { Type } from '../../../../../shared/utilities/enum/type';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { UserResponse } from '../../../../shared/interfaces/user-response.interface';
import { useKeychain } from '../../../../shared/utilities/async-storage';
import ReportPreview from '../../utils/OLMSReportPreview';
import { usePreview } from '../../../../composable/Pdf';
import { useFocusEffect } from '@react-navigation/native';
import { PesticidesReportApplication } from '../../../../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';

interface ReportProps {
  license: Form;
}

type ReportsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'Reports'>,
  StackNavigationProp<RootStackParamList>
>;

const AppendixBReport: React.FC<ReportProps> = ({ license }) => {
  const [reports, setReports] = useState<PesticidesReportApplication[]>([]);
  const [refreshReports, setRefreshReports] = useState(false);
  const {
    getPesticideReports,
    createPesticideReport,
    getPesticideReportById,
    updatePesticideReport,
  } = useReports();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getItem } = useKeychain();
  const { UploadDocumentPreview } = usePreview();
  const id = license.id;
  const navigation = useNavigation<ReportsScreenNavigationProp>();
  // console.log('license', license);
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        showLoading();
        if (license?.id) {
          const result = await getPesticideReports(id);
          if (isMounted && JSON.stringify(reports) !== JSON.stringify(result)) {
            setReports(result);
          }
        }
      } catch (error) {
        console.error('Errorrrrr from use Effect:', error);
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
      const result = await getPesticideReports(id);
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
    }, []),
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
        subCategory: license.subCategory,
      };
      const result = await createPesticideReport(data);
      if (result.id) {
        setRefreshReports((prev) => !prev);
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: {
            screen: 'AddPesticideBReport',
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

  const updatePesticideReportData = (id: string) => {
    navigation.navigate('UserTabs', {
      screen: 'Licence',
      params: {
        screen: 'AddPesticideBReport',
        params: {
          id: id,
          license: license,
        },
      },
    });
  };

  const resumeReports = reports.filter((r) => r.status === FormStatus.IN_PROGRESS);
  // console.log('resumeReports', resumeReports);

  const submittedReports = reports.filter((r) => r.status === FormStatus.APPROVED);

  // const today = new Date();
  // const currentMonth = today.getMonth();
  // const currentYear = today.getFullYear();

  // const reportCreatedThisMonth = reports.some((report) => {
  //   const createdDate = new Date(report.createdTimeStamp);
  //   return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;
  // });

  // const isDisabled = reportCreatedThisMonth;

const today = new Date();
const currentMonth = today.getMonth(); // 0 = January, 11 = December
const currentYear = today.getFullYear();

// Check if a report was created in the current month and year
const reportCreatedThisMonth = reports.some((report) => {
  const createdDate = new Date(report.createdTimeStamp);
  return (
    createdDate.getMonth() === currentMonth &&
    createdDate.getFullYear() === currentYear
  );
});

const isDisabled = reportCreatedThisMonth;


  return (
    <View>
      <Text style={styles.helpText}>
        REGISTER FOR SALE/DISTRIBUTION OF INSECTICIDES (TECHNICAL AND FORMULATIONS) BY THE PESTICIDE
        MANUFACTURER/RETAILER/DISTRIBUTOR/STOCKIEST/PEST CONTROL OPERATORS (Sub Rule (2) of Rule 15)
      </Text>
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
          if (
            Array.isArray(report.reportsData?.insecticideDetails) &&
            report.reportsData.insecticideDetails.length > 0
          ) {
            return report.reportsData.insecticideDetails.map((detail) => (
                <View key={`${report.id}-${detail.month ?? today.toLocaleString('default', { month: 'long' })}-${detail.year ?? today.getFullYear()}`}>
                <OLMSReportItem
                  text={
                  (detail.month && detail.year)
                    ? `${detail.month} ${detail.year}`
                    : `${today.toLocaleString('default', { month: 'long' })} ${today.getFullYear()}`
                  }
                  isDraft
                  onPress={() => updatePesticideReportData(report.id ?? '')}
                />
                </View>
            ));
          }
          return (
            <View key={report.id}>
              <OLMSReportItem
                text={`${today.toLocaleString('default', { month: 'long' })} ${today.getFullYear()}`}
                isDraft
                onPress={() => updatePesticideReportData(report.id ?? '')}
              />
            </View>
          );
        })
      )}
      <Text style={styles.title}>Submitted Reports</Text>
      {submittedReports.length === 0 ? (
        <Text style={styles.helpText}>No submitted reports found</Text>
      ) : (
        submittedReports.flatMap((report) =>
          Array.isArray(report.reportsData?.insecticideDetails)
            ? report.reportsData.insecticideDetails.map((detail) => {
                const formDUrl = report.reportsData.uploadSignedDoc?.[0]?.url;
                return (
                  <ReportPreview
                    key={`${report.id}-${detail.month}-${detail.year}`}
                    data={report.reportsData}
                    text={`${detail.month} ${detail.year}`}
                    fileName="Appendix - B Report"
                    previewFunction={() => {
                      if (!formDUrl) {
                        return Promise.reject(new Error('No Appendix - B URL available'));
                      }
                      return UploadDocumentPreview(formDUrl);
                    }}
                  />
                );
              })
            : [],
        )
      )}
    </View>
  );
};

export default AppendixBReport;

const styles = StyleSheet.create({
  helpText: {
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    fontSize: theme.fontSizes.olms_small,
    paddingBottom: 20,
    paddingLeft: 5,
    lineHeight: 15,
  },
  buttonContainer: {
    flexDirection: 'row-reverse',
  },
  title: {
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    fontSize: theme.fontSizes.olms_normal,
    marginTop: 10,
  },
});
