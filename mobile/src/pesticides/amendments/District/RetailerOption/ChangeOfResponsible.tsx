import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import {
  addressValidation,
  nameValidation,
} from '../../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { RetailAmendmentType } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideApplication } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import { getDistrictName, getSubDivisionName } from '../../../../shared/utilities/formDataAddress';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { RequiredDocsOfResponsiblePerson } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAllAmendments';

interface Step {
  application: InsecticideApplication;
  nextStep: (data: Partial<RetailAmendmentType>) => void;
  prevStep: () => void;
}
type DropdownItemProps = {
  label: string;
  value: string;
};

const ChangeOfResponsible: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const changeOfResponsiblePerson = application?.amendmentData?.changeOfResponsiblePerson;
  const changeOfResponsiblePersonData = application?.formData?.insecticideResponsiblePerson;

  const DocSchema = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    affidivateFirm: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    bioDataOfPerson: z.array(DocumentSchemaMobile).nonempty('bioData Of Person is required'),
  });

  const responsiblePersonschema = z.object({
    name: nameValidation('Name is required'),
    fatherName: nameValidation('Father Name is required'),
    age: z.string().min(1, 'Age is required').max(3, 'Age should be less than 3 digits'),
    designation: nameValidation('Designation is required'),
    qualification: nameValidation('Qualification is required'),
  });

  const validity = z.object({
    changeOfResponsiblePerson: z.object({
      proposedPerson: z.array(
        z.object({
          responsiblePerson: responsiblePersonschema,
          presentAddress: addressValidation(false, true, false, true, false, true),
          permanantAddress: addressValidation(false, true, false, true, false, true),
          qualificationCertificate: z
            .array(DocumentSchemaMobile)
            .nonempty('Qualification Certificate is required'),
          isSameAsPresentAddress: z.boolean(),
        }),
      ),
      requiredDocs: DocSchema,
    }),
  });

  const defaultValues: Partial<RetailAmendmentType> = {
    changeOfResponsiblePerson: {
      existingPerson:
        changeOfResponsiblePerson?.existingPerson &&
        changeOfResponsiblePerson.existingPerson.length > 0
          ? changeOfResponsiblePerson.existingPerson
          : [
              {
                responsiblePerson: {
                  name: '',
                  fatherName: '',
                  age: '',
                  designation: '',
                  qualification: '',
                },
                presentAddress: {} as Address,
                permanantAddress: {} as Address,
                qualificationCertificate: [],
                isSameAsPresentAddress: false,
              },
            ],
      proposedPerson:
        changeOfResponsiblePerson?.proposedPerson &&
        changeOfResponsiblePerson.proposedPerson.length > 0
          ? changeOfResponsiblePerson.proposedPerson
          : [
              {
                responsiblePerson: {
                  name: '',
                  fatherName: '',
                  age: '',
                  designation: '',
                  qualification: '',
                },
                presentAddress: {} as Address,
                permanantAddress: {} as Address,
                qualificationCertificate: [],
                isSameAsPresentAddress: false,
              },
            ],
      requiredDocs: {
        formII: changeOfResponsiblePerson?.requiredDocs?.formII || [],
        affidivateFirm: changeOfResponsiblePerson?.requiredDocs?.affidivateFirm || [],
        bioDataOfPerson: changeOfResponsiblePerson?.requiredDocs?.bioDataOfPerson || [],
      },
    },
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

  const handleCheckBox = (checked: boolean, index: number) => {
    const present = getValues(`changeOfResponsiblePerson.proposedPerson.${index}.presentAddress`);

    if (checked) {
      setValue(`changeOfResponsiblePerson.proposedPerson.${index}.permanantAddress`, present, {
        shouldValidate: true,
      });
    } else {
      setValue(
        `changeOfResponsiblePerson.proposedPerson.${index}.permanantAddress`,
        {
          doorNo: '',
          location: '',
          vtc: '',
          mmc: '',
          district: '',
          subDivision: '',
          pinCode: '',
        },
        { shouldValidate: true },
      );
    }
    setValue(`changeOfResponsiblePerson.proposedPerson.${index}.isSameAsPresentAddress`, checked, {
      shouldValidate: true,
    });
  };

  const handleQualificationCertificate = async (file: Upload, index: number) => {
    if (!file || !application?.id) return;
    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res.qualificationCertificate)) {
        const newDocs = res.qualificationCertificate.map(({ name, id, url }) => ({
          name,
          id,
          url,
        }));
        const existingDocs =
          watch(`changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(
          `changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`,
          updatedDocs,
          {
            shouldValidate: true,
          },
        );
        clearErrors(`changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemoveQualificationCertificate = async (fileName: string, index: number) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs =
        watch(`changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          changeOfResponsiblePerson: {
            ...application?.amendmentData?.changeOfResponsiblePerson,
            proposedPerson:
              application?.amendmentData?.changeOfResponsiblePerson?.proposedPerson?.map((p, i) =>
                i === index
                  ? {
                      ...p,
                      qualificationCertificate: docs.filter((doc) => doc.name !== fileName),
                    }
                  : p,
              ),
          },
        },
      };

      if (docToRemove && application.id)
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      setValue(
        `changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleDocumentUpload = async (
    field: keyof RequiredDocsOfResponsiblePerson,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`changeOfResponsiblePerson.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfResponsiblePerson.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`changeOfResponsiblePerson.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsOfResponsiblePerson, fileName: string) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeOfResponsiblePerson.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfResponsiblePerson?.requiredDocs,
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
        `changeOfResponsiblePerson.requiredDocs.${field}`,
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

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'changeOfResponsiblePerson.proposedPerson',
  });

  const renderResponsibePerson = () => {
    return fields.map((field, index) => {
      const existingPerson = watch(`changeOfResponsiblePerson.existingPerson.${index}`);
      return (
        <View key={field.id} style={styles.addressBox}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Responsible Person {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this Godown Address Details ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSSelectField
            control={control}
            label="Choose Person"
            name={`changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.name`}
            data={
              changeOfResponsiblePersonData?.map((Rdata) => ({
                label: Rdata?.responsiblePerson?.name || '',
                value: Rdata?.responsiblePerson?.name || '',
              })) || ([] as DropdownItemProps[])
            }
            onSelect={(selectedValue) => {
              const data = changeOfResponsiblePersonData?.find(
                (Rdata) => Rdata?.responsiblePerson?.name === selectedValue,
              );
              if (data) {
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.name`,
                  data?.responsiblePerson?.name || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.fatherName`,
                  data?.responsiblePerson?.fatherName || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.age`,
                  data?.responsiblePerson?.age || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.mobileNumber`,
                  data?.responsiblePerson?.mobileNumber || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.qualification`,
                  data?.responsiblePerson?.qualification || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.responsiblePerson.designation`,
                  data?.responsiblePerson?.designation || '',
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.presentAddress`,
                  data?.presentAddress,
                );
                setValue(
                  `changeOfResponsiblePerson.existingPerson.${index}.permanantAddress`,
                  data?.permanantAddress,
                );
              }
            }}
          />
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Name of the Person</Text>
            {existingPerson?.responsiblePerson ? (
              <Text>{existingPerson.responsiblePerson.name || '-'}</Text>
            ) : (
              <Text>_</Text>
            )}
            <Text style={styles.sectionTitle}>Father&apos;s Name</Text>
            {existingPerson?.responsiblePerson ? (
              <Text>{existingPerson.responsiblePerson.fatherName || '-'}</Text>
            ) : (
              <Text>_</Text>
            )}
            <Text style={styles.sectionTitle}>Age</Text>
            {existingPerson?.responsiblePerson ? (
              <Text>{existingPerson.responsiblePerson.age || '-'}</Text>
            ) : (
              <Text>_</Text>
            )}
            <Text style={styles.sectionTitle}>Designation</Text>
            {existingPerson?.responsiblePerson ? (
              <Text>{existingPerson.responsiblePerson.designation || '-'}</Text>
            ) : (
              <Text>_</Text>
            )}
            <Text style={styles.sectionTitle}>Present Address</Text>
            {existingPerson?.presentAddress ? (
              <Text>
                {[
                  existingPerson?.presentAddress?.doorNo,
                  existingPerson?.presentAddress?.location,
                  getSubDivisionName(
                    existingPerson?.presentAddress?.district || '',
                    existingPerson?.presentAddress?.subDivision || '',
                  ),
                  getDistrictName(
                    changeOfResponsiblePersonData?.[0]?.presentAddress?.district || '',
                  ) + ' (Dist)',
                  existingPerson?.presentAddress?.state,
                  existingPerson?.presentAddress?.pinCode,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            ) : (
              <Text>_</Text>
            )}
            <Text style={styles.sectionTitle}>Permanent Address: </Text>
            {existingPerson?.permanantAddress ? (
              <Text>
                {[
                  existingPerson?.permanantAddress?.doorNo,
                  existingPerson?.permanantAddress?.location,
                  getSubDivisionName(
                    existingPerson?.permanantAddress?.district || '',
                    existingPerson?.permanantAddress?.subDivision || '',
                  ),
                  getDistrictName(existingPerson?.permanantAddress?.district || '') + ' (Dist)',
                  existingPerson?.permanantAddress?.state,
                  existingPerson?.permanantAddress?.pinCode,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            ) : (
              <Text>_</Text>
            )}
          </View>
          <Text style={styles.fieldsheader}>
            Responsible / Technical Person Details <Text style={styles.astrick}>*</Text>
          </Text>
          <Text style={styles.summary}>
            B.Sc (Ag)/B.Sc Bio-Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One
            Year Diploma in Agriculture or Horticulture or Course content related to Plant
            Protection and Pesticides Management/ Certificate course of twelve-week duration with
            one class a week in Insecticides Management from any State Agriculture University or
            Krishi Vigyan Kendras or National Institute of Agricultural Extension Management,
            Hyderabad or National Institute of Rural Development and Panchayati Raj or National
            Institute of Plant Health Management, Hyderabad, State Agricultural Management and
            Extension Training Institute, Central or State research institutes or any other
            Government recognised university or institute/ Any other / Exempted from Qualifications
          </Text>
          <View>
            <View style={styles.topMargin}>
              <OLMSInputField
                label="Name of the Personnel"
                control={control}
                name={`changeOfResponsiblePerson.proposedPerson.${index}.responsiblePerson.name`}
                errorMessage={
                  errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.responsiblePerson?.name
                    ?.message
                }
              />
              <OLMSInputField
                label="Father Name"
                control={control}
                name={`changeOfResponsiblePerson.proposedPerson.${index}.responsiblePerson.fatherName`}
                errorMessage={
                  errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.responsiblePerson
                    ?.fatherName?.message
                }
              />
              <OLMSInputField
                label="Age"
                control={control}
                name={`changeOfResponsiblePerson.proposedPerson.${index}.responsiblePerson.age`}
                errorMessage={
                  errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.responsiblePerson?.age
                    ?.message
                }
              />
              <OLMSInputField
                label="Designation"
                control={control}
                name={`changeOfResponsiblePerson.proposedPerson.${index}.responsiblePerson.designation`}
                errorMessage={
                  errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.responsiblePerson
                    ?.designation?.message
                }
              />
              <OLMSInputField
                label="Qualification"
                control={control}
                name={`changeOfResponsiblePerson.proposedPerson.${index}.responsiblePerson.qualification`}
                errorMessage={
                  errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.responsiblePerson
                    ?.qualification?.message
                }
              />
            </View>

            <OLMSFileUploadItem
              control={control}
              name={`changeOfResponsiblePerson.proposedPerson.${index}.qualificationCertificate`}
              label="qualificationCertificate"
              text="Qualification certificate of the responsible person"
              handleSelectFile={(upload) => handleQualificationCertificate(upload, index)}
              handleRemoveFile={(name) => handleRemoveQualificationCertificate(name, index)}
              errorMessage={
                errors?.changeOfResponsiblePerson?.proposedPerson?.[index]?.qualificationCertificate
                  ?.message
              }
            />

            <Text style={styles.fieldsheader}>
              Responsible Person present Address <Text style={styles.astrick}>*</Text>
            </Text>
            <OLMSAddressField
              control={control}
              namePrefix={`changeOfResponsiblePerson.proposedPerson.${index}.presentAddress`}
              errors={errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.presentAddress}
              isDisable={false}
            />

            <OLMSCheckbox
              text="Same as Present address"
              checked={
                watch(`changeOfResponsiblePerson.proposedPerson.${index}.isSameAsPresentAddress`) ||
                false
              }
              onChange={(checked: boolean) => handleCheckBox(checked, index)}
            />

            <Text style={styles.fieldsheader}>
              Responsible Person Permanent Address <Text style={styles.astrick}>*</Text>
            </Text>
            <OLMSAddressField
              control={control}
              namePrefix={`changeOfResponsiblePerson.proposedPerson.${index}.permanantAddress`}
              errors={errors.changeOfResponsiblePerson?.proposedPerson?.[index]?.permanantAddress}
              isDisable={
                watch(`changeOfResponsiblePerson.proposedPerson.${index}.isSameAsPresentAddress`) ||
                false
              }
            />
          </View>
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add address"
                onPress={() =>
                  append({
                    responsiblePerson: {
                      name: '',
                      fatherName: '',
                      age: '',
                      designation: '',
                      qualification: '',
                    },
                    presentAddress: {} as Address,
                    permanantAddress: {} as Address,
                    qualificationCertificate: [],
                    isSameAsPresentAddress: false,
                  })
                }
                //disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  return (
    <View style={styles.formContainer}>
      {renderResponsibePerson()}

      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text style={styles.summary}>Change Of Responsible Person</Text>

      <OLMSFileUploadItem
        control={control}
        name={`changeOfResponsiblePerson.requiredDocs.formII`}
        label="formII"
        text="Request Letter by the applicant in Form – II"
        handleSelectFile={(upload) =>
          handleDocumentUpload('formII' as keyof RequiredDocsOfResponsiblePerson, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('formII' as keyof RequiredDocsOfResponsiblePerson, name)
        }
        errorMessage={errors?.changeOfResponsiblePerson?.requiredDocs?.formII?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfResponsiblePerson.requiredDocs.affidivateFirm"
        label="affidivateFirm"
        text="Affidavit by the Proprietor/Partner/Managing Director/Managing Partner on 100 Rs. Non Judicial Stamp Paper"
        handleSelectFile={(upload) =>
          handleDocumentUpload('affidivateFirm' as keyof RequiredDocsOfResponsiblePerson, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('affidivateFirm' as keyof RequiredDocsOfResponsiblePerson, name)
        }
        errorMessage={errors?.changeOfResponsiblePerson?.requiredDocs?.affidivateFirm?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfResponsiblePerson.requiredDocs.bioDataOfPerson"
        label="bioDataOfPerson"
        text="Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs 100/- with notary, bearing the responsibility of compliance to terms & conditions of the license, including age, residential address, phone number, etc"
        handleSelectFile={(upload) =>
          handleDocumentUpload('bioDataOfPerson' as keyof RequiredDocsOfResponsiblePerson, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('bioDataOfPerson' as keyof RequiredDocsOfResponsiblePerson, name)
        }
        errorMessage={errors?.changeOfResponsiblePerson?.requiredDocs?.bioDataOfPerson?.message}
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
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default ChangeOfResponsible;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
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
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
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
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
    paddingTop: 10,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginVertical: 6,
  },
  summary: {
    fontSize: theme.fontSizes.olms_x_small,
    color: theme.colors.olms_primary_black,
    marginVertical: 6,
    fontWeight: 'bold',
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray,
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
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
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
