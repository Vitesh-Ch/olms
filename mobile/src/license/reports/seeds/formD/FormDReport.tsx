import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../../../../theme/core';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { formStyles } from '../../../../seeds/steps/formstyles';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { SeedsReportsApplication } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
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
import { SeedsReportType } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsData';
import ReportPreview from '../../utils/OLMSReportPreview';
import { usePreview } from '../../../../composable/Pdf';
import { monthNames } from '../../utils/ReportsConstants';
import { useFocusEffect } from '@react-navigation/native';

interface MonthlyReportProps {
  license: Form;
}

type ReportsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'Reports'>,
  StackNavigationProp<RootStackParamList>
>;

const FormDReport: React.FC<MonthlyReportProps> = ({ license }) => {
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
          const result = await getSeedReports(SeedsReportType.FORM_D, id);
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
      const result = await getSeedReports(SeedsReportType.FORM_D, id);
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
        reportType: SeedsReportType.FORM_D,
        subCategory: license.subCategory,
      };
      const result = await createSeedReport(data);
      if (result.id) {
        setRefreshReports((prev) => !prev);
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: {
            screen: 'AddSeedFormDReport',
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
        screen: 'AddSeedFormDReport',
        params: {
          id: id,
          license: license,
        },
      },
    });
  };

  const resumeReports = reports.filter(
    r => r.status === FormStatus.IN_PROGRESS && r.reportsData?.reportType === SeedsReportType.FORM_D
  );

  const submittedReports = reports.filter(
    r => r.status === FormStatus.APPROVED && r.reportsData?.reportType === SeedsReportType.FORM_D
  );

  // const today = new Date();
  // const currentMonth = today.getMonth();
  // const currentYear = today.getFullYear();

  // const reportCreatedThisMonth = reports.some((report) => {
  //   const createdDate = new Date(report.createdTimeStamp);
  //   return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;
  // });

  // const isDisabled = reportCreatedThisMonth;

  const today = new Date();
  const currentDateString = today.toDateString();

  // Check if a report was created today
  const reportCreatedToday = reports.some((report) => {
    const createdDate = new Date(report.createdTimeStamp);
    return createdDate.toDateString() === currentDateString;
  });

  const isDisabled = reportCreatedToday;

  return (
    <View>
      <Text style={styles.helpText}>
        Form-Ds (Monthly reports) should be submitted by 5th of every month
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
        resumeReports.map(report => (
          <View key={report.id}>
            <OLMSReportItem
              text={`${report.reportsData?.month || monthNames[new Date().getMonth()]} ${report.reportsData?.year || new Date().getFullYear()}`}
              isDraft
              onPress={() => updateSeedReportData(report.id ?? '')}
            />
          </View>
        ))
      )}

      {/* <Text style={styles.title}>Submitted Reports</Text>
      {submittedReports.length === 0 ? (
        <Text style={styles.helpText}>No reports found</Text>
      ) : (
        submittedReports.map(report => (
          <ReportPreview
            key={report?.id}
            data={report.reportsData!}
            text={`${report.reportsData?.month} ${report.reportsData?.year}`}
            fileName="Form-D Report"
            previewFunction={d => seedsReportMonthlyPdfPreview(report.id!, d)}
          />
        ))
      )} */}
      <Text style={styles.title}>Submitted Reports</Text>
      {submittedReports.length === 0 ? (
        <Text style={styles.helpText}>No submitted reports found</Text>
      ) : (
        submittedReports.map((report) => {
          const formDUrl = report.reportsData.uploadSignedFormD?.[0]?.url;
          return (
            <ReportPreview
              key={report.id}
              data={report.reportsData}
              text={`${report.reportsData.month} ${report.reportsData.year}`}
              fileName="Form-D Report"
              previewFunction={() => {
                if (!formDUrl) {
                  return Promise.reject(new Error('No Form-D URL available'));
                }
                return UploadDocumentPreview(formDUrl);
              }}
            />
          );
        })
      )}
    </View>
  );
};

export default FormDReport;

const styles = StyleSheet.create({
  helpText: {
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    fontSize: theme.fontSizes.olms_small,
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
