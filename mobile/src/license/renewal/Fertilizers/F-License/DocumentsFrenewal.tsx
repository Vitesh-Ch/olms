import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Upload } from '../../../../../shared/interfaces/document/document.interface';
import { RequiredDocsForFLicense } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Messages } from '../../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { useSeeds } from '../../../../composable/seeds';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../../seeds/steps/formstyles';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { ManufacturingFLicenceRenewal } from '../../../../../shared/interfaces/checkList/fertilizers/manufacturingFLicence';
import OLMSFButton from '../../../../shared/components/OLMSFButton';


interface Step {
  Application: FertilizersManufacturingFLicenseApplication;
  nextStep: (data: RequiredDocsForFLicense) => void;
  prevStep: () => void;
}

const SixthForm: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
  const requiredDocsData =
    Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs ?? ({} as RequiredDocsForFLicense);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const responsiblepersonlength = Application?.formData?.responsiblePerson
    ? Object.keys(Application.formData.responsiblePerson).length
    : 0;

  const chemistlength = Application?.formData?.chemistDetails
    ? Object.keys(Application.formData.chemistDetails).length
    : 0;
  const stepSixSchema = z.object({
    uploadFormD: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfSSI: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listofLabEquipment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listOfProductsToBeManufactured: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listOfSourceOfRawMaterial: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    chemistAppointment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    gazetteNotification: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    aadharOfApplicant: z.array(DocumentSchemaMobile).optional(),
    chemistPerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    productWiseSale: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    detailsOfSamples: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    nonConvictionCertificate: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfExixtingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors,isValid },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
    defaultValues: {
      uploadFormD: requiredDocsData.uploadFormD ?? [],
      requestLetter: requiredDocsData.requestLetter ?? [],
      copyOfExixtingFormF: requiredDocsData.copyOfExixtingFormF ?? [],
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
      responsiblePerson: requiredDocsData.responsiblePerson ?? [],
      copyOfSSI: requiredDocsData.copyOfSSI ?? [],
      listofLabEquipment: requiredDocsData.listofLabEquipment ?? [],
      listOfProductsToBeManufactured: requiredDocsData.listOfProductsToBeManufactured ?? [],
      listOfSourceOfRawMaterial: requiredDocsData.listOfSourceOfRawMaterial ?? [],
      chemistAppointment: requiredDocsData.chemistAppointment ?? [],
      gazetteNotification: requiredDocsData.gazetteNotification ?? [],
      aadharOfApplicant: requiredDocsData.aadharOfApplicant ?? [],
      chemistPerson: requiredDocsData.chemistPerson ?? [],
      productWiseSale: requiredDocsData.productWiseSale ?? [],
      detailsOfSamples: requiredDocsData.detailsOfSamples ?? [],
      nonConvictionCertificate: requiredDocsData.nonConvictionCertificate ?? [],

    },
  });
  useEffect(() => {
    const newValues = {
      uploadFormD: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.uploadFormD ?? [],
      requestLetter: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.requestLetter ?? [],
      copyOfExixtingFormF: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.copyOfExixtingFormF ?? [],
      proofOfLeaseDeed: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.proofOfLeaseDeed ?? [],
      responsiblePerson: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.responsiblePerson ?? [],
      copyOfSSI: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.copyOfSSI ?? [],
      listofLabEquipment: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.listofLabEquipment ?? [],
      listOfProductsToBeManufactured: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.listOfProductsToBeManufactured ?? [],
      listOfSourceOfRawMaterial: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.listOfSourceOfRawMaterial ?? [],
      chemistAppointment: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.chemistAppointment ?? [],
      gazetteNotification: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.gazetteNotification ?? [],
      aadharOfApplicant: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.aadharOfApplicant ?? [],
      chemistPerson: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.chemistPerson ?? [],
      productWiseSale: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.productWiseSale ?? [],
      detailsOfSamples: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.detailsOfSamples ?? [],
      nonConvictionCertificate: Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs?.nonConvictionCertificate ?? [],
    };

    reset(newValues);
  }, [Application?.renewalData?.renewalFormData?.fRenewalRequiredDocs, reset]); // More specific dependency

  const handleDocumentUpload = async (field: keyof RequiredDocsForFLicense, file: Upload) => {
    if (!file || !Application?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(Application?.id, file);
      if (res && res[field]) {
        const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url ,label}));
        // watch returns unknown; coerce to Document[] at runtime and guard fields
        const existingDocs = (watch(field as any) || []) as Document[];
        const updatedDocs = [...existingDocs, ...newDocs].filter((doc, index, self) => {
          const docId = (doc as Document)?.id;
          const docName = (doc as Document)?.name;
          return index === self.findIndex((d) => (d as Document)?.id === docId || (d as Document)?.name === docName);
        });
        // setValue expects a literal name; cast to any to satisfy TS and forward the Document[]
        setValue(field as any, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (label: keyof RequiredDocsForFLicense, fileName: string) => {
    try {
      showLoading();
      // coerce watch to Document[] and guard properties
      const docs = (watch(label as any) || []) as Document[];
      const docToRemove = docs.find((doc) => typeof doc !== 'string' && (doc as Document).name === fileName) as Document | undefined;
      const updatedApplication: any = {
        ...Application,
        formData: {
          ...Application.formData,
          requiredDocs: {
            ...Application.formData.requiredDocsForFLicense,
            [label]: docs.reduce((acc: Document[], doc) => {
              if (doc.name === fileName) {
                return acc;
              } else {
                return [...acc, doc];
              }
              return acc;
            }, [] as Document[]),
          },
        },
      };
      if (docToRemove && Application.id && docToRemove.url) {
        await deleteUploadFile(docToRemove.url, Application.id, updatedApplication);
      }

      setValue(label as any, docs.filter((doc) => typeof doc !== 'string' && doc.name !== fileName));
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };


  const handlePrevious = () => {
    prevStep();
  };

  const handleStepSix = (data: RequiredDocsForFLicense) => {
    nextStep(data);
  };
  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
  };
  return (
    <View style={{ padding: 20 }}>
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
            name="uploadFormD"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[1].text}
            label="uploadFormD"
            handleSelectFile={(upload) => handleDocumentUpload('uploadFormD', upload)}
            handleRemoveFile={(name) => handleRemove('uploadFormD', name)}
            errorMessage={errors.uploadFormD?.message}
            showInstructionModal={true}
            instructionText="Please sign the document and upload a scanned copy"
            instructionImage={require('../../../../shared/assets/confirmationLogo.png')}
          />
          <OLMSFileUploadItem
            control={control}
            name="requestLetter"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[0].text}
            label="requestLetter"
            handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
            handleRemoveFile={(name) => handleRemove('requestLetter', name)}
            errorMessage={errors.requestLetter?.message}
          />
          {/* <OLMSFileUploadItem
            control={control}
            name="chemistPerson"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[5].text}
            label="chemistPerson"
            handleSelectFile={(upload) => handleDocumentUpload('chemistPerson', upload)}
            handleRemoveFile={(name) => handleRemove('chemistPerson', name)}
            errorMessage={errors.chemistPerson?.message}
            requiredDocs={chemistlength}
          /> */}
          <OLMSFileUploadItem
            control={control}
            name="responsiblePerson"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[3].text}
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.responsiblePerson?.message}
            requiredDocs={responsiblepersonlength}
          />
          <OLMSFileUploadItem
            control={control}
            name="chemistPerson"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[4].text}
            label="chemistPerson"
            handleSelectFile={(upload) => handleDocumentUpload('chemistPerson', upload)}
            handleRemoveFile={(name) => handleRemove('chemistPerson', name)}
            errorMessage={errors.chemistPerson?.message}
            requiredDocs={chemistlength}
          />
          <OLMSFileUploadItem
            control={control}
            name="proofOfLeaseDeed"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[5].text}
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
            handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}

          />
          <OLMSFileUploadItem
            control={control}
            name="copyOfSSI"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[6].text}
            label="copyOfSSI"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfSSI', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfSSI', name)}
            errorMessage={errors.copyOfSSI?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="listofLabEquipment"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[7].text}
            label="listofLabEquipment"
            handleSelectFile={(upload) => handleDocumentUpload('listofLabEquipment', upload)}
            handleRemoveFile={(name) => handleRemove('listofLabEquipment', name)}
            errorMessage={errors.listofLabEquipment?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="listOfProductsToBeManufactured"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[8].text}
            label="listOfProductsToBeManufactured"
            handleSelectFile={(upload) => handleDocumentUpload('listOfProductsToBeManufactured', upload)}
            handleRemoveFile={(name) => handleRemove('listOfProductsToBeManufactured', name)}
            errorMessage={errors.listOfProductsToBeManufactured?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="listOfSourceOfRawMaterial"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[9].text}
            label="listOfSourceOfRawMaterial"
            handleSelectFile={(upload) => handleDocumentUpload('listOfSourceOfRawMaterial', upload)}
            handleRemoveFile={(name) => handleRemove('listOfSourceOfRawMaterial', name)}
            errorMessage={errors.listOfSourceOfRawMaterial?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="chemistAppointment"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[10].text}
            label="chemistAppointment"
            handleSelectFile={(upload) => handleDocumentUpload('chemistAppointment', upload)}
            handleRemoveFile={(name) => handleRemove('chemistAppointment', name)}
            errorMessage={errors.chemistAppointment?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="gazetteNotification"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[11].text}
            label="gazetteNotification"
            handleSelectFile={(upload) => handleDocumentUpload('gazetteNotification', upload)}
            handleRemoveFile={(name) => handleRemove('gazetteNotification', name)}
            errorMessage={errors.gazetteNotification?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="aadharOfApplicant"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[12].text}
            label="aadharOfApplicant"
            handleSelectFile={(upload) => handleDocumentUpload('aadharOfApplicant', upload)}
            handleRemoveFile={(name) => handleRemove('aadharOfApplicant', name)}
            errorMessage={errors.aadharOfApplicant?.message}
          />
          
          <OLMSFileUploadItem
            control={control}
            name="copyOfExixtingFormF"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[2].text}
            label="copyOfExixtingFormF"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfExixtingFormF', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfExixtingFormF', name)}
            errorMessage={errors.copyOfExixtingFormF?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="detailsOfSamples"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[13].text}
            label="detailsOfSamples"
            handleSelectFile={(upload) => handleDocumentUpload('detailsOfSamples', upload)}
            handleRemoveFile={(name) => handleRemove('detailsOfSamples', name)}
            errorMessage={errors.detailsOfSamples?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="productWiseSale"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[14]?.text}
            label="productWiseSale"
            handleSelectFile={(upload) => handleDocumentUpload('productWiseSale', upload)}
            handleRemoveFile={(name) => handleRemove('productWiseSale', name)}
            errorMessage={errors.productWiseSale?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="nonConvictionCertificate"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[15].text}
            label="nonConvictionCertificate"
            handleSelectFile={(upload) => handleDocumentUpload('nonConvictionCertificate', upload)}
            handleRemoveFile={(name) => handleRemove('nonConvictionCertificate', name)}
            errorMessage={errors.nonConvictionCertificate?.message}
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
          title="Next"
          onPress={handleSubmit(handleStepSix, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          isValid={isValid}
        />
      </View>
    </View>

  );
};

export default SixthForm;
