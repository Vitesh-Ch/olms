import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFieldArray, useForm } from 'react-hook-form';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  RequiredDocsForNotifiedVarieties,
  StateAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Crop } from '../../../../shared/utilities/enum/crop';
import { ClassOfSeeds } from '../../../../shared/utilities/enum/classOfSeeds';
import { Messages } from '../../../../shared/utilities/messages';
import {
  billNoValidation,
  classOfSeedValidation,
  dateValidation,
  nameValidation,
  notifiedKindSchema,
  purchasedQuantityValidation,
  universityDetailsValidation,
  varietyValidation,
} from '../../../../shared/validation/validation-schema';
import { useSeeds } from '../../../composable/seeds';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { InclusionOfNotifiedVarietiesDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface Step {
  application: SeedsStateApplicationType;
  nextStep: (data: Partial<StateAmendmentType>) => void;
  prevStep: () => void;
}

const NotifiedVarieties: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const initialNotifiedVariety = {
    crop: undefined as Crop | undefined,
    variety: '',
    classOfSeed: '',
    quantity: undefined as number | undefined,
    billNo: '',
    billDate: null as Date | null,
    universityDetails: '',
  };

  const notifiedVarietiesForSale = application?.amendmentData?.inclusionOfNotifiedVarietiesForSale;

  const _defaultValues: Partial<StateAmendmentType> = {
    inclusionOfNotifiedVarietiesForSale: {
      notifiedKinds: notifiedVarietiesForSale?.notifiedKinds || [initialNotifiedVariety],
      requiredDocs: notifiedVarietiesForSale?.requiredDocs || {
        requestLetter: [] as Document[],
        originalSeedLicense: [] as Document[],
        nonConvitionCertificate: [] as Document[],
        latestFormD: [] as Document[],
        districtMarketPlan: [] as Document[],
        purchaseBills: [] as Document[],
        otherDocs: [] as Document[],
        seedProductionPlan: [] as Document[],
      },
    },
  };

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  // Enhanced validation schema for notified kinds
  const notifiedKindItemSchema = z.object({
    crop: nameValidation('Crop Name'),
    variety: varietyValidation('Variety'),
    classOfSeed: classOfSeedValidation('Class of Seed'),
    quantity: purchasedQuantityValidation('Purchased Quantity'),
    billNo: billNoValidation('Bill No'),
    billDate: dateValidation('Date'),
    universityDetails: universityDetailsValidation('University Details'),
  });

  const notifiedVarietiesSchema = z.object({
    inclusionOfNotifiedVarietiesForSale: z.object({
      notifiedKinds: z.array(notifiedKindItemSchema).nonempty('At least one variety is required'),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(InclusionOfNotifiedVarietiesDocs).map((key) => [
            key,
            key === 'otherDocs'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }),
  });

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
    reset,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(notifiedVarietiesSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [notifiedVarietiesForSale, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfNotifiedVarietiesForSale.notifiedKinds',
  });

  useEffect(() => {
    if (fields.length === 0) {
      append(initialNotifiedVariety as any);
    }
  }, [fields.length, append]);

  const cropData = Object.values(Crop).map((value) => ({
    label: value,
    value: value,
  }));

  const classOfSeedsData = Object.entries(ClassOfSeeds).map(([key, value]) => ({
    label: key === 'BREEDER_SEED' ? 'Breeder seed (B/s)' : 
           key === 'FOUNDATION_SEED' ? 'Foundation seed (F/s)' : 
           key === 'CERTIFIED_SEED' ? 'Certified seed (C/s)' : value,
    value: value,
  }));
  const isLastNotifiedKindFilled = () => {
    const kinds = watch('inclusionOfNotifiedVarietiesForSale.notifiedKinds') || [];
    const last = kinds[kinds.length - 1];

    if (!last) return false;

    return (
      last.crop?.trim() &&
      last.variety?.trim() &&
      last.classOfSeed?.trim() &&
      last.quantity &&
      last.billNo?.trim() &&
      last.billDate &&
      last.universityDetails?.trim()
    );
  };

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForNotifiedVarieties,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs =
          watch(`inclusionOfNotifiedVarietiesForSale.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfNotifiedVarietiesForSale.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (
    field: keyof RequiredDocsForNotifiedVarieties,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfNotifiedVarietiesForSale.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfNotifiedVarietiesForSale?.requiredDocs,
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
        `inclusionOfNotifiedVarietiesForSale.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const renderDocumentBox = () => {
    return (
      <View>
        {Object.entries(InclusionOfNotifiedVarietiesDocs).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`inclusionOfNotifiedVarietiesForSale.requiredDocs.${key as keyof RequiredDocsForNotifiedVarieties}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsForNotifiedVarieties, upload)
              }
              handleRemoveFile={(name) =>
                handleFileUploadRemove(key as keyof RequiredDocsForNotifiedVarieties, name)
              }
              errorMessage={
                errors.inclusionOfNotifiedVarietiesForSale?.requiredDocs?.[
                  key as keyof RequiredDocsForNotifiedVarieties
                ]?.message
              }
            />
          </View>
        ))}
      </View>
    );
  };

  const renderNotifiedKinds = () =>
    fields.map((field, index) => (
      <View key={field.id} style={style.notifiedKindSection}>
        <View style={style.removeContainer}>
          <Text style={style.subHeadingText}>
            {Messages.PageDescriptions.step4.notifiedSubTitle} {index + 1}
          </Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => remove(index)}
              />
            </View>
          )}
        </View>

        <OLMSSelectField
          label="Crop Name"
          data={cropData}
          control={control}
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.crop`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.crop?.message
          }
        />

        <OLMSInputField
          label="Variety"
          control={control}
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.variety`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.variety?.message
          }
        />

        <OLMSSelectField
          label="Class of seed"
          data={classOfSeedsData}
          control={control}
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.classOfSeed`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.classOfSeed
              ?.message
          }
        />

        <OLMSInputField
          label="Purchased quantity"
          control={control}
          keyboardType="numeric"
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.quantity`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.quantity?.message
          }
        />

        <OLMSInputField
          label="Bill No"
          control={control}
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.billNo`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.billNo?.message
          }
        />

        <OLMSDatePicker
          label="Date"
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.billDate`}
          control={control}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.billDate?.message
          }
        />

        <OLMSInputField
          label="University details"
          control={control}
          name={`inclusionOfNotifiedVarietiesForSale.notifiedKinds.${index}.universityDetails`}
          errorMessage={
            errors?.inclusionOfNotifiedVarietiesForSale?.notifiedKinds?.[index]?.universityDetails
              ?.message
          }
        />

        {index === fields.length - 1 && (
          <View style={style.container1}>
            <OLMSButton
              title="+ Add new"
              onPress={() => {
                append({
                  crop: undefined,
                  variety: '',
                  classOfSeed: '',
                  quantity: undefined,
                  billNo: '',
                  billDate: null,
                  universityDetails: '',
                });
                trigger(); // Trigger validation after adding new item
              }}
              buttonSizeStyle={style.buttonContainer1}
              buttonStyle={style.buttonText}
              disabled={!isLastNotifiedKindFilled()}
            />
          </View>
        )}
      </View>
    ));

  const submitNotifiedVarieties = (data: Partial<StateAmendmentType>) => {
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>{Messages.PageDescriptions.step4.title}</Text>
        <Ionicons name="information-circle" size={20} color={theme.colors.olms_primary_black} />
      </View>
      <View style={style.boxContainer}>{renderNotifiedKinds()}</View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>Inclusion of Notified varieties for sale</Text>
      {renderDocumentBox()}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(submitNotifiedVarieties)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};

const style = StyleSheet.create({
  container: {
    padding: 20,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  note: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 500,
    marginBottom: 15,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  notifiedKindSection: {
    marginBottom: 10,
  },
  buttonContainer1: {
    width: Platform.OS === 'android' ? 150 : 200,
    marginTop: 10,
  },
  container1: {
    paddingLeft: 170,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  removeButton: {
    backgroundColor: 'red',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    width: 'auto',
    height: 'auto',
  },

  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  textView: {
    flex: 1,
    marginLeft: 10,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_normal,
  },
  previewIcon: {
    marginLeft: 5,
  },
  disabledBox: {
    opacity: 0.5,
    backgroundColor: theme.colors.olms_light_white,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
  },
  disabledText: {
    color: theme.colors.olms_light_gray_2,
  },
  disabledImage: {
    opacity: 0.5,
  },
  closeIcon: { flexDirection: 'row-reverse' },
});

export default NotifiedVarieties;
