import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { RetailAmendmentType } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideApplication } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { RequiredDocsForDeletionOfSalePoint } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAllAmendments';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { addressValidation, ImageSchemaMobile, nameValidation } from '../../../../../shared/validation/validation-schema';
import { InsecticideAddress } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideAddress.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { StorageType } from '../../../../../shared/utilities/enum/storageType';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';


interface Step {
  application: InsecticideApplication;
  nextStep: (data: Partial<RetailAmendmentType>) => void;
  prevStep: () => void;
}

const AdditionOfGodown: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const idTypeData = [
    { label: 'Own', value: StorageType.OWN },
    { label: 'Lease', value: StorageType.LEASE },
  ];

  const additionOfGodown = application?.amendmentData?.additionOfGodown;

  const DocSchema = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    affidivateFirm: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    ownershipDoc: z.array(DocumentSchemaMobile).nonempty('Fugmantation Equip document is required'),
  });

  const schema = z.object({
    goDownType: nameValidation('Godown Type'),
    isAddressInResidentialArea: z.boolean({ required_error: 'Mandatory selection' }),
    isFoodArticalsStored: z.boolean({ required_error: 'Mandatory selection' }),
    salePointPhoto: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    address:addressValidation(true,true,false,true,false,true),
  });

  const defaultValues: Partial<RetailAmendmentType> = {
    additionOfGodown: {
      godownAddress:
        additionOfGodown?.godownAddress && additionOfGodown?.godownAddress.length > 0
          ? additionOfGodown?.godownAddress
          : ([
            {
              goDownType: additionOfGodown?.godownAddress[0]?.goDownType || '',
              salePointPhoto: additionOfGodown?.godownAddress[0]?.salePointPhoto || [],
              address: additionOfGodown?.godownAddress[0]?.address || ({} as Address),
              isAddressInResidentialArea:
                additionOfGodown?.godownAddress[0]?.isAddressInResidentialArea || false,
              isFoodArticalsStored:
                additionOfGodown?.godownAddress[0]?.isFoodArticalsStored || false,
            },
          ] as InsecticideAddress[]),
      requiredDocs: {
        formII: additionOfGodown?.requiredDocs?.formII || [],
        affidivateFirm: additionOfGodown?.requiredDocs?.affidivateFirm || [],
        ownershipDoc: additionOfGodown?.requiredDocs?.ownershipDoc || [],
      },
    },
  };

  const validity = z.object({
    additionOfGodown: z.object({
      godownAddress: z.array(schema),
      requiredDocs: DocSchema,
    }),
  });

  const handleImageDelete = (url: string, label: string) => {
    try {
      if (!url || !application?.id) return;
      showLoading();

      const id = application?.id;
      const newApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.additionOfGodown?.requiredDocs,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, newApplication);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  interface FileDocument {
    id: string;
    url: string;
    name: string;
  }

  const emptyDocument: FileDocument = {
    id: '',
    url: '',
    name: '',
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

  const { fields: goFields, append: goAppend, remove: goRemove } = useFieldArray({
    control,
    name: 'additionOfGodown.godownAddress',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForDeletionOfSalePoint,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`additionOfGodown.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`additionOfGodown.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`additionOfGodown.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForDeletionOfSalePoint, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`additionOfGodown.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.additionOfGodown?.requiredDocs,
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
      if (docToRemove && application.id)
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      setValue(
        `additionOfGodown.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submit = (data: Partial<RetailAmendmentType>) => {
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  const renderGodownAddresses = () => {
    return goFields.map((field, index) => {
      const isLastField = index === goFields.length - 1;
      const photoObj = getValues(`additionOfGodown.godownAddress.${index}.salePointPhoto`) as
        | typeof emptyDocument
        | undefined;
      const hasPhoto = !!photoObj?.name;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`additionOfGodown.godownAddress.${index}.address.doorNo`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.location`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.district`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.subDivision`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.mmc`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.vtc`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.pinCode`) &&
          getValues(`additionOfGodown.godownAddress.${index}.address.coordinates`) &&
          getValues(`additionOfGodown.godownAddress.${index}.isAddressInResidentialArea`) !== undefined &&
          getValues(`additionOfGodown.godownAddress.${index}.isFoodArticalsStored`) !== undefined &&
          getValues(`additionOfGodown.godownAddress.${index}.goDownType`) &&
          hasPhoto
        )
        : true;
      return (
        <View key={field.id} style={styles.addressBox}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Godown Address {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this Godown Address Details ${index + 1}?`,
                      () => goRemove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <View style={styles.section}>
            <OLMSSelectField
              label="Go down Type"
              data={idTypeData}
              control={control}
              name={`additionOfGodown.godownAddress.${index}.goDownType`}
              errorMessage={errors?.additionOfGodown?.godownAddress?.[index]?.goDownType?.message}
            />
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`additionOfGodown.godownAddress.${index}.address`}
            errors={errors.additionOfGodown?.godownAddress?.[index]?.address}
            onAddressSelect={(data) => {
              setValue(`additionOfGodown.godownAddress.${index}.address.coordinates`, data?.coordinates);
              trigger(`additionOfGodown.godownAddress.${index}.address.coordinates`);
            }}
            isGeo={true}
          />
          <View style={styles.bottomTextContainer}>
            <Text style={styles.questionText}>
              Whether any of above premises is situated in residential area
              <Text style={styles.requiredIcon}> *</Text>
            </Text>
          </View>
          <OLMSRadioGroup
            control={control}
            name={`additionOfGodown.godownAddress.${index}.isAddressInResidentialArea`}
            trueLabelText="Yes"
            falseLabelText="No"
          />
          <View style={styles.bottomTextContainer}>
            <Text style={styles.questionText}>
              Whether food articles are also stored in any of the above premises
              <Text style={styles.requiredIcon}> *</Text>
            </Text>
          </View>
          <OLMSRadioGroup
            control={control}
            name={`additionOfGodown.godownAddress.${index}.isFoodArticalsStored`}
            trueLabelText="Yes"
            falseLabelText="No"
          />
          <OlmsFileUploader
            title="Upload Photo"
            subTitle="Passport size photo is preferable"
            description="Supported formats: .jpeg, .jpg, .png"
            control={control}
            name={`additionOfGodown.godownAddress.${index}.salePointPhoto`}
            errorMessage={errors.additionOfGodown?.godownAddress?.[index]?.salePointPhoto?.message}
            label="photo"
            id={application?.id || ''}
            onRemove={(url) => handleImageDelete(url, 'photo')}
          />
          {index === goFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add address"
                onPress={() =>
                  goAppend({
                    address: {
                      doorNo: '',
                      location: '',
                      district: '',
                      subDivision: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      coordinates: '',
                    },
                    isAddressInResidentialArea: undefined,
                    isFoodArticalsStored: undefined,
                    goDownType: undefined,
                    salePointPhoto: emptyDocument,
                  })
                }
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Godown Adress(es) <Text style={styles.astrick}>*</Text>
      </Text>
      {renderGodownAddresses()}
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Addition of Godown in the license</Text>

      <OLMSFileUploadItem
        control={control}
        name={`additionOfGodown.requiredDocs.formII`}
        label="formII"
        text="Request Letter by the applicant in Form – II"
        handleSelectFile={(upload) =>
          handleDocumentUpload('formII' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('formII' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.additionOfGodown?.requiredDocs?.formII?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfGodown.requiredDocs.affidivateFirm"
        label="affidivateFirm"
        text="Affidavit by the Firm on 100 Rs. Non Judicial Stamp Paper"
        handleSelectFile={(upload) =>
          handleDocumentUpload('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.additionOfGodown?.requiredDocs?.affidivateFirm?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="additionOfGodown.requiredDocs.ownershipDoc"
        label="ownershipDoc"
        text="Ownership Document / Rental Agreement for Sale / Sale Deed for the proposed premises"
        handleSelectFile={(upload) =>
          handleDocumentUpload('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.additionOfGodown?.requiredDocs?.ownershipDoc?.message}
      />

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={() => {
            prevStep();
          }}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidation)}
          //disabled={false}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default AdditionOfGodown;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
    fontWeight: 'bold',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 100,
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  input: {
    borderColor: theme.colors.olms_success_green,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    width: 350,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bottomSheet: { justifyContent: 'flex-end', margin: 0 },
  sheetContent: {
    backgroundColor: 'white',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: '#008F83' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  optionText: { fontSize: 16, marginLeft: 10 },
  icon: { width: 35, height: 30, marginLeft: 5 },
  galleryicon: { width: 45, height: 35, marginBottom: 10 },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },

  section: {
    marginBottom: -8,
  },
  bottomTextContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});
