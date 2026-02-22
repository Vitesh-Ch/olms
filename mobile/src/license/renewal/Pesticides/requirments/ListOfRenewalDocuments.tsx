import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSeeds } from '../../../../composable/seeds';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../../seeds/steps/formstyles';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { z } from 'zod';
import { PesticidesdistrictRenewalDocs } from '../../../../../shared/utilities/document-preview/seeds-renewal';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import {  PesticidesRenewalFormData, RequiredDocsPesticidesRenewal } from '../../../../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import { PesticidesApplication } from '../../../../../shared/interfaces/seeds/seedsTypes';

interface Step {
pedesticidesApplication: PesticidesApplication ;
  nextStep: (data: Partial<PesticidesRenewalFormData>) => void;
  prevStep: () => void;
}

const ListOfRenewalDocuments: React.FC<Step> = ({ pedesticidesApplication, nextStep, prevStep }) => {
  const requiredDocsData =
  pedesticidesApplication?.renewalData?.formData?.requiredDocs ?? ({} as RequiredDocsPesticidesRenewal);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const documentsSchema = z.object({
    requiredDocs: z.object(
      Object.fromEntries(
        Object.keys(PesticidesdistrictRenewalDocs).map((key) => [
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
    resolver: zodResolver(documentsSchema),
    mode: 'all',
    defaultValues: {
      requiredDocs: {
        uploadFormAWithSignature: requiredDocsData?.uploadFormAWithSignature || [],
        requestLetterFirm: requiredDocsData?.requestLetterFirm || [],
        originalSeedLicense: requiredDocsData?.originalSeedLicense || [],
        latestFormD: requiredDocsData?.latestFormD || [],
        selfCertifiedNonConviction: requiredDocsData?.selfCertifiedNonConviction || [],
        bioDataPersonResponsible: requiredDocsData?.bioDataPersonResponsible || [],
        nominationOfAuthorized: requiredDocsData?.nominationOfAuthorized || [],
        copyOfSelfDeclaration: requiredDocsData?.copyOfSelfDeclaration || [],
        proofOfOwnership: requiredDocsData?.proofOfOwnership || [],
        detailsOfProcessingFacility: requiredDocsData?.detailsOfProcessingFacility || [],
        seedProductionPlan: requiredDocsData?.seedProductionPlan || [],
        districtWiseMarketPlan: requiredDocsData?.districtWiseMarketPlan || [],
        latestAuthenticCopies: requiredDocsData?.latestAuthenticCopies || [],
        inspectionReport: requiredDocsData?.inspectionReport || [],
        otherDocs: requiredDocsData?.otherDocs || [],
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      requiredDocs: requiredDocsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [pedesticidesApplication, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof RequiredDocsPesticidesRenewal, file: Upload) => {
    if (!file || !pedesticidesApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pedesticidesApplication.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs = watch(`requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsPesticidesRenewal, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedApplication: any = {
        ...pedesticidesApplication,
        renewalData: {
          formData: {
          ...pedesticidesApplication.formData,
          requiredDocuments: {
            ...pedesticidesApplication?.renewalData?.formData?.requiredDocs,
            [field]: docs.reduce((acc: Document[], doc) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
            }, [] as Document[]),
          },
        },
        }
        
      };
      if (docToRemove && pedesticidesApplication.id)
        await deleteUploadFile(docToRemove.url, pedesticidesApplication.id, updatedApplication);

      setValue(
        `requiredDocs.${field}`,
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

  const handleStepSix = async (data: Partial<PesticidesRenewalFormData>) => {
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
        {Object.entries(PesticidesdistrictRenewalDocs).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`requiredDocs.${key as keyof RequiredDocsPesticidesRenewal}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsPesticidesRenewal, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as keyof RequiredDocsPesticidesRenewal, name)
              }
              errorMessage={
                errors.requiredDocs?.[key as keyof RequiredDocsPesticidesRenewal]?.message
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
          title="Next"
          onPress={handleSubmit(handleStepSix)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default ListOfRenewalDocuments;
