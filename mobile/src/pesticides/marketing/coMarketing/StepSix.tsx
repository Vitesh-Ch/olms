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
import { stepSixMarketingPesticidesCoMarketingAP } from '../../../../shared/utilities/document-preview/pesticides';
import OLMSButton from '../../../shared/components/OLMSButton';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticidesCoMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs';

interface Step {
  pesticidesData: PesticideCoMarketingApplication;
  nextStep: (data: PesticidesCoMarketingRequiredDocs) => void;
  prevStep: () => void;
}

const StepSixCoMarketing: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.coMarketingApRequiredDocs ??
    ({} as PesticidesCoMarketingRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const stepSixSchema = z.object({
    coMarketingApRequiredDocs: z.object(
      Object.fromEntries(
        Object.keys(stepSixMarketingPesticidesCoMarketingAP).map((key) => [
          key,
          key === 'otherDocs'
            ? z.array(DocumentSchemaMobile).optional()
            : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
        ]),
      ),
    ),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
    defaultValues: {
      coMarketingApRequiredDocs: {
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
        districtLicense: requiredDocsData.districtLicense ?? ([] as Document[]),
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      coMarketingApRequiredDocs: requiredDocsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (
    field: keyof PesticidesCoMarketingRequiredDocs,
    file: Upload,
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`coMarketingApRequiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) => index === self.findIndex((d) => d.id === doc.id),
        );

        setValue(`coMarketingApRequiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof PesticidesCoMarketingRequiredDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`coMarketingApRequiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: PesticideCoMarketingApplication = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          coMarketingApRequiredDocs: {
            ...pesticidesData.formData.coMarketingApRequiredDocs,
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
      if (docToRemove && pesticidesData.id)
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedFormData);

      setValue(
        `coMarketingApRequiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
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

  const handleStepSix = async (data: {
    coMarketingApRequiredDocs: PesticidesCoMarketingRequiredDocs;
  }) => {
    console.log(' step 6 data', JSON.stringify(data));
    nextStep(data.coMarketingApRequiredDocs);
  };

  const handleStepSixError = (errors: unknown) => {
    console.log('handleStepSixError', JSON.stringify(errors));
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
          {Object.entries(stepSixMarketingPesticidesCoMarketingAP).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`coMarketingApRequiredDocs.${key as keyof PesticidesCoMarketingRequiredDocs}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof PesticidesCoMarketingRequiredDocs, upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove(key as keyof PesticidesCoMarketingRequiredDocs, name)
                }
                errorMessage={
                  errors.coMarketingApRequiredDocs?.[key as keyof PesticidesCoMarketingRequiredDocs]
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
          onPress={handleSubmit(handleStepSix, handleStepSixError)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default StepSixCoMarketing;
