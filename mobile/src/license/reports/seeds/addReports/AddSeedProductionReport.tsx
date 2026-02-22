import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, View, Platform, ScrollView } from 'react-native';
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
import { yearlyReportsDataSchema } from '../../../../../shared/validation/reports-schema';
import { Level } from '../../../../../shared/utilities/enum/level';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import { useSeeds } from '../../../../composable/seeds';
import { useReports } from '../../../../composable/reports';
import { SeedsReportsApplication } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
import PreviewCheck from '../../../../shared/components/OLMSPreviewCheck';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import OLMSMinAddressField from '../../../../shared/components/OLMSMinAddressField';
import OTPFlowModal from '../../utils/OTPFlowModal';
import { usePreview } from '../../../../composable/Pdf';
import { seasonData, seedClassTypeData, years } from '../../utils/ReportsConstants'
import { handleDocumentUpload, handleRemove } from '../../utils/DocumentHandler';

type ReportsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'AddSeedProductionReport'>,
  StackNavigationProp<RootStackParamList>
>;

function AddSeedProductionReport(): React.JSX.Element {
  const [application, setApplication] = useState<SeedsReportsApplication>(
    {} as SeedsReportsApplication,
  );
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [varieties, setVarieties] = useState<{ label: string; value: string }[]>([]);
  const [cropKind, setCropKind] = useState<{ label: string; value: string }[]>([]);

  const navigation = useNavigation<ReportsScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'AddSeedProductionReport'>>();
  const license = route.params?.license as Form;
  const id = route.params?.id as string;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { seedsReportYearlyPdfPreview } = usePreview();
  const {
    getStateNotifiedSeedLicense,
    getStateNonNotifiedSeedLicense,
    getBothSeedLicense,
    fileUpload,
    deleteUploadFile,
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
    season: application.reportsData?.season ?? undefined,
    year: application.reportsData?.year ?? '',
    nameOfDealer: application.reportsData?.nameOfDealer ?? '',
    address: application.reportsData?.address ?? '',
    production:
      (application.reportsData?.production ?? []).length > 0
        ? application.reportsData?.production
        : [
          {
            nameOfCrop: '',
            nameOfVariety: '',
            classOfSeed: '',
            nameOfFarmer: '',
            fatherName: '',
            syNumber: '',
            areaOfProduction: '',
            yeildInQtls: '',
            commercialRelease: '',
            whetherFarmerRegistered: '',
            address: {
              vtc: '',
              mmc: '',
              district: '',
              subDivision: ''
            },
          },
        ],
    uploadSignedFormD:
      application.reportsData?.uploadSignedFormD ?? ([] as Document[]),
    reportType: SeedsReportType.PRODUCTION,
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
    resolver: zodResolver(yearlyReportsDataSchema()),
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
    name: 'production',
  });

  const [season, year, nameOfDealer, address] = watch([
    'season',
    'year',
    'nameOfDealer',
    'address',
  ]);

  const isHeaderComplete =
    Boolean(season) &&
    Boolean(year) &&
    Boolean((nameOfDealer ?? '').trim()) &&
    Boolean((address ?? '').trim());

  const isLastOperatorComplete = () => {
    const currentOperators = watch('production') || [];
    if (currentOperators.length === 0) return false;

    const lastOperator = currentOperators[currentOperators.length - 1];
    return (
      lastOperator.nameOfCrop &&
      lastOperator.nameOfVariety &&
      lastOperator.classOfSeed.trim() &&
      lastOperator.nameOfFarmer.trim() &&
      lastOperator.fatherName.trim() &&
      lastOperator.syNumber &&
      lastOperator.areaOfProduction.trim() &&
      lastOperator.yeildInQtls.trim() &&
      lastOperator.commercialRelease.trim() &&
      lastOperator.whetherFarmerRegistered.trim() &&
      lastOperator.address.vtc &&
      lastOperator.address.mmc &&
      lastOperator.address.district

    );
  };

  const isFormReady = isHeaderComplete && isLastOperatorComplete();

  const renderProductionDetails = () =>
    fields.map((field, index) => (
      <View key={field.id} style={styles.certificateSection}>
        <View style={styles.removeContainer}>
          <Text style={styles.subHeadingText}>
            {'Production'} {index + 1}
          </Text>
          {fields.length > 1 && (
            <View style={styles.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this Production ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSInputField
          label="Name of farmer"
          control={control}
          name={`production.${index}.nameOfFarmer`}
          errorMessage={errors.production?.[index]?.nameOfFarmer?.message}
        />
        <OLMSInputField
          label="Father name"
          control={control}
          name={`production.${index}.fatherName`}
          errorMessage={errors.production?.[index]?.fatherName?.message}
        />
        <OLMSInputField
          label="Sy.Number"
          keyboardType="numeric"
          control={control}
          name={`production.${index}.syNumber`}
          errorMessage={errors.production?.[index]?.syNumber?.message}
        />
        <OLMSSelectField
          label="Name of the Crop"
          data={cropKind}
          control={control}
          name={`production.${index}.nameOfCrop`}
          errorMessage={errors?.production?.[index]?.nameOfCrop?.message}
        />
        <OLMSSelectField
          label="Name of the variety"
          data={varieties}
          control={control}
          name={`production.${index}.nameOfVariety`}
          errorMessage={errors.production?.[index]?.nameOfVariety?.message}
        />
        <OLMSInputField
          label="Area Of Production"
          control={control}
          name={`production.${index}.areaOfProduction`}
          errorMessage={errors.production?.[index]?.areaOfProduction?.message}
        />
        <OLMSSelectField
          label="Class of seed"
          data={seedClassTypeData}
          control={control}
          name={`production.${index}.classOfSeed`}
          errorMessage={errors.production?.[index]?.classOfSeed?.message}
        />
        <OLMSInputField
          label="Yield in Qtls"
          control={control}
          name={`production.${index}.yeildInQtls`}
          errorMessage={errors.production?.[index]?.yeildInQtls?.message}
        />
        <OLMSMinAddressField
          control={control}
          namePrefix={`production.${index}.address`}
          errors={errors.production?.[index]?.address}
        />
        <OLMSInputField
          name={`production.${index}.commercialRelease`}
          label="Commercial Release particular s In the case of transgenic crops"
          control={control}
          multiline
          errorMessage={errors.production?.[index]?.commercialRelease?.message}
        />
        <OLMSInputField
          name={`production.${index}.whetherFarmerRegistered`}
          label="Whether the farmer registered in the RBK concern"
          control={control}
          multiline
          errorMessage={errors.production?.[index]?.whetherFarmerRegistered?.message}
        />
        {index === fields.length - 1 && (
          <View style={styles.container1}>
            <OLMSButton
              title="+ Add Production"
              onPress={() =>
                append({
                  nameOfCrop: '',
                  nameOfVariety: '',
                  classOfSeed: '',
                  nameOfFarmer: '',
                  fatherName: '',
                  syNumber: '',
                  areaOfProduction: '',
                  yeildInQtls: '',
                  commercialRelease: '',
                  whetherFarmerRegistered: '',
                  address: {
                    vtc: '',
                    mmc: '',
                    district: '',
                    subDivision: ''
                  },
                })
              }
              disabled={!isLastOperatorComplete()}
              buttonSizeStyle={styles.buttonContainer1}
              buttonStyle={styles.buttonText}
            />
          </View>
        )}
      </View>
    ));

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
        reportType: SeedsReportType.PRODUCTION,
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

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handlesPreview = async () => {
    const data: SeedsReportsData = {
      production: watch("production"),
      nameOfDealer: watch("nameOfDealer"),
      address: watch("address"),
      season: watch("season"),
      year: watch("year"),
      uploadSignedFormD: watch("uploadSignedFormD"),
      reportType: SeedsReportType.PRODUCTION,
    };

    try {
      const bytes = await seedsReportYearlyPdfPreview(data);
      setPdfBytes(bytes);
    } catch (err) {
      console.error("PDF preview failed:", err);
    }
  };

  const onSubmit = async (data: SeedsReportsData) => {
    try {
      showLoading();

      const dataWithReportType: SeedsReportsData = {
        ...data,
        reportType: SeedsReportType.PRODUCTION,
      };
      const updatedApplication: SeedsReportsApplication = {
        ...application,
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
          <Text style={styles.headingText}>{'Production program reports'}</Text>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
            <View style={{ width: '47%' }}>
              <OLMSSelectField
                label="Season"
                data={seasonData}
                control={control}
                name="season"
                errorMessage={errors?.season?.message}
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
            label="Dealer Full Name"
            control={control}
            name="nameOfDealer"
            errorMessage={errors.nameOfDealer?.message}
          />
          <OLMSInputField
            label="Address"
            control={control}
            name="address"
            errorMessage={errors.address?.message}
          />

          <View style={styles.boxContainer}>{renderProductionDetails()}</View>
          {isFormReady && (
            <>
              <Text style={styles.textHeader}>Must download document</Text>
              <PreviewCheck
                text="Download the production program doc"
                onPress={() => handlesPreview()}
                pdfBytes={pdfBytes}
                fileName="Production Program"
              />
              <View style={styles.bottomContainer}>
                <Text style={styles.textHeader}>Must upload signed production program document</Text>
                <OLMSFileUploadItem
                  control={control}
                  name="uploadSignedFormD"
                  text="Upload signed production program doc"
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
          title="Production Report"
        />
      </View>
    </OLMSHeader>
  );
}

export default AddSeedProductionReport;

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
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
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
  }
});
