import React, { useEffect, useState, useCallback } from 'react';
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
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../../composable/seeds';
import { useReports } from '../../../../composable/reports';
import PreviewCheck from '../../../../shared/components/OLMSPreviewCheck';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { pesticidesappendixBpreview, usePreview } from '../../../../composable/Pdf';
import OTPFlowModal from '../../utils/OTPFlowModal';
import months, { years } from '../../utils/ReportsConstants';
import {
  handlePesticideDocumentRemove,
  handlePesticideDocumentUpload,
} from '../../utils/DocumentHandler';
import {
  PesticidesReportApplication,
  PesticidesReportsData,
} from '../../../../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import { Department } from '../../../../../shared/utilities/enum/department';
import { Level } from '../../../../../shared/utilities/enum/level';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import { usePesticides } from '../../../../composable/pesticides';
import { Category } from '../../../../../shared/utilities/enum/category';
import { Pesticide } from '../../../../../shared/interfaces/pesticides/pesticide.interface';
import { z } from 'zod';
import {
  nameValidation,
  dateValidation,
  numberValidation,
  fileValidation,
} from '../../../../../shared/validation/validation-schema';

type ReportsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'AddPesticideBReport'>,
  StackNavigationProp<RootStackParamList>
>;

function AddPesticideBReport(): React.JSX.Element {
  const [application, setApplication] = useState<PesticidesReportApplication>(
    {} as PesticidesReportApplication,
  );
  const [pdfBytes, setPdfBytes] = useState<string>();
  const navigation = useNavigation<ReportsScreenNavigationProp>();
  const [insectices, setinsectices] = useState<any[]>([]);
  const route = useRoute<RouteProp<LicenceStackParamList, 'AddPesticideBReport'>>();
  const license = route.params?.license as Form;
  const id = route.params?.id as string;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { getPesticideReportById, updatePesticideReport } = useReports();
  const [otpFlowVisible, setOtpFlowVisible] = useState(false);

  const {
    gethouseholdLicense,
    getInsecticideLicense,
    getApPesticideMarketingOwnProductsApplication,
    getNonApPesticidesMarketingOwnProductsApplication,
    getCoMarketingApApplication,
    getOwnMarketingbyOtherApplication,
    getFormulationsNewLicense,
    getTechnicalNewLicense,
    getLeaveLicense,
    getNocFormB,
    getPCOApplication,
    getBIOPesticidesApplication,
    getPesticidesManufactureNewLicense,
  } = usePesticides();
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        showLoading();
        if (!id || !license) return;
        console.log('license', license);
        if (license?.level === Level.DISTRICT) {
          let result;
          switch (license.category) {
            case Category.COMMERCIAL_PCO_NON_FUMIGATION:
              result = await gethouseholdLicense(id);
              // console.log('insectsdfdsf', result?.formData?.nonFumigationInsecticideDetails);
              break;
            case Category.INSECTICIDE_LICENSE:
              result = await getInsecticideLicense(id);
              break;
          }

          if (!isMounted || !result?.formData) return;
          const ck: { label: string; value: string }[] = [];
          // const vt: { label: string; value: string }[] = [];
          const fd = result.formData;
          // console.log('fdddd', fd);
          if ('nonFumigationInsecticideDetails' in fd) {
            // console.log('nonFumigationInsecticideDetails');
            for (const x of fd.nonFumigationInsecticideDetails) {
              if (x.nameOfInsecticide != null) {
                const cropStr = String(x.nameOfInsecticide);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
            // } else if ('insecticideApplicantQualification' in fd) {
            //   const firmDetails = fd.insecticideApplicantQualification;
            //   // console.log('firmdetailssss ', firmDetails);
            //   if (Array.isArray(firmDetails)) {
            //     console.log('Array');
            //     for (const x of firmDetails) {
            //       ck.push({ label: x.name ?? '', value: x.name ?? '' });
            //     }
            //     console.log('insecticides', ck);
            //   } else if (firmDetails && typeof firmDetails === 'object') {
            //     console.log('Object');
            //     // for (const x of Object.values(firmDetails)) {
            //     //   console.log('x', x.name);
            //     //   ck.push({ label: x ?? '', value: x ?? '' });
            //     // }
            //     ck.push({
            //       label: firmDetails.name,
            //       value: firmDetails.name,
            //     });
            //   }
          }

          setinsectices(ck);

          // setVarieties(vt);
        } else if (license?.level === Level.STATE && license.category === Category.PCO) {
          let result;
          switch (license.category) {
            case Category.PCO:
              result = await getPCOApplication(id);
              break;
          }
          const ck: { label: string; value: string }[] = [];
          const fd = result?.formData;
          if (fd && 'insecticideDetails' in fd) {
            // console.log('insecticideDetailsss', fd.insecticideDetails);
            const pk = fd.insecticideDetails.insecticideMethylBromide;
            ck.push({ label: pk?.nameOfInsecticide ?? '', value: pk?.nameOfInsecticide ?? '' });
          }
          setinsectices(ck);
        } else {
          console.log('license.level', license.level);
          let result;
          switch (license.subCategory) {
            case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
              result = await getApPesticideMarketingOwnProductsApplication(id);
              // console.log('insectsdfdsf', result?.formData?.manufactureUnitDetail?.pesticides);
              break;
            case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
              result = await getNonApPesticidesMarketingOwnProductsApplication(id);
              // console.log('insects pradeep', result?.formData?.manufactureUnitDetails);
              break;
            case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
              result = await getCoMarketingApApplication(id);
              break;
            case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
              result = await getOwnMarketingbyOtherApplication(id);
              break;
            case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
              result = await getFormulationsNewLicense(id);
              break;
            case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
              result = await getTechnicalNewLicense(id);
              break;
            case SubCategory.LEAVE_LICENSE:
              result = await getLeaveLicense(id);
              break;
            case SubCategory.NOC_FORM_B:
              result = await getNocFormB(id);
              break;
            case SubCategory.PESTICIDE_COMMERCIAL_PCO_FUMIGATION:
              result = await getPCOApplication(id);
              break;
            case SubCategory.BIO_PESTICIDE:
              result = await getBIOPesticidesApplication(id);
              break;
            case SubCategory.LEAVE_LICENSE:
              result = await getLeaveLicense(id);
              break;
            case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
              result = await getPesticidesManufactureNewLicense(id);
              break;
            case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
              result = await getTechnicalNewLicense(id);
              break;
            case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
              result = await getFormulationsNewLicense(id);
              break;
          }
          if (!isMounted || !result?.formData) return;
          const ck: { label: string; value: string }[] = [];
          const fd = result.formData;
          if (
            'manufactureUnitDetail' in fd &&
            Array.isArray(fd?.manufactureUnitDetail?.pesticides)
          ) {
            // console.log('manufactureUnitDetailsss', fd?.manufactureUnitDetail?.pesticides);
            for (const x of fd.manufactureUnitDetail.pesticides) {
              if (x.name != null) {
                const cropStr = String(x.name);
                ck.push({ label: cropStr, value: cropStr });
              }
            }
          }

          if ('manufactureUnitDetails' in fd) {
            console.log('manufactureUnitDetails other');
            for (const x of fd.manufactureUnitDetails) {
              if (Array.isArray(x.pesticides)) {
                // console.log('manufactureUnitDetails', x.pesticides);
                for (const p of x.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }

          if ('mainManufactureUnitDetails' in fd && Array.isArray(fd?.mainManufactureUnitDetails)) {
            for (const unit of fd.mainManufactureUnitDetails) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }
          if ('ownManufactureUnitDetails' in fd && Array.isArray(fd.ownManufactureUnitDetails)) {
            // console.log('ownManufactureUnitDetailssss', fd.ownManufactureUnitDetails);
            for (const unit of fd.ownManufactureUnitDetails) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  // console.log('ownManufactureUnitDetails pesticides', p);
                  if (p.name != null) {
                    const cropStr = p.name;
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }

          if (
            'otherManufactureUnitDetails' in fd &&
            Array.isArray(fd.otherManufactureUnitDetails)
          ) {
            // console.log('otherManufactureUnitDetailsss', fd.otherManufactureUnitDetails);
            for (const unit of fd.otherManufactureUnitDetails) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }
          if (
            'coMarketingManufactureUnitDetails' in fd &&
            Array.isArray(fd.coMarketingManufactureUnitDetails)
          ) {
            // console.log('coMarketingManufactureUnitDetails', fd.coMarketingManufactureUnitDetails);
            for (const unit of fd.coMarketingManufactureUnitDetails) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  // console.log('coMarketingManufactureUnitDetails pesticides', p);
                  if (p.name != null) {
                    const cropStr = p.name;
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }

          if ('manufacturingUnitWithinAp' in fd && Array.isArray(fd.manufacturingUnitWithinAp)) {
            // console.log('manufacturingUnitWithinAppp', fd.manufacturingUnitWithinAp);
            for (const unit of fd.manufacturingUnitWithinAp) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }

          if (
            'mainManufacturingUnitWithinAp' in fd &&
            Array.isArray(fd.mainManufacturingUnitWithinAp)
          ) {
            // console.log('mainManufacturingUnitWithinAppp', fd.mainManufacturingUnitWithinAp);
            for (const unit of fd.mainManufacturingUnitWithinAp) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }
          if (
            'coMarketingbyOthersManufacturingUnit' in fd &&
            Array.isArray(fd.coMarketingbyOthersManufacturingUnit)
          ) {
            // console.log(
            //   'coMarketingbyOthersManufacturingUnitttt',
            //   fd.coMarketingbyOthersManufacturingUnit,
            // );
            for (const unit of fd.coMarketingbyOthersManufacturingUnit) {
              if (Array.isArray(unit.pesticides)) {
                for (const p of unit.pesticides) {
                  if (p.name != null) {
                    const cropStr = String(p.name);
                    ck.push({ label: cropStr, value: cropStr });
                  }
                }
              }
            }
          }

          if (fd && 'mainManufacturingUnitWithinAp' in fd) {
            const pk = fd.mainManufacturingUnitWithinAp;
            const pesticides = pk?.pesticides;

            // console.log('mainManufacturingUnitWithinAp', pesticides);

            if (Array.isArray(pesticides)) {
              for (const x of pesticides) {
                if (x?.name) {
                  ck.push({ label: x.name, value: x.name });
                }
              }
            }
          }

          if ('cibrcDetails' in fd && Array.isArray(fd.cibrcDetails)) {
            // console.log('cibrcDetails', fd.cibrcDetails);
            for (const unit of fd.cibrcDetails) {
              console.log('cibrcDetails unit', unit);
              const cropStr = String(unit.name);
              console.log('cropStr', cropStr);
              ck.push({ label: cropStr, value: cropStr });
            }
          }

          setinsectices(ck);
        }
      } catch (error) {
        console.error('Error fetching crop kinds & varieties:', error);
      } finally {
        if (isMounted) hideLoading();
      }
    };

    const fetchData1 = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getPesticideReportById(id);
          // Replace 'Department.Pesticides' with the correct enum or constant from your codebase
          if (result?.reportsData?.insecticideDetails?.length > 0) {
            setinsectices(result?.reportsData?.insecticideDetails);
          } else {
            setinsectices([]);
          }
          // console.log('Fetched application:', result);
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
    fetchData1();
    return () => {
      isMounted = false;
    };
  }, [license, id]);

  const pesticidesReportSchema = () => {
    const isNameOptional =
      license.category === Category.INSECTICIDE_LICENSE ||
      license.subCategory === SubCategory.NOC_FORM_B;

    return z.object({
      insecticideDetails: z.array(
        z.object({
          nameOfInsecticide: isNameOptional
            ? z.string().optional().or(z.literal(''))
            : nameValidation('Name of Insecticide'),
          month: nameValidation('Month'),
          year: nameValidation('Year'),
          dateOfReceipt: dateValidation('Date of Receipt'),
          nameOfManufacturer: nameValidation('Name of Manufacturer'),
          nameOfSupplier: nameValidation('Name of Supplier'),
          batchNumber: nameValidation('Batch Number'),
          dateOfManufacture: dateValidation('Date of Manufacture'),
          dateOfExpiry: dateValidation('Date of Expiry'),
          invoiceNumber: nameValidation('Invoice Number'),
          quantity: z.object({
            previousBalance: numberValidation('Previous Balance'),
            received: numberValidation('Received'),
            sold: numberValidation('Sold'),
            balance: numberValidation('Balance'),
          }),
          billNumber: nameValidation('Bill Number'),
          billDate: dateValidation('Bill Date'),
          quantitySold: numberValidation('Quantity Sold'),
          purchaseName: nameValidation('Purchase Name'),
          purchaseAddress: nameValidation('Purchase Address'),
          remarks: nameValidation('Remarks'),
        }),
      ),
      uploadSignedDoc: fileValidation(),
    });
  };
  const _defaultValues: PesticidesReportsData = {
    insecticideDetails:
      (application.reportsData?.insecticideDetails ?? []).length > 0
        ? application.reportsData?.insecticideDetails
        : [
            {
              nameOfInsecticide: '',
              month: '',
              year: '',
              dateOfReceipt: undefined,
              nameOfManufacturer: '',
              nameOfSupplier: '',
              batchNumber: '',
              dateOfManufacture: undefined,
              dateOfExpiry: undefined,
              invoiceNumber: '',
              quantity: {
                previousBalance: '',
                received: '',
                sold: '',
                balance: '',
              },
              billNumber: '',
              billDate: undefined,
              quantitySold: '',
              purchaseName: '',
              purchaseAddress: '',
              remarks: '',
            },
          ],
    uploadSignedDoc: application.reportsData?.uploadSignedDoc ?? ([] as Document[]),
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    getValues,
  } = useForm({
    resolver: zodResolver(pesticidesReportSchema()),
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
    name: 'insecticideDetails',
  });

  const isLastOperatorComplete = () => {
    const currentOperators = watch('insecticideDetails') || [];
    if (currentOperators.length === 0) return false;

    const lastOperator = currentOperators[currentOperators.length - 1];

    // Only require nameOfInsecticide if the field is visible
    const requireNameOfInsecticide = !(
      license.category === Category.INSECTICIDE_LICENSE ||
      license.subCategory === SubCategory.NOC_FORM_B
    );

    return (
      (!requireNameOfInsecticide || lastOperator.nameOfInsecticide) &&
      lastOperator.month &&
      lastOperator.year &&
      lastOperator.dateOfReceipt &&
      lastOperator.nameOfManufacturer &&
      lastOperator.nameOfSupplier &&
      lastOperator.batchNumber &&
      lastOperator.dateOfManufacture &&
      lastOperator.dateOfExpiry &&
      lastOperator.invoiceNumber &&
      lastOperator.quantity &&
      lastOperator.billNumber &&
      lastOperator.billDate &&
      lastOperator.quantitySold &&
      lastOperator.purchaseName &&
      lastOperator.purchaseAddress &&
      lastOperator.remarks
    );
  };

  const isFormReady = isLastOperatorComplete();

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const renderInsecticideDetails = () =>
    fields.map((field, index) => {
      return (
        <View key={field.id} style={styles.certificateSection}>
          <View style={styles.removeContainer}>
            <Text style={styles.subHeadingText}>
              {'Insecticide'} {index + 1}
            </Text>
            {fields.length > 1 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this insecticide ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          {!(
            license.category === Category.INSECTICIDE_LICENSE ||
            license.subCategory === SubCategory.NOC_FORM_B
          ) && (
            <OLMSSelectField
              label="Name of the Insecticide"
              data={insectices}
              control={control}
              name={`insecticideDetails.${index}.nameOfInsecticide`}
              errorMessage={errors?.insecticideDetails?.[index]?.nameOfInsecticide?.message}
            />
          )}

          <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
            <View style={{ width: '47%' }}>
              <OLMSSelectField
                label="Month"
                data={months}
                control={control}
                name={`insecticideDetails.${index}.month`}
                errorMessage={errors?.insecticideDetails?.[index]?.month?.message}
              />
            </View>
            <View style={{ width: '47%' }}>
              <OLMSSelectField
                label="Year"
                data={years}
                control={control}
                name={`insecticideDetails.${index}.year`}
                errorMessage={errors?.insecticideDetails?.[index]?.year?.message}
              />
            </View>
          </View>
          <OLMSDatePicker
            control={control}
            name={`insecticideDetails.${index}.dateOfReceipt`}
            errorMessage={errors.insecticideDetails?.[index]?.dateOfReceipt?.message}
            label="Date of Receipt"
          />
          <OLMSInputField
            label="Name of the Manufacturer"
            control={control}
            name={`insecticideDetails.${index}.nameOfManufacturer`}
            errorMessage={errors.insecticideDetails?.[index]?.nameOfManufacturer?.message}
          />
          <OLMSInputField
            label="Name of the Supplier/Distributor through whom stock was received"
            keyboardType="numeric"
            control={control}
            name={`insecticideDetails.${index}.nameOfSupplier`}
            errorMessage={errors.insecticideDetails?.[index]?.nameOfSupplier?.message}
          />
          <OLMSInputField
            label="Batch No."
            keyboardType="numeric"
            control={control}
            name={`insecticideDetails.${index}.batchNumber`}
            errorMessage={errors.insecticideDetails?.[index]?.batchNumber?.message}
          />
          <OLMSDatePicker
            control={control}
            name={`insecticideDetails.${index}.dateOfManufacture`}
            errorMessage={errors.insecticideDetails?.[index]?.dateOfManufacture?.message}
            label="Date of Manufacture"
          />
          <OLMSDatePicker
            control={control}
            name={`insecticideDetails.${index}.dateOfExpiry`}
            errorMessage={errors.insecticideDetails?.[index]?.dateOfExpiry?.message}
            label="Date of Expiry"
          />
          <OLMSInputField
            label="Invoice No, Date and Quantity Received"
            keyboardType="numeric"
            control={control}
            name={`insecticideDetails.${index}.invoiceNumber`}
            errorMessage={errors.insecticideDetails?.[index]?.invoiceNumber?.message}
          />
          <View style={styles.quantitySection}>
            <Text style={styles.quantityText}>Quantity (Metric Tonnes)</Text>
            <OLMSInputField
              label="Previous Balance if any"
              keyboardType="numeric"
              control={control}
              name={`insecticideDetails.${index}.quantity.previousBalance`}
              errorMessage={errors.insecticideDetails?.[index]?.quantity?.previousBalance?.message}
            />
            <OLMSInputField
              label="Received"
              keyboardType="numeric"
              control={control}
              name={`insecticideDetails.${index}.quantity.received`}
              errorMessage={errors.insecticideDetails?.[index]?.quantity?.received?.message}
            />
            <OLMSInputField
              label="Sold/Distributed"
              keyboardType="numeric"
              control={control}
              name={`insecticideDetails.${index}.quantity.sold`}
              errorMessage={errors.insecticideDetails?.[index]?.quantity?.sold?.message}
            />
            <OLMSInputField
              label="Balance"
              keyboardType="numeric"
              control={control}
              name={`insecticideDetails.${index}.quantity.balance`}
              errorMessage={errors.insecticideDetails?.[index]?.quantity?.balance?.message}
            />
          </View>
          <OLMSInputField
            label="Bill No"
            keyboardType="numeric"
            control={control}
            name={`insecticideDetails.${index}.billNumber`}
            errorMessage={errors.insecticideDetails?.[index]?.billNumber?.message}
          />
          <OLMSDatePicker
            control={control}
            name={`insecticideDetails.${index}.billDate`}
            errorMessage={errors.insecticideDetails?.[index]?.billDate?.message}
            label="Bill Date"
          />
          <OLMSInputField
            label="Quantity Sold"
            keyboardType="numeric"
            control={control}
            name={`insecticideDetails.${index}.quantitySold`}
            errorMessage={errors.insecticideDetails?.[index]?.quantitySold?.message}
          />
          <OLMSInputField
            label="Purchaser name"
            control={control}
            name={`insecticideDetails.${index}.purchaseName`}
            errorMessage={errors.insecticideDetails?.[index]?.purchaseName?.message}
          />
          <OLMSInputField
            label="Purchaser address"
            control={control}
            name={`insecticideDetails.${index}.purchaseAddress`}
            errorMessage={errors.insecticideDetails?.[index]?.purchaseAddress?.message}
          />
          <OLMSInputField
            label="Remarks"
            control={control}
            multiline
            name={`insecticideDetails.${index}.remarks`}
            errorMessage={errors.insecticideDetails?.[index]?.remarks?.message}
          />
          {index === fields.length - 1 && (
            <View style={styles.container1}>
              <OLMSButton
                title="+ Add Insecticide"
                onPress={() =>
                  append({
                    nameOfInsecticide: '',
                    month: '',
                    year: '',
                    dateOfReceipt: undefined,
                    nameOfManufacturer: '',
                    nameOfSupplier: '',
                    batchNumber: '',
                    dateOfManufacture: undefined,
                    dateOfExpiry: undefined,
                    invoiceNumber: '',
                    quantity: {
                      previousBalance: '',
                      received: '',
                      sold: '',
                      balance: '',
                    },
                    billNumber: '',
                    billDate: undefined,
                    quantitySold: '',
                    purchaseName: '',
                    purchaseAddress: '',
                    remarks: '',
                  })
                }
                disabled={!isLastOperatorComplete()}
                buttonSizeStyle={styles.buttonContainer1}
                buttonStyle={styles.buttonText}
              />
            </View>
          )}
        </View>
      );
    });

  const handleBack = () => {
    confirmDelete(
      'Do you want to save the details as draft and go back?',
      handleConfirmBack,
      'Save as Draft',
    );
  };

  const handleConfirmBack = async () => {
    try {
      showLoading();
      const dataWithReportType: PesticidesReportsData = {
        ...getValues(),
      };
      const updatedApplication: PesticidesReportApplication = {
        ...application,
        reportsData: dataWithReportType,
      };
      await updatePesticideReport(updatedApplication);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving data:', error);
    } finally {
      hideLoading();
    }
  };

  const handlesPreview = useCallback(async () => {
    if (!application?.id) {
      console.error('No application id available');
      return;
    }
    const formInsecticideDetails = watch('insecticideDetails');
    const transformedDetails = formInsecticideDetails.map((item: any) => ({
      ...item,
      quantity: Array.isArray(item.quantity) ? item.quantity : [item.quantity],
    }));

    const data = {
      insecticideDetails: transformedDetails ?? [],
    };
    try {
      console.log('Preview data:', data);
      console.log('Application ID:', application.id);
      const res = await pesticidesappendixBpreview(application.id, data);
      setPdfBytes(res.data.base64);
    } catch (error) {
      console.error('error', error);
    }
  }, [application?.id, watch]);

  const onSubmit = async (data: PesticidesReportsData) => {
    try {
      showLoading();
      console.log('Form submitted:', data);
      const dataWithReportType: PesticidesReportsData = {
        ...data,
      };
      const updatedApplication: PesticidesReportApplication = {
        ...application!,
        reportsData: dataWithReportType,
      };
      const result = await updatePesticideReport(updatedApplication);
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
          <Text style={styles.headingText}>{'Appendix B report'}</Text>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.boxContainer}>{renderInsecticideDetails()}</View>
          {isFormReady && (
            <>
              <Text style={styles.textHeader}>Must download document</Text>
              <PreviewCheck
                text="Download the APPENDIX B doc."
                onPress={() => handlesPreview()}
                pdfBase64Input={pdfBytes}
                fileName="APPENDIX-B"
              />

              <View style={styles.bottomContainer}>
                <Text style={styles.textHeader}>Must upload the signed APPENDIX B document</Text>
                <OLMSFileUploadItem
                  control={control}
                  name="uploadSignedDoc"
                  text="Upload the signed APPENDIX B doc."
                  label="uploadSignedDoc"
                  handleSelectFile={(upload) =>
                    handlePesticideDocumentUpload(upload, {
                      application,
                      fileUpload,
                      deleteUploadFile,
                      showLoading,
                      hideLoading,
                      setValue,
                      watch,
                    })
                  }
                  handleRemoveFile={(name) =>
                    handlePesticideDocumentRemove(name, {
                      application,
                      fileUpload,
                      deleteUploadFile,
                      showLoading,
                      hideLoading,
                      setValue,
                      watch,
                    })
                  }
                  errorMessage={errors.uploadSignedDoc?.message}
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
          title="Appendix - B Report"
        />
      </View>
    </OLMSHeader>
  );
}

export default AddPesticideBReport;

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
    // borderWidth: 1,
    // borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 10,
    padding: 14,
    backgroundColor: theme.colors.olms_primary_white,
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
    backgroundColor: theme.colors.olms_light_gray_2,
  },
  textHeader: {
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_dark_teal,
  },
  bottomContainer: {
    marginVertical: 20,
  },
  quantitySection: {
    marginVertical: 10,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 10,
    padding: 14,
    backgroundColor: theme.colors.olms_primary_white,
  },
  quantityText: {
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 10,
  },
});
