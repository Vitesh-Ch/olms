import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller, Resolver } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z, ZodIssueCode } from 'zod';
import { Upload } from '../../../../../../shared/interfaces/document/document.interface';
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
} from '../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
  FormODetails,
  FormFDetails,
  FormA2Details,
  ImportedProducts,
  FertilizerGrade,
} from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleApplication } from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { importGradeAndCompositionType } from '../../../../../../shared/utilities/enum/a2LicenseEnums';
import {
  FertilizerA2Type,
  FLicenseEnums,
  ImportProductsCategory,
  ManufacturingA2License,
} from '../../../../../../shared/utilities/enum/fertilizers';
import { IndianStates, OtherIndianStates } from '../../../../../../shared/utilities/enum/states';
import { Messages } from '../../../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../../../shared/validation/schemas';
import {
  dateValidation,
  nameValidation,
} from '../../../../../../shared/validation/validation-schema';
import { usePesticides } from '../../../../../composable/pesticides';
import ImportedProduct from './ImportedProducts';
import { LicenseType } from '../../../../../home/ChecklistModal';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSCheckbox from '../../../../../shared/components/OLMSCheckbox';
import OLMSDatePicker from '../../../../../shared/components/OLMSDatePicker';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import OLMSFileUploadItem from '../../../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../../../shared/components/OLMSLoading';
import OLMSMultiSelectField from '../../../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../../theme/core';
import { Address } from '../../../../../../shared/interfaces/address/address.interface';
import { FertilizersWholesaleRenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { Document } from '../../../../../../shared/interfaces/document/document.interface';
import { ScrollView } from 'react-native-gesture-handler';
import { Category } from '../../../../../../shared/utilities/enum/category';
import { patterns } from '../../../../../../shared/utilities/regEx';
import RetailStepThree from '../../../../../fertilizers/retailmarketing/steps/RetailStepThree';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OLMSAddressFieldComponent from '../../../../../shared/components/OLMSAddressFieldComponent';
import { otherStates } from '../../../../../../shared/locations/statesWithoutAP.json';
import LicenseSearchModal from '../../../../../fertilizers/steps/LicenseSearchModal';
import ShowModal from '../../../../../shared/components/ShowModal';

interface props {
  application: FertilizersWholesaleApplication;
  nextStep: (data: FertilizersWholesaleRenewalFormData) => void;
  prevStep: () => void;
  isMarketing?: boolean;
  licenseType?: LicenseType;
}

const StepThreeScreen: React.FC<props> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const [licenseSearchModal, setLicenseSearchModal] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeFormType, setActiveFormType] = useState<'form-O' | 'form-F' | null>(null);
  const storage = application?.renewalData?.renewalFormData?.praposedData?.storageAddress || [];
  const existingManufacturingUnit =
    application?.renewalData?.renewalFormData?.exsistingData?.addressOfManufacturingUnit ||
    ({} as Address);
  const proposedManufacturingUnit =
    application?.renewalData?.renewalFormData?.praposedData?.addressOfManufacturingUnit ||
    ({} as Address);
  const fertilizerA2Type =
    application?.renewalData?.renewalFormData?.praposedData?.fertilizerType ?? [];
  const formODetails =
    application?.renewalData?.renewalFormData?.praposedData?.formODetails || ([] as FormODetails[]);
  const formFDetails =
    application?.renewalData?.renewalFormData?.praposedData?.formFDetails || ([] as FormFDetails[]);
  const formA2Details =
    application?.renewalData?.renewalFormData?.praposedData?.formA2Details ||
    ([] as FormA2Details[]);
  const importedProducts =
    application?.renewalData?.renewalFormData?.praposedData?.importedProducts ||
    ([] as ImportedProducts[]);
  const initialTypes = fertilizerA2Type;
  const defaultValues: Partial<FertilizersWholesaleRenewalFormData> = {
    exsistingData: {
      addressOfManufacturingUnit: {
        doorNo: existingManufacturingUnit?.doorNo || '',
        location: existingManufacturingUnit?.location || '',
        vtc: existingManufacturingUnit?.vtc || '',
        mmc: existingManufacturingUnit?.mmc || '',
        subDivision: existingManufacturingUnit?.subDivision || '',
        district: existingManufacturingUnit?.district || '',
        pinCode: existingManufacturingUnit?.pinCode || '',
        coordinates: existingManufacturingUnit?.coordinates || '',
      },
    },
    praposedData: {
      fertilizerType: initialTypes,
      ...(initialTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O) && {
        formODetails:
          formODetails.length > 0
            ? formODetails.map((formODetail) => ({
              fertilizerA2Type: formODetail.fertilizerA2Type,
              formOIssuerLicenseNumber: formODetail.formOIssuerLicenseNumber,
              dateOfIssue: formODetail.dateOfIssue,
              dateOfValidity: formODetail.dateOfValidity,
              uploadFormO: formODetail.uploadFormO,
            }))
            : ([
              {
                fertilizerA2Type: '' as FertilizerA2Type,
                formOIssuerLicenseNumber: '',
                dateOfIssue: undefined,
                dateOfValidity: undefined,
                uploadFormO: [] as Document[],
              },
            ] as FormODetails[]),
      }),
      ...(initialTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS) && {
        importedProducts: {
          // fertilizerA2Type: importedProducts?.fertilizerA2Type || '',
          fertilizerA2Type: '' as FertilizerA2Type,
          importCategory: {
            firmName:'',
            chooseFertilizerCategory:
              importedProducts?.importCategory?.chooseFertilizerCategory || '',
            gradeTypes: importedProducts?.importCategory?.gradeTypes || [],
            fertilizerGrade: importedProducts?.importCategory?.fertilizerGrade || [],
          },
          certificateIssueDate: importedProducts?.certificateIssueDate || undefined,
          uploadCopyOfImportCertificate: importedProducts?.uploadCopyOfImportCertificate || [],
        },
      }),
      ...(initialTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) && {
        formA2Details:
          formA2Details.length > 0
            ? formA2Details
            : ([
                {
                  firmName:'',
                  fertilizerA2Type: '' as FertilizerA2Type,
                  selectState: '' as OtherIndianStates,
                  formA2License: '',
                  dateOfIssuance: undefined as unknown as Date,
                  dateOfValidity: undefined as unknown as Date,
                  uploadNotarizedFormA2: [],
                },
              ] as FormA2Details[]),
      }),
      ...(initialTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) && {
        formFDetails:
          formFDetails.length > 0
            ? formFDetails.map((item) => ({
              fertilizerA2Type: item?.fertilizerA2Type,
              licensenumber: item?.licensenumber,
              dateOfIssue: item?.dateOfIssue,
              dateOfValidity: item?.dateOfValidity,
              uploadFormF: item?.uploadFormF,
              // productDetails: item?.productDetails,
              productDetails:
                item.productDetails?.length > 0
                  ? item.productDetails
                  : [{ category: '', gradeAndComposition: [] }],
            }))
            : ([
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
            ] as any),
      }),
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
    firmName: nameValidation('Firm Name'),
    selectState: z.string().nonempty('State is required'),
    formA2License: z.string().nonempty('License number is required'),
    dateOfIssuance: dateValidation('date Of Issuance'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadNotarizedFormA2: z.array(DocumentSchemaMobile).nonempty('Notarized Form A2 required'),
  });

  // 1) describe the shape of each FertilizerGrade item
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

  // 2) now build the importCategory schema
  const ImportCategorySchema = z.object({
    firmName: nameValidation('Firm name'),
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


  const getValidationSchema = (selectedTypes: FertilizerA2Type[] = []) => {
    // 1) define the static parts

    const staticProposed = z.object({
      // storageAddress: z.array(addressSchema).nonempty(),
      // addressOfManufacturingUnit: z.any().optional(),
      fertilizerType: z
        .array(z.nativeEnum(FertilizerA2Type))
        .nonempty('Please select at least one fertilizer type'), // isManfactureAddressChanged: z.boolean().optional(),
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
      dynamic.formA2Details = z.array(formA2Schema).nonempty('At least one Form A2 is required');
    else dynamic.formA2Details = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS))
      dynamic.importedProducts = z.array(importedProductsSchema).nonempty('At least one Imported Product is required');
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
      praposedData: proposedWithDynamic,
    });
  };

  const indianStatesOptions = otherStates.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  const dynamicResolver: Resolver<Partial<FertilizersWholesaleRenewalFormData>> = (
    values,
    context,
    options,
  ) => {
    const schema = getValidationSchema(values.praposedData?.fertilizerType ?? []);
    return zodResolver(schema)(values, context, options);
  };

  const methods = useForm<Partial<FertilizersWholesaleRenewalFormData>>({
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
    formState: { errors, isValid, isSubmitting },
    handleSubmit,
    trigger,
  } = methods;

  const selectedTypes: FertilizerA2Type[] = watch('praposedData.fertilizerType') ?? [];
  const onCheckboxChange = (optValue: FertilizerA2Type, checked: boolean) => {
    const newTypes: FertilizerA2Type[] = checked
      ? [...selectedTypes, optValue]
      : selectedTypes.filter((v) => v !== optValue);
    setValue('praposedData.fertilizerType', newTypes, { shouldValidate: true });
  };

  const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };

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
        const newDocs = res[fieldType].map(({ name, id, url, base64Url }: any) => ({
          name: name || 'Document',
          id: id || Date.now().toString(),
          url: url || `data:application/pdf;base64,${base64Url}`,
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

  const handleRemoveFile = async (fileName: string, fieldPath: keyof Document) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(fieldPath as any) || [];
      const docToRemove = docs.find((doc: any) => doc.name === fileName);

      // Create a deep copy of the application to update
      const updatedApplication = JSON.parse(JSON.stringify(application));

      // Find and update the specific field in formData
      const pathParts = fieldPath.split('.');
      // let current = updatedApplication.formData;

      // for (let i = 0; i < pathParts.length - 1; i++) {
      //   if (!current[pathParts[i]]) {
      //     current[pathParts[i]] = {};
      //   }
      //   current = current[pathParts[i]];
      // }

      // // Update the specific array field
      // current[pathParts[pathParts.length - 1]] = docs.filter((doc: any) => doc.name !== fileName);

      let curr: any = updatedApplication.renewalData!.renewalFormData!;
      const parts = fieldPath.split('.');
      for (let i = 0; i < parts.length - 1; i++) {
        curr = curr[parts[i]];
      }

      curr[parts[parts.length - 1]] = docs.filter((d: Document) => d.name !== fileName);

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

  const { reset } = methods;

  useEffect(() => {
    reset({
      ...defaultValues,
      praposedData: {
        ...defaultValues.praposedData!,
        importedProducts: application?.renewalData?.renewalFormData?.praposedData
          ?.importedProducts ?? [{
            fertilizerA2Type: '' as FertilizerA2Type,
            importCategory: {
              chooseFertilizerCategory: '' as ImportProductsCategory,
              gradeTypes: [] as importGradeAndCompositionType[],
              fertilizerGrade: [] as FertilizerGrade[],
              firmName: ''
            },
            certificateIssueDate: undefined,
            uploadCopyOfImportCertificate: [] as Document[],
          }] as ImportedProducts[],
      },
    });
  }, [application.renewalData, reset]);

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

  const fertilizerType: { label: string; value: FertilizerA2Type }[] = [
    {
      label: 'Addition based on Form F',
      value: FertilizerA2Type.ADDITION_BASED_ON_FORM_F,
    },
    {
      label: 'Imported Products',
      value: FertilizerA2Type.IMPORTED_PRODUCTS,
    },
    {
      label: 'Within AP State (Form ‘O’)',
      value: FertilizerA2Type.WITHIN_AP_FORM_O,
    },
    {
      label: 'Outside AP State (Form ‘A2’ Duly Notarized)',
      value: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
    },
  ];
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'praposedData.storageAddress',
  });

  const {
    fields: formFFields,
    append: formFAppend,
    remove: formFRemove,
  } = useFieldArray({
    control,
    name: 'praposedData.formFDetails',
  });

  const {
    fields: formOFields,
    append: formOAppend,
    remove: formORemove,
  } = useFieldArray({
    control,
    name: 'praposedData.formODetails',
  });
  const {
    fields: formA2Fields,
    append: formA2Append,
    remove: formA2Remove,
  } = useFieldArray({
    control,
    name: 'praposedData.formA2Details',
  });

  const {
    fields: importedFields,
    append: importedAppend,
    remove: importedRemove,
  } = useFieldArray({
    control,
    name: `praposedData.importedProducts`,
  });

  const getAvailiableCategories = (index: number) => {
    const watched = watch(`praposedData.importedProducts`) ?? [];
    const allProducts = Array.isArray(watched) ? watched : [];
    const selected = allProducts[index]?.importCategory?.chooseFertilizerCategory;
    const used = allProducts.map((p, i) => i !== index && p?.importCategory?.chooseFertilizerCategory).filter(Boolean);
    return fertilizerTypeOptions.filter(
      (option) => !used.includes(option.value) || option.value === selected
    );
  }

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

  // Effect to add one Form O card when the type is checked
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
        firmName:'',
        fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
        selectState: '' as OtherIndianStates,
        formA2License: '',
        dateOfIssuance: undefined,
        dateOfValidity: undefined,
        uploadNotarizedFormA2: [],
      });
    }
  }, [selectedTypes, formA2Fields.length, formA2Append]);

  useEffect(() => {
    if (selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS) && importedFields.length === 0) {
      importedAppend({
        importCategory: {
          chooseFertilizerCategory: '' as ImportProductsCategory,
          gradeTypes: [],
          fertilizerGrade: [],
          firmName: '',
        },
        certificateIssueDate: undefined,
        uploadCopyOfImportCertificate: [],
      });
    }
  }, [selectedTypes]);

  const next = async (data: Partial<FertilizersWholesaleRenewalFormData>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    nextStep(data as FertilizersWholesaleRenewalFormData);
  };

  const renderFormO = () => {
    const handleDocumentUploado = async (file: Upload, index: number) => {
      if (!file || !application?.id) return;
      showLoading();
      try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['Upload Form O'])) {
          const newDocs = res['Upload Form O'].map(({ name, id, url, base64Url }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
          }));

          const existingDocs = watch(`praposedData.formODetails.${index}.uploadFormO`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(`praposedData.formODetails.${index}.uploadFormO`, updatedDocs, {
            shouldValidate: true,
          });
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
        const docs = watch(`praposedData.formODetails.${index}.uploadFormO`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          renewalData: {
            ...application.renewalData,
            renewalFormData: {
              ...application.renewalData!.renewalFormData,
              praposedData: {
                ...application.renewalData!.renewalFormData.praposedData!,
                formODetails:
                  application.renewalData!.renewalFormData.praposedData!.formODetails!.map(
                    (fod, i) =>
                      i === index
                        ? { ...fod, uploadFormO: docs.filter((d) => d.name !== fileName) }
                        : fod,
                  ),
              },
            },
          },
        };
        if (docToRemove && application.id)
          await deleteUploadFile(docToRemove.url, application.id, updatedApplication);

        setValue(
          `praposedData.formODetails.${index}.uploadFormO`,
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
          getValues(`praposedData.formODetails.${index}.formOIssuerLicenseNumber`) &&
          getValues(`praposedData.formODetails.${index}.dateOfIssue`) &&
          getValues(`praposedData.formODetails.${index}.dateOfValidity`) &&
          getValues(`praposedData.formODetails.${index}.uploadFormO`)?.length > 0
        )
        : true;
      const openLicenseModal = (index: number, formType: 'form-O' | 'form-F') => {
        setActiveIndex(index);
        setActiveFormType(formType);
        setLicenseSearchModal(true);
      }
      return (
        <View key={item.id}>
          <View style={style.topBorder}>
            <View style={style.removeContainer}>
              <Text style={style.cardHeading}>Form O - {index + 1}</Text>
              {index > 0 && (
                <View style={style.closeIcon}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                    onPress={() =>
                      confirmDelete(`Are you sure you want to delete Form O - ${index + 1}?`, () =>
                        formORemove(index),
                      )
                    }
                  />
                </View>
              )}
            </View>

            {/* License Number */}
            <TouchableOpacity
              onPress={() => openLicenseModal(index, 'form-O')}
            >
              <OLMSInputField
                editable={false}
                control={control}
                name={`praposedData.formODetails.${index}.formOIssuerLicenseNumber`}
                label="Form O Issuer License Number"
                errorMessage={
                  errors?.praposedData?.formODetails?.[index]?.formOIssuerLicenseNumber?.message
                }
              />
            </TouchableOpacity>

            {/* Date of Issue */}
            <OLMSDatePicker
              control={control}
              name={`praposedData.formODetails.${index}.dateOfIssue`}
              label="Date of Issue"
              errorMessage={errors.praposedData?.formODetails?.[index]?.dateOfIssue?.message}
              allowFutureDates={false}
            />

            {/* Date of Validity */}
            <OLMSDatePicker
              control={control}
              name={`praposedData.formODetails.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.praposedData?.formODetails?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            {/* Upload Form O */}
            <OLMSFileUploadItem
              control={control}
              name={`praposedData.formODetails.${index}.uploadFormO`}
              label="Upload Form O"
              text="Upload Form O"
              handleSelectFile={(upload) => handleDocumentUploado(upload, index)}
              handleRemoveFile={(name) => handleRemoveo(name, index)}
              errorMessage={errors.praposedData?.formODetails?.[index]?.uploadFormO?.message}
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
                      dateOfIssue: undefined,
                      dateOfValidity: undefined,
                      uploadFormO: [],
                    })
                  }
                  buttonSizeStyle={style.addButton}
                  buttonStyle={style.previewButton}
                />
              </View>
            )}
          </View>
        </View>
      );
    });
  };

  const renderFormA2 = () => {
    const handleDocumentUploadA2 = async (file: Upload, index: number) => {
      if (!file || !application?.id) return;
      showLoading();
      try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['Upload Notarized Form A2'])) {
          const newDocs = res['Upload Notarized Form A2'].map(({ name, id, url, base64Url }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
          }));

          const existingDocs =
            watch(`praposedData.formA2Details.${index}.uploadNotarizedFormA2`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(`praposedData.formA2Details.${index}.uploadNotarizedFormA2`, updatedDocs, {
            shouldValidate: true,
          });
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
        const docs = watch(`praposedData.formA2Details.${index}.uploadNotarizedFormA2`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          // formData: {
          //   ...application.formData,
          //   formA2Details: {
          //     ...application.formData?.ManufactureFormA2Details?.[index]?.uploadNotarizedFormA2,
          //     ['uploadNotarizedFormA2']: docs.reduce((acc: Document[], doc) => {
          //       if (doc.name === fileName) {
          //         return acc;
          //       } else {
          //         return [...acc, doc];
          //       }
          //     }, [] as Document[]),
          //   },
          // },
          renewalData: {
            ...application.renewalData,
            renewalFormData: {
              ...application.renewalData!.renewalFormData,
              praposedData: {
                ...application.renewalData!.renewalFormData.praposedData!,
                ManufactureFormA2Details:
                  application.renewalData!.renewalFormData.praposedData!.formA2Details!.map(
                    (a2, i) =>
                      i === index
                        ? { ...a2, uploadNotarizedFormA2: docs.filter((d) => d.name !== fileName) }
                        : a2,
                  ),
              },
            },
          },
        };
        if (docToRemove && application.id) {
          await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
        }

        setValue(
          `praposedData.formA2Details.${index}.uploadNotarizedFormA2`,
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
          getValues(`praposedData.formA2Details.${index}.selectState`) &&
          getValues(`praposedData.formA2Details.${index}.dateOfIssuance`) &&
          getValues(`praposedData.formA2Details.${index}.dateOfValidity`) &&
          getValues(`praposedData.formA2Details.${index}.uploadNotarizedFormA2`)?.length > 0
        )
        : true;

      return (
        <View key={item.id}>
          <View style={style.topBorder}>
            <View style={style.removeContainer}>
              <Text style={style.cardHeading}>Form A2 - {index + 1}</Text>
              {index > 0 && (
                <View style={style.closeIcon}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                    onPress={() =>
                      confirmDelete(`Are you sure you want to delete Form A2 - ${index + 1}?`, () =>
                        formA2Remove(index),
                      )
                    }
                  />
                </View>
              )}
            </View>
            <OLMSInputField
              control={control}
              name={`praposedData.formA2Details.${index}.firmName`}
              label="Firm Name"
              errorMessage={errors.praposedData?.formA2Details?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              control={control}
              name={`praposedData.formA2Details.${index}.selectState`}
              label="Select state"
              errorMessage={errors.praposedData?.formA2Details?.[index]?.selectState?.message}
              data={indianStatesOptions}
            />

            <OLMSInputField
              control={control}
              name={`praposedData.formA2Details.${index}.formA2License`}
              label="Form A2 License Number"
              errorMessage={errors.praposedData?.formA2Details?.[index]?.formA2License?.message}
            />

            <OLMSDatePicker
              control={control}
              name={`praposedData.formA2Details.${index}.dateOfIssuance`}
              label="Date of Issuance"
              errorMessage={errors.praposedData?.formA2Details?.[index]?.dateOfIssuance?.message}
              allowFutureDates={false}
            />

            <OLMSDatePicker
              control={control}
              name={`praposedData.formA2Details.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.praposedData?.formA2Details?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            {/* Upload Notarized Form A2 */}
            <OLMSFileUploadItem
              control={control}
              name={`praposedData.formA2Details.${index}.uploadNotarizedFormA2`}
              label="Upload Notarized Form A2"
              text="Upload Notarized Form A2"
              handleSelectFile={(upload) => handleDocumentUploadA2(upload, index)}
              handleRemoveFile={(name) => handleRemoveA2(name, index)}
              errorMessage={
                errors.praposedData?.formA2Details?.[index]?.uploadNotarizedFormA2?.message
              }
            />

            {index === formA2Fields.length - 1 && (
              <View style={style.addButtonContainer}>
                <OLMSButton
                  title="+ Add Another Form A2"
                  disabled={!isLastItemValid}
                  onPress={() =>
                    formA2Append({
                      firmName:'',
                      fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
                      selectState: '' as OtherIndianStates,
                      formA2License: '',
                      dateOfIssuance: undefined,
                      dateOfValidity: undefined,
                      uploadNotarizedFormA2: [],
                    })
                  }
                  buttonSizeStyle={style.addButton}
                  buttonStyle={style.previewButton}
                />
              </View>
            )}
          </View>
        </View>
      );
    });
  };

  const renderFormFDetails = () => {
    return formFFields.map((item, index) => {
      const handleDocumentUploadFormF = async (file: Upload, index: number) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
          const res = await fileUpload(application.id, file);
          if (res && Array.isArray(res['Upload Form F'])) {
            const newDocs = res['Upload Form F'].map(({ name, id, url, base64Url }) => ({
              name: name || 'Document',
              id: id || Date.now().toString(),
              url: url || `data:application/pdf;base64,${base64Url}`,
            }));

            const existingDocs = watch(`praposedData.formFDetails.${index}.uploadFormF`) || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
              (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
            );

            setValue(`praposedData.formFDetails.${index}.uploadFormF`, updatedDocs, {
              shouldValidate: true,
            });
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
          const docs = watch(`praposedData.formFDetails.${index}.uploadFormF`) || [];
          const docToRemove = docs.find((doc) => doc.name === fileName);
          const updatedApplication: any = {
            ...application,
            // formData: {
            //   ...application.formData,
            //   formFDetails: {
            //     ...application.formData?.formFDetails?.[index]?.uploadFormF,
            //     ['uploadFormF']: docs.reduce((acc: Document[], doc) => {
            //       if (doc.name === fileName) {
            //         return acc;
            //       } else {
            //         return [...acc, doc];
            //       }
            //     }, [] as Document[]),
            //   },
            // },
            renewalData: {
              ...application.renewalData,
              renewalFormData: {
                ...application.renewalData!.renewalFormData,
                praposedData: {
                  ...application.renewalData!.renewalFormData.praposedData!,
                  formFDetails:
                    application.renewalData!.renewalFormData.praposedData!.formFDetails!.map(
                      (f, i) =>
                        i === index
                          ? { ...f, uploadFormF: docs.filter((d) => d.name !== fileName) }
                          : f,
                    ),
                },
              },
            },
          };
          if (docToRemove && application.id) {
            await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
          }

          setValue(
            `praposedData.formFDetails.${index}.uploadFormF`,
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
          getValues(`praposedData.formFDetails.${index}.licensenumber`) &&
          getValues(`praposedData.formFDetails.${index}.dateOfIssue`) &&
          getValues(`praposedData.formFDetails.${index}.dateOfValidity`) &&
          getValues(`praposedData.formFDetails.${index}.productDetails`)?.length > 0 &&
          getValues(`praposedData.formFDetails.${index}.uploadFormF`)?.length > 0
        )
        : true;
      const productDetailsFields = watch(`praposedData.formFDetails.${index}.productDetails`) || [];

      const renderProductDetails = () =>
        productDetailsFields.map((product: any, productIndex: number) => {
          const selectedCategory = watch(
            `praposedData.formFDetails.${index}.productDetails.${productIndex}.category`,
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
                          `praposedData.formFDetails.${index}.productDetails`,
                        );
                        if (currentProductDetails.length > 1) {
                          const updatedProductDetails = [...currentProductDetails];
                          updatedProductDetails.splice(productIndex, 1);
                          setValue(
                            `praposedData.formFDetails.${index}.productDetails`,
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
                name={`praposedData.formFDetails.${index}.productDetails.${productIndex}.category`}
                label="Select Category"
                errorMessage={
                  errors.praposedData?.formFDetails?.[index]?.productDetails?.[productIndex]
                    ?.category?.message
                }
                data={fertilizerLevelsArray}
              />

              {/* Grade and Composition Multi Select */}
              {selectedCategory && (
                <OLMSMultiSelectField
                  control={control}
                  name={`praposedData.formFDetails.${index}.productDetails.${productIndex}.gradeAndComposition`}
                  label="Select Grade and Composition"
                  errorMessage={
                    errors.praposedData?.formFDetails?.[index]?.productDetails?.[productIndex]
                      ?.gradeAndComposition?.message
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
                        getValues(`praposedData.formFDetails.${index}.productDetails`) || [];
                      setValue(`praposedData.formFDetails.${index}.productDetails`, [
                        ...currentProductDetails,
                        {
                          category: '' as categoryType,
                          gradeAndComposition: [],
                        },
                      ]);
                    }}
                    buttonSizeStyle={style.addSmallButton}
                    buttonStyle={style.previewButton}
                  />
                </View>
              )}
            </View>
          );
        });
      const openLicenseModal = (index: number, formType: 'form-O' | 'form-F') => {
        setActiveIndex(index);
        setActiveFormType(formType);
        setLicenseSearchModal(true);
      }
      return (
        <View key={item.id}>
          <View style={style.topBorder}>
            <View style={style.removeContainer}>
              <Text style={style.fieldsheader}>Form F - {index + 1}</Text>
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
            <TouchableOpacity
              onPress={() => openLicenseModal(index, 'form-F')}
            >
              <OLMSInputField
                editable={false}
                control={control}
                name={`praposedData.formFDetails.${index}.licensenumber`}
                label="License Number"
                errorMessage={errors?.praposedData?.formFDetails?.[index]?.licensenumber?.message}
              />
            </TouchableOpacity>
            {/* Date of Issue */}
            <OLMSDatePicker
              control={control}
              name={`praposedData.formFDetails.${index}.dateOfIssue`}
              label="Date of Issue"
              errorMessage={errors.praposedData?.formFDetails?.[index]?.dateOfIssue?.message}
              allowFutureDates={false}
            />

            {/* Date of Validity */}
            <OLMSDatePicker
              control={control}
              name={`praposedData.formFDetails.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.praposedData?.formFDetails?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            <OLMSFileUploadItem
              control={control}
              name={`praposedData.formFDetails.${index}.uploadFormF`}
              label="Upload Form F"
              text="Upload Form F"
              handleSelectFile={(upload) => handleDocumentUploadFormF(upload, index)}
              handleRemoveFile={(name) => handleRemoveFormF(name, index)}
              errorMessage={errors.praposedData?.formFDetails?.[index]?.uploadFormF?.message}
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
        </View>
      );
    });
  };

  const renderStorageAddress = () =>
    fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`praposedData.storageAddress.${index}.doorNo`) &&
          getValues(`praposedData.storageAddress.${index}.location`) &&
          getValues(`praposedData.storageAddress.${index}.district`) &&
          getValues(`praposedData.storageAddress.${index}.mmc`) &&
          getValues(`praposedData.storageAddress.${index}.vtc`) &&
          getValues(`praposedData.storageAddress.${index}.subDivision`) &&
          getValues(`praposedData.storageAddress.${index}.pinCode`) &&
          getValues(`praposedData.storageAddress.${index}.coordinates`)
        )
        : true;
      return (
        <View key={field.id} style={style.insideAddress}>
          <View style={style.removeContainer}>
            <Text style={style.cardHeader}>Storage address {index + 1}</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this storage address ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          {/* <OLMSAddressField
            control={control}
            namePrefix={`praposedData.storageAddress.${index}`}
            errors={errors.praposedData?.storageAddress?.[index]}
            onAddressSelect={(data) => {
              setValue(`praposedData.storageAddress.${index}.coordinates`, data.coordinates);
              trigger(`praposedData.storageAddress.${index}.coordinates`);
            }}
            isGeo={true}
          // editable={false}
          /> */}

          {index === fields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Storage Address"
                disabled={!isLastFieldValid}
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    district: '',
                    mmc: '',
                    vtc: '',
                    subDivision: '',
                    pinCode: '',
                    coordinates: '',
                  } as Address)
                }
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  const handlePrevious = () => {
    prevStep();
  };
  const handleLinkConfirm = (licenseNumber: string, index: number, formType: 'form-O' | 'form-F') => {
    const fieldMap = {
      'form-O': `praposedData.formODetails.${index}.formOIssuerLicenseNumber`,
      'form-F': `praposedData.formFDetails.${index}.licensenumber`
    } as const;
    const fieldPath = fieldMap[formType];
    if (fieldPath) {
      setValue(fieldPath, licenseNumber);
      trigger(fieldPath);
    }
  }
  return (
    <View style={style.formContainer}>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Addition of fertilisers</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <ShowModal visible={licenseSearchModal} onClose={() => setLicenseSearchModal(false)}>
        <LicenseSearchModal
          isOpen={licenseSearchModal}
          onClose={() => setLicenseSearchModal(false)}
          onSubmit={(licenseNumber) => {
            if (activeIndex !== null && activeFormType) {
              handleLinkConfirm(licenseNumber, activeIndex, activeFormType);
              setLicenseSearchModal(false);
            }
          }}
        />
      </ShowModal>
      <Text style={{ fontWeight: 'bold', padding: 10 }}>Choose the fertiliser type</Text>
      {fertilizerType.map((opt) => (
        <OLMSCheckbox
          key={opt.value}
          text={opt.label}
          checked={(watch('praposedData.fertilizerType') || []).includes(opt.value)}
          onChange={(checked) => onCheckboxChange(opt.value, checked)}
        />
      ))}
      {errors.praposedData?.fertilizerType && (
        <Text style={style.errorText}>
          {errors.praposedData?.fertilizerType.message}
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
            const currentItem = watch(`praposedData.importedProducts.${index}`);
            const isLast = index === importedFields.length - 1;

            const isLastValid =
              isLast &&
              currentItem?.importCategory?.chooseFertilizerCategory &&
              currentItem?.importCategory?.gradeTypes?.length > 0 &&
              currentItem?.importCategory?.fertilizerGrade?.length > 0 &&
              currentItem?.importCategory?.firmName &&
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
                    basePath={`praposedData.importedProducts.${index}`}                // ← and your basePath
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
                            firmName: '',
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
          rightIcon='chevron-forward'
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
    paddingHorizontal: 30,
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
  topBorder: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
    paddingHorizontal: 20,
    paddingVertical: 5,
    marginVertical: 5,
  },
  cardHeading: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
    marginBottom: 5,
  },
  errorText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
});
export default StepThreeScreen;
