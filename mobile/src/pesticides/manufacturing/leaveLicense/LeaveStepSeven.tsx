import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { View, Text } from 'react-native';
import { z } from 'zod';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { useSeeds } from '../../../composable/seeds';
import { formStyles } from '../../../seeds/steps/formstyles';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import leaveLicenseCheckList from '../../../../shared/interfaces/checkList/pestcides/manufacture/leaveLicenseCheckList';
import { PesticidesLeaveLicenseReqDocs } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseReqDocs.interface';
import { PesticidesLeaveLicenseApplcation } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
interface Step {
  nextStep: (data: PesticidesLeaveLicenseReqDocs) => void;
  prevStep: () => void;
  pesticidesData: PesticidesLeaveLicenseApplcation;
}

const LeaveSTepSeven: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const requiredDocsData =
    pesticidesData?.formData?.leaveLicenseRequiredDocs ?? ({} as PesticidesLeaveLicenseReqDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const PesticideManufactureReqDocss = z.object({
    declaration: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    manufacturingLicense: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    formII: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    affidavit: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    md_undertaking: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    leaveLicenseAgreement: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    cibrcCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    doctorLetter: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    udyamCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    formFour: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    pcb: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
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
      declaration: requiredDocsData.declaration ?? ([] as Document[]),
      manufacturingLicense: requiredDocsData.manufacturingLicense ?? ([] as Document[]),
      formII: requiredDocsData.formII ?? ([] as Document[]),
      affidavit: requiredDocsData.affidavit ?? ([] as Document[]),
      md_undertaking: requiredDocsData.md_undertaking ?? ([] as Document[]),
      leaveLicenseAgreement: requiredDocsData.leaveLicenseAgreement ?? ([] as Document[]),
      cibrcCertificate: requiredDocsData.cibrcCertificate ?? ([] as Document[]),
      doctorLetter: requiredDocsData.doctorLetter ?? ([] as Document[]),
      udyamCertificate: requiredDocsData.udyamCertificate ?? ([] as Document[]),
      formFour: requiredDocsData.formFour ?? ([] as Document[]),
      pcb: requiredDocsData.pcb ?? ([] as Document[]),
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset(requiredDocsData);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof PesticidesLeaveLicenseReqDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(field as keyof typeof control._defaultValues) || []|| [];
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

  const handleRemove = async (label: keyof PesticidesLeaveLicenseReqDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`${label}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          requiredDocs: {
            ...pesticidesData.formData.leaveLicenseRequiredDocs,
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

  const handleStepNine = async (data: PesticidesLeaveLicenseReqDocs) => {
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
          name="declaration"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[0].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[0].key}
          handleSelectFile={(upload) => handleDocumentUpload('declaration', upload)}
          handleRemoveFile={(name) => handleRemove('declaration', name)}
          errorMessage={errors.declaration?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="manufacturingLicense"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[1].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[1].key}
          handleSelectFile={(upload) => handleDocumentUpload('manufacturingLicense', upload)}
          handleRemoveFile={(name) => handleRemove('manufacturingLicense', name)}
          errorMessage={errors.manufacturingLicense?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="formII"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[2].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[2].key}
          handleSelectFile={(upload) => handleDocumentUpload('formII', upload)}
          handleRemoveFile={(name) => handleRemove('formII', name)}
          errorMessage={errors.formII?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="affidavit"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[3].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[3].key}
          handleSelectFile={(upload) => handleDocumentUpload('affidavit', upload)}
          handleRemoveFile={(name) => handleRemove('affidavit', name)}
          errorMessage={errors.affidavit?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="md_undertaking"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[4].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[4].key}
          handleSelectFile={(upload) => handleDocumentUpload('md_undertaking', upload)}
          handleRemoveFile={(name) => handleRemove('md_undertaking', name)}
          errorMessage={errors.md_undertaking?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="leaveLicenseAgreement"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[5].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[5].key}
          handleSelectFile={(upload) => handleDocumentUpload('leaveLicenseAgreement', upload)}
          handleRemoveFile={(name) => handleRemove('leaveLicenseAgreement', name)}
          errorMessage={errors.leaveLicenseAgreement?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="cibrcCertificate"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[6].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[6].key}
          handleSelectFile={(upload) => handleDocumentUpload('cibrcCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('cibrcCertificate', name)}
          errorMessage={errors.cibrcCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="doctorLetter"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[7].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[7].key}
          handleSelectFile={(upload) => handleDocumentUpload('doctorLetter', upload)}
          handleRemoveFile={(name) => handleRemove('doctorLetter', name)}
          errorMessage={errors.doctorLetter?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="udyamCertificate"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[8].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[8].key}
          handleSelectFile={(upload) => handleDocumentUpload('udyamCertificate', upload)}
          handleRemoveFile={(name) => handleRemove('udyamCertificate', name)}
          errorMessage={errors.udyamCertificate?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="formFour"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[9].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[9].key}
          handleSelectFile={(upload) => handleDocumentUpload('formFour', upload)}
          handleRemoveFile={(name) => handleRemove('formFour', name)}
          errorMessage={errors.formFour?.message}
        />
        <OLMSFileUploadItem
          control={control}
          name="pcb"
          text={leaveLicenseCheckList[0].leaveLicenseCheckList[10].text}
          label={leaveLicenseCheckList[0].leaveLicenseCheckList[10].key}
          handleSelectFile={(upload) => handleDocumentUpload('pcb', upload)}
          handleRemoveFile={(name) => handleRemove('pcb', name)}
          errorMessage={errors.pcb?.message}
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
            (data) => handleStepNine(data as unknown as PesticidesLeaveLicenseReqDocs),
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

export default LeaveSTepSeven;
