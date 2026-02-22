import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { optional, z } from 'zod';
import { ManufacturingFLicence } from '../../../shared/interfaces/checkList/fertilizers/manufacturingFLicence'
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { RequiredDocsForFLicense } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Messages } from '../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { useSeeds } from '../../composable/seeds';
import { formStyles } from '../../seeds/steps/formstyles';
import OLMSButton from '../../shared/components/OLMSButton';
//import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../shared/components/OLMSFertizerUpload'
import { FLicenseEnums } from '../../../shared/utilities/enum/fertilizers';
import OLMSFButton from '../../shared/components/OLMSFButton';
interface Step {
  fertilizersApplication: FertilizersManufacturingFLicenseApplication;
  nextStep: (data: RequiredDocsForFLicense) => void;
  prevStep: () => void;
}

const SixthForm: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    fertilizersApplication?.formData?.requiredDocsForFLicense ?? ({} as RequiredDocsForFLicense);
  const rawCategories = fertilizersApplication?.formData?.fLicenseSubCategories;
  const subCategories = Array.isArray(rawCategories) ? rawCategories
    : typeof rawCategories === 'object' && rawCategories !== null
      ? Object.values(rawCategories)
      : rawCategories ? [rawCategories] : [];
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const persons = fertilizersApplication?.formData?.responsiblePerson ;
  const returnLength = (arg: Array<any> | Object) => {
   return  Array.isArray(arg)
    ? arg.length
    : typeof arg === 'object' && arg!== null
    ? Object.keys(arg).length :0;
  }
  const responsiblepersonlength = returnLength(persons);
  console.log(requiredDocsData?.responsiblePerson && returnLength(requiredDocsData?.responsiblePerson),responsiblepersonlength )
  const chemists = fertilizersApplication?.formData?.chemistDetails ;
  const chemistlength = returnLength(chemists);
  const stepSixSchema = z.object({
    uploadFormD: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfSSI: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listofLabEquipment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listOfProductsToBeManufactured: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    listOfSourceOfRawMaterial: z.array(DocumentSchemaMobile).optional(),
    chemistAppointment: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    gazetteNotification: z.array(DocumentSchemaMobile).optional(),
    aadharOfApplicant: z.array(DocumentSchemaMobile).optional(),
    chemistPerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
  }).superRefine((data, ctx) => {
    const chemists = fertilizersApplication?.formData?.chemistDetails ;
    const chemistlength =Array.isArray(chemists)
    ?chemists.length
    :typeof chemists === 'object' && chemists!== null
    ? Object.keys(chemists).length : 0;

    const persons = fertilizersApplication?.formData?.responsiblePerson;
    const personLength = Array.isArray(persons)
    ? persons.length
    : typeof persons === 'object' && persons!== null
    ? Object.keys(persons).length :0;

    if (data.chemistPerson.length < chemistlength) {
    ctx.addIssue({
      path: ['chemistPerson'],
      code: z.ZodIssueCode.custom,
      message: `You need to upload ${chemistlength} documents for each chemist`,
    })
    }
      if (data.responsiblePerson.length < personLength) {
    ctx.addIssue({
      path: ['responsiblePerson'],
      code: z.ZodIssueCode.custom,
      message: `You need to upload ${chemistlength} documents for each person`,
    })
    }
    const rawCategories = fertilizersApplication?.formData?.fLicenseSubCategories;
    const subCategories = Array.isArray(rawCategories) ? rawCategories
      : typeof rawCategories === 'object' && rawCategories !== null
        ? Object.values(rawCategories)
        : rawCategories ? [rawCategories] : [];

    if (
      subCategories.includes(FLicenseEnums.NPK_GRANULATED_MIXTURE) &&
      (!data.listOfSourceOfRawMaterial || data.listOfSourceOfRawMaterial.length === 0)
    ) {
      ctx.addIssue({
        path: ['listOfSourceOfRawMaterial'],
        code: z.ZodIssueCode.custom,
        message: 'At least one document is required'
      })
    }
    if (
      subCategories.includes(FLicenseEnums.OTHER_STATE_FORMULATIONS) &&
      (!data.gazetteNotification || data.gazetteNotification.length === 0)
    )  {
      ctx.addIssue({
        path: ['gazetteNotification'],
        code: z.ZodIssueCode.custom,
        message: 'At least one document is required',
      });
    }
  });
  const {
    control,
    handleSubmit,
    formState: { errors , isValid},
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
    defaultValues: {
      uploadFormD: requiredDocsData.uploadFormD ?? [],
      requestLetter: requiredDocsData.requestLetter ?? [],
      chemistPerson: requiredDocsData.chemistPerson ?? [],
      proofOfLeaseDeed: requiredDocsData.proofOfLeaseDeed ?? [],
      responsiblePerson: requiredDocsData.responsiblePerson ?? [],
      copyOfSSI: requiredDocsData.copyOfSSI ?? [],
      listofLabEquipment: requiredDocsData.listofLabEquipment ?? [],
      listOfProductsToBeManufactured: requiredDocsData.listOfProductsToBeManufactured ?? [],
      listOfSourceOfRawMaterial: requiredDocsData.listOfSourceOfRawMaterial ?? [],
      chemistAppointment: requiredDocsData.chemistAppointment ?? [],
      gazetteNotification: requiredDocsData.gazetteNotification ?? [],
      aadharOfApplicant: requiredDocsData.aadharOfApplicant ?? [],
    },
  });
  console.log(isValid)
  useEffect(() => {
    const newValues = {
      uploadFormD: fertilizersApplication?.formData?.requiredDocsForFLicense?.uploadFormD ?? [],
      requestLetter: fertilizersApplication?.formData?.requiredDocsForFLicense?.requestLetter ?? [],
      chemistPerson: fertilizersApplication?.formData?.requiredDocsForFLicense?.chemistPerson ?? [],
      proofOfLeaseDeed: fertilizersApplication?.formData?.requiredDocsForFLicense?.proofOfLeaseDeed ?? [],
      responsiblePerson: fertilizersApplication?.formData?.requiredDocsForFLicense?.responsiblePerson ?? [],
      copyOfSSI: fertilizersApplication?.formData?.requiredDocsForFLicense?.copyOfSSI ?? [],
      listofLabEquipment: fertilizersApplication?.formData?.requiredDocsForFLicense?.listofLabEquipment ?? [],
      listOfProductsToBeManufactured: fertilizersApplication?.formData?.requiredDocsForFLicense?.listOfProductsToBeManufactured ?? [],
      listOfSourceOfRawMaterial: fertilizersApplication?.formData?.requiredDocsForFLicense?.listOfSourceOfRawMaterial ?? [],
      chemistAppointment: fertilizersApplication?.formData?.requiredDocsForFLicense?.chemistAppointment ?? [],
      gazetteNotification: fertilizersApplication?.formData?.requiredDocsForFLicense?.gazetteNotification ?? [],
      aadharOfApplicant: fertilizersApplication?.formData?.requiredDocsForFLicense?.aadharOfApplicant ?? [],
    };
    reset(newValues);
  }, [fertilizersApplication?.formData?.requiredDocsForFLicense, reset]); // More specific dependency
console.log('doc: ' , fertilizersApplication?.formData?.requiredDocsForFLicense?.responsiblePerson)
  type StepSixField =
    | "uploadFormD"
    | "requestLetter"
    | "chemistPerson"
    | "proofOfLeaseDeed"
    | "responsiblePerson"
    | "copyOfSSI"
    | "listofLabEquipment"
    | "listOfProductsToBeManufactured"
    | "listOfSourceOfRawMaterial"
    | "chemistAppointment"
    | "gazetteNotification"
    | "aadharOfApplicant";

  const handleDocumentUpload = async (field: StepSixField, file: Upload) => {
    if (!file || !fertilizersApplication?.id) {
      return;
    }

    showLoading();
    try {
      const res = await fileUpload(fertilizersApplication?.id, file);
      if (res && res[field]) {
        const uploadedDocuments = Array.isArray(res?.[field]) ? res[field] : [];
        const newDocs = uploadedDocuments.map(({ name, id, url, label }: Document) => ({ name, id, url, label }));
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

  const handleRemove = async (label: StepSixField, fileName: string) => {
    try {
      showLoading();
      const docs = watch(label) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      const updatedApplication: any = {
        ...fertilizersApplication,
        formData: {
          ...fertilizersApplication.formData,
          requiredDocs: {
            ...fertilizersApplication.formData.requiredDocsForFLicense,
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
      if (docToRemove && fertilizersApplication.id)
        await deleteUploadFile(docToRemove.url, fertilizersApplication.id, updatedApplication);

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
            text={ManufacturingFLicence[0].newManufacturingFLicence[1].text}
            label="uploadFormD"
            handleSelectFile={(upload) => handleDocumentUpload('uploadFormD', upload)}
            handleRemoveFile={(name) => handleRemove('uploadFormD', name)}
            errorMessage={errors.uploadFormD?.message}
            showInstructionModal={true}
            instructionText="Please sign the document and upload a scanned copy"
            instructionImage={require('../../shared/assets/confirmationLogo.png')}
          />
          <OLMSFileUploadItem
            control={control}
            name="requestLetter"
            text={ManufacturingFLicence[0].newManufacturingFLicence[0].text}
            label="requestLetter"
            handleSelectFile={(upload) => handleDocumentUpload('requestLetter', upload)}
            handleRemoveFile={(name) => handleRemove('requestLetter', name)}
            errorMessage={errors.requestLetter?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="chemistPerson"
            text={ManufacturingFLicence[0].newManufacturingFLicence[3].text}
            label="chemistPerson"
            handleSelectFile={(upload) => handleDocumentUpload('chemistPerson', upload)}
            handleRemoveFile={(name) => handleRemove('chemistPerson', name)}
            errorMessage={errors.chemistPerson?.message}
            requiredDocs={chemistlength}
          />
          <OLMSFileUploadItem
            control={control}
            name="responsiblePerson"
            text={ManufacturingFLicence[0].newManufacturingFLicence[2].text}
            label="responsiblePerson"
            handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
            handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
            errorMessage={errors.responsiblePerson?.message}
            requiredDocs={responsiblepersonlength}
          />
          <OLMSFileUploadItem
            control={control}
            name="proofOfLeaseDeed"
            text={ManufacturingFLicence[0].newManufacturingFLicence[4].text}
            label="proofOfLeaseDeed"
            handleSelectFile={(upload) => handleDocumentUpload('proofOfLeaseDeed', upload)}
            handleRemoveFile={(name) => handleRemove('proofOfLeaseDeed', name)}
            errorMessage={errors.proofOfLeaseDeed?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="copyOfSSI"
            text={ManufacturingFLicence[0].newManufacturingFLicence[5].text}
            label="copyOfSSI"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfSSI', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfSSI', name)}
            errorMessage={errors.copyOfSSI?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="listofLabEquipment"
            text={ManufacturingFLicence[0].newManufacturingFLicence[6].text}
            label="listofLabEquipment"
            handleSelectFile={(upload) => handleDocumentUpload('listofLabEquipment', upload)}
            handleRemoveFile={(name) => handleRemove('listofLabEquipment', name)}
            errorMessage={errors.listofLabEquipment?.message}
          />
          <OLMSFileUploadItem
            control={control}
            name="listOfProductsToBeManufactured"
            text={ManufacturingFLicence[0].newManufacturingFLicence[7].text}
            label="listOfProductsToBeManufactured"
            handleSelectFile={(upload) => handleDocumentUpload('listOfProductsToBeManufactured', upload)}
            handleRemoveFile={(name) => handleRemove('listOfProductsToBeManufactured', name)}
            errorMessage={errors.listOfProductsToBeManufactured?.message}
          />
          {subCategories.includes(FLicenseEnums.NPK_GRANULATED_MIXTURE) &&
            <OLMSFileUploadItem
              control={control}
              name="listOfSourceOfRawMaterial"
              text={ManufacturingFLicence[0].newManufacturingFLicence[8].text}
              label="listOfSourceOfRawMaterial"
              handleSelectFile={(upload) => handleDocumentUpload('listOfSourceOfRawMaterial', upload)}
              handleRemoveFile={(name) => handleRemove('listOfSourceOfRawMaterial', name)}
              errorMessage={errors.listOfSourceOfRawMaterial?.message}
            />
          }

          <OLMSFileUploadItem
            control={control}
            name="chemistAppointment"
            text={ManufacturingFLicence[0].newManufacturingFLicence[9].text}
            label="chemistAppointment"
            handleSelectFile={(upload) => handleDocumentUpload('chemistAppointment', upload)}
            handleRemoveFile={(name) => handleRemove('chemistAppointment', name)}
            errorMessage={errors.chemistAppointment?.message}
          />
          {subCategories.includes(FLicenseEnums.OTHER_STATE_FORMULATIONS) &&
            <OLMSFileUploadItem
              control={control}
              name="gazetteNotification"
              text={ManufacturingFLicence[0].newManufacturingFLicence[10].text}
              label="gazetteNotification"
              handleSelectFile={(upload) => handleDocumentUpload('gazetteNotification', upload)}
              handleRemoveFile={(name) => handleRemove('gazetteNotification', name)}
              errorMessage={errors.gazetteNotification?.message}
            />}

          <OLMSFileUploadItem
            control={control}
            name="aadharOfApplicant"
            text={ManufacturingFLicence[0].newManufacturingFLicence[11].text}
            label="aadharOfApplicant"
            handleSelectFile={(upload) => handleDocumentUpload('aadharOfApplicant', upload)}
            handleRemoveFile={(name) => handleRemove('aadharOfApplicant', name)}
            errorMessage={errors.aadharOfApplicant?.message}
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
        {/* <OLMSButton
          title="Next"
          onPress={handleSubmit(handleStepSix, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        /> */}
        <OLMSFButton
          title={'Next'}
          onPress={handleSubmit(handleStepSix, handleValidation)}
          disabled={false}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
          isValid={isValid}
        />
      </View>
    </View>

  );
};

export default SixthForm;
