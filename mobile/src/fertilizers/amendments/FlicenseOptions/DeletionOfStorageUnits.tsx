import { RouteProp, useRoute } from "@react-navigation/native";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForDeletionStorage } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { useSeeds } from "../../../composable/seeds";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import OLMSMultiSelectField from "../../../shared/components/OLMSMultiSelectField";
import { useForm } from "react-hook-form";
import { LicenceStackParamList } from "../../../routes/RootStackParam";
import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { Address } from "../../../../shared/interfaces/address/address.interface";
import { Document, Upload } from "../../../../shared/interfaces/document/document.interface";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { optional, z } from "zod";
import { addressValidation } from "../../../../shared/validation/validation-schema";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import OLMSFButton from "../../../shared/components/OLMSFButton";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";
import { FertilizersFLicenseAmendments } from "../../../../shared/utilities/enum/amendments";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import OLMSButton from "../../../shared/components/OLMSButton";
import { Messages } from "../../../../shared/utilities/messages";
import { DeletionOfStorageUnitDocs } from "../../../../shared/utilities/document-preview/fertilizers";
import { theme } from "../../../theme/core";
interface StepProps {
  nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
  prevStep: () => void;
  fertilizersApplication: FertilizersManufacturingFLicenseApplication;
  draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
  onDirtyChange: (dirty: boolean) => void;
  registerSubmit?: (submitFn: () => void) => void;
}
const DocSchema = z.object({
  requestLetter: z.array(DocumentSchemaMobile).nonempty('requestLetter is required'),
  existingFormF: z.array(DocumentSchemaMobile).nonempty('FormF document is required'),
  godownDetails: z.array(DocumentSchemaMobile).nonempty('FormF document is required'),

});

const schema = z.object({
  deletionOfStorageUnit: z.object({
    choosedStorageAddress: z.array(z.string()).nonempty('Storage unit is required'),
    requiredDocsForDeletion: DocSchema,
  }),
})

const DeletionOfStorageUnits: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersApplication, draftApplication, onDirtyChange, registerSubmit }) => {

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const route =
    useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>>();
  const license = route.params?.license as Form;
  const applicationId = license?.id as string;
  const amendmentData = fertilizersApplication?.amendmentData?.deletionOfStorageUnit;
  console.log("applicationId: ", fertilizersApplication?.formData)

  const raw = fertilizersApplication?.formData?.storageAddress

  console.log("raw  .", raw)
  const existingStorageAddress: Address[] = Array.isArray(raw)
    ? raw
    : raw
      ? (Object.values(raw) as Address[])
      : [];
  const hasSingleChemist = existingStorageAddress.length === 1;


  const addressOptions = existingStorageAddress.map((address, index) => ({
    value: `${address.doorNo}, ${address.location}`, // Use string as value
    label: `${address.doorNo}, ${address.location}, ${address.vtc}, ${address.district} District, PIN: ${address.pinCode}`,
  }))
  // RequiredDocsForDeletionStorage
  const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    deletionOfStorageUnit: draftApplication?.deletionOfStorageUnit ?? {
      indexesToDelete: Array.isArray(amendmentData?.indexesToDelete)
        ? amendmentData?.indexesToDelete
        : [] as number[],
      choosedStorageAddress: Array.isArray(amendmentData?.choosedStorageAddress)
        ? amendmentData?.choosedStorageAddress
        : [] as Address[],
      requiredDocsForDeletion: {
        requestLetter: amendmentData?.requiredDocsForDeletion?.requestLetter ?? [] as Document[],
        existingFormF: amendmentData?.requiredDocsForDeletion?.existingFormF ?? [] as Document[],
        godownDetails: amendmentData?.requiredDocsForDeletion?.godownDetails ?? [] as Document[],
      }
    }
  }
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: _defaultValues,
    mode: 'all',
  });

  useEffect(() => {
    reset(_defaultValues)
  }, [fertilizersApplication])

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (registerSubmit) {
      // wrap your handleSubmit so it both validates & then calls nextStep
      registerSubmit(() =>
        handleSubmit(handleNext)()
      );
    }
  }, [handleSubmit, nextStep, registerSubmit]);

  const chosenValues: Address[] = watch('deletionOfStorageUnit.choosedStorageAddress');
  const chosenIndexes = useMemo(
    () => chosenValues.map(val => addressOptions.findIndex(opt => opt.value === val.toString())).filter(i => i >= 0)
    , [chosenValues])

  const handleNext = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
    const totalCount = addressOptions.length;
    const chosenCount = chosenValues?.length ?? 0;
    const hasPickedAll = totalCount === chosenCount;
    const hasStorageAddress = Array.isArray(draftApplication?.additionOfStorageUnit?.storageAddress)
      ? draftApplication.additionOfStorageUnit.storageAddress.length >= 0
      : false;

    if (hasPickedAll && !hasStorageAddress) {
      Alert.alert(
        "Unable to proceed",
        "Please specify a storage address in the form as selecting all storage locations for deletion is not permitted."
      );
      return;
    }

    const applicationData: Partial<FertilizersManufacturingLicenseAmendments> = {
      ...data,
      deletionOfStorageUnit: {
        indexesToDelete: chosenIndexes,
        choosedStorageAddress: data?.deletionOfStorageUnit?.choosedStorageAddress ?? [] as Address[],
        requiredDocsForDeletion: data?.deletionOfStorageUnit?.requiredDocsForDeletion ?? {} as RequiredDocsForDeletionStorage
      },
    };
    console.log('application data :', applicationData)
    if (applicationData.deletionOfStorageUnit) {
      nextStep('deletionOfStorageUnit', { deletionOfStorageUnit: applicationData.deletionOfStorageUnit });
    }
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleDocumentUpload = async (field: keyof RequiredDocsForDeletionStorage, file: Upload) => {
    if (!file || !fertilizersApplication?.id) return;

    showLoading();
    try {

      const res = await fileUpload(fertilizersApplication.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));

        const existingDocs = watch(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };



  const handleRemove = async (field: keyof RequiredDocsForDeletionStorage, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`deletionOfStorageUnit.requiredDocsForDeletion.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedfertilizersApplication: any = {
        ...fertilizersApplication,
        amendmentData: {
          ...fertilizersApplication.amendmentData,
          deletionOfStorageUnit: {
            requiredDocsForDeletion: {
              ...fertilizersApplication?.amendmentData?.deletionOfStorageUnit?.requiredDocsForDeletion,
              [field]: docs.reduce((acc: Document[], doc) => {
                if (doc.name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[]),
            }
          },
        },
      };
      if (docToRemove && fertilizersApplication.id)
        await deleteUploadFile(docToRemove.url, fertilizersApplication.id, updatedfertilizersApplication);

      setValue(
        `deletionOfStorageUnit.requiredDocsForDeletion.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };


  return (
    <>
      {hasSingleChemist ? (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            This license has only one Storage address and cannot be deleted
          </Text>
        </View>
      ) : (
      <View>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Choose the Storage units(s) to delete</Text>
          <Text style={styles.requiredIcon}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>

        <OLMSMultiSelectField
          control={control}
          name={`deletionOfStorageUnit.choosedStorageAddress`}
          label="Select Storage Address to Delete"
          errorMessage={errors?.deletionOfStorageUnit?.choosedStorageAddress?.message}
          data={addressOptions}
        />
        <Text style={styles.heading}>{FertilizersFLicenseAmendments.DELETION_OF_STORAGE_UNIT}</Text>

        {Object.entries(DeletionOfStorageUnitDocs).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`deletionOfStorageUnit.requiredDocsForDeletion.${key as keyof RequiredDocsForDeletionStorage}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsForDeletionStorage, upload)
              }
              handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForDeletionStorage, name)}
              errorMessage={errors?.deletionOfStorageUnit?.requiredDocsForDeletion?.[key as keyof RequiredDocsForDeletionStorage]?.message}
            />
          </View>
        ))}

        <View style={styles.buttonContainer}>
          <OLMSButton
            title={Messages.DisplayMessages.prev}
            onPress={handlePrevious}
            isPrev={true}
            leftIcon="chevron-back"
            buttonSizeStyle={styles.buttonSize}
            buttonStyle={styles.buttonText}
            linearColors={['#fff', '#fff']}
          />
          <OLMSFButton
            title={Messages.DisplayMessages.submit}
            onPress={handleSubmit(handleNext, (errors) => {
              console.log('Validation errors:', JSON.stringify(errors));
            })}
            rightIcon="chevron-forward"
            buttonSizeStyle={{width: 100}}
            buttonStyle={styles.buttonText}
            isValid={isValid}
          />
        </View>
      </View>
       )}  
    </>

  )
}

export default DeletionOfStorageUnits;
const styles = StyleSheet.create({
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heading: {
    marginTop: 8,
    marginBottom: 4,
    fontWeight: 500
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  buttonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 5,
    marginVertical: 130,
    borderLeftWidth: 4,
    borderLeftColor: 'red',

  },
  warningText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_medium,
  },
})