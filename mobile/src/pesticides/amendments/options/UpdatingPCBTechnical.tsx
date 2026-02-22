import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RequiredDocsForUpdationOfPCBConsent } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface';
import { useFieldArray, useForm } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { dateValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useEffect, useState } from 'react';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import Icon from 'react-native-vector-icons/Ionicons';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { PesticidesBothApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesBothFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import {updationOfPCBConsentTechnicals} from "../../../../shared/interfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface";

interface PCBConsentProps {
  application: PesticidesManufacturingApplication;
  nextStep: (data: Partial<ManufacturingAmendmentType>) => void;
  prevStep: () => void;
}
const UpdatingPCBTechnical: React.FC<PCBConsentProps> = ({ application, nextStep, prevStep }) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [formattedDate, setFormattedDate] = useState<string | null>(null);
  const [estabilishmentDate, setEstablishmentDate] = useState<string | null>(null);

  const PCBDataesstablishment = (application.formData as PesticidesTechnicalFormData)?.pesticidesTechnical?.appcbEstablishment;
  const PCBDataoperations = (application.formData as (PesticidesTechnicalFormData | PesticidesFormulationsFormData | PesticidesBothFormData))?.cibrcDetails;
  const PCBData = application.amendmentData?.updationOfPCBConsentTechnicals?.proposedappcbEstablishment;
  const PCBoperations = application.amendmentData?.updationOfPCBConsentTechnicals?.proposedappcbOperations || [];
  const PCBDocs = application.amendmentData?.updationOfPCBConsentTechnicals?.requiredDocs;

  const updationOfPCBConsentTechnicals = application.amendmentData?.updationOfPCBConsentTechnicals || {} as updationOfPCBConsentTechnicals ;

console.log('PCBoperations',PCBoperations?.[0]?.proposedOperations?.formulationType)
  const defaultValue: Partial<ManufacturingAmendmentType> = {
    updationOfPCBConsentTechnicals: {
      existingappcbEstablishment: {
        formulationType: PCBDataesstablishment?.formulationType || '',
        capacity: PCBDataesstablishment?.capacity || '',
        appcbCapacity: PCBDataesstablishment?.appcbCapacity || '',
        validity: PCBDataesstablishment?.validity || undefined,
      },
      proposedappcbEstablishment: {
        formulationType: PCBData?.formulationType || '',
        capacity: PCBData?.capacity || '',
        appcbCapacity: PCBData?.appcbCapacity || '',
        validity: PCBData?.validity || undefined,
      },
      proposedappcbOperations:updationOfPCBConsentTechnicals?.proposedappcbOperations?.length > 0  ? updationOfPCBConsentTechnicals.proposedappcbOperations: [{
        existingOperations: {
          formulationType:  '',
          capacity:  '',
          appcbCapacity:  '',
          validity:  undefined,
        },
        proposedOperations: {
          formulationType:  '',
          capacity: '',
          appcbCapacity:  '',
          validity:  undefined,
        }

      }],
      requiredDocs: {
        copyOfNewPCBConsentOrder: PCBDocs?.copyOfNewPCBConsentOrder ||[],
        copyOfPreviousPCBConsentOrder:PCBDocs?.copyOfPreviousPCBConsentOrder || [],
      }
    }
  }

  const pbcbDetailsSchema = z.object({
    validity: dateValidation('Validity'),
    formulationType: nameValidation('Formulation Type'),
    capacity: nameValidation('Capacity'),
    appcbCapacity: nameValidation('APPCB Capacity'),
  });
  const validationSchema = z.object({
    updationOfPCBConsentTechnicals: z.object({
      proposedappcbEstablishment: pbcbDetailsSchema,
      proposedappcbOperations: z.array(
        z.object({
          proposedOperations: pbcbDetailsSchema,
        })
      ),
      requiredDocs: z.object({
        copyOfNewPCBConsentOrder: z
          .array(DocumentSchemaMobile)
          .nonempty('Copy Of New PCBConsent Order required'),
        copyOfPreviousPCBConsentOrder: z
          .array(DocumentSchemaMobile)
          .nonempty('Copy Of Previous PCBConsent Order required'),
      }),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'onChange',
    defaultValues: defaultValue,
  });

  useEffect(() => {
    if (JSON.stringify(defaultValue) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValue);
    }
  }, [PCBDataesstablishment, PCBDataoperations, control, reset]);
  const submit = (data: Partial<ManufacturingAmendmentType>) => {
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    nextStep(data);
  };
  const formatDateAsync = async () => {
    const formattedDate = await formatDate(PCBDataoperations?.[0]?.validity ?? new Date());
    return formattedDate;
  };
  const formatDateAsync2 = async () => {
    const estabilishmentDate = await formatDate(PCBDataesstablishment?.validity ?? new Date());
    return estabilishmentDate;
  };
  useEffect(() => {
    formatDateAsync().then((date) => setFormattedDate(date));
    formatDateAsync2().then((date) => setEstablishmentDate(date));
  }, []);
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'updationOfPCBConsentTechnicals.proposedappcbOperations',
  });

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForUpdationOfPCBConsent,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`updationOfPCBConsentTechnicals.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`updationOfPCBConsentTechnicals.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForUpdationOfPCBConsent, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`updationOfPCBConsentTechnicals.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.updationOfPCBConsentTechnicals?.requiredDocs,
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
        `updationOfPCBConsentTechnicals.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const formatDate = (date: string | number | Date) => {
    // Convert to Date object
    const validDate = new Date(date);

    // Check if the date is valid
    if (isNaN(validDate.getTime())) {
      throw new Error("Invalid date provided to formatDate");
    }

    // Extract day, month, and year
    const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
    const month = validDate.toLocaleString('default', { month: 'long' }); // Get full month name
    const year = validDate.getFullYear();

    return `${day} ${month} ${year}`; // Format as DD-MM-YYYY
  };

  // const { fields, remove } = useFieldArray({
  //   control,
  //   name: 'updationOfPCBConsentFormulation',
  // });

  return (
    <View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>Existing Installed Capacity and APPCB establishment</Text>
      </View>
      <View style={style.section}>
        <View>
          <Text style={style.sectionTitle}>Formulation Type</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.formulationType}</Text>
          <Text style={style.sectionTitle}>Installed Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.capacity}</Text>
          <Text style={style.sectionTitle}>APPCB Consent Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.appcbCapacity}</Text>
          <Text style={style.sectionTitle}>Validity</Text>
          <Text style={style.sectionData}>{estabilishmentDate}</Text>
        </View>
      </View>

      <View style={style.appcbView}>
        <View style={style.headingTextContainer}>
          <Text style={style.headingText}>
            Proposed Installed Capacity and APPCB establishment
            <Text style={style.requiredIcon}>*</Text>
          </Text>
        </View>
      </View>
      <View style={style.appcbContainer}>
        {/* <Text style={style.appcbTitle}>APPCB estabilishment</Text> */}
        <View style={style.appcb}>
          <OLMSInputField
            label="Formulation Type"
            control={control}
            name={`updationOfPCBConsentTechnicals.proposedappcbEstablishment.formulationType`}
            errorMessage={
              errors?.updationOfPCBConsentTechnicals?.proposedappcbEstablishment?.formulationType?.message
            }
          />
          <OLMSInputField
            label="INstalled Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentTechnicals.proposedappcbEstablishment.capacity`}
            errorMessage={
              errors?.updationOfPCBConsentTechnicals?.proposedappcbEstablishment?.capacity
                ?.message
            }
          />
          <OLMSInputField
            label="APPCB Constant Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentTechnicals.proposedappcbEstablishment.appcbCapacity`}
            errorMessage={
              errors?.updationOfPCBConsentTechnicals?.proposedappcbEstablishment?.appcbCapacity?.message
            }
          />
          <OLMSDatePicker
            label="Validity"
            control={control}
            name={`updationOfPCBConsentTechnicals.proposedappcbEstablishment.validity`}
            errorMessage={
              errors?.updationOfPCBConsentTechnicals?.proposedappcbEstablishment?.validity
                ?.message
            }
          />
        </View>
        <View style={style.chemistBox}>
          {fields.map((field, index) => {
            const formulationType = watch(`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.formulationType`);
            const capacity = watch(`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.capacity`);
            const appcbCapacity = watch(`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.appcbCapacity`);
            const validity = watch(`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.validity`);
            return (
              <View
                key={field.id}
                style={[style.section, index > 0 && style.sectionWithRemove]}>
                {index > 0 && (
                  <TouchableOpacity
                    style={style.removeButton}
                    onPress={() => remove(index)}>
                    <Icon
                      name="trash"
                      size={18}
                      color={theme.colors.olms_error_red}
                      style={{ top: 20, right: 15, color: '#f76060' }}
                    />
                  </TouchableOpacity>
                )}
                <Text style={style.qDescription}>
                  Responsible & Legal Person {index + 1}
                </Text>
                <OLMSSelectField
                  control={control}
                  label="Name of the Personnel"
                  data={
                    Array.isArray(PCBDataoperations)
                      ? PCBDataoperations.map((pcb: any) => ({
                        label: pcb.name,
                        value: pcb.name,
                      }))
                      : []
                  }
                  name={`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.formulationType`}
                  onSelect={(selectedValue) => {
                    const selectedOperation = PCBDataoperations?.find(
                      (c: any) => c.name === selectedValue,
                    );
                    console.log('Selected Operation:', selectedOperation);
                    if (selectedOperation) {
                      setValue(
                        `updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.formulationType`,
                        selectedOperation.appcbOperations?.formulationType ?? '',
                      );
                      setValue(
                        `updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.capacity`,
                        selectedOperation.appcbOperations?.capacity ?? '',
                      );
                      setValue(
                        `updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.appcbCapacity`,
                        selectedOperation.appcbOperations?.appcbCapacity ?? '',
                      );
                      setValue(
                        `updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.existingOperations.validity`,
                        selectedOperation.appcbOperations?.validity,
                      );
                    }
                  }}
                />

                <View>
                  <Text style={style.sectionHead}>APPCB operations</Text>
                  <Text style={style.sectionTitle}>Formulation Type</Text>
                  <Text style={style.sectionData}>
                    {formulationType}
                  </Text>
                  <Text style={style.sectionTitle}>Installed Capacity (KL/MTs)</Text>
                  <Text style={style.sectionData}>{capacity}</Text>
                  <Text style={style.sectionTitle}>APPCB Consent Capacity (KL/MTs)</Text>
                  <Text style={style.sectionData}>{appcbCapacity}</Text>
                  <Text style={style.sectionTitle}>Validity</Text>
                  <Text style={style.sectionData}>
                    {validity ? formatDate(validity as Date) : ''}
                  </Text>
                </View>
                <Text style={style.headingText}>
                  Proposed Installed Capacity and APPCB
                  <Text style={style.requiredIcon}>*</Text>
                </Text>
                <View>
                  <OLMSInputField
                    control={control}
                    label="Formulation Type"
                    name={`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.proposedOperations.formulationType`}
                    errorMessage={
                      errors?.updationOfPCBConsentTechnicals?.proposedappcbOperations?.[index]?.proposedOperations?.formulationType
                        ?.message
                    }
                  />
                  <OLMSInputField
                    control={control}
                    label="Installed Capacity (KL/MTs)"
                    name={`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.proposedOperations.capacity`}
                    errorMessage={
                      errors?.updationOfPCBConsentTechnicals?.proposedappcbOperations?.[index]?.proposedOperations?.capacity
                        ?.message
                    }
                  />
                  <OLMSInputField
                    control={control}
                    label="APPCB Consent Capacity (KL/MTs)"
                    name={`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.proposedOperations.appcbCapacity`}
                    errorMessage={
                      errors?.updationOfPCBConsentTechnicals?.proposedappcbOperations?.[index]?.proposedOperations?.appcbCapacity
                        ?.message
                    }
                  />
                  <OLMSDatePicker
                    control={control}
                    label="Validity"
                    name={`updationOfPCBConsentTechnicals.proposedappcbOperations.${index}.proposedOperations.validity`}
                    errorMessage={
                      errors?.updationOfPCBConsentTechnicals?.proposedappcbOperations?.[index]?.proposedOperations?.validity
                        ?.message
                    }
                  />

                </View>

                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Person"
                    onPress={() =>
                      append({
                        existingOperations: {
                          formulationType: '',
                          capacity: '',
                          appcbCapacity: '',
                          validity: undefined,
                        },
                        proposedOperations: {
                          formulationType: '',
                          capacity: '',
                          appcbCapacity: '',
                          validity: undefined,
                        }
                      })
                    }
                    buttonSizeStyle={style.addButton}
                    buttonStyle={style.previewButton}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>


      <View>
        <View style={style.chemist}>
          <Text style={style.title}>List of the required documents</Text>
          <Text style={style.astrick}>*</Text>
        </View>
        <Text style={style.description}>Updation of PCB Consent</Text>
      </View>

      <View style={style.addressContainer}></View>
      <OLMSFileUploadItem
        control={control}
        name={`updationOfPCBConsentTechnicals.requiredDocs.copyOfNewPCBConsentOrder`}
        label="copyOfNewPCBConsentOrder"
        text="Copy Of New PCBConsent Order"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'copyOfNewPCBConsentOrder' as keyof RequiredDocsForUpdationOfPCBConsent,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove(
            'copyOfNewPCBConsentOrder' as keyof RequiredDocsForUpdationOfPCBConsent,
            name,
          )
        }
        errorMessage={
          errors?.updationOfPCBConsentTechnicals?.requiredDocs?.copyOfNewPCBConsentOrder?.message
        }
      />
      <OLMSFileUploadItem
        control={control}
        name={`updationOfPCBConsentTechnicals.requiredDocs.copyOfPreviousPCBConsentOrder`}
        label="copyOfPreviousPCBConsentOrder"
        text="Copy Of Previous PCBConsent Order"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'copyOfPreviousPCBConsentOrder' as keyof RequiredDocsForUpdationOfPCBConsent,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove(
            'copyOfPreviousPCBConsentOrder' as keyof RequiredDocsForUpdationOfPCBConsent,
            name,
          )
        }
        errorMessage={
          errors?.updationOfPCBConsentTechnicals?.requiredDocs?.copyOfPreviousPCBConsentOrder
            ?.message
        }
      />
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={() => prevStep}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={style.prevButtonSize}
          buttonStyle={style.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit)}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.nextButtonText}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginVertical: 6,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  headingTextContainer: {
    marginBottom: 10,
    marginTop: 20,
  },
  insideAddress: {
    margin: 20,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: { flexDirection: 'row-reverse' },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  addressContainer: { backgroundColor: theme.colors.olms_white_smoke, borderRadius: 10 },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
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
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  nextButtonSize: {
    width: 100,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  chemist: {
    display: 'flex',
    flexDirection: 'row',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  appcbView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  appcbContainer: {
    // backgroundColor: theme.colors.olms_light_gray_3,
    padding: 15,
    marginTop: 10,
  },
  appcb: {
    marginBottom: 20,
  },
  appcbTitle: {
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    marginBottom: 10,
  },
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 10,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,

    marginBottom: 10,
  },
  sectionHead: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 15,
    marginBottom: 15,
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,



  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 150,
    marginTop: 10,
  },
});

export default UpdatingPCBTechnical;

