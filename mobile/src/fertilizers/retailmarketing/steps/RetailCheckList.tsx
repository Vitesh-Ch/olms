import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { FertilizersRetailFormData } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizersRetailRequiredDocs } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailRequiredDocs.interface';
import { LegacyFertilizerDetails } from '../../../../shared/interfaces/legacy/legacy.interface';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import OLMSFertilizerUpload from '../../../shared/components/OLMSFertizerUpload';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { formStyles } from '../../../seeds/steps/formstyles';

interface RetailCheckListProps {
  onNext: (data: Partial<FertilizersRetailFormData>, requiredDocuments?: FertilizersRetailRequiredDocs) => void;
  onPrevious: () => void;
  applicationData: LegacyFertilizerDetails;
  isLegacy?: boolean;
}

const retailCheckListSchema = z.object({
  fertilizersRetailRequiredDocs: z.object({
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    existingFormA2: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
  }),
});

const RetailCheckList: React.FC<RetailCheckListProps> = ({
  onNext,
  onPrevious,
  applicationData,
  isLegacy = false,
}) => {
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // Helper function to safely access form data based on isLegacy flag
  const getFormData = () => {
    return isLegacy 
      ? (applicationData.formData as any)
      : applicationData.formData;
  };

  const formData = getFormData();
  const requiredDocsData = formData?.fertilizersRetailRequiredDocs ?? ({} as FertilizersRetailRequiredDocs);
  const responsiblePersonLength = formData?.responsiblePerson?.length || 0;

  const initialDocs: Partial<FertilizersRetailFormData> = {
    fertilizersRetailRequiredDocs: {
      responsiblePerson: requiredDocsData.responsiblePerson ?? [] as Document[],
      existingFormA2: requiredDocsData.existingFormA2 ?? [] as Document[],
    },
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(retailCheckListSchema),
    mode: 'all',
    defaultValues: initialDocs,
  });

  useEffect(() => {
    reset(initialDocs);
  }, [applicationData.id]);

  const handleDocumentUpload = async (field: keyof FertilizersRetailRequiredDocs, file: Upload) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(applicationData?.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocs = watch(`fertilizersRetailRequiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`fertilizersRetailRequiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (label: keyof FertilizersRetailRequiredDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`fertilizersRetailRequiredDocs.${label}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...applicationData,
        formData: {
          ...applicationData.formData,
          fertilizersRetailRequiredDocs: {
            ...formData.fertilizersRetailRequiredDocs,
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
      if (docToRemove && applicationData.id)
        await deleteUploadFile(docToRemove.url, applicationData.id, updatedApplication);

      setValue(
        `fertilizersRetailRequiredDocs.${label}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const handleFormSubmit = (data: Partial<FertilizersRetailFormData>) => {
    const requiredDocs = data.fertilizersRetailRequiredDocs;
    onNext(data, requiredDocs);
  };

  
  return (
    <View style={{ padding: 20 }}>
      <View style={formStyles.sixth_form_head}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            List of the Required Documents
          </Text>
          <Text style={formStyles.asterisk}>*</Text>
        </View>
        <View>
          <OLMSFertilizerUpload
            control={control}
            name="fertilizersRetailRequiredDocs.responsiblePerson"
            text="Upload responsible person documents"
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.fertilizersRetailRequiredDocs?.responsiblePerson?.message}
            requiredDocs={responsiblePersonLength}
          />
          <OLMSFertilizerUpload
            control={control}
            name="fertilizersRetailRequiredDocs.existingFormA2"
            text="Upload existing form A2"
            label="existingFormA2"
            handleSelectFile={(upload) => handleDocumentUpload('existingFormA2', upload)}
            handleRemoveFile={(name) => handleRemove('existingFormA2', name)}
            errorMessage={errors.fertilizersRetailRequiredDocs?.existingFormA2?.message}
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
                 <OLMSFButton
           title="Finish"
           onPress={handleSubmit(handleFormSubmit)}
           rightIcon="chevron-forward"
           buttonSizeStyle={formStyles.nextButtonSize}
           buttonStyle={formStyles.PreviewButton}
           isValid={isValid}
         />
      </View>
    </View>
  );
};

export default RetailCheckList;
