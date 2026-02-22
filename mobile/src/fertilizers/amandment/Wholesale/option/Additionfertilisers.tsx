import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect } from 'react';
import { useForm, useFieldArray, Resolver } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z, ZodIssueCode } from 'zod';
import { FertilizersWholesaleApplication } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import {
  AdditionOfFertilizersBasedOnForms,
  FertilizersManufacturingLicenseAmendments,
  RequiredDocsForFertilizerForms,
} from '../../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import {
  categoryType,
  ProductDetails,
  gradeAndCompositionType,
  NPKGranulatedMixtureFertilizer,
  NPGradeType,
  NPKComplexType,
  NPKGranulatedMixtureFertilizerType,
  APMicroNutrients,
  APMixtureMicroNutrientsType,
  OtherStateFormulations,
  AssamStateGrades,
  BiharMicronutrientGrades,
  ChhattisgarhMicronutrientGrades,
  DelhiStateGrades,
  GujaratStateGrades,
  HaryanaStateGrades,
  HimachalPradeshStateGrades,
  JharkhandStateGrades,
  KarnatakaStateGrades,
  MadhyaPradeshStateGrades,
  MaharashtraStateGrades,
  OrissaStateGrades,
  PunjabStateGrades,
  RajasthanStateGrades,
  TamilNaduStateGrades,
  UttarPradeshStateGrades,
  WestBengalStateGrades,
} from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
  FormODetails,
  FormFDetails,
  FormA2Details,
  ImportedProducts,
  FertilizerGrade,
} from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersRetailRenewalFormData } from '../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import {
  FertilizerA2Type,
  FLicenseEnums,
  ImportProductsCategory,
  ManufacturingA2License,
} from '../../../../../shared/utilities/enum/fertilizers';
import { OtherIndianStates, IndianStates } from '../../../../../shared/utilities/enum/states';
import { Messages } from '../../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { dateValidation, nameValidation } from '../../../../../shared/validation/validation-schema';
import { usePesticides } from '../../../../composable/pesticides';
import { LicenseType } from '../../../../home/ChecklistModal';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../theme/core';
import { Category } from '../../../../../shared/utilities/enum/category';
import ImportedProduct from './ImportedProduct';
import { ScrollView } from 'react-native-gesture-handler';
import { FertilizerRetailApplication } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { patterns } from '../../../../../shared/utilities/regEx';
import { FertilizerDocs } from '../../../../../shared/utilities/document-preview/fertilizers';
import { StepProps } from '../../Marketing Retailer/marketingRetailerAmandments';
import { FertilizersFLicenseAmendments } from '../../../../../shared/utilities/enum/amendments';
import { importGradeAndCompositionType } from '../../../../../shared/utilities/enum/a2LicenseEnums';



const StepThree: React.FC<StepProps> = ({ application, nextStep, prevStep, draftApplication, registerSubmit, onDirtyChange }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const [cardOption, setCardOption] = useState(false);
  // const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const { fileUpload, deleteUploadFile } = usePesticides();

  const additionOfFertilizersBasedOnForms =
    application?.amendmentData?.additionOfFertilizersBasedOnForms ||
    ({} as AdditionOfFertilizersBasedOnForms);
  const defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    additionOfFertilizersBasedOnForms: draftApplication?.additionOfFertilizersBasedOnForms ?? {
      fertilizerType: additionOfFertilizersBasedOnForms.fertilizerType || [],
      ...(additionOfFertilizersBasedOnForms.fertilizerType?.includes(
        FertilizerA2Type.WITHIN_AP_FORM_O,
      ) && {
        formODetails:
          additionOfFertilizersBasedOnForms.formODetails &&
            additionOfFertilizersBasedOnForms.formODetails?.length > 0
            ? additionOfFertilizersBasedOnForms.formODetails.map((formODetail) => ({
              fertilizerA2Type: formODetail.fertilizerA2Type,
              formOIssuerLicenseNumber: formODetail.formOIssuerLicenseNumber,
              dateOfIssue: formODetail.dateOfIssue,
              dateOfValidity: formODetail.dateOfValidity,
              uploadFormO: formODetail.uploadFormO,
            }))
            : [
              {
                fertilizerA2Type: '' as FertilizerA2Type,
                formOIssuerLicenseNumber: '',
                dateOfIssue: undefined,
                dateOfValidity: undefined,
                uploadFormO: [] as Document[],
              },
            ],
      }),
      ...(additionOfFertilizersBasedOnForms.fertilizerType?.includes(
        FertilizerA2Type.IMPORTED_PRODUCTS,
      ) && {
        importedProducts: (additionOfFertilizersBasedOnForms?.importedProducts ?? [])?.length > 0 ? additionOfFertilizersBasedOnForms.importedProducts
          : {
            fertilizerA2Type: '' as FertilizerA2Type,
            importCategory: {
              chooseFertilizerCategory: '' as ImportProductsCategory,
              gradeTypes: [] as importGradeAndCompositionType[],
              fertilizerGrade: [],
            },
            certificateIssueDate: undefined,
            uploadCopyOfImportCertificate: [] as Document[],
          },
      }),
      ...(additionOfFertilizersBasedOnForms.fertilizerType?.includes(
        FertilizerA2Type.OUTSIDE_AP_FORM_A2,
      ) && {
        ManufactureFormA2Details:
          additionOfFertilizersBasedOnForms.formA2Details &&
            additionOfFertilizersBasedOnForms.formA2Details?.length > 0
            ? additionOfFertilizersBasedOnForms.formA2Details
            : ([
              {
                fertilizerA2Type: '' as FertilizerA2Type,
                selectState: '' as OtherIndianStates,
                formA2License: '',
                dateOfIssuance: undefined as unknown as Date,
                dateOfValidity: undefined as unknown as Date,
                uploadNotarizedFormA2: [],
              },
            ] as FormA2Details[]),
      }),
      ...(additionOfFertilizersBasedOnForms.fertilizerType?.includes(
        FertilizerA2Type.ADDITION_BASED_ON_FORM_F,
      ) && {
        formFDetails:
          additionOfFertilizersBasedOnForms.formFDetails &&
            additionOfFertilizersBasedOnForms.formFDetails?.length > 0
            ? additionOfFertilizersBasedOnForms.formFDetails.map((item) => ({
              fertilizerA2Type: item?.fertilizerA2Type,
              licensenumber: item?.licensenumber,
              dateOfIssue: item?.dateOfIssue,
              dateOfValidity: item?.dateOfValidity,
              uploadFormF: item?.uploadFormF || [],
              productDetails:
                item?.productDetails?.length > 0
                  ? item.productDetails
                  : [
                    {
                      category: '' as Category,
                      gradeAndComposition: [],
                    },
                  ],
            }))
            : [
              {
                fertilizerA2Type: '' as FertilizerA2Type,
                licensenumber: '',
                dateOfIssue: undefined,
                dateOfValidity: undefined,
                uploadFormF: [],
                productDetails: [
                  {
                    category: '' as Category,
                    gradeAndComposition: [],
                  },
                ],
              },
            ],
      }),
      requiredDocs: {
        requestLetter: additionOfFertilizersBasedOnForms.requiredDocs?.requestLetter || [],
        // challan: additionOfFertilizersBasedOnForms.requiredDocs?.ch || [],
        existingFormA2: additionOfFertilizersBasedOnForms.requiredDocs?.existingFormA2 || [],
      },
    },
  };

  function mapGradeAndComposition(product: ProductDetails): gradeAndCompositionType[] {
    switch (product.category) {
      case NPKGranulatedMixtureFertilizer.NP_COMPLEX_FERTILIZERS:
        return Object.values(NPGradeType);
      case NPKGranulatedMixtureFertilizer.NPK_COMPLEX_FERTILIZERS:
        return Object.values(NPKComplexType);
      case NPKGranulatedMixtureFertilizer.NPK_GRANULATED_MIXTURE_FERTILIZERS:
        return Object.values(NPKGranulatedMixtureFertilizerType);
      case APMicroNutrients.AP_MIXTURE_OF_MICRO_NUTRIENTS:
        return Object.values(APMixtureMicroNutrientsType);
      case OtherStateFormulations.ASSAM_STATE_GRADES:
        return Object.values(AssamStateGrades);
      case OtherStateFormulations.BIHAR_STATE_GRADES:
        return Object.values(BiharMicronutrientGrades);
      case OtherStateFormulations.CHHATTISGARH_STATE_GRADES:
        return Object.values(ChhattisgarhMicronutrientGrades);
      case OtherStateFormulations.DELHI_SATE_GRADES:
        return Object.values(DelhiStateGrades);
      case OtherStateFormulations.GUJARAT_STATE_GRADES:
        return Object.values(GujaratStateGrades);
      case OtherStateFormulations.HARYANA_STATE_GRADES:
        return Object.values(HaryanaStateGrades);
      case OtherStateFormulations.HIMACHAL_PRADESH_STATE_GRADES:
        return Object.values(HimachalPradeshStateGrades);
      case OtherStateFormulations.JHARKHAND_STATE_GRADES:
        return Object.values(JharkhandStateGrades);
      case OtherStateFormulations.KARNATAKA_STATE_GRADES:
        return Object.values(KarnatakaStateGrades);
      case OtherStateFormulations.MADHTA_PRADESH_STATE_GRADES:
        return Object.values(MadhyaPradeshStateGrades);
      case OtherStateFormulations.MAHARASHTRA_STATE_GRADES:
        return Object.values(MaharashtraStateGrades);
      case OtherStateFormulations.ORRISHA_STATE_GRADES:
        return Object.values(OrissaStateGrades);
      case OtherStateFormulations.PUNJAB_STATE_GRADES:
        return Object.values(PunjabStateGrades);
      case OtherStateFormulations.RAJASTHAN_STATE_GRADES:
        return Object.values(RajasthanStateGrades);
      case OtherStateFormulations.TAMIL_NADU_STATE_GRADES:
        return Object.values(TamilNaduStateGrades);
      case OtherStateFormulations.UTTAR_PRADESH_STATE_GRADES:
        return Object.values(UttarPradeshStateGrades);
      case OtherStateFormulations.WEST_BENGAL_STATE_GRADES:
        return Object.values(WestBengalStateGrades);
      default:
        return [];
    }
  }

  const FertilizerLevels = {
    ...NPKGranulatedMixtureFertilizer,
    ...APMicroNutrients,
    ...OtherStateFormulations,
  } as const;

  const fertilizerLevelsArray = Object.keys(FertilizerLevels).map((key) => ({
    value: FertilizerLevels[key as keyof typeof FertilizerLevels],
    label: key,
  }));

  const addressSchema = z.object({
    doorNo: nameValidation('Door Number'),
    location: nameValidation('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Muncipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('Sub Division'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    coordinates: z
      .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
      .trim()
      .min(1, {
        message: Messages.ErrorMessages.address.coordinates.required,
      }),
  });

  const formFSchema = z.object({
    // fertilizerA2Type: nameValidation('Fertilizer A2 Type'),
    licensenumber: z.string().nonempty('License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormF: z.array(DocumentSchemaMobile).nonempty('Upload form is required'),
    productDetails: z.array(
      z.object({
        category: z.string().nonempty('Category is required'),
        gradeAndComposition: z.array(z.string()).nonempty('Grade and Composition is required'),
      }),
    ),
  });

  const formOSchema = z.object({
    formOIssuerLicenseNumber: z.string().nonempty('License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormO: z.array(DocumentSchemaMobile).nonempty('Qualification certificate required'),
  });

  const formA2Schema = z.object({
    selectState: z.string().nonempty('State is required'),
    formA2License: z.string().nonempty('License number is required'),
    dateOfIssuance: dateValidation('date Of Issuance'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadNotarizedFormA2: z.array(DocumentSchemaMobile).nonempty('Notarized Form A2 required'),
  });

  const FertilizerGradeSchema = z.object({
    grade: z.string().nonempty('Fertilizer Level is required'),
    uploadBillOfLading: z.array(DocumentSchemaMobile).nonempty('Bill of Lading is required'),
    uploadCertificateOfOrigin: z
      .array(DocumentSchemaMobile)
      .nonempty('Certificate of Origin is required'),
    uploadCommercialInvoice: z
      .array(DocumentSchemaMobile)
      .nonempty('Commercial Invoice is required'),
    uploadAnalyticalReportFromRFQCL: z
      .array(DocumentSchemaMobile)
      .nonempty('Analytical Report From RFQCL is required'),
  });

  const ImportCategorySchema = z.object({
    chooseFertilizerCategory: z.string().nonempty('Fertilizer category is required'),

    // an array of grade‐type _strings_
    gradeTypes: z.array(z.string()).nonempty('Fertilizer grade is required'),

    // an array of the detailed objects
    fertilizerGrade: z
      .array(FertilizerGradeSchema)
      .nonempty('You must supply at least one fertilizerGrade entry'),
  });

  const importedProductsSchema = z
    .object({
      importCategory: ImportCategorySchema.optional(),
      certificateIssueDate: dateValidation('Certificate Issue Date'),
      uploadCopyOfImportCertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('Upload Copy Of Import Certificate is required'),
    })


  const requiredDocsSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).nonempty('Request Letter is required'),
    challan: z.array(DocumentSchemaMobile).nonempty('Challan is required'),
    existingFormA2: z.array(DocumentSchemaMobile).nonempty('Existing Form A2 is required'),
  });

  const getValidationSchema = (selectedTypes: FertilizerA2Type[] = []) => {
    // 1) define the static parts

    const staticProposed = z.object({
      requiredDocs: requiredDocsSchema,
      fertilizerType: z.array(z.string()).nonempty('Please select at least one fertilizer type'),
    });

    // 2) build the dynamic bits in a separate object
    const dynamic: Record<string, z.ZodTypeAny> = {};
    if (selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) {
      dynamic.formFDetails = z.array(formFSchema).nonempty('At least one Form F is required');
    } else {
      dynamic.formFDetails = z.array(z.any()).optional();
    }

    if (selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O))
      dynamic.formODetails = z.array(formOSchema).nonempty('At least one Form O is required');
    else dynamic.formODetails = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2))
      dynamic.ManufactureFormA2Details = z
        .array(formA2Schema)
        .nonempty('At least one Form A2 is required');
    else dynamic.ManufactureFormA2Details = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS))
      dynamic.importedProducts = z.array(importedProductsSchema).optional();
    else dynamic.importedProducts = z.array(z.any()).optional();

    const proposedWithDynamic = staticProposed.extend(dynamic).superRefine((data, ctx) => {
      if (data.isManfactureAddressChanged) {
        const result = addressSchema.safeParse(data.addressOfManufacturingUnit);
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.addIssue({
              code: ZodIssueCode.custom,
              path: ['addressOfManufacturingUnit', ...issue.path],
              message: issue.message,
            });
          }
        }
      }
    });

    return z.object({
      additionOfFertilizersBasedOnForms: proposedWithDynamic,
    });
  };

  const indianStatesOptions = Object.values(IndianStates).map((state) => ({
    label: state,
    value: state,
  }));

  const dynamicResolver: Resolver<Partial<FertilizersManufacturingLicenseAmendments>> = (
    values,
    context,
    options,
  ) => {
    const schema = getValidationSchema(
      values.additionOfFertilizersBasedOnForms?.fertilizerType ?? [],
    );
    return zodResolver(schema)(values, context, options);
  };

  const methods = useForm<Partial<FertilizersManufacturingLicenseAmendments>>({
    resolver: dynamicResolver,
    mode: 'all',
    defaultValues,
    shouldUnregister: false,
  });

  const {
    control,
    watch,
    setValue,
    getValues,
    formState: { errors, isValid, isSubmitting, isDirty },
    handleSubmit,
    trigger,

  } = methods;

  const selectedTypes: FertilizerA2Type[] =
    watch('additionOfFertilizersBasedOnForms.fertilizerType') ?? [];
  const onCheckboxChange = (optValue: FertilizerA2Type, checked: boolean) => {
    const newTypes: FertilizerA2Type[] = checked
      ? [...selectedTypes, optValue]
      : selectedTypes.filter((v) => v !== optValue);
    setValue('additionOfFertilizersBasedOnForms.fertilizerType', newTypes, {
      shouldValidate: true,
    });
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };

  const { reset } = methods;

  useEffect(() => {
    reset({
      ...defaultValues,
      additionOfFertilizersBasedOnForms: {
        ...defaultValues.additionOfFertilizersBasedOnForms!,
        importedProducts: (application?.amendmentData?.additionOfFertilizersBasedOnForms
          ?.importedProducts ?? []).length > 0 ?
          application?.amendmentData?.additionOfFertilizersBasedOnForms
            ?.importedProducts :
          [{
            fertilizerA2Type: FertilizerA2Type.IMPORTED_PRODUCTS,
            importCategory: {
              chooseFertilizerCategory: undefined,
              gradeTypes: [],
              fertilizerGrade: [],
            },
            certificateIssueDate: undefined,
            uploadCopyOfImportCertificate: [],
          }],
      },
    });
  }, [application.amendmentData, reset, draftApplication]);

  useEffect(() => {
    if (onDirtyChange)
      onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (registerSubmit) {
      // wrap your handleSubmit so it both validates & then calls nextStep
      registerSubmit(() =>
        handleSubmit((data) => {
          nextStep('additionOfFertilizers', { additionOfFertilizers: data.additionOfFertilizers });
        })()
      );
    }
  }, [handleSubmit, nextStep, registerSubmit]);

  const handleDocumentUpload = async (fieldPath: keyof FertilizerGrade, file: any) => {
    if (!file || !application?.id) return;
    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      let fieldType = '';
      if (fieldPath.includes('uploadBillOfLading')) {
        fieldType = 'uploadBillOfLading';
      } else if (fieldPath.includes('uploadCertificateOfOrigin')) {
        fieldType = 'uploadCertificateOfOrigin';
      } else if (fieldPath.includes('uploadCommercialInvoice')) {
        fieldType = 'uploadCommercialInvoice';
      } else if (fieldPath.includes('uploadAnalyticalReportFromRFQCL')) {
        fieldType = 'uploadAnalyticalReportFromRFQCL';
      } else if (fieldPath.includes('uploadCopyOfImportCertificate')) {
        fieldType = 'uploadCopyOfImportCertificate';
      }

      if (res && Array.isArray(res[fieldType])) {
        const newDocs = res[fieldType].map(({ name, id, url, base64Url, label }: any) => ({
          name: name || 'Document',
          id: id || Date.now().toString(),
          url: url || `data:application/pdf;base64,${base64Url}`,
          label
        }));

        const existingDocs = watch(fieldPath as any) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(fieldPath as any, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemoveFile = async (fileName: string, fieldPath: string) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(fieldPath as any) || [];
      const docToRemove = docs.find((doc: any) => doc.name === fileName);

      // Create a deep copy of the application to update
      const updatedApplication = JSON.parse(JSON.stringify(application));

      // Find and update the specific field in formData
      const pathParts = fieldPath.split('.');
      let current = updatedApplication.formData;

      for (let i = 0; i < pathParts.length - 1; i++) {
        if (!current[pathParts[i]]) {
          current[pathParts[i]] = {};
        }
        current = current[pathParts[i]];
      }

      // Update the specific array field
      current[pathParts[pathParts.length - 1]] = docs.filter((doc: any) => doc.name !== fileName);

      if (docToRemove && application.id) {
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      }

      setValue(
        fieldPath as any,
        docs.filter((doc: any) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleUpload = async (field: keyof RequiredDocsForFertilizerForms, file: Upload) => {
    if (!file || !application?.id) {
      console.log('File or application ID is missing:', { file, applicationId: application?.id });
      return;
    }
    console.log('Starting file upload:', { field, file });

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      console.log('File upload response:', res);

      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
        console.log('Newly uploaded documents:', newDocs);

        const existingDocs = watch(`additionOfFertilizersBasedOnForms.requiredDocs.${field}`) || [];
        console.log('Existing documents:', existingDocs);

        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`additionOfFertilizersBasedOnForms.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      } else {
        console.log('No documents found in the response for field:', field);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleremove = async (field: keyof RequiredDocsForFertilizerForms, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`additionOfFertilizersBasedOnForms.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.additionOfFertilizersBasedOnForms?.requiredDocs,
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
        `additionOfFertilizersBasedOnForms.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const fertilizerTypeOptions = [
    {
      label: 'NPK Granulated Mixture',
      value: FLicenseEnums.NPK_GRANULATED_MIXTURE,
    },
    {
      label: 'AP Micro Nutrients',
      value: FLicenseEnums.AP_MICRO_NUTRIENTS,
    },
    {
      label: 'Other State Formulations',
      value: FLicenseEnums.OTHER_STATE_FORMULATIONS,
    },

    {
      label: 'Straight Micro Nutrients',
      value: ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS,
    },
    {
      label: 'Bio Fertilizers',
      value: ManufacturingA2License.BIO_FERTILIZERS,
    },
    {
      label: 'Non-Edible De-Oiled Cakes',
      value: ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES,
    },
    {
      label: 'Organic Fertilizers',
      value: ManufacturingA2License.ORGANIC_FERTILIZERS,
    },
    {
      label: 'Water Soluble Complex Fertilizers',
      value: ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS'],
    },
    {
      label: 'Water Soluble Mixture Fertilizers',
      value: ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS'],
    },
    {
      label: 'Straight Nitrogenous Fertilizers',
      value: ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS,
    },
    {
      label: 'Straight Phosphorous Fertilizers',
      value: ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS,
    },
    {
      label: 'Straight Potassium Fertilizers',
      value: ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS,
    },
    {
      label: 'Straight Sulphur Fertilizers',
      value: ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS,
    },
    {
      label: 'Fortified Fertilizers',
      value: ManufacturingA2License.FORTIFIED_FERTILIZERS,
    },
    {
      label: 'Beneficial Element Fertilizers',
      value: ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS,
    },
    {
      label: 'Liquid Fertilizers',
      value: ManufacturingA2License.LIQUID_FERTILIZERS,
    },
    {
      label: 'Customized Fertilizers',
      value: ManufacturingA2License.CUSTOMIZED_FERTILIZERS,
    },
    {
      label: 'Provisional Fertilizers',
      value: ManufacturingA2License.PROVISIONAL_FERTILIZERS,
    },
    {
      label: 'Bio Stimulants',
      value: ManufacturingA2License.BIO_STIMULANTS,
    },
    {
      label: 'Nano Fertilizers',
      value: ManufacturingA2License.NANO_FERTILIZERS,
    },
  ];

  const fertilizerType = [
    {
      label: 'Addition of fertilisers based on Form ‘F’',
      value: 'ADDITION_BASED_ON_FORM_F',
    },
    {
      label: 'Imported Products',
      value: 'IMPORTED_PRODUCTS',
    },
    {
      label: 'Addition of fertilisers within AP state (Form ‘O’)',
      value: 'WITHIN_AP_FORM_O',
    },
    {
      label: 'Addition of fertilisers other than AP state (Form ‘A2 Duly notarized’)',
      value: 'OUTSIDE_AP_FORM_A2',
    },
  ];

  const {
    fields: formFFields,
    append: formFAppend,
    remove: formFRemove,
  } = useFieldArray({
    control,
    name: 'additionOfFertilizersBasedOnForms.formFDetails',
  });

  const {
    fields: formOFields,
    append: formOAppend,
    remove: formORemove,
  } = useFieldArray({
    control,
    name: 'additionOfFertilizersBasedOnForms.formODetails',
  });
  const {
    fields: formA2Fields,
    append: formA2Append,
    remove: formA2Remove,
  } = useFieldArray({
    control,
    name: 'additionOfFertilizersBasedOnForms.formA2Details',
  });

  const {
    fields: importedFields,
    append: importedAppend,
    remove: importedRemove,
  } = useFieldArray({
    control,
    name: `additionOfFertilizersBasedOnForms.importedProducts`,
  })

  useEffect(() => {
    if (
      selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) &&
      formFFields.length === 0
    ) {
      formFAppend({
        fertilizerA2Type: FertilizerA2Type.ADDITION_BASED_ON_FORM_F,
        licensenumber: '',
        dateOfIssue: undefined,
        dateOfValidity: undefined,
        uploadFormF: [],
        productDetails: [{ category: '' as categoryType, gradeAndComposition: [] }],
      });
    }
  }, [selectedTypes, formFFields.length, formFAppend]);

  useEffect(() => {
    if (selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O) && formOFields.length === 0) {
      formOAppend({
        fertilizerA2Type: FertilizerA2Type.WITHIN_AP_FORM_O,
        formOIssuerLicenseNumber: '',
        dateOfIssue: undefined,
        dateOfValidity: undefined,
        uploadFormO: [],
      });
    }
  }, [selectedTypes, formOFields.length, formOAppend]);

  useEffect(() => {
    if (selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) && formA2Fields.length === 0) {
      formA2Append({
        fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
        selectState: '' as OtherIndianStates,
        formA2License: '',
        dateOfIssuance: undefined,
        dateOfValidity: undefined,
        uploadNotarizedFormA2: [],
      });
    }
  }, [selectedTypes, formA2Fields.length, formA2Append]);

  const next = async (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
    if (data.additionOfFertilizersBasedOnForms) {
      nextStep('additionOfFertilizersBasedOnForms', { additionOfFertilizersBasedOnForms: data.additionOfFertilizersBasedOnForms });
    }
  };

  const renderFormO = () => {
    const handleDocumentUploado = async (file: Upload, index: number) => {
      // console.log('file', application?.id);
      if (!file || !application?.id) return;
      showLoading();
      try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['Upload Form O'])) {
          const newDocs = res['Upload Form O'].map(({ name, id, url, base64Url, label }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
            label
          }));

          console.log('newDocs', newDocs); // You should now see this!

          const existingDocs =
            watch(`additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(
            `additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`,
            updatedDocs,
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

    const handleRemoveo = async (fileName: string, index: number) => {
      try {
        if (!application?.id) return;
        showLoading();
        const docs =
          watch(`additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application.amendmentData,
            formODetails: {
              ...application.amendmentData?.additionOfFertilizersBasedOnForms?.formODetails?.[index]
                ?.uploadFormO,
              ['uploadFormO']: docs.reduce((acc: Document[], doc) => {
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
          `additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`,
          docs.filter((doc) => doc.name !== fileName),
        );
      } catch (error) {
        console.error('Remove error:', error);
      } finally {
        hideLoading();
      }
    };

    return formOFields.map((item, index) => {
      const isLastItem = index === formOFields.length - 1;
      const isLastItemValid = isLastItem
        ? !!(
          getValues(
            `additionOfFertilizersBasedOnForms.formODetails.${index}.formOIssuerLicenseNumber`,
          ) &&
          getValues(`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfIssue`) &&
          getValues(`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfValidity`) &&
          getValues(`additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`)
            ?.length > 0
        )
        : true;

      return (
        <View key={item.id} style={style.insideAddress}>
          <View style={style.removeContainer}>
            <Text style={style.fieldsheader}>Form O-{index + 1}</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete Form O ${index + 1}?`, () =>
                      formORemove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          {/* License Number */}
          <OLMSInputField
            control={control}
            name={`additionOfFertilizersBasedOnForms.formODetails.${index}.formOIssuerLicenseNumber`}
            label="Form O Issuer License Number"
            errorMessage={
              errors?.additionOfFertilizersBasedOnForms?.formODetails?.[index]
                ?.formOIssuerLicenseNumber?.message
            }
          />

          {/* Date of Issue */}
          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfIssue`}
            label="Date of Issue"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formODetails?.[index]?.dateOfIssue?.message
            }
          />

          {/* Date of Validity */}
          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfValidity`}
            label="Date of Validity"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formODetails?.[index]?.dateOfValidity
                ?.message
            }
          />

          {/* Upload Form O */}
          <OLMSFileUploadItem
            control={control}
            name={`additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`}
            label="Upload Form O"
            text="Upload Form O"
            handleSelectFile={(upload) => handleDocumentUploado(upload, index)}
            handleRemoveFile={(name) => handleRemoveo(name, index)}
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formODetails?.[index]?.uploadFormO?.message
            }
          />

          {index === formOFields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Another Form O"
                disabled={!isLastItemValid}
                onPress={() =>
                  formOAppend({
                    fertilizerA2Type: FertilizerA2Type.WITHIN_AP_FORM_O,
                    formOIssuerLicenseNumber: '',
                    dateOfIssue: {} as Date,
                    dateOfValidity: {} as Date,
                    uploadFormO: [],
                  })
                }
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  const renderFormA2 = () => {
    const handleDocumentUploadA2 = async (file: Upload, index: number) => {
      console.log('file', application?.id);
      if (!file || !application?.id) return;

      showLoading();
      try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['Upload Notarized Form A2'])) {
          const newDocs = res['Upload Notarized Form A2'].map(({ name, id, url, base64Url, label }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
            label
          }));

          const existingDocs =
            watch(
              `additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`,
            ) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(
            `additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`,
            updatedDocs,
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

    const handleRemoveA2 = async (fileName: string, index: number) => {
      try {
        if (!application?.id) return;
        showLoading();
        const docs =
          watch(`additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`) ||
          [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          amandmentData: {
            ...application.amendmentData,
            formA2Details: {
              ...application.amendmentData?.additionOfFertilizersBasedOnForms?.formA2Details?.[
                index
              ]?.uploadNotarizedFormA2,
              ['uploadNotarizedFormA2']: docs.reduce((acc: Document[], doc) => {
                if (doc.name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[]),
            },
          },
        };
        if (docToRemove && application.id) {
          await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
        }

        setValue(
          `additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`,
          docs.filter((doc) => doc.name !== fileName),
        );
      } catch (error) {
        console.error('Remove error:', error);
      } finally {
        hideLoading();
      }
    };

    return formA2Fields.map((item, index) => {
      const isLastItem = index === formA2Fields.length - 1;
      const isLastItemValid = isLastItem
        ? !!(
          getValues(`additionOfFertilizersBasedOnForms.formA2Details.${index}.selectState`) &&
          getValues(`additionOfFertilizersBasedOnForms.formA2Details.${index}.dateOfIssuance`) &&
          getValues(`additionOfFertilizersBasedOnForms.formA2Details.${index}.dateOfValidity`) &&
          getValues(
            `additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`,
          )?.length > 0 &&
          getValues(`additionOfFertilizersBasedOnForms.formA2Details.${index}.selectState`)
        )
        : true;

      return (
        <View key={item.id} style={style.insideAddress}>
          <View style={style.removeContainer}>
            <Text style={style.fieldsheader}>Form A2 {index + 1}</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete Form A2 ${index + 1}?`, () =>
                      formA2Remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          <OLMSSelectField
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.selectState`}
            label="Select state"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]?.selectState?.message
            }
            data={indianStatesOptions}
          />

          <OLMSInputField
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.selectState`}
            label="Select State"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]?.selectState?.message
            }
          />

          <OLMSInputField
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.formA2License`}
            label="Form A2 License Number"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]?.formA2License
                ?.message
            }
          />

          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.dateOfIssuance`}
            label="Date of Issuance"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]?.dateOfIssuance
                ?.message
            }
          />

          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.dateOfValidity`}
            label="Date of Validity"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]?.dateOfValidity
                ?.message
            }
          />

          {/* Upload Notarized Form A2 */}
          <OLMSFileUploadItem
            control={control}
            name={`additionOfFertilizersBasedOnForms.formA2Details.${index}.uploadNotarizedFormA2`}
            label="Upload Notarized Form A2"
            text="Upload Notarized Form A2"
            handleSelectFile={(upload) => handleDocumentUploadA2(upload, index)}
            handleRemoveFile={(name) => handleRemoveA2(name, index)}
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formA2Details?.[index]
                ?.uploadNotarizedFormA2?.message
            }
          />

          {index === formA2Fields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Another Form A2"
                disabled={!isLastItemValid}
                onPress={() =>
                  formA2Append({
                    fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
                    selectState: '' as OtherIndianStates,
                    formA2License: '',
                    dateOfIssuance: {} as Date,
                    dateOfValidity: {} as Date,
                    uploadNotarizedFormA2: [],
                  })
                }
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };
  const renderFormFDetails = () =>
    formFFields.map((item, index) => {
      const handleDocumentUploadFormF = async (file: Upload, index: number) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
          const res = await fileUpload(application.id, file);
          if (res && Array.isArray(res['Upload Form F'])) {
            const newDocs = res['Upload Form F'].map(({ name, id, url, base64Url, label }) => ({
              name: name || 'Document',
              id: id || Date.now().toString(),
              url: url || `data:application/pdf;base64,${base64Url}`,
              label
            }));

            const existingDocs =
              watch(`additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`) || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
              (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
            );

            setValue(
              `additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`,
              updatedDocs,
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

      const handleRemoveFormF = async (fileName: string, index: number) => {
        try {
          if (!application?.id) return;
          showLoading();
          const docs =
            watch(`additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`) || [];
          const docToRemove = docs.find((doc) => doc.name === fileName);
          const updatedApplication: any = {
            ...application,
            amandmentData: {
              ...application.amendmentData,
              formFDetails: {
                ...application.amendmentData?.additionOfFertilizersBasedOnForms?.formFDetails?.[
                  index
                ]?.uploadFormF,
                ['uploadFormF']: docs.reduce((acc: Document[], doc) => {
                  if (doc.name === fileName) {
                    return acc;
                  } else {
                    return [...acc, doc];
                  }
                }, [] as Document[]),
              },
            },
          };
          if (docToRemove && application.id) {
            await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
          }

          setValue(
            `additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`,
            docs.filter((doc) => doc.name !== fileName),
          );
        } catch (error) {
          console.error('Remove error:', error);
        } finally {
          hideLoading();
        }
      };
      const isLastItem = index === formFFields.length - 1;
      const isLastItemValid = isLastItem
        ? !!(
          getValues(`additionOfFertilizersBasedOnForms.formFDetails.${index}.licensenumber`) &&
          getValues(`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfIssue`) &&
          getValues(`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfValidity`) &&
          getValues(`additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`)
            ?.length > 0 &&
          getValues(`additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`)
            ?.length > 0
        )
        : true;
      const productDetailsFields =
        watch(`additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`) || [];

      const renderProductDetails = () =>
        productDetailsFields.map((product: any, productIndex: number) => {
          const selectedCategory = watch(
            `additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails.${productIndex}.category`,
          );
          const gradeAndCompositionOptions = selectedCategory
            ? mapGradeAndComposition({ category: selectedCategory, gradeAndComposition: [] })
            : [];

          return (
            <View key={productIndex}>
              <View style={style.removeContainer}>
                <Text style={style.fieldsheader}>Product Details {productIndex + 1}</Text>
                {productIndex > 0 && (
                  <View style={style.closeIcon}>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                      onPress={() => {
                        const currentProductDetails = getValues(
                          `additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`,
                        );
                        if (currentProductDetails.length > 1) {
                          const updatedProductDetails = [...currentProductDetails];
                          updatedProductDetails.splice(productIndex, 1);
                          setValue(
                            `additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`,
                            updatedProductDetails,
                          );
                        }
                      }}
                    />
                  </View>
                )}
              </View>

              {/* Category Select */}
              <OLMSSelectField
                control={control}
                name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails.${productIndex}.category`}
                label="Select Category"
                errorMessage={
                  errors.additionOfFertilizersBasedOnForms?.formFDetails?.[index]?.productDetails?.[
                    productIndex
                  ]?.category?.message
                }
                data={fertilizerLevelsArray}
              />

              {/* Grade and Composition Multi Select */}
              {selectedCategory && (
                <OLMSMultiSelectField
                  control={control}
                  name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails.${productIndex}.gradeAndComposition`}
                  label="Select Grade and Composition"
                  errorMessage={
                    errors.additionOfFertilizersBasedOnForms?.formFDetails?.[index]
                      ?.productDetails?.[productIndex]?.gradeAndComposition?.message
                  }
                  data={gradeAndCompositionOptions.map((option) => ({
                    value: option,
                    label: option.toString(),
                  }))}
                />
              )}

              {productIndex === productDetailsFields.length - 1 && (
                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Another Product"
                    onPress={() => {
                      const currentProductDetails =
                        getValues(
                          `additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`,
                        ) || [];
                      setValue(
                        `additionOfFertilizersBasedOnForms.formFDetails.${index}.productDetails`,
                        [
                          ...currentProductDetails,
                          {
                            category: '' as categoryType,
                            gradeAndComposition: [],
                          },
                        ],
                      );
                    }}
                    buttonSizeStyle={style.addSmallButton}
                    buttonStyle={style.previewButton}
                  />
                </View>
              )}
            </View>
          );
        });

      return (
        <View key={item.id} style={style.insideAddress}>
          <View style={style.removeContainer}>
            <Text style={style.fieldsheader}>Form ‘F’details</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete Form F ${index + 1}?`, () =>
                      formFRemove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          {/* License Number */}
          <OLMSInputField
            control={control}
            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.licensenumber`}
            label="License Number"
            errorMessage={
              errors?.additionOfFertilizersBasedOnForms?.formFDetails?.[index]?.licensenumber
                ?.message
            }
          />

          {/* Date of Issue */}
          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfIssue`}
            label="Date of Issue"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formFDetails?.[index]?.dateOfIssue?.message
            }
          />

          {/* Date of Validity */}
          <OLMSDatePicker
            control={control}
            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfValidity`}
            label="Date of Validity"
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formFDetails?.[index]?.dateOfValidity
                ?.message
            }
          />

          <OLMSFileUploadItem
            control={control}
            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`}
            label="Upload Form F"
            text="Upload Form F"
            handleSelectFile={(upload) => handleDocumentUploadFormF(upload, index)}
            handleRemoveFile={(name) => handleRemoveFormF(name, index)}
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.formFDetails?.[index]?.uploadFormF?.message
            }
          />
          {renderProductDetails()}
          {index === formFFields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Another Form F"
                // disabled={!isLastItemValid}
                onPress={() =>
                  formFAppend({
                    fertilizerA2Type: '' as FertilizerA2Type,
                    licensenumber: '',
                    dateOfIssue: new Date(),
                    dateOfValidity: new Date(),
                    uploadFormF: [],
                    productDetails: [
                      {
                        category: '' as categoryType,
                        gradeAndComposition: [],
                      },
                    ],
                  })
                }
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

  const renderDocumentBox = () => (
    <View>
      {Object.entries(FertilizerDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`additionOfFertilizersBasedOnForms.requiredDocs.${key as keyof RequiredDocsForFertilizerForms}`}
            label={key}
            handleSelectFile={(upload) =>
              handleUpload(key as keyof RequiredDocsForFertilizerForms, upload)
            }
            handleRemoveFile={(name) =>
              handleremove(key as keyof RequiredDocsForFertilizerForms, name)
            }
            errorMessage={
              errors.additionOfFertilizersBasedOnForms?.requiredDocs?.[
                key as keyof RequiredDocsForFertilizerForms
              ]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const handlePrevious = () => {
    prevStep();
  };
  const getAvailiableCategories = (index: number) => {
    const watched = watch(`additionOfFertilizersBasedOnForms.importedProducts`) ?? [];
    const allProducts = Array.isArray(watched) ? watched : [];
    const selected = allProducts[index]?.importCategory?.chooseFertilizerCategory;
    const used = allProducts.map((p, i) => i !== index && p?.importCategory?.chooseFertilizerCategory).filter(Boolean);
    return fertilizerTypeOptions.filter(
      (option) => !used.includes(option.value) || option.value === selected
    );
  }
  return (
    <View style={style.formContainer}>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Addition of fertilisers</Text>
      </View>

      <Text style={{ fontWeight: 'bold', padding: 10 }}>
        Choose the fertiliser type
        <Text style={style.requiredIcon}>*</Text>
      </Text>

      {fertilizerType.map((opt) => (
        <OLMSCheckbox
          key={opt.value}
          text={opt.label}
          checked={(watch('additionOfFertilizersBasedOnForms.fertilizerType') || []).includes(
            opt.value as FertilizerA2Type,
          )}
          onChange={(checked) => onCheckboxChange(opt.value as FertilizerA2Type, checked)}
        />
      ))}
      {errors.additionOfFertilizersBasedOnForms?.fertilizerType && (
        <Text style={style.errorText}>
          {errors.additionOfFertilizersBasedOnForms?.fertilizerType.message}
        </Text>
      )}
      {Array.isArray(selectedTypes) &&
        selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS) && (
          <>
            <View style={style.textContainer}>
              <View style={style.textView}>
                <Text style={style.fieldsheader}>Imported Products</Text>
                <Text style={style.requiredIcon}>*</Text>
              </View>
            </View>
            {importedFields.map((field, index) => {
              const currentItem = watch(`additionOfFertilizersBasedOnForms.importedProducts.${index}`);
              const isLast = index === importedFields.length - 1;

              const isLastValid =
                isLast &&
                currentItem?.importCategory?.chooseFertilizerCategory &&
                currentItem?.importCategory?.gradeTypes?.length > 0 &&
                currentItem?.importCategory?.fertilizerGrade?.length > 0 &&
                currentItem?.certificateIssueDate &&
                currentItem?.uploadCopyOfImportCertificate?.length > 0 &&
                currentItem?.importCategory?.fertilizerGrade?.every(
                  (grade: any) =>
                    grade.uploadBillOfLading?.length > 0 &&
                    grade.uploadCertificateOfOrigin?.length > 0 &&
                    grade.uploadCommercialInvoice?.length > 0 &&
                    grade.uploadAnalyticalReportFromRFQCL?.length > 0,
                );
              return (

                <View key={field.id} style={style.importSection}>
                  {/* trash icon for all but the first */}
                  {index > 0 && (
                    <View style={style.closeIcon}>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={theme.colors.olms_error_red}
                        onPress={() =>
                          confirmDelete(`Are you sure you want to delete Form - ${index + 1}?`, () =>
                            importedRemove(index),
                          )
                        }
                      />
                    </View>
                  )}
                  <View key={field.id}>
                    <ImportedProduct
                      basePath={`additionOfFertilizersBasedOnForms.importedProducts.${index}`}                // ← and your basePath
                      fertilizerTypeOptions={getAvailiableCategories(index)}
                      control={control}
                      watch={watch}
                      setValue={setValue}
                      errors={errors}
                      getValues={getValues}
                      handleDocumentUpload={handleDocumentUpload}
                      handleRemoveFile={handleRemoveFile}
                      style={style}
                    />
                  </View>
                  {index === importedFields.length - 1 && (
                    <View style={style.addButtonContainer}>
                      <OLMSButton
                        title="+ Add Another Product"
                        disabled={!isLastValid}
                        onPress={() => {
                          importedAppend({
                            importCategory: {
                              chooseFertilizerCategory: '' as ImportProductsCategory,
                              gradeTypes: [],
                              fertilizerGrade: [],
                            },
                            certificateIssueDate: undefined,
                            uploadCopyOfImportCertificate: [],
                          })
                        }
                        }
                        buttonSizeStyle={style.addButton}
                        buttonStyle={style.previewButton}
                      />
                    </View>
                  )}
                </View>
              )
            })}
          </>
        )}
      {Array.isArray(selectedTypes) &&
        selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) && (
          <>
            <View style={style.textContainer}>
              <View style={style.textView}>
                <Text style={style.fieldsheader}>Form 'A2' details</Text>
                <Text style={style.requiredIcon}>*</Text>
              </View>
            </View>
            {renderFormA2()}
          </>
        )}
      {Array.isArray(selectedTypes) &&
        selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) && (
          <>
            <View style={style.textContainer}>
              <View style={style.textView}>
                <Text style={style.fieldsheader}>Form 'F' details</Text>
                <Text style={style.requiredIcon}>*</Text>
              </View>
            </View>
            <ScrollView>{renderFormFDetails()}</ScrollView>
          </>
        )}
      {Array.isArray(selectedTypes) &&
        selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O) && (
          <>
            <View style={style.textContainer}>
              <View style={style.textView}>
                <Text style={style.fieldsheader}>Form O details</Text>
                <Text style={style.requiredIcon}>*</Text>
              </View>
            </View>
            {renderFormO()}
          </>
        )}
      <Text style={style.fieldsheader}>
        List of the required documents <Text style={style.astrick}>*</Text>
      </Text>
      <Text>{FertilizersFLicenseAmendments.ADDITION_OF_FERTILIZERS}</Text>

      {renderDocumentBox()}

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          // disabled={isValid || isSubmitting}
          buttonSizeStyle={style.prevButtonSize}
          buttonStyle={style.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={'Next'}
          onPress={handleSubmit(next, handleValidations)}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize1}
          buttonStyle={style.nextButtonText}
          isValid={isValid}
        />
      </View>
    </View>
  );
};
const style = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  nextButtonSize1: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  contentpdf: {
    padding: 20,

    margin: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_white,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 170,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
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
  card: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },

  cardTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
  },
  icons: { flexDirection: 'row', alignItems: 'center' },
  trash: { marginLeft: 12 },
  productDetailsContainer: {
    marginTop: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
  },
  subHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  addSmallButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    padding: 20,
    margin: 15,
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  fieldsImportHeader: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 5,
  },
  importTopHeader: {
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
    marginVertical: 5,
  },
  importSection: {
    marginVertical: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    backgroundColor: theme.colors.olms_light_white,
  },
  importTopHeaderInside: {
    flexDirection: 'row',
    justifyContent: 'space-between', // push chevron to right
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldsCenterHeader: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginVertical: 5,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
});
export default StepThree;
