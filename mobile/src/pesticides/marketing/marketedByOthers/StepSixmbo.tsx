import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersRequiredDocs } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersRequiredDocs.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { useSeeds } from '../../../composable/seeds';
import { formStyles } from '../../../seeds/steps/formstyles';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import {CoMarketingDocList} from '../../../../shared/interfaces/checkList/pestcides/marketing/coMarketingList';
interface Step {
  pesticidesData: PesticideMarketingByOthersApplication;
  nextStep: (data: PesticideMarketingByOthersRequiredDocs) => void;
  prevStep: () => void;
}

const SixthForm: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.marketingByOthersRequiredDocs ?? ({} as PesticideMarketingByOthersRequiredDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const stepSixSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    formIII: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    affidavit: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    undertakingDocs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    resolutionCopy: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePersonDocs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    authorizedPersonDocs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    monthlySalesReport: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    nonOffenceCertificate: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    qualityPerformanceCertificate: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    cibrcDocs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    leaflets: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    addressOfOffice: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    declaration: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copiesOfPCs: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    districtLicense: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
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
      requestLetter: requiredDocsData.requestLetter ?? [],
      formIII: requiredDocsData.formIII ?? [],
      affidavit: requiredDocsData.affidavit ?? [],
      undertakingDocs: requiredDocsData.undertakingDocs ?? [],
      resolutionCopy: requiredDocsData.resolutionCopy ?? [],
      responsiblePersonDocs: requiredDocsData.responsiblePersonDocs ?? [],
      authorizedPersonDocs: requiredDocsData.authorizedPersonDocs ?? [],
      monthlySalesReport: requiredDocsData.monthlySalesReport ?? [],
      nonOffenceCertificate: requiredDocsData.nonOffenceCertificate ?? [],
      qualityPerformanceCertificate: requiredDocsData.qualityPerformanceCertificate ?? [],
      cibrcDocs: requiredDocsData.cibrcDocs ?? [],
      leaflets: requiredDocsData.leaflets ?? [],
      addressOfOffice: requiredDocsData.addressOfOffice ?? [],
      declaration: requiredDocsData.declaration ?? [],
      copiesOfPCs: requiredDocsData.copiesOfPCs ?? [],
      districtLicense: requiredDocsData.districtLicense ?? [],
    },
  });

  useEffect(() => {
    reset({
      requestLetter: requiredDocsData.requestLetter ?? [],
      formIII: requiredDocsData.formIII ?? [],
      affidavit: requiredDocsData.affidavit ?? [],
      undertakingDocs: requiredDocsData.undertakingDocs ?? [],
      resolutionCopy: requiredDocsData.resolutionCopy ?? [],
      responsiblePersonDocs: requiredDocsData.responsiblePersonDocs ?? [],
      authorizedPersonDocs: requiredDocsData.authorizedPersonDocs ?? [],
      monthlySalesReport: requiredDocsData.monthlySalesReport ?? [],
      nonOffenceCertificate: requiredDocsData.nonOffenceCertificate ?? [],
      qualityPerformanceCertificate: requiredDocsData.qualityPerformanceCertificate ?? [],
      cibrcDocs: requiredDocsData.cibrcDocs ?? [],
      leaflets: requiredDocsData.leaflets ?? [],
      addressOfOffice: requiredDocsData.addressOfOffice ?? [],
      declaration: requiredDocsData.declaration ?? [],
      copiesOfPCs: requiredDocsData.copiesOfPCs ?? [],
      districtLicense: requiredDocsData.districtLicense ?? [],
    });
  }, [requiredDocsData, reset]);

  const handleDocumentUpload = async (field: keyof PesticideMarketingByOthersRequiredDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url, label }: Document) => ({ name, id, url, label }));
        const existingDocs = watch(field) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(field, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof PesticideMarketingByOthersRequiredDocs, fileName: string) => {
    try {
       
        showLoading();
        const docs = watch(`${field}`) || [];
        const removeDoc = docs.find((doc) => doc.name === fileName);

        const updatedApplication: any = {
            ...pesticidesData,
            formData: {
                ...pesticidesData.formData,
                requiredDocs: {
                    ...pesticidesData?. formData?.marketingByOthersRequiredDocs,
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

        if (removeDoc && pesticidesData.id)
            await deleteUploadFile(removeDoc.url, pesticidesData.id, updatedApplication);
        setValue(
            `${field}`,
            docs.filter((doc) => doc.name !== fileName),
        );
    } catch (error) {
        console.error(error);
    } finally {
        hideLoading();
    }
};

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepSix = (data: PesticideMarketingByOthersRequiredDocs) => {
    nextStep(data);
  };

  return (
    <View style={{ padding: 20}}>
    <View style={formStyles.sixth_form_head}>
      <View style={formStyles.header_view}>
        <Text style={formStyles.sixth_header_text}>
          {Messages.ApplicantFormMessages.six_header_text}
        </Text>
        <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
      </View>
      <View>
        <OLMSFileUploadItem
          control={control}
          name="requestLetter"
          text={CoMarketingDocList[0].coMarketingItems[0].text}
          label="requestLetter"
          handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('requestLetter', name)}
          errorMessage={errors.requestLetter?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="formIII"
          text={CoMarketingDocList[0].coMarketingItems[0].text}
          label="formIII"
          handleSelectFile={(upload) => handleDocumentUpload('formIII', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('formIII', name)}
          errorMessage={errors.formIII?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="affidavit"
          text={CoMarketingDocList[0].coMarketingItems[1].text}
          label="affidavit"
          handleSelectFile={(upload) => handleDocumentUpload('affidavit', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('affidavit', name)}
          errorMessage={errors.affidavit?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="undertakingDocs"
          text={CoMarketingDocList[0].coMarketingItems[2].text}
          label="undertakingDocs"
          handleSelectFile={(upload) => handleDocumentUpload('undertakingDocs', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('undertakingDocs', name)}
          errorMessage={errors.undertakingDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="resolutionCopy"
          text={CoMarketingDocList[0].coMarketingItems[3].text}
          label="resolutionCopy"
          handleSelectFile={(upload) => handleDocumentUpload('resolutionCopy', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('resolutionCopy', name)}
          errorMessage={errors.resolutionCopy?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="responsiblePersonDocs"
          text={CoMarketingDocList[0].coMarketingItems[4].text}
          label="responsiblePersonDocs"
          handleSelectFile={(upload) => handleDocumentUpload('responsiblePersonDocs', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('responsiblePersonDocs', name)}
          errorMessage={errors.responsiblePersonDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="authorizedPersonDocs"
          text={CoMarketingDocList[0].coMarketingItems[5].text}
          label="authorizedPersonDocs"
          handleSelectFile={(upload) => handleDocumentUpload('authorizedPersonDocs', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('authorizedPersonDocs', name)}
          errorMessage={errors.authorizedPersonDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="monthlySalesReport"
          text={CoMarketingDocList[0].coMarketingItems[6].text}
          label="monthlySalesReport"
          handleSelectFile={(upload) => handleDocumentUpload('monthlySalesReport', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('monthlySalesReport', name)}
          errorMessage={errors.monthlySalesReport?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="nonOffenceCertificate"
          text={CoMarketingDocList[0].coMarketingItems[7].text}
          label="nonOffenceCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('nonOffenceCertificate', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('nonOffenceCertificate', name)}
          errorMessage={errors.nonOffenceCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="qualityPerformanceCertificate"
          text={CoMarketingDocList[0].coMarketingItems[8].text}
          label="qualityPerformanceCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('qualityPerformanceCertificate', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('qualityPerformanceCertificate', name)}
          errorMessage={errors.qualityPerformanceCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="cibrcDocs"
          text={CoMarketingDocList[0].coMarketingItems[9].text}
          label="cibrcDocs"
          handleSelectFile={(upload) => handleDocumentUpload('cibrcDocs', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('cibrcDocs', name)}
          errorMessage={errors.cibrcDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="leaflets"
          text={CoMarketingDocList[0].coMarketingItems[10].text}
          label="leaflets"
          handleSelectFile={(upload) => handleDocumentUpload('leaflets', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('leaflets', name)}
          errorMessage={errors.leaflets?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="addressOfOffice"
          text={CoMarketingDocList[0].coMarketingItems[11].text}
          label="addressOfOffice"
          handleSelectFile={(upload) => handleDocumentUpload('addressOfOffice', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('addressOfOffice', name)}
          errorMessage={errors.addressOfOffice?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="declaration"
          text={CoMarketingDocList[0].coMarketingItems[12].text}
          label="declaration"
          handleSelectFile={(upload) => handleDocumentUpload('declaration', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('declaration', name)}
          errorMessage={errors.declaration?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="copiesOfPCs"
          text={CoMarketingDocList[0].coMarketingItems[13].text}
          label="copiesOfPCs"
          handleSelectFile={(upload) => handleDocumentUpload('copiesOfPCs', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('copiesOfPCs', name)}
          errorMessage={errors.copiesOfPCs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="districtLicense"
          text={CoMarketingDocList[0].coMarketingItems[14].text}
          label="districtLicense"
          handleSelectFile={(upload) => handleDocumentUpload('districtLicense', upload)}
          handleRemoveFile={(name) => handleFileUploadRemove('districtLicense', name)}
          errorMessage={errors.districtLicense?.message}
        />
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
          onPress={handleSubmit(handleStepSix)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  
  );
};

export default SixthForm;