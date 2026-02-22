import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { z } from 'zod';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../seeds/steps/formstyles';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../../shared/components/OLMSButton';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingRequriedDocs.interface';
import { stepSixMarketingPesticidesOtherAP } from '../../../../shared/utilities/document-preview/pesticides';

interface Step {
  pesticidesData: NonApPesticidesMarketingOwnProductsApplication;
  nextStep: (data: NonApPesticidesMarketingRequiredDocs) => void;
  prevStep: () => void;
}

const StepSixOtherAP: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.otherApRequiredDocs ?? ({} as NonApPesticidesMarketingRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const otherApRequiredDocsSchema = z.object({
    otherApRequiredDocs: z.object({
      requestLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      formIII: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      affidavit: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      undertakingDocs: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      resolutionCopy: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      responsiblePersonDocs: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      authorizedPersonDocs: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      monthlySalesReport: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      nonOffenceCertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      qualityPerformanceCertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      leaflets: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      addressOfOffice: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      declaration: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      copiesOfPCs: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      cibrcDocs: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      otherDocs: z.array(DocumentSchemaMobile).optional(),
    })
  })

  type OtherApRequiredDocsForm = {
    otherApRequiredDocs: NonApPesticidesMarketingRequiredDocs;
  };
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<OtherApRequiredDocsForm>({
    resolver: zodResolver(otherApRequiredDocsSchema),
    mode: 'all',
    defaultValues: {
      otherApRequiredDocs: {
        requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
        formIII: requiredDocsData.formIII ?? ([] as Document[]),
        affidavit: requiredDocsData.affidavit ?? ([] as Document[]),
        undertakingDocs: requiredDocsData.undertakingDocs ?? ([] as Document[]),
        resolutionCopy: requiredDocsData.resolutionCopy ?? ([] as Document[]),
        responsiblePersonDocs: requiredDocsData.responsiblePersonDocs ?? ([] as Document[]),
        authorizedPersonDocs: requiredDocsData.authorizedPersonDocs ?? ([] as Document[]),
        monthlySalesReport: requiredDocsData.monthlySalesReport ?? ([] as Document[]),
        nonOffenceCertificate: requiredDocsData.nonOffenceCertificate ?? ([] as Document[]),
        qualityPerformanceCertificate:
          requiredDocsData.qualityPerformanceCertificate ?? ([] as Document[]),
        cibrcDocs: requiredDocsData.cibrcDocs ?? ([] as Document[]),
        leaflets: requiredDocsData.leaflets ?? ([] as Document[]),
        addressOfOffice: requiredDocsData.addressOfOffice ?? ([] as Document[]),
        declaration: requiredDocsData.declaration ?? ([] as Document[]),
        copiesOfPCs: requiredDocsData.copiesOfPCs ?? ([] as Document[]),
        otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      },
    },
  });


  useEffect(() => {
    const defaultValues = {
      otherApRequiredDocs: requiredDocsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (
    field: keyof NonApPesticidesMarketingRequiredDocs,
    file: Upload,
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const docs = watch(`otherApRequiredDocs.${field}`) ?? [];
        const existingDocs = Array.isArray(docs) ? docs : [docs];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`otherApRequiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof NonApPesticidesMarketingRequiredDocs,
    fileName: string,
  ) => {
    try {
      showLoading();
      const docsRaw = watch(`otherApRequiredDocs.${field}`) ?? [];
      const docs = Array.isArray(docsRaw) ? docsRaw : [docsRaw];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: NonApPesticidesMarketingOwnProductsApplication = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          otherApRequiredDocs: {
            ...pesticidesData.formData.otherApRequiredDocs,
            [field]: Array.isArray(docs)
              ? docs.reduce((acc: Document[], doc) => {
                if (doc.name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[])
              : [],
          },
        },
      };
      if (docToRemove && pesticidesData.id)
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedFormData);

      setValue(
        `otherApRequiredDocs.${field}`,
        Array.isArray(docs) ? docs.filter((doc) => doc.name !== fileName) : [],
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const handleStepSix = async (data: NonApPesticidesMarketingRequiredDocs) => {
    nextStep(data);
  };

  return (
    <View style={formStyles.sixth_form_head}>
      <View style={formStyles.sixth_form}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            {Messages.ApplicantFormMessages.six_header_text}
          </Text>
          <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>
        <View>
          {Object.entries(stepSixMarketingPesticidesOtherAP).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`otherApRequiredDocs.${key as keyof NonApPesticidesMarketingRequiredDocs}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof NonApPesticidesMarketingRequiredDocs, upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove(key as keyof NonApPesticidesMarketingRequiredDocs, name)
                }
                errorMessage={
                  errors.otherApRequiredDocs?.[key as keyof NonApPesticidesMarketingRequiredDocs]
                    ?.message
                }
              />
            </View>
          ))}
        
        </View>
      </View>
      <View style={formStyles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title="Preview"
          onPress={handleSubmit(
            (data) => handleStepSix(data.otherApRequiredDocs),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default StepSixOtherAP;
