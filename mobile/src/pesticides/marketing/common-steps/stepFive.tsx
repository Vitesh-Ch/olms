import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { addressValidation } from '../../../../shared/validation/validation-schema';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { theme } from '../../../theme/core';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import { stepFiveMarketingPesticidesPreviews } from '../../../../shared/utilities/document-preview/pesticides';
import { usePreview } from '../../../composable/Pdf';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';

interface Step {
  nextStep: (
    data:
      | Partial<ApPesticideMarketingOwnProductsFormData>
      | Partial<NonApPesticidesMarketingOwnProductsFormData>
      | Partial<PesticideCoMarketingFormData>
      | Partial<PesticideMarketingByOthersFormData>,
  ) => void;
  prevStep: () => void;
  pesticidesData:
  | ApPesticideMarketingOwnProductsApplication
  | NonApPesticidesMarketingOwnProductsApplication
  | PesticideCoMarketingApplication
  | PesticideMarketingByOthersApplication;
}

const StepFive: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const [selectedPreviewKey, setSelectedPreviewKey] = React.useState<string | null>(null);
  const [pdfBytesMap, setPdfBytesMap] = React.useState<Record<string, Uint8Array>>({});
  const saleAddressData = pesticidesData?.formData?.saleAddress || ([] as Address[]);
  const stepFiveValidation = z.object({
    saleAddress: z.array(addressValidation(false ,true, false, true, false, true)),
  });
  const { fetchDocument } = usePreview();

  const { showLoading, hideLoading } = useLoadingSpinner();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(stepFiveValidation),
    mode: 'all',
    defaultValues: {
      saleAddress:
        saleAddressData.length > 0
          ? saleAddressData
          : [
            {
              address: '',
              doorNo: '',
              location: '',
              district: '',
              subDivision: '',
              mmc: '',
              vtc: '',
              pinCode: '',
            },
          ],
    },
  });

  useEffect(() => {
    const defaultValues = {
      saleAddress: saleAddressData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [saleAddressData, reset, control._defaultValues]);

  const documentPreviews = Object.entries(stepFiveMarketingPesticidesPreviews).map(
    ([key, value]) => ({
      text: value,
      value: key,
    }),
  );

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'saleAddress',
  });
  const handlesPreview = async (key: string) => {
    showLoading();
    try {
      const res = await fetchDocument(key);
      if (!res) {
        console.warn(`No response for key: ${key}`);
        return;
      }
      setPdfBytesMap((prev) => ({
        ...prev,
        [key]: res,
      }));
      setSelectedPreviewKey(key);
    } catch (error) {
      console.error('error', error);
    } finally {
      hideLoading();
    }
  };

  const memoizedPdfBytesMap = React.useMemo(() => pdfBytesMap, [pdfBytesMap]);

  const renderSaleAddress = () =>
    fields.map((field, index) => {
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Sale address {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this sale address ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`saleAddress.${index}`}
            errors={errors.saleAddress?.[index]}
          />

          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Address"
                disabled={!isValid || isSubmitting}
                onPress={() =>
                  append({
                    address: '',
                    doorNo: '',
                    location: '',
                    district: '',
                    subDivision: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    coordinates: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

  const handleStepFive = (
    data:
      | Partial<ApPesticideMarketingOwnProductsFormData>
      | Partial<NonApPesticidesMarketingOwnProductsFormData>
      | Partial<PesticideCoMarketingFormData>
      | Partial<PesticideMarketingByOthersFormData>
  ) => {
    nextStep(data);
  };

  const handleStepFivePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Sale / Stock Point address in AP</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>

      <View style={styles.addressOutline}>{renderSaleAddress()}</View>

      <View style={styles.headerContainer}>
        <Text style={styles.fieldsheader}>
          {Messages.DisplayMessages.must_download_documents}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
        <Text style={styles.helpText}>{Messages.DisplayMessages.download_description}</Text>
      </View>

      {documentPreviews.map((preview) => (
        <View key={preview.value}>
          <PreviewCheck
            text={preview.text.text}
            onPress={() => handlesPreview(preview.text.key)}
            fileName={preview.text.fileName}
            pdfBytes={memoizedPdfBytesMap[preview.text.key] ?? null}
            isActive={selectedPreviewKey === preview.text.key}
          />
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepFivePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepFive, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default StepFive;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  addressOutline: {
    marginTop: 10,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 150,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  headerContainer: {
    alignContent: 'center',
    alignItems: 'flex-start',
  },
  helpText: { fontSize: theme.fontSizes.olms_medium, fontWeight: 500, marginVertical: 5 },
});
