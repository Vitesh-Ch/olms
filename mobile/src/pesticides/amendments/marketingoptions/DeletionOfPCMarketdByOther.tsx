import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { FieldErrors, useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSPreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  authorizedPerson,
  deletionOfProduct,
} from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';

import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { LicenceStackParamList } from '../../../routes/RootStackParam';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { RequiredDocsPersonResponsibleDayToDay } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingAmendments } from '../../../../shared/utilities/enum/amendments';
import {
  InclusionOfProductsDocs,
} from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionOfProducts';
import {
  InclusionOfProductsOtherThanAPSchema,
} from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import {
  DeletedInsecticides,
  DeletionOfInsecticide,
} from '../../../../shared/interfaces/pesticides/amendment/marketing/deletionOfProducts';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';
import { usePreview } from '../../../composable/Pdf';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';

// Import the schema and interface created
interface Step {
  Application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
  formdata: Pesticide[];
  endorsmentNumber: string;
}

const DeletionOfPCComarketing: React.FC<Step> = ({
  Application,
  nextStep,
  prevStep,
  formdata,
  endorsmentNumber,
}) => {
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingingAmendmentLicenseForm'>>();
  const license = route.params?.license as Form;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const amendmentData =
    Application?.amendmentData?.deletionOfInsecticideInPC || ({} as DeletionOfInsecticide);
  const heading = PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE;
  const insecticideOptions = formdata;
  const { previewDataMarketingAmendments } = usePreview();
  const [data, setData] = useState<string | null>(null);
  console.log('options: ', insecticideOptions);
     const marketingByOthersUnits = {
    own: (Application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [],
    other: (Application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp || [],
    coMarketing:
      (Application?.formData as PesticideMarketingByOthersFormData)?.coMarketingbyOthersManufacturingUnit || [],
  };

  const getUnits = (): ManufacturingUnitDetails[] => {
    return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other, ...marketingByOthersUnits.coMarketing];
  };

  const manufacturingUnits = getUnits();

  // Create dropdown options for manufacturing units
  const manufacturedByOptions = useMemo(() => {
    return manufacturingUnits
      .filter((unit) => unit.firmName && unit.address)
      .map((unit) => ({
        value: `${unit.firmName} - ${unit.address}`,
        label: `${unit.firmName} - ${unit.address}`,
      }));
  }, [manufacturingUnits]);
  const _defaultValues: Partial<MarketingAmendmentType> = {
    deletionOfInsecticideInPC: {
      deletedInsecticides:
        amendmentData?.deletedInsecticides && amendmentData?.deletedInsecticides.length > 0
          ? amendmentData?.deletedInsecticides
          : ([
              {
                indexesToDelete: [],
                nameOfInsecticides:[],
                existingInsecticides:[],
                manufactureUnit: '',
              },
            ] as DeletedInsecticides[]),
      // indexesToDelete: amendmentData?.indexesToDelete || ([] as number[]),
      // nameOfInsecticides:
      //   amendmentData?.nameOfInsecticides?.length > 0 ? amendmentData?.nameOfInsecticides : [],
      // existingInsecticides: amendmentData?.existingInsecticides || ([] as Pesticide[]),
      requiredDocs: {
        copyOfManufacturingLicenseFormIII:
          amendmentData?.requiredDocs?.copyOfManufacturingLicenseFormIII || ([] as Document[]),
        copyOfPreviousEndorsement:
          amendmentData?.requiredDocs?.copyOfPreviousEndorsement || ([] as Document[]),
        affidavitPersonResponsible:
          amendmentData?.requiredDocs?.affidavitPersonResponsible || ([] as Document[]),
        attestedCopyOfCIB: amendmentData?.requiredDocs?.attestedCopyOfCIB || ([] as Document[]),
        copiesOfLabels: amendmentData?.requiredDocs?.copiesOfLabels || ([] as Document[]),
        monthlySales: amendmentData?.requiredDocs?.monthlySales || ([] as Document[]),
        requestLetterAndApproval:
          amendmentData?.requiredDocs?.requestLetterAndApproval || ([] as Document[]),
        copyOfMarketing: amendmentData?.requiredDocs?.copyOfMarketing || ([] as Document[]),
        copyOfPreviousPc: amendmentData?.requiredDocs?.copyOfPreviousPc || ([] as Document[]),
        copyOfResolution: amendmentData?.requiredDocs?.copyOfResolution || ([] as Document[]),
        copyOfPcs: amendmentData?.requiredDocs?.copyOfPcs || ([] as Document[]),
        letterOfRequestingApproval:
          amendmentData?.requiredDocs?.letterOfRequestingApproval || ([] as Document[]),
      },
    },
  };
  const sharedRequiredDocs = z.object({
    copyOfManufacturingLicenseFormIII: z
      .array(DocumentSchemaMobile)
      .nonempty('copy Of ManufacturingLicenseForm III is required'),
    copyOfPreviousEndorsement: z
      .array(DocumentSchemaMobile)
      .nonempty('Copy Of Previous Endorsement is required'),
    affidavitPersonResponsible: z
      .array(DocumentSchemaMobile)
      .nonempty('Affidavit Person Responsible is required'),
    attestedCopyOfCIB: z.array(DocumentSchemaMobile).nonempty('Attested Copy Of CIB is required'),
    copyOfResolution: z.array(DocumentSchemaMobile).nonempty('Copy Of Resolution is required'),
    copiesOfLabels: z.array(DocumentSchemaMobile).nonempty('Copies Of Labels is required'),
    monthlySales: z.array(DocumentSchemaMobile).nonempty('Monthly Sales is required'),
    requestLetterAndApproval: z
      .array(DocumentSchemaMobile)
      .nonempty('Request Letter And Approval is required'),
    copyOfPreviousPc: z.array(DocumentSchemaMobile).nonempty('Copy Of Previous Pc is required'),
    copyOfMarketing: z.array(DocumentSchemaMobile).nonempty('Copy Of Marketing is required'),
    copyOfPcs: z.array(DocumentSchemaMobile).nonempty('Copy Of Pcs is required'),
    letterOfRequestingApproval: z
      .array(DocumentSchemaMobile)
      .nonempty('Letter Of Requesting Approval is required'),
  });

  const schema = z.object({
    deletionOfInsecticideInPC: z.object({
      deletedInsecticides: z
        .array(
          z.object({
            manufactureUnit:z.string().nonempty('Manufacturing unit is required'),
            nameOfInsecticides:z.array(z.string()).min(1, { message: 'At least one insecticide is required' }),
        }),),
    //   nameOfInsecticides: z
    //     .array(z.string())
    //     .min(1, { message: 'At least one insecticide is required' }),
      requiredDocs: sharedRequiredDocs,
    }),
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [Application, reset, control._defaultValues]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'deletionOfInsecticideInPC.deletedInsecticides',
  });

  
  const submit = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

  const handleDocumentUpload = async (field: keyof InclusionOfProductsDocs, file: Upload) => {
    if (!file || !Application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(Application.id, file);
      console.log('response :', res);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs = watch(`deletionOfInsecticideInPC.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfInsecticideInPC.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };
  const handleRemove = async (field: keyof InclusionOfProductsDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`deletionOfInsecticideInPC.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedApplication: any = {
        ...Application,
        amendmentData: {
          ...Application?.amendmentData,
          requiredDocuments: {
            ...Application.amendmentData?.deletionOfInsecticideInPC?.requiredDocs,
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
      if (docToRemove && Application.id)
        await deleteUploadFile(docToRemove.url, Application.id, updatedApplication);

      setValue(
        `deletionOfInsecticideInPC.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handlePreview = async () => {
    if (!Application.id || !license.subCategory) {
      setData(null);
      return;
    }
    console.log('subcategory: ', license.subCategory);
    try {
      const data = await previewDataMarketingAmendments(Application.id, license.subCategory);
      setData(data);
    } catch (error) {
      console.error('Error fetching preview data:', error);
      setData(null);
    }
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };

  return (
    <>
      <View style={styles.headingTextContainer}>
        <Text style={styles.headingText}>Existing Product Details</Text>
      </View>

      <View style={styles.section1}>
        <Text>Endorsement No:</Text>
        <Text>{endorsmentNumber}</Text>

        <OLMSPreviewCheck
          text={'List of existing insecticides'}
          onPress={handlePreview}
          fileName="PreviewDocument"
          pdfBase64Input={data ?? ''}
        />
      </View>

      <View style={styles.container}>
        <Text style={styles.fieldsheader}>
          Proposed Insecticide<Text style={styles.requiredIcon}>*</Text>
        </Text>

        {fields.map((field, index) => {
          const selectedUnit = watch(
            `deletionOfInsecticideInPC.deletedInsecticides.${index}.manufactureUnit`,
          );
          const selectedManufacturingUnit = manufacturingUnits.find(
            (unit) => `${unit.firmName} - ${unit.address}` === selectedUnit,
          );

          const pesticideOptions = (
            selectedManufacturingUnit?.pesticides ?? []
          ).map((p,i) => ({
            value: i.toString(), 
            label: p.name,
          }));

          return (
            <View key={field.id} style={styles.cardContainer}>
              {fields.length > 1 && (
                <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
              <Text style={styles.personHeading}>Marketing {index + 1}</Text>
              <OLMSSelectField
                label={'Choose manufacturing unit'}
                data={manufacturedByOptions}
                control={control}
                name={`deletionOfInsecticideInPC.deletedInsecticides.${index}.manufactureUnit`}
                errorMessage={
                  errors?.deletionOfInsecticideInPC?.deletedInsecticides?.[index]?.manufactureUnit
                    ?.message
                }
                onSelect={(value) => {
                  setValue(
                    `deletionOfInsecticideInPC.deletedInsecticides.${index}.manufactureUnit`,
                    value,
                    { shouldValidate: true },
                  );
                }}
              />
              <OLMSMultiSelectField
                control={control}
                name={`deletionOfInsecticideInPC.deletedInsecticides.${index}.nameOfInsecticides`}
                label="Select insecticides"
                errorMessage={errors.deletionOfInsecticideInPC?.deletedInsecticides?.[index]?.nameOfInsecticides?.message}
                data={pesticideOptions}
              />

              <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                <OLMSButton
                  title="+ Add pesticide"
                  onPress={() =>
                    append({
                      indexesToDelete: [],
                      nameOfInsecticides: [],
                      existingInsecticides: [],
                      manufactureUnit: '',
                    })
                  }
                  buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}
                />
              </View>
            </View>
          );
        })}

        <Text style={styles.fieldsheader}>
          List of Required Documents<Text style={styles.requiredIcon}>*</Text>
        </Text>
        <Text style={{ paddingVertical: 4 }}>{heading}</Text>

        {Object.entries(InclusionOfProductsOtherThanAPSchema).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`deletionOfInsecticideInPC.requiredDocs.${key as keyof InclusionOfProductsDocs}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof InclusionOfProductsDocs, upload)
              }
              handleRemoveFile={(name) => handleRemove(key as keyof InclusionOfProductsDocs, name)}
              errorMessage={
                errors.deletionOfInsecticideInPC?.requiredDocs?.[
                  key as keyof InclusionOfProductsDocs
                ]?.message
              }
            />
          </View>
        ))}
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={prevStep}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidations)}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  cardContainer: {
    padding: 10,
    marginVertical: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray_2,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  closeIcon: {
    alignSelf: 'flex-end',
  },
  personHeading: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  section1: {
    marginTop: 10,
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
  },

  section: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 5,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_light_gray,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default DeletionOfPCComarketing;
