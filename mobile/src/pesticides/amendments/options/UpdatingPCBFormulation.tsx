import { Platform, StyleSheet, Text, View } from 'react-native';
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
interface PCBConsentProps {
  application: PesticidesManufacturingApplication;
  nextStep: (data: Partial<ManufacturingAmendmentType>) => void;
  prevStep: () => void;
}
const UpdatingPCBFormulation: React.FC<PCBConsentProps> = ({ application, nextStep, prevStep }) => {
   const { fileUpload, deleteUploadFile } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const [formattedDate, setFormattedDate] = useState<string | null>(null);
    const [estabilishmentDate,setEstablishmentDate] = useState<string | null>(null);

  const PCBDataesstablishment = (application.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.establishment;
  const PCBDataoperations = (application.formData as PesticidesFormulationsFormData)?.pesticidesFormulations?.appcbConsentCapacity?.operations;
  const PCBData = application.amendmentData?.updationOfPCBConsentFormulation?.proposedappcbDetails;
  const PCBDocs = application.amendmentData?.updationOfPCBConsentFormulation?.requiredDocs;
  const defaultValue: Partial<ManufacturingAmendmentType> = {
    updationOfPCBConsentFormulation:{
      proposedappcbDetails:{
        establishment:{
          formulationType: PCBData?.establishment?.formulationType||'', 
          capacity:  PCBData?.establishment?.capacity ||'',
          appcbCapacity:  PCBData?.establishment?.appcbCapacity || '',
          validity:PCBData?.establishment?.validity|| undefined,
        },
       
        operations:{
          formulationType: PCBData?.operations?.formulationType||'', 
          capacity:  PCBData?.operations?.capacity ||'',
          appcbCapacity:  PCBData?.operations?.appcbCapacity || '',
          validity:PCBData?.operations?.validity|| undefined,
        },
        },
     existingappcbDetails:{
        establishment:{
          formulationType: PCBDataesstablishment?.formulationType || '',  
          capacity: PCBDataesstablishment?.capacity || '',
          appcbCapacity: PCBDataesstablishment?.appcbCapacity || '',
          validity: PCBDataesstablishment?.validity || undefined,
        },
          operations: {
            formulationType: PCBDataoperations?.formulationType || '',
            capacity: PCBDataoperations?.capacity || '',
            appcbCapacity: PCBDataoperations?.appcbCapacity || '',
            validity: PCBDataoperations?.validity || undefined,
          }
        },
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
    updationOfPCBConsentFormulation: z.object({
      proposedappcbDetails: z.object({
        establishment: pbcbDetailsSchema,
        operations: pbcbDetailsSchema,
      }),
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
    }, [PCBDataesstablishment,PCBDataoperations, control, reset]);
  const submit = (data: Partial<ManufacturingAmendmentType>) => {
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    nextStep(data);
  };
  const formatDateAsync = async () => {
    const formattedDate = await formatDate(PCBDataoperations?.validity ?? new Date());
    return formattedDate;
  };
  const formatDateAsync2 = async () => {
    const estabilishmentDate = await formatDate(PCBDataoperations?.validity ?? new Date());
    return estabilishmentDate;
  };
  useEffect(() => {
    formatDateAsync().then((date) => setFormattedDate(date));
    formatDateAsync2().then((date) => setEstablishmentDate(date));
  }, []);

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
        const existingDocs = watch(`updationOfPCBConsentFormulation.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`updationOfPCBConsentFormulation.requiredDocs.${field}`, updatedDocs, {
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
      const docs = watch(`updationOfPCBConsentFormulation.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.updationOfPCBConsentFormulation?.requiredDocs,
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
        `updationOfPCBConsentFormulation.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

const formatDate = async (date: string | number | Date): Promise<string> => {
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
  
      return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
  };
 
  // const { fields, remove } = useFieldArray({
  //   control,
  //   name: 'updationOfPCBConsentFormulation',
  // });

  return (
    <View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>Existing Installed Capacity and APPCB</Text>
      </View>
      <View style={style.section}>
        <View>
          <Text style={style.sectionHead}>APPCB estabilishment</Text>
          <Text style={style.sectionTitle}>Formulation Type</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.formulationType}</Text>
          <Text style={style.sectionTitle}>Installed Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.capacity}</Text>
          <Text style={style.sectionTitle}>APPCB Consent Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataesstablishment?.appcbCapacity}</Text>
          <Text style={style.sectionTitle}>Validity</Text>
          <Text style={style.sectionData}>{estabilishmentDate}</Text>
        </View>
        <View>
          <Text style={style.sectionHead}>APPCB operations</Text>
          <Text style={style.sectionTitle}>Formulation Type</Text>
          <Text style={style.sectionData}>{PCBDataoperations?.formulationType}</Text>
          <Text style={style.sectionTitle}>Installed Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataoperations?.capacity}</Text>
          <Text style={style.sectionTitle}>APPCB Consent Capacity (KL/MTs)</Text>
          <Text style={style.sectionData}>{PCBDataoperations?.appcbCapacity}</Text>
          <Text style={style.sectionTitle}>Validity</Text>
          <Text style={style.sectionData}>{formattedDate}</Text>
        </View>
      </View>

      <View style={style.appcbView}>
        <View style={style.headingTextContainer}>
          <Text style={style.headingText}>
            Proposed Installed Capacity and APPCB
            <Text style={style.requiredIcon}>*</Text>
          </Text>
        </View>
      </View>
      <View style={style.appcbContainer}>
        <Text style={style.appcbTitle}>APPCB estabilishment</Text>
        <View style={style.appcb}>
          <OLMSInputField
            label="Formulation Type"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.establishment.formulationType`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.establishment
                ?.formulationType?.message
            }
          />
          <OLMSInputField
            label="INstalled Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.establishment.capacity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.establishment?.capacity
                ?.message
            }
          />
          <OLMSInputField
            label="APPCB Constant Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.establishment.appcbCapacity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.establishment
                ?.appcbCapacity?.message
            }
          />
          <OLMSDatePicker
            label="Validity"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.establishment.validity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.establishment?.validity
                ?.message
            }
          />
        </View>
        <Text style={style.appcbTitle}>APPCB Operations</Text>
        <View style={style.appcb}>
          <OLMSInputField
            label="Formulation Type"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.operations.formulationType`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.operations
                ?.formulationType?.message
            }
          />
          <OLMSInputField
            label="INstalled Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.operations.capacity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.operations?.capacity?.message
            }
          />
          <OLMSInputField
            label="APPCB Constant Capacity (KL/MTs)"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.operations.appcbCapacity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.operations
                ?.appcbCapacity?.message
            }
          />
          <OLMSDatePicker
            label="Validity"
            control={control}
            name={`updationOfPCBConsentFormulation.proposedappcbDetails.operations.validity`}
            errorMessage={
              errors?.updationOfPCBConsentFormulation?.proposedappcbDetails?.operations?.validity
                ?.message
            }
          />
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
        name={`updationOfPCBConsentFormulation.requiredDocs.copyOfNewPCBConsentOrder`}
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
          errors?.updationOfPCBConsentFormulation?.requiredDocs?.copyOfNewPCBConsentOrder?.message
        }
      />
      <OLMSFileUploadItem
        control={control}
        name={`updationOfPCBConsentFormulation.requiredDocs.copyOfPreviousPCBConsentOrder`}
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
          errors?.updationOfPCBConsentFormulation?.requiredDocs?.copyOfPreviousPCBConsentOrder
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
    padding:6,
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
});

export default UpdatingPCBFormulation;

