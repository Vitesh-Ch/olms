import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApPesticideMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingRequiredDocs.interface';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { z } from 'zod';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../seeds/steps/formstyles';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { stepSixMarketingPesticidesWithInAP } from '../../../../shared/utilities/document-preview/pesticides';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface Step {
  pesticidesData: ApPesticideMarketingOwnProductsApplication;
  nextStep: (data: ApPesticideMarketingRequiredDocs) => void;
  prevStep: () => void;
}

const StepSix: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.apRequiredDocs ?? ({} as ApPesticideMarketingRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const stepSixSchema = z.object({
    apRequiredDocs: z.object(
      Object.fromEntries(
        Object.keys(stepSixMarketingPesticidesWithInAP).map((key) => [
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
      apRequiredDocs: {
        requestLetter: requiredDocsData.requestLetter ?? ([] as Document[]),
        formIII: requiredDocsData.formIII ?? ([] as Document[]),
        affidavit: requiredDocsData.affidavit ?? ([] as Document[]),
        undertakingDocs: requiredDocsData.undertakingDocs ?? ([] as Document[]),
        resolutionCopy: requiredDocsData.resolutionCopy ?? ([] as Document[]),
        responciblePersonDocs: requiredDocsData.responciblePersonDocs ?? ([] as Document[]),
        authorizedPersonDocs: requiredDocsData.authorizedPersonDocs ?? ([] as Document[]),
        monthlySalesReport: requiredDocsData.monthlySalesReport ?? ([] as Document[]),
        nonOffenceCertificate: requiredDocsData.nonOffenceCertificate ?? ([] as Document[]),
        qualityPerformanceCertificate:
          requiredDocsData.qualityPerformanceCertificate ?? ([] as Document[]),
        leaflets: requiredDocsData.leaflets ?? ([] as Document[]),
        addressOfOffice: requiredDocsData.addressOfOffice ?? ([] as Document[]),
        declaration: requiredDocsData.declaration ?? ([] as Document[]),
        copiesOfPCs: requiredDocsData.copiesOfPCs ?? ([] as Document[]),
        districtLicense: requiredDocsData.districtLicense ?? ([] as Document[]),
        otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      apRequiredDocs: requiredDocsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (
    field: keyof ApPesticideMarketingRequiredDocs,
    file: Upload,
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`apRequiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) => index === self.findIndex((d) => d.id === doc.id),
        );

        setValue(`apRequiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof ApPesticideMarketingRequiredDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`apRequiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedFormData: ApPesticideMarketingOwnProductsApplication = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          apRequiredDocs: {
            ...pesticidesData.formData.apRequiredDocs,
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
        `apRequiredDocs.${field}`,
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

  const handleStepSix = async (data: { apRequiredDocs: ApPesticideMarketingRequiredDocs }) => {
    nextStep(data.apRequiredDocs);
  };

  const handleStepSixError = (errors: unknown) => {
    console.log('handleStepSixError', errors);
  };

  return (
    <View style={{ padding: 10 }}>
      <View style={formStyles.sixth_form}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            {Messages.ApplicantFormMessages.six_header_text}
          </Text>
          <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
          <Ionicons name="information-circle" size={20} color={theme.colors.olms_primary_black} />
        </View>
        <View>
          {Object.entries(stepSixMarketingPesticidesWithInAP).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`apRequiredDocs.${key as keyof ApPesticideMarketingRequiredDocs}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof ApPesticideMarketingRequiredDocs, upload)
                }
                handleRemoveFile={(name) =>
                  handleRemove(key as keyof ApPesticideMarketingRequiredDocs, name)
                }
                errorMessage={
                  errors.apRequiredDocs?.[key as keyof ApPesticideMarketingRequiredDocs]?.message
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

export default StepSix;
