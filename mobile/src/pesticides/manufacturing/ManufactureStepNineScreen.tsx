import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { useSeeds } from '../../composable/seeds';
import { formStyles } from '../../seeds/steps/formstyles';
import { PesticideManufactureReqDocs } from '../../../shared/interfaces/pesticides/manufacturing/PesticideManufactureReqDocs.interface';
import OLMSButton from '../../shared/components/OLMSButton';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { z } from 'zod';
import { PesticidesFormulationsApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesTechnicalApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { newManufactureCheckList } from '../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
interface Step {
  nextStep: (data: PesticideManufactureReqDocs) => void;
  prevStep: () => void;
  pesticidesData:
  | PesticidesBothApplication
  | PesticidesFormulationsApplication
  | PesticidesTechnicalApplication;
}

const ManufactureStepNineScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const requiredDocsData =
    pesticidesData?.formData?.requiredDocs ?? ({} as PesticideManufactureReqDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const PesticideManufactureReqDocss = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    gst: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    pan: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    feeDetails: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    cibrcCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    appcbCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    responsibleDaytoDayDocs: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    responsiblePersonDocs: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    chemistBioData: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    qualificationDocs: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    affidavit: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    md_undertaking: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    doctorLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    statement: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(PesticideManufactureReqDocss),
    mode: 'all',
    defaultValues: {
      formII: requiredDocsData.formII ?? ([] as Document[]),
      // ssi_msme: requiredDocsData.ssi_msme ?? ([] as Document[]),
      gst: requiredDocsData.gst ?? ([] as Document[]),
      pan: requiredDocsData.pan ?? ([] as Document[]),
      feeDetails: requiredDocsData.feeDetails ?? ([] as Document[]),
      cibrcCertificate: requiredDocsData.cibrcCertificate ?? ([] as Document[]),
      appcbCertificate: requiredDocsData.appcbCertificate ?? ([] as Document[]),
      responsiblePersonDocs: requiredDocsData.responsiblePersonDocs ?? ([] as Document[]),
      responsibleDaytoDayDocs: requiredDocsData.responsibleDaytoDayDocs ?? ([] as Document[]),
      chemistBioData: requiredDocsData.chemistBioData ?? ([] as Document[]),
      qualificationDocs: requiredDocsData.qualificationDocs ?? ([] as Document[]),
      affidavit: requiredDocsData.affidavit ?? ([] as Document[]),
      md_undertaking: requiredDocsData.md_undertaking ?? ([] as Document[]),
      doctorLetter: requiredDocsData.doctorLetter ?? ([] as Document[]),
      statement: requiredDocsData.statement ?? ([] as Document[]),
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof PesticideManufactureReqDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (label: keyof PesticideManufactureReqDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${label}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          requiredDocs: {
            ...pesticidesData.formData.requiredDocs,
            [label]: docs.reduce((acc: Document[], doc) => {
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
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedApplication);

      setValue(
        `${label}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepNine = async (data: PesticideManufactureReqDocs) => {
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
        <OLMSFileUploadItem
          control={control}
          name="formII"
          text={newManufactureCheckList[0].newManufactureLicense[1].text}
          label={newManufactureCheckList[0].newManufactureLicense[1].key}
          handleSelectFile={(upload) => handleDocumentUpload('formII', upload)}
          handleRemoveFile={(name) => handleRemove('formII', name)}
          errorMessage={errors.formII?.message}
        />
        {/* <OLMSFileUploadItem
          control={control}
          name="ssi_msme"
          text={newManufactureCheckList[0].newManufactureLicense[1].text}
          label="ssi_msme"
          handleSelectFile={(upload) => handleDocumentUpload('ssi_msme', upload)}
          handleRemoveFile={(name) => handleRemove('ssi_msme', name)}
          errorMessage={errors.ssi_msme?.message}
        />         */}
        <OLMSFileUploadItem
          control={control}
          name="gst"
          text={newManufactureCheckList[0].newManufactureLicense[2].text}
          label="gst"
          handleSelectFile={(upload) => handleDocumentUpload('gst', upload)}
          handleRemoveFile={(name) => handleRemove('gst', name)}
          errorMessage={errors.gst?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="pan"
          text={newManufactureCheckList[0].newManufactureLicense[3].text}
          label="pan"
          handleSelectFile={(upload) => handleDocumentUpload('pan', upload)}
          handleRemoveFile={(name) => handleRemove('pan', name)}
          errorMessage={errors.pan?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="feeDetails"
          text={newManufactureCheckList[0].newManufactureLicense[4].text}
          label="feeDetails"
          handleSelectFile={(upload) => handleDocumentUpload('feeDetails', upload)}
          handleRemoveFile={(name) => handleRemove('feeDetails', name)}
          errorMessage={errors.feeDetails?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="cibrcCertificate"
          text={newManufactureCheckList[0].newManufactureLicense[5].text}
          label="cibrcCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('cibrcCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('cibrcCertificate', name)}
          errorMessage={errors.cibrcCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="appcbCertificate"
          text={newManufactureCheckList[0].newManufactureLicense[6].text}
          label="appcbCertificate"
          handleSelectFile={(upload) => handleDocumentUpload('appcbCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('appcbCertificate', name)}
          errorMessage={errors.appcbCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="responsibleDaytoDayDocs"
          text={newManufactureCheckList[0].newManufactureLicense[7].text}
          label="responsibleDaytoDayDocs"
          handleSelectFile={(upload) => handleDocumentUpload('responsibleDaytoDayDocs', upload)}
          handleRemoveFile={(name) => handleRemove('responsibleDaytoDayDocs', name)}
          errorMessage={errors.responsibleDaytoDayDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="responsiblePersonDocs"
          text={newManufactureCheckList[0].newManufactureLicense[8].text}
          label="responsiblePersonDocs"
          handleSelectFile={(upload) => handleDocumentUpload('responsiblePersonDocs', upload)}
          handleRemoveFile={(name) => handleRemove('responsiblePersonDocs', name)}
          errorMessage={errors.responsiblePersonDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="chemistBioData"
          text={newManufactureCheckList[0].newManufactureLicense[9].text}
          label="chemistBioData"
          handleSelectFile={(upload) => handleDocumentUpload('chemistBioData', upload)}
          handleRemoveFile={(name) => handleRemove('chemistBioData', name)}
          errorMessage={errors.chemistBioData?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="qualificationDocs"
          text={newManufactureCheckList[0].newManufactureLicense[10].text}
          label="qualificationDocs"
          handleSelectFile={(upload) => handleDocumentUpload('qualificationDocs', upload)}
          handleRemoveFile={(name) => handleRemove('qualificationDocs', name)}
          errorMessage={errors.qualificationDocs?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="affidavit"
          text={newManufactureCheckList[0].newManufactureLicense[11].text}
          label="affidavit"
          handleSelectFile={(upload) => handleDocumentUpload('affidavit', upload)}
          handleRemoveFile={(name) => handleRemove('affidavit', name)}
          errorMessage={errors.affidavit?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="md_undertaking"
          text={newManufactureCheckList[0].newManufactureLicense[12].text}
          label="md_undertaking"
          handleSelectFile={(upload) => handleDocumentUpload('md_undertaking', upload)}
          handleRemoveFile={(name) => handleRemove('md_undertaking', name)}
          errorMessage={errors.md_undertaking?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="doctorLetter"
          text={newManufactureCheckList[0].newManufactureLicense[13].text}
          label="doctorLetter"
          handleSelectFile={(upload) => handleDocumentUpload('doctorLetter', upload)}
          handleRemoveFile={(name) => handleRemove('doctorLetter', name)}
          errorMessage={errors.doctorLetter?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="statement"
          text={newManufactureCheckList[0].newManufactureLicense[14].text}
          label="statement"
          handleSelectFile={(upload) => handleDocumentUpload('statement', upload)}
          handleRemoveFile={(name) => handleRemove('statement', name)}
          errorMessage={errors.statement?.message}
        />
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
            (data) => handleStepNine(data as unknown as PesticideManufactureReqDocs),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default ManufactureStepNineScreen;
