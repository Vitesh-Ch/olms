import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistPurchaseOrTakeoverOfFirm,
  DistrictAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  DocumentSchemaMobile,
  sourceCertificatesSchema,
} from '../../../../shared/validation/schemas';
import { DistPurchaseOrTakeOverFirmDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { Crop } from '../../../../shared/utilities/enum/crop';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import {
  FormDataType,
  AmendmentType,
} from '../../../../shared/interfaces/seeds/seedsTypes';

interface Step {
  application: SeedsDistrictApplication;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
  prevStep: () => void;
}

const PurchaseOrTakenOverOfFirm: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const oldPurchaseFirm = application?.formData?.sourceCertificateDetails;
  const purchaseFirm = application?.amendmentData?.purchaseOfTheFirm;

  const _defaultValues: Partial<DistrictAmendmentType> = {
    purchaseOfTheFirm: {
      oldPurchaseFirm:
        oldPurchaseFirm?.length > 0
          ? oldPurchaseFirm
          : [
            {
              firmName: '',
              firmAddress: '',
              licenseNumber: '',
              expiryDate: undefined,
              cropKind: [],
            },
          ],
      purchaseFirm:
        purchaseFirm?.purchaseFirm && purchaseFirm?.purchaseFirm.length > 0
          ? purchaseFirm?.purchaseFirm
          : [
            {
              firmName: '',
              firmAddress: '',
              licenseNumber: '',
              expiryDate: undefined,
              cropKind: [],
            },
          ],
      requiredDocs: purchaseFirm?.requiredDocs || {
        requestLetterOfTheFirm: [] as Document[],
        letterOfBindingOver: [] as Document[],
        registeredDocumentOfMerger: [] as Document[],
        certificateIssuedByRegistrar: [] as Document[],
        selfCertifiedNonConvictionCertificate: [] as Document[],
        latestFormD: [] as Document[],
        otherRelevantDocuments: [] as Document[],
      },
    },
  };

  const purchaseOrTakenOverSchema = z.object({
    purchaseOfTheFirm: z.object({
      oldPurchaseFirm: z.array(sourceCertificatesSchema),
      purchaseFirm: z.array(sourceCertificatesSchema),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(DistPurchaseOrTakeOverFirmDocs).map((key) => [
            key,
            key === 'otherRelevantDocuments'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }),
  });

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(purchaseOrTakenOverSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    reset(_defaultValues);
  }, [application, reset]);

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));

  const { fields: oldPurchaseFirmFields, remove: removeOldPurchaseFirm } = useFieldArray({
    control,
    name: 'purchaseOfTheFirm.oldPurchaseFirm',
    keyName: 'id',
  });

  const {
    fields: purchaseFirmFields,
    append: appendPurchaseFirm,
    remove: removePurchaseFirm,
  } = useFieldArray({
    control,
    name: 'purchaseOfTheFirm.purchaseFirm',
    keyName: 'id',
  });

  const handleDocumentUpload = async (field: keyof DistPurchaseOrTakeoverOfFirm, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url,label }));
        const existingDocs = watch(`purchaseOfTheFirm.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`purchaseOfTheFirm.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof DistPurchaseOrTakeoverOfFirm, fileName: string) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`purchaseOfTheFirm.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.purchaseOfTheFirm?.requiredDocs,
            [field]: docs.reduce((acc: Document[], doc) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
            }, [] as Document[]),
          },
        },
      };

      if (removeDoc && application.id)
        await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
      setValue(
        `purchaseOfTheFirm.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };
  const isLastPurchaseFirmFilled = () => {

    const firms = watch('purchaseOfTheFirm.purchaseFirm') || [];
    const lastFirm = firms[firms.length - 1];

    if (!lastFirm) return false;

    return (
      !!lastFirm.firmName?.trim() &&
      !!lastFirm.firmAddress?.trim() &&
      !!lastFirm.licenseNumber?.trim() &&
      !!lastFirm.expiryDate &&
      Array.isArray(lastFirm.cropKind) &&
      lastFirm.cropKind.length > 0
    );
  };

  const renderDocumentBox = () => (
    <View>
      {Object.entries(DistPurchaseOrTakeOverFirmDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`purchaseOfTheFirm.requiredDocs.${key as keyof DistPurchaseOrTakeoverOfFirm}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof DistPurchaseOrTakeoverOfFirm, upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(key as keyof DistPurchaseOrTakeoverOfFirm, name)
            }
            errorMessage={
              errors.purchaseOfTheFirm?.requiredDocs?.[key as keyof DistPurchaseOrTakeoverOfFirm]
                ?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const renderOldPurchaseFirm = () =>
    oldPurchaseFirmFields.map((field, index) => (
      <View key={field.id} style={style.certificateSection}>
        <View style={style.removeContainer}>
          <Text style={style.subHeadingText}>
            {Messages.PageDescriptions.step4.subTitle} {index + 1}
          </Text>
          {oldPurchaseFirmFields.length > 1 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this purchase firm ${index + 1}?`,
                    () => removeOldPurchaseFirm(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSInputField
          label="Name of Firm"
          control={control}
          name={`purchaseOfTheFirm.oldPurchaseFirm.${index}.firmName`}
          errorMessage={errors.purchaseOfTheFirm?.oldPurchaseFirm?.[index]?.firmName?.message}
          disabled
        />
        <OLMSInputField
          label="Address of the Firm"
          control={control}
          name={`purchaseOfTheFirm.oldPurchaseFirm.${index}.firmAddress`}
          errorMessage={errors.purchaseOfTheFirm?.oldPurchaseFirm?.[index]?.firmAddress?.message}
          disabled
        />
        <OLMSInputField
          label="Seed License Number"
          control={control}
          name={`purchaseOfTheFirm.oldPurchaseFirm.${index}.licenseNumber`}
          errorMessage={errors.purchaseOfTheFirm?.oldPurchaseFirm?.[index]?.licenseNumber?.message}
          disabled
        />
        <OLMSDatePicker
          label="Valid Upto"
          control={control}
          name={`purchaseOfTheFirm.oldPurchaseFirm.${index}.expiryDate`}
          disabled
        />
        <OLMSMultiSelectField
          label="Crop Name"
          control={control}
          name={`purchaseOfTheFirm.oldPurchaseFirm.${index}.cropKind`}
          data={cropData}
          errorMessage={errors?.purchaseOfTheFirm?.oldPurchaseFirm?.[index]?.cropKind?.message}
          isDisabled
        />
      </View>
    ));

  const renderNewPurchaseFirm = () =>
    purchaseFirmFields.map((field, index) => (
      <View key={field.id} style={style.certificateSection}>
        <View style={style.removeContainer}>
          <Text style={style.subHeadingText}>
            {Messages.PageDescriptions.step4.subTitle} {index + 1}
          </Text>
          {purchaseFirmFields.length > 1 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this purchase firm ${index + 1}?`,
                    () => removePurchaseFirm(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSInputField
          label="Name of Firm"
          control={control}
          name={`purchaseOfTheFirm.purchaseFirm.${index}.firmName`}
          errorMessage={errors.purchaseOfTheFirm?.purchaseFirm?.[index]?.firmName?.message}
        />
        <OLMSInputField
          label="Address of the Firm"
          control={control}
          name={`purchaseOfTheFirm.purchaseFirm.${index}.firmAddress`}
          errorMessage={errors.purchaseOfTheFirm?.purchaseFirm?.[index]?.firmAddress?.message}
        />
        <OLMSInputField
          label="Seed License Number"
          control={control}
          name={`purchaseOfTheFirm.purchaseFirm.${index}.licenseNumber`}
          errorMessage={errors.purchaseOfTheFirm?.purchaseFirm?.[index]?.licenseNumber?.message}
        />
        <OLMSDatePicker
          label="Valid Upto"
          control={control}
          name={`purchaseOfTheFirm.purchaseFirm.${index}.expiryDate`}
        />
        <OLMSMultiSelectField
          label="Crop Name"
          control={control}
          name={`purchaseOfTheFirm.purchaseFirm.${index}.cropKind`}
          data={cropData}
          errorMessage={errors?.purchaseOfTheFirm?.purchaseFirm?.[index]?.cropKind?.message}
        />
        {index === purchaseFirmFields.length - 1 && (
          <View style={style.container1}>
            <OLMSButton
              title="+ Add Purchase Firm"
              onPress={() =>
                appendPurchaseFirm({
                  firmName: '',
                  firmAddress: '',
                  licenseNumber: '',
                  expiryDate: undefined,
                  cropKind: [],
                })
              }
              buttonSizeStyle={style.buttonContainer1}
              buttonStyle={style.buttonText}
              disabled={!isLastPurchaseFirmFilled()}
            />
          </View>
        )}
      </View>
    ));

  const submitPurchaseFirm = (data: Partial<DistrictAmendmentType>) => {
    console.log('Validated Data for Amendment step of purchase or taken over of firm:', data);
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmSaleAddress.title}
        </Text>
      </View>
      <View style={style.boxContainer}>{renderOldPurchaseFirm()}</View>

      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmSaleAddress.title1}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <View style={style.boxContainer}>{renderNewPurchaseFirm()}</View>

      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>
        {Messages.DisplayMessages.ammendments.purchaseOrTakenOverFirm.subTitle}
      </Text>
      {renderDocumentBox()}

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitPurchaseFirm)}
          rightIcon="chevron-forward"
          disabled={false}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};

export default PurchaseOrTakenOverOfFirm;

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  sectionTitle1: {
    marginTop: 20,
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  certificateSection: {
    marginBottom: 10,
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
    backgroundColor: theme.colors.olms_primary_white,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  buttonContainer1: {
    width: 150,
    marginTop: 10,
  },
  container1: {
    flexDirection: 'row-reverse',
  },
});
