import {
  Control,
  FieldErrors,
  FieldValues,
  get,
  Path,
  PathValue,
  UseFormSetValue,
  UseFormTrigger,
  UseFormWatch,
} from 'react-hook-form';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import React from 'react';
import { Crop } from '../../../../../shared/utilities/enum/crop';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import RadioButtonGroup from '../RadioButtonGroup';
import { Suitability } from '../../../../../shared/utilities/enum/nonNotified';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { NonNotifiedDOC } from '../../../../../shared/interfaces/additionalInterfaces/nonNotifiedDoc.interface';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../../composable/seeds';
import { Upload, Document } from '../../../../../shared/interfaces/document/document.interface';
import OlmsPdfuploading from '../../../../shared/components/OLMSPdfUploading';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { SeedsStateApplicationType } from '../../../../../shared/interfaces/seeds/seedsTypes';

interface VarietyExpandableProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
  setValue: UseFormSetValue<T>;
  trigger: UseFormTrigger<T>;
  watch: UseFormWatch<T>;
  application?: SeedsStateApplicationType;
}

const VarietyExpandable = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
  application,
  setValue,
  watch,
  trigger
}: VarietyExpandableProps<T>) => {
  const fieldNames = Messages.NonNotifiedForm.varieties;

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));

  const suitabilityOptions = [
    { label: Suitability.KHARIF, value: Suitability.KHARIF },
    { label: Suitability.RABI, value: Suitability.RABI },
    { label: Suitability.BOTH, value: Suitability.BOTH }
  ];

  enum YesOrNo {
    YES = 'Yes',
    NO = 'No',
  }

  const adapatabilityTypes = Object.entries(YesOrNo).map(([key, value]) => ({
    label: value,
    value: key as YesOrNo,
  }));

  const NameOfCrop = watch(`${namePrefix}.NameOfCrop` as Path<T>);

  useEffect(() => {
    if (NameOfCrop) {
      trigger(namePrefix);
    }
  }, [NameOfCrop, trigger, namePrefix]);

  const [selectConducted, setSelectConducted] = useState(false);
  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const handleFileUpload = async (label: keyof NonNotifiedDOC, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[label])) {
        const newDocs = res[label].map(({ name, id, url, label }) => ({ name, id, url, label }));
        const existingDocuments = control._getWatch(`${namePrefix}.nonNotifiedDoc.${label}`) || [];
        const updatedDocs = [...existingDocuments, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(
          `${namePrefix}.nonNotifiedDoc.${label}` as Path<T>,
          updatedDocs as PathValue<T, Path<T>>,
          {
            shouldValidate: true,
          },
        );
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (label: keyof NonNotifiedDOC, fileName: string) => {
    try {
      showLoading();
      if (!fileName || !application?.id) return;
      const documents: Document[] =
        control._getWatch(`${namePrefix}.nonNotifiedDoc.${label}`) || ([] as Document[]);
      const removeDoc = documents.find((doc) => doc.name === fileName);

      if (removeDoc)
        await deleteUploadFile(removeDoc.url, application?.id, application);

      const updatedDocuments = documents.filter((doc) => doc.name !== fileName);
      setValue(
        `${namePrefix}.nonNotifiedDoc.${label}` as Path<T>,
        updatedDocuments as PathValue<T, Path<T>>,
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const selectedCrop = watch(`${namePrefix}.NameOfCrop` as Path<T>);

  const cropsToHideTrialConducted = ['PADDY', 'SUNFLOWER', 'MAIZE', 'GREEN_CHILLI', 'COTTON', 'CHILLIES_DRIED', 'BT_COTTON'];
  const shouldHideTrailConducted = cropsToHideTrialConducted.includes(selectedCrop);

  const cropsToHideGeacApproval = ['BT_COTTON'];
  const shouldHideGeacApproval = cropsToHideGeacApproval.includes(selectedCrop);

  return (
    <View>
      <View style={style.container}>
        <OLMSSelectField
          label={fieldNames.nameOfTheCrop}
          data={cropData}
          control={control}
          name={`${namePrefix}.NameOfCrop` as Path<T>}
          errorMessage={errors?.NameOfCrop?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.nameOfTheVariety}
          name={`${namePrefix}.nameOfVariety` as Path<T>}
          errorMessage={errors?.nameOfVariety?.message as string | undefined}
        />

        <OLMSMultiSelectField
          control={control}
          label={fieldNames.suitability}
          data={suitabilityOptions}
          name={`${namePrefix}.suitability` as Path<T>}
          errorMessage={errors?.suitability?.message as string | undefined}
        />

        <OLMSSelectField
          control={control}
          label={fieldNames.adaptability}
          data={adapatabilityTypes}
          name={`${namePrefix}.adaptability` as Path<T>}
          errorMessage={errors?.adaptability?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.disease}
          name={`${namePrefix}.responseToPest` as Path<T>}
          errorMessage={errors?.responseToPest?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.potential}
          name={`${namePrefix}.expectedYeild` as Path<T>}
          errorMessage={errors?.expectedYeild?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.averageYield}
          name={`${namePrefix}.averageYield` as Path<T>}
          errorMessage={errors?.averageYield?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.howManyTrails}
          name={`${namePrefix}.howManyTrails` as Path<T>}
          errorMessage={errors?.howManyTrails?.message as string | undefined}
        />
        <OLMSInputField
          control={control}
          label={fieldNames.locationTrails}
          name={`${namePrefix}.locationTrails` as Path<T>}
          errorMessage={errors?.locationTrails?.message as string | undefined}
        />

        <OLMSInputField
          control={control}
          label={fieldNames.seasonAndYear}
          name={`${namePrefix}.seasonAndYear` as Path<T>}
          errorMessage={errors?.seasonAndYear?.message as string | undefined}
        />

        {/* Breeder Details inside each variety - mirrored from web */}
        <OLMSInputField
          control={control}
          label="Name of Breeder developed"
          name={`${namePrefix}.breederDetails.name` as Path<T>}
          errorMessage={get(errors, `breederDetails.name.message`, undefined)}
        />
        <OLMSInputField
          control={control}
          label="Breeder educational qualification"
          name={`${namePrefix}.breederDetails.educationalQualification` as Path<T>}
          errorMessage={get(errors, `breederDetails.educationalQualification.message`, undefined)}
        />
        <OlmsPdfuploading
          control={control}
          title="Upload Breeder educational qualification certificate"
          description="Supported formats: .pdf"
          name={`${namePrefix}.breederDetails.educationalQualificationCertificate` as Path<T>}
          label="educationalQualificationCertificate"
          application={application}
          errorMessage={get(errors, `breederDetails.educationalQualificationCertificate.message`, undefined)}
        />
        <OlmsPdfuploading
          control={control}
          title="Upload Breeder Certificate"
          description="Supported formats: .pdf"
          name={`${namePrefix}.breederDetails.breederCertificate` as Path<T>}
          label="breederCertificate"
          application={application}
          errorMessage={get(errors, `breederDetails.breederCertificate.message`, undefined)}
        />

        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.morphology` as Path<T>}
          text="Upload Morphological Characters"
          label="morphology"
          handleSelectFile={(file) => handleFileUpload('morphology', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('morphology', name)}
          errorMessage={get(errors, `nonNotifiedDoc.morphology.message`, undefined)}
        />
        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.dusReport` as Path<T>}
          text="Upload DUS Characters"
          label="dusReport"
          handleSelectFile={(file) => handleFileUpload('dusReport', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('dusReport', name)}
          errorMessage={get(errors, `nonNotifiedDoc.dusReport.message`, undefined)}
        />
        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.agronomic` as Path<T>}
          text="Upload Agronomic Practices"
          label="agronomic"
          handleSelectFile={(file) => handleFileUpload('agronomic', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('agronomic', name)}
          errorMessage={get(errors, `nonNotifiedDoc.agronomic.message`, undefined)}
        />
        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.labelOfVariety` as Path<T>}
          text="Upload Label of the variety"
          label="labelOfVariety"
          handleSelectFile={(file) => handleFileUpload('labelOfVariety', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('labelOfVariety', name)}
          errorMessage={get(errors, `nonNotifiedDoc.labelOfVariety.message`, undefined)}
        />
        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.multiLocation` as Path<T>}
          text="Upload multi location trail report"
          label="multiLocation"
          handleSelectFile={(file) => handleFileUpload('multiLocation', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('multiLocation', name)}
          errorMessage={get(errors, `nonNotifiedDoc.multiLocation.message`, undefined)}
        />
        <OLMSFileUploadItem
          control={control}
          name={`${namePrefix}.nonNotifiedDoc.dnaFingerprint` as Path<T>}
          text="Upload DNA Fingerprint"
          label="dnaFingerprint"
          handleSelectFile={(file) => handleFileUpload('dnaFingerprint', file)}
          handleRemoveFile={(name) => handleFileUploadRemove('dnaFingerprint', name)}
          errorMessage={get(errors, `nonNotifiedDoc.dnaFingerprint.message`, undefined)}
        />

        {shouldHideGeacApproval && (
          <>
            <OLMSFileUploadItem
              control={control}
              name={`${namePrefix}.nonNotifiedDoc.geacApproval` as Path<T>}
              text="Upload GEAC Approval/ GO"
              label="geacApproval"
              handleSelectFile={(file) => handleFileUpload('geacApproval', file)}
              handleRemoveFile={(name) => handleFileUploadRemove('geacApproval', name)}
              errorMessage={get(errors, `nonNotifiedDoc.geacApproval.message`, undefined)}
            />
            <OLMSFileUploadItem
              control={control}
              name={`${namePrefix}.nonNotifiedDoc.leafLet` as Path<T>}
              text="Upload leaflet"
              label="leafLet"
              handleSelectFile={(file) => handleFileUpload('leafLet', file)}
              handleRemoveFile={(name) => handleFileUploadRemove('leafLet', name)}
              errorMessage={get(errors, `nonNotifiedDoc.leafLet.message`, undefined)}
            />
          </>
        )}

        {shouldHideTrailConducted && (
          <View >
            {/* <RadioButtonGroup
              control={control}
              name={`${namePrefix}.isTrailConducted` as Path<T>}
              label={fieldNames.isTrailConducted}
              setSelectedOption={setSelectConducted}
              setValue={setValue}
            /> */}
            <OLMSFileUploadItem
              control={control}
              name={`${namePrefix}.nonNotifiedDoc.sauTrailReport` as Path<T>}
              text="Upload SAU trail report"
              label="sauTrailReport"
              handleSelectFile={(file) => handleFileUpload('sauTrailReport', file)}
              handleRemoveFile={(name) => handleFileUploadRemove('sauTrailReport', name)}
              errorMessage={get(errors, `nonNotifiedDoc.sauTrailReport.message`, undefined)}
            />
          </View>
        )}

        {/* {selectConducted && (
          <>
            <OlmsPdfuploading
              control={control}
              title="Upload SAU trial conducted document"
              description="Supported formats: .pdf"
              name={`${namePrefix}.sauTrailReport` as Path<T>}
              label="sauTrailReport"
              application={application}
            />
          </>
        )} */}
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    marginTop: 10,
    marginBottom: 10,
  },

  radioBtnContainer: {
    marginTop: 10,
  },
});

export default VarietyExpandable;
