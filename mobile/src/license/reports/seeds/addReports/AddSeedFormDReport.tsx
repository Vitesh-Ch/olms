import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, View, Platform, ScrollView, Modal } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import { theme } from '../../../../theme/core';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import OLMSHeader from '../../../../shared/components/OLMSHeader';
import Ionicons from 'react-native-vector-icons/Ionicons';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { SeedsReportType, SeedsReportsData } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsData';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { reportsDataSchema } from '../../../../../shared/validation/reports-schema';
import { Level } from '../../../../../shared/utilities/enum/level';
import { Crop } from '../../../../../shared/utilities/enum/crop';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import { useSeeds } from '../../../../composable/seeds';
import { useReports } from '../../../../composable/reports';
import { SeedsReportsApplication } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
import PreviewCheck from '../../../../shared/components/OLMSPreviewCheck';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { usePreview } from '../../../../composable/Pdf';
import OTPFlowModal from '../../utils/OTPFlowModal';
import months, { seedClassTypeData, years } from '../../utils/ReportsConstants'
import { handleDocumentUpload, handleRemove } from '../../utils/DocumentHandler';

type ReportsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'AddSeedFormDReport'>,
  StackNavigationProp<RootStackParamList>
>;

function AddSeedFormDReport(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsReportsApplication>(
    {} as SeedsReportsApplication,
  );
  const [varieties, setVarieties] = useState<{ label: string; value: string }[]>([]);
  const [cropKind, setCropKind] = useState<{ label: string; value: string }[]>([]);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [cropDistrictData, setcropDistrictData] = useState<{ label: string; value: string }[]>([]);

  const navigation = useNavigation<ReportsScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'AddSeedFormDReport'>>();
  const license = route.params?.license as Form;
  const id = route.params?.id as string;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { seedsReportMonthlyPdfPreview } = usePreview();
  const {
    getStateNotifiedSeedLicense,
    getStateNonNotifiedSeedLicense,
    getBothSeedLicense,
    fileUpload,
    deleteUploadFile,
    getDistrictSeedLicense
  } = useSeeds();
  const { getSeedReportById, updateSeedReport } = useReports();
  const [otpFlowVisible, setOtpFlowVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        showLoading();
        if (!id) return;
        if (license?.level === Level.STATE) {
          let result;
          switch (license.subCategory) {
            case SubCategory.NOTIFIED:
              result = await getStateNotifiedSeedLicense(id);
              break;
            case SubCategory.NON_NOTIFIED:
              result = await getStateNonNotifiedSeedLicense(id);
              break;
            case SubCategory.BOTH:
              result = await getBothSeedLicense(id);
              break;
            default:
              return;
          }

          if (!isMounted || !result?.formData) return;
          const ck: { label: string; value: string }[] = [];
          const vt: { label: string; value: string }[] = [];
          const fd = result.formData;

          if ('notifiedKinds' in fd) {
            for (const x of fd.notifiedKinds) {
              if (x.crop != null) {
                const cropStr = String(x.crop);
                ck.push({ label: cropStr, value: cropStr });
                vt.push({ label: x.variety, value: x.variety });
              }
            }
          }

          if ('nonNotifiedVarieties' in fd) {
            for (const x of fd.nonNotifiedVarieties) {
              ck.push({ label: x.NameOfCrop ?? '', value: x.NameOfCrop ?? '' });
              vt.push({ label: x.nameOfVariety, value: x.nameOfVariety });
            }
          }
          setCropKind(ck);
          setVarieties(vt);
        }
        if (license?.level === Level.DISTRICT) {
          const result = await getDistrictSeedLicense(id);
          if (!isMounted || !result?.formData) return;
          const fd = result.formData;
          const allCrops = (fd.sourceCertificateDetails ?? [])
            .flatMap(detail => detail.cropKind ?? [])
            .map(cropEnum => {
              const s = String(cropEnum);
              return { label: s, value: s };
            });
          setcropDistrictData(allCrops);
          return;
        }
      } catch (error) {
        console.error('Error fetching crop kinds & varieties:', error);
      } finally {
        if (isMounted) hideLoading();
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [license, id]);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getSeedReportById(id);
          if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
            setApplication(result);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        hideLoading();
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const _defaultValues: SeedsReportsData = {
    month: application.reportsData?.month ?? '',
    year: application.reportsData?.year ?? '',
    licenseName: application.reportsData?.licenseName ?? '',
    licenseDesignation: application.reportsData?.licenseDesignation ?? '',
    cropStockReports:
      (application.reportsData?.cropStockReports ?? []).length > 0
        ? application.reportsData?.cropStockReports
        : [
          {
            cropName:
              license?.level === Level.DISTRICT ? ([] as Crop[]) : ('' as unknown as Crop),
            variety: '',
            classOfSeed: '',
            openingStock: 0,
            quantityPurchased: 0,
            totalQuantityImported: 0,
            totalCount: 0,
            totalQuantitySold: 0,
            totalQuantityExported: 0,
            closingStock: 0,
          },
        ],
    uploadSignedFormD:
      application.reportsData?.uploadSignedFormD ?? ([] as Document[]),
    reportType: SeedsReportType.FORM_D,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    getValues
  } = useForm({
    resolver: zodResolver(reportsDataSchema(license?.level === Level.DISTRICT ? false : true)),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [application, license, reset, control._defaultValues]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'cropStockReports',
  });

  const [month, year, licenseName, licenseDesignation] = watch([
    'month',
    'year',
    'licenseName',
    'licenseDesignation',
  ]);

  // whether all form‐header fields are non-empty
  const isHeaderComplete =
    Boolean(month) &&
    Boolean(year) &&
    Boolean((licenseName ?? '').trim()) &&
    Boolean((licenseDesignation ?? '').trim());

  const isLastOperatorComplete = () => {
    const currentOperators = watch('cropStockReports') || [];
    if (currentOperators.length === 0) return false;

    const lastOperator = currentOperators[currentOperators.length - 1];
    return (
      lastOperator.cropName &&
      lastOperator.variety &&
      lastOperator.classOfSeed.trim() &&
      lastOperator.openingStock &&
      lastOperator.quantityPurchased &&
      lastOperator.totalQuantityImported &&
      lastOperator.totalCount &&
      lastOperator.totalQuantitySold &&
      lastOperator.totalQuantityExported &&
      lastOperator.closingStock
    );
  };

  // combine with your existing crop check
  const isFormReady = isHeaderComplete && isLastOperatorComplete();

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const renderCropKind = () =>
    fields.map((field, index) => {
      return <View key={field.id} style={styles.certificateSection}>
        <View style={styles.removeContainer}>
          <Text style={styles.subHeadingText}>
            {'Crop kind'} {index + 1}
          </Text>
          {fields.length > 1 && (
            <View style={styles.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this crop kind ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
        </View>
        {license?.level === Level.DISTRICT ? (
          <OLMSMultiSelectField
            label="Name of the Crop"
            data={cropDistrictData}
            control={control}
            name={`cropStockReports.${index}.cropName`}
            errorMessage={errors?.cropStockReports?.[index]?.cropName?.message}
          />
        ) : (
          <OLMSSelectField
            label="Name of the Crop"
            data={cropKind}
            control={control}
            name={`cropStockReports.${index}.cropName`}
            errorMessage={errors?.cropStockReports?.[index]?.cropName?.message}
          />
        )}
        {license?.level === Level.DISTRICT ? (
          <OLMSInputField
            label="Name of the variety"
            control={control}
            name={`cropStockReports.${index}.variety`}
            errorMessage={errors.cropStockReports?.[index]?.variety?.message}
          />
        ) : (
          <OLMSSelectField
            label="Name of the variety"
            data={varieties}
            control={control}
            name={`cropStockReports.${index}.variety`}
            errorMessage={errors?.cropStockReports?.[index]?.variety?.message}
          />
        )}
        <OLMSSelectField
          label="Class of seed"
          data={seedClassTypeData}
          control={control}
          name={`cropStockReports.${index}.classOfSeed`}
          errorMessage={errors.cropStockReports?.[index]?.classOfSeed?.message}
        />
        <OLMSInputField
          label="First day opening stock"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.openingStock`}
          errorMessage={errors.cropStockReports?.[index]?.openingStock?.message}
        />
        <OLMSInputField
          label="Quantity purchased"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.quantityPurchased`}
          errorMessage={errors.cropStockReports?.[index]?.quantityPurchased?.message}
        />
        <OLMSInputField
          label="Total quantity imported"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.totalQuantityImported`}
          errorMessage={errors.cropStockReports?.[index]?.totalQuantityImported?.message}
        />
        <OLMSInputField
          label="Total count"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.totalCount`}
          errorMessage={errors.cropStockReports?.[index]?.totalCount?.message}
        />
        <Text>Total = Open Stock + Purchased + Imported</Text>
        <OLMSInputField
          label="Total quantity sold"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.totalQuantitySold`}
          errorMessage={errors.cropStockReports?.[index]?.totalQuantitySold?.message}
        />
        <OLMSInputField
          label="Total quantity exported"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.totalQuantityExported`}
          errorMessage={errors.cropStockReports?.[index]?.totalQuantityExported?.message}
        />
        <Text>Closing stock = Total - (quantity sold + exported)</Text>
        <OLMSInputField
          label="Closing stock on month"
          keyboardType="numeric"
          control={control}
          name={`cropStockReports.${index}.closingStock`}
          errorMessage={errors.cropStockReports?.[index]?.closingStock?.message}
        />

        {index === fields.length - 1 && (
          <View style={styles.container1}>
            <OLMSButton
              title="+ Add crop kind"
              onPress={() =>
                append({
                  cropName:
                    license?.level === Level.DISTRICT ? ([] as Crop[]) : ('' as unknown as Crop),
                  variety: '',
                  classOfSeed: '',
                  openingStock: 0,
                  quantityPurchased: 0,
                  totalQuantityImported: 0,
                  totalCount: 0,
                  totalQuantitySold: 0,
                  totalQuantityExported: 0,
                  closingStock: 0,
                })
              }
              disabled={!isLastOperatorComplete}
              buttonSizeStyle={styles.buttonContainer1}
              buttonStyle={styles.buttonText}
            />
          </View>
        )}
      </View>
    });

  const handleBack = () => {
    confirmDelete(
      'Do you want to save the details as draft and go back?',
      handleConfirmBack,
      'Save as Draft'
    );
  };

  const handleConfirmBack = async () => {
    try {
      showLoading();
      const dataWithReportType: SeedsReportsData = {
        ...getValues(),
        reportType: SeedsReportType.FORM_D,
      };
      const updatedApplication: SeedsReportsApplication = {
        ...application,
        reportsData: dataWithReportType,
      };
      await updateSeedReport(updatedApplication);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving data:', error);
    } finally {
      hideLoading();
    }
  };

  const handlesPreview = async () => {
    if (!application?.id) {
      console.error("No application id available");
      return;
    }
    const data: SeedsReportsData = {
      cropStockReports: watch('cropStockReports'),
      licenseDesignation: watch('licenseDesignation'),
      licenseName: watch('licenseName'),
      month: watch('month'),
      year: watch('year'),
      uploadSignedFormD: watch('uploadSignedFormD'),
      reportType: SeedsReportType.FORM_D,
    };
    try {
      const res = await seedsReportMonthlyPdfPreview(application.id, data);
      setPdfBytes(res);
    } catch (error) {
      console.error('error', error);
    }
  };

  const onSubmit = async (data: SeedsReportsData) => {
    try {
      showLoading();
      const dataWithReportType: SeedsReportsData = {
        ...data,
        reportType: SeedsReportType.FORM_D,
      };
      const updatedApplication: SeedsReportsApplication = {
        ...application!,
        reportsData: dataWithReportType,
      };
      const result = await updateSeedReport(updatedApplication);
      setApplication(result);
      setOtpFlowVisible(true);
    } catch (error) {
      console.error('Update failed:', error);
    } finally {
      hideLoading();
    }
  };
  return (
    <OLMSHeader>
      <View style={styles.reportContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons
            name="chevron-back-outline"
            color={theme.colors.olms_primary_dark_cyan}
            size={20}
          />
          <Text style={styles.back}>My Reports</Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <Text style={styles.headingText}>{'Form-D reports'}</Text>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
            <View style={{ width: '47%' }}>
              <OLMSSelectField
                label="Month"
                data={months}
                control={control}
                name="month"
                errorMessage={errors?.month?.message}
              />
            </View>
            <View style={{ width: '47%' }}>
              <OLMSSelectField
                label="Year"
                data={years}
                control={control}
                name="year"
                errorMessage={errors?.year?.message}
              />
            </View>
          </View>
          <OLMSInputField
            label="Name of the License"
            control={control}
            name="licenseName"
            errorMessage={errors.licenseName?.message}
          />
          <OLMSInputField
            label="Designation of License"
            control={control}
            name="licenseDesignation"
            errorMessage={errors.licenseDesignation?.message}
          />
          <View style={styles.boxContainer}>{renderCropKind()}</View>
          {isFormReady && (
            <>
              <Text style={styles.textHeader}>Must download document</Text>
              <PreviewCheck
                text="Download the FORM-D document"
                onPress={() => handlesPreview()}
                pdfBytes={pdfBytes}
                fileName="FORM-D"
              />

              <View style={styles.bottomContainer}>
                <Text style={styles.textHeader}>Must upload the signed Form-D document</Text>
                <OLMSFileUploadItem
                  control={control}
                  name="uploadSignedFormD"
                  text="Upload the Signed Form-D document"
                  label="uploadSignedFormD"
                  handleSelectFile={(upload) => handleDocumentUpload(upload, {
                    application,
                    fileUpload,
                    deleteUploadFile,
                    showLoading,
                    hideLoading,
                    setValue,
                    watch,
                  })}
                  handleRemoveFile={(name) => handleRemove(name, {
                    application,
                    fileUpload,
                    deleteUploadFile,
                    showLoading,
                    hideLoading,
                    setValue,
                    watch,
                  })}
                  errorMessage={errors.uploadSignedFormD?.message}
                />
              </View>
            </>
          )}
          <View style={styles.buttonContainer}>
            <OLMSButton
              title="Submit"
              onPress={handleSubmit(onSubmit, handleValidation)}
              buttonSizeStyle={styles.submitButtonSize}
            />
          </View>
        </ScrollView>
        <OTPFlowModal
          visible={otpFlowVisible}
          onClose={() => setOtpFlowVisible(false)}
          applicationId={application?.id || ''}
          referenceNo={application?.referenceNo || ''}
          mobileNumber={application?.formData?.applicantDetails?.mobileNumber || ''}
          title="Form -D Report"
        />
      </View>
    </OLMSHeader>
  );
}

export default AddSeedFormDReport;

const styles = StyleSheet.create({
  reportContainer: {
    flex: 1,
    padding: 30,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  key: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    paddingLeft: 5,
    paddingVertical: 2,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  back: {
    color: theme.colors.olms_primary_dark_cyan,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  buttonContainer: { flexDirection: 'row-reverse' },
  submitButtonSize: { width: 100 },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  certificateSection: {
    marginBottom: 10,
  },
  buttonContainer1: {
    width: Platform.OS === 'android' ? 150 : 200,
    marginTop: 10,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 30,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
    fontSize: theme.fontSizes.olms_normal,
  },
  container1: {
    flexDirection: 'row-reverse',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
  },
  textHeader: {
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_dark_teal
  },
  bottomContainer: {
    marginVertical: 20
  },
});
