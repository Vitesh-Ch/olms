import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Messages } from '../../../shared/utilities/messages';
import { formStyles } from '../../seeds/steps/formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, Document } from '../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { BioPesticidesApplication } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { BioPesticidesReqDocs } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesReqDocs.interface';
import { requiredDocsForBioPesticidesSchema } from '../../../shared/validation/pesticides-schemas';
import { BioPesticidesCheckList } from '../../../shared/interfaces/checkList/pestcides/bioPesticides/BioPesticidesCheckList';
import { useSeeds } from '../../composable/seeds';
interface Step {
  nextStep: (data: BioPesticidesReqDocs) => void;
  prevStep: () => void;
  pesticidesData: BioPesticidesApplication;
}


const BioPesticideStepTen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const requiredDocsData =
    pesticidesData?.formData?.bioRequiredDocs ?? ({} as BioPesticidesReqDocs);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(requiredDocsForBioPesticidesSchema),
    mode: 'all',
    defaultValues: {
      bioRequiredDocs: {
        declaration: requiredDocsData.declaration ?? ([] as Document[]),
        gst: requiredDocsData.gst ?? ([] as Document[]),
        pan: requiredDocsData.pan ?? ([] as Document[]),
        feeDetails: requiredDocsData.feeDetails ?? ([] as Document[]),
        cibrcCertificate: requiredDocsData.cibrcCertificate ?? ([] as Document[]),
        appcbCertificate: requiredDocsData.appcbCertificate ?? ([] as Document[]),
        responsiblePersonDocs: requiredDocsData.responsiblePersonDocs ?? ([] as Document[]),
        responsibleDaytoDayDocs: requiredDocsData.responsibleDaytoDayDocs ?? ([] as Document[]),
        personAge: requiredDocsData.personAge ?? (0 as number),
        chemistBioData: requiredDocsData.chemistBioData ?? ([] as Document[]),
        qualificationDocs: requiredDocsData.qualificationDocs ?? ([] as Document[]),
        affidavit: requiredDocsData.affidavit ?? ([] as Document[]),
        md_undertaking: requiredDocsData.md_undertaking ?? ([] as Document[]),
        doctorLetter: requiredDocsData.doctorLetter ?? ([] as Document[]),
        microbialStatement: requiredDocsData.microbialStatement ?? ([] as Document[]),
        botanicalStatement: requiredDocsData.botanicalStatement ?? ([] as Document[]),
        baculovirusesStatement: requiredDocsData.baculovirusesStatement ?? ([] as Document[]),
      }
    },
  });

  useEffect(() => {
    if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
      reset({ bioRequiredDocs: requiredDocsData });
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof BioPesticidesReqDocs, file: Upload) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`bioRequiredDocs.${field}` as const) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`bioRequiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (label: keyof BioPesticidesReqDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`bioRequiredDocs.${label}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          requiredDocs: {
            ...pesticidesData.formData.bioRequiredDocs,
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
        `bioRequiredDocs.${label}`,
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

  const handleStepEleven = async (data: BioPesticidesReqDocs) => {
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
        {
          BioPesticidesCheckList[0].bioPesticidesList.map((item) => (
            <OLMSFileUploadItem
              key={item.id}
              control={control}
              name={`bioRequiredDocs.${item.key}` as `bioRequiredDocs.${keyof BioPesticidesReqDocs}`}
              text={item.text}
              label={item.key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(item.key as keyof BioPesticidesReqDocs, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(item.key as keyof BioPesticidesReqDocs, name)
              }
              errorMessage={
                errors?.bioRequiredDocs?.[item.key as keyof BioPesticidesReqDocs]?.message
              }
            />
          ))
        }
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
            (data) => handleStepEleven(data.bioRequiredDocs),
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

export default BioPesticideStepTen;
