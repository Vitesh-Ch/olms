import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FertilizerManufacturingA2LicenseApplication } from '../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Resolver, set, useFieldArray, useForm } from 'react-hook-form';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import {
  FertilizersManufacturingA2LicenseFormData,
  FormA2Details,
  FormFDetails,
  FormODetails,
  ImportedProducts,
  FertilizerGrade,
} from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { z } from 'zod';
import { dateValidation, nameValidation } from '../../../../../shared/validation/validation-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { LicenseType } from '../../../../home/ChecklistModal';
import { useEffect, useMemo, useState } from 'react';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import { otherStates } from '../../../../../shared/locations/statesWithoutAP.json';
// NOTE: Replaced enum-driven category/grade mappings with API-driven dynamic data

import {
  FertilizerA2Type,
  FLicenseEnums,
  ImportProductsCategory,
  ManufacturingA2License,
} from '../../../../../shared/utilities/enum/fertilizers';
import { OtherIndianStates } from '../../../../../shared/utilities/enum/states';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import { patterns } from '../../../../../shared/utilities/regEx';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import ShowModal from '../../../../shared/components/ShowModal';
import LicenseSearchModal from '../../../steps/LicenseSearchModal';
import { importGradeAndCompositionType } from '../../../../../shared/utilities/enum/a2LicenseEnums';
import ImportedProduct from '../utils/ImportedProduct';
import { LegacyFertilizerDetails } from '../../../../../shared/interfaces/legacy/legacy.interface';
import { useFertilizers } from '../../../../composable/fertilizers';
import { FertilizersSubcategory } from '../../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';


interface props {
  application: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
  nextStep: (data: FertilizersManufacturingA2LicenseFormData) => void;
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
  const storage = application?.formData?.storageAddress || [];
  const manufacturingUnit = (application?.formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit || {};
  const formODetails = (application?.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails || ([] as FormODetails[]);
  const formFDetails = (application?.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails || ([] as FormFDetails[]);
  const formA2Details = (application?.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details || ([] as FormA2Details[]);
  const importedProducts = (application?.formData as FertilizersManufacturingA2LicenseFormData)?.importedProducts || ([] as ImportedProducts[]);

  const defaultValues: Partial<FertilizersManufacturingA2LicenseFormData> = {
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
    importedProducts: importedProducts.length > 0 ? importedProducts :
      ([{
        fertilizerA2Type: '' as FertilizerA2Type,
        importCategory: {
          chooseFertilizerCategory: '' as ImportProductsCategory,
          gradeTypes: [] as importGradeAndCompositionType[],
          fertilizerGrade: [] as FertilizerGrade[],
          firmName: ''
        },
        certificateIssueDate: undefined,
        uploadCopyOfImportCertificate: [] as Document[],
      }] as ImportedProducts[]),
    formA2Details:
      formA2Details.length > 0
        ? formA2Details
        : ([
          {
            firmName: '',
            fertilizerA2Type: '' as FertilizerA2Type,
            selectState: '' as OtherIndianStates,
            formA2License: '',
            dateOfIssuance: undefined as unknown as Date,
            dateOfValidity: undefined as unknown as Date,
            uploadNotarizedFormA2: [],
          },
        ] as FormA2Details[]),
    formFDetails:
      formFDetails.length > 0
        ? formFDetails.map((item) => ({
          fertilizerA2Type: item?.fertilizerA2Type,
          licensenumber: item?.licensenumber,
          dateOfIssue: item?.dateOfIssue,
          dateOfValidity: item?.dateOfValidity,
          uploadFormF: item?.uploadFormF,
          productDetails: item.productDetails?.length > 0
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
                category: '',
                gradeAndComposition: [],
              },
            ],
          },
        ] as any),

    addressOfManufacturingUnit: {
      doorNo: manufacturingUnit?.doorNo || '',
      location: manufacturingUnit?.location || '',
      vtc: manufacturingUnit?.vtc || '',
      mmc: manufacturingUnit?.mmc || '',
      subDivision: manufacturingUnit?.subDivision || '',
      district: manufacturingUnit?.district || '',
      pinCode: manufacturingUnit?.pinCode || '',
      coordinates: manufacturingUnit?.coordinates || '',
    },
    storageAddress:
      storage.length > 0
        ? storage.map((item) => ({
          doorNo: item?.doorNo || '',
          location: item?.location || '',
          vtc: item?.vtc || '',
          mmc: item?.mmc || '',
          subDivision: item?.subDivision || '',
          district: item?.district || '',
          pinCode: item?.pinCode || '',
          coordinates: item?.coordinates || '',
        }))
        : [
          {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            district: '',
            pinCode: '',
            coordinates: '',
          },
        ],
    fertilizersType: (application?.formData as FertilizersManufacturingA2LicenseFormData)?.fertilizersType,
  };

// --- Dynamic options state ---
// We cache categories and their grades (by category name) to avoid repeated calls
// and to ensure IDs hydrate into labels on revisit.
const humanize = (value: string) => value.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  const addressSchema = z.object({
    doorNo: nameValidation('Door Number'),
    location: nameValidation('Street / Area / Location'),
    vtc: nameValidation('Village / Town / City'),
    mmc: nameValidation('Mandal / Muncipality'),
    district: nameValidation('District'),
    subDivision: nameValidation('Subdivision'),
    pinCode: z
      .string({ required_error: Messages.ErrorMessages.address.pincode.required })
      .min(1, { message: Messages.ErrorMessages.address.pincode.required })
      .length(6, { message: Messages.ErrorMessages.address.pincode.length })
      .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
    coordinates:
      z
        .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
        .trim()
        .min(1, {
          message: Messages.ErrorMessages.address.coordinates.required,
        })
  });

  const formFSchema = z.object({
    licensenumber: z.string().min(1, 'License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormF: z.array(DocumentSchemaMobile).nonempty('Qualification certificate required'),
    productDetails: z.array(
      z.object({
        category: z.string().min(1, 'Category is required'),
        gradeAndComposition: z.array(z.string()).nonempty('Grade and Composition is required'),
      }),
    )
  });

  const formOSchema = z.object({
    formOIssuerLicenseNumber: z.string().min(1, 'License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormO: z.array(DocumentSchemaMobile).nonempty('Qualification certificate required'),
  });

  const formA2Schema = z.object({
    firmName: nameValidation('Firm name'),
    selectState: z.string().min(1, 'State is required'),
    formA2License: z.string().min(1, 'License number is required'),
    dateOfIssuance: dateValidation('date Of Issuance'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadNotarizedFormA2: z.array(DocumentSchemaMobile).nonempty('Notarized Form A2 required'),
  });

  const FertilizerGradeSchema = z.object({
    grade: z.string().min(1, 'Fertilizer Level is required'),
    uploadBillOfLading: z
      .array(DocumentSchemaMobile)
      .nonempty('Bill of Lading is required'),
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
    firmName: nameValidation('Firm name'),
    chooseFertilizerCategory: z
      .string()
      .min(1, 'Fertilizer category is required'),
    gradeTypes: z
      .array(z.string())
      .nonempty('Fertilizer grade is required'),
    fertilizerGrade: z
      .array(FertilizerGradeSchema)
      .nonempty('You must supply at least one fertilizerGrade entry'),
  });

  const importedProductsSchema = z.object({
    importCategory: ImportCategorySchema,
    certificateIssueDate: dateValidation('Certificate Issue Date'),
    uploadCopyOfImportCertificate: z
      .array(DocumentSchemaMobile)
      .nonempty('Upload Copy Of Import Certificate is required'),
  });

  const getValidationSchema = (selectedTypes: FertilizerA2Type[] = []) => {
    const base = z.object({
      storageAddress: z.array(addressSchema).nonempty(),
      addressOfManufacturingUnit: addressSchema,
      fertilizersType: z.array(z.nativeEnum(FertilizerA2Type)).optional()
    });
    const dynamic: Record<string, any> = {};
    if (selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) dynamic.formFDetails = z.array(formFSchema).nonempty('At least one Form F is required');
    else dynamic.formFDetails = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) dynamic.formODetails = z.array(formOSchema).nonempty('At least one Form O is required');
    else dynamic.formODetails = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) dynamic.formA2Details = z.array(formA2Schema).nonempty('At least one Form A2 is required');
    else dynamic.formA2Details = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) dynamic.importedProducts = z.array(importedProductsSchema).nonempty('At least one Imported Product is required');
    else dynamic.importedProducts = z.array(z.any()).optional();

    return base.extend(dynamic);
  };

  const indianStatesOptions = otherStates.map((state) => ({
    label: state.label,
    value: state.value,
  }))

  const dynamicResolver: Resolver<Partial<FertilizersManufacturingA2LicenseFormData>> =
    (values, context, options) => {
      const schema = getValidationSchema(values.fertilizersType ?? []);
      return zodResolver(schema)(values, context, options);
    };


  const methods = useForm<Partial<FertilizersManufacturingA2LicenseFormData>>({
    resolver: dynamicResolver,
    mode: 'onChange',           // ← run validation on each change
    reValidateMode: 'onChange',
    defaultValues,
    shouldUnregister: false,
  });

  const {
    control,
    watch,
    setValue,
    getValues,
    formState: { errors, isValid, isSubmitting, isSubmitted, isDirty },
    handleSubmit,
    trigger,
    register
  } = methods;

  const selectedTypes: FertilizerA2Type[] = watch('fertilizersType') ?? [];

  const onCheckboxChange = (optValue: FertilizerA2Type, checked: boolean) => {
    const newTypes: FertilizerA2Type[] = checked
      ? [...selectedTypes, optValue]
      : selectedTypes.filter((v) => v !== optValue);
    setValue('fertilizersType', newTypes, { shouldValidate: true });
  };

  // // only re-validate after the form is dirty (or has been submitted once)
  // useEffect(() => {
  //   const subscription = watch(() => {
  //     if (isDirty || isSubmitted) {
  //       trigger();
  //     }
  //   });
  //   return () => subscription.unsubscribe();
  // }, [watch, trigger, isDirty, isSubmitted]);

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
        const newDocs = res[fieldType].map(({ name, id, url, base64Url, label }: any) => ({
          name: name || 'Document',
          id: id || Date.now().toString(),
          url: url || `data:application/pdf;base64,${base64Url}`,
          label,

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
  }

  const handleRemoveFile = async (fileName: string, fieldPath: keyof Document) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(fieldPath as any) || [];
      const docToRemove = docs.find((doc: any) => doc.name === fileName);

      const updatedApplication = JSON.parse(JSON.stringify(application));

      const pathParts = fieldPath.split('.');
      let current = updatedApplication.formData;

      for (let i = 0; i < pathParts.length - 1; i++) {
        if (!current[pathParts[i]]) {
          current[pathParts[i]] = {};
        }
        current = current[pathParts[i]];
      }

      current[pathParts[pathParts.length - 1]] = docs.filter((doc: any) => doc.name !== fileName);

      if (docToRemove && application.id) {
        await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
      }

      setValue(fieldPath as any, docs.filter((doc: any) => doc.name !== fileName));
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  }

  const { reset } = methods;
  // --- Dynamic category and grade fetching (A2) ---
  const { findAllFertilizersCategories, getGradesBySubCategoryId } = useFertilizers();
  const [categories, setCategories] = useState<FertilizersSubcategory[]>([]);
  const [gradeOptionsMap, setGradeOptionsMap] = useState<Record<string, { label: string; value: string }[]>>({});
  // Imported Products uses all subcategories list; grades fetched on selection
  const [allSubcategories, setAllSubcategories] = useState<FertilizersSubcategory[]>([]);

  // Fetch A2 categories on mount (exclude imported per web)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const result = await findAllFertilizersCategories(true);
        const a2 = result?.find((item) => item.name === 'ManufacturingA2License');
        const a2Categories = a2?.subcategories || [];
        setCategories(a2Categories);
      } catch (err) {
        console.error('Error fetching A2 categories (StepThree):', err);
      }
    };
    fetchCategories();
  }, [findAllFertilizersCategories]);

  // Fetch ALL subcategories (excludeImported=false) for Imported Products category dropdown only
  useEffect(() => {
    const fetchAllForImported = async () => {
      try {
        const result = await findAllFertilizersCategories(false);
        const subs = (result || []).flatMap((c: any) => c.subcategories || []);
        setAllSubcategories(subs);
      } catch (e) {
        console.error('Error fetching all subcategories for Imported Products:', e);
      }
    };
    fetchAllForImported();
  }, [findAllFertilizersCategories]);

  const fetchGrades = async (subCategoryId: string, categoryName: string) => {
    try {
      const grades = await getGradesBySubCategoryId(subCategoryId);
      // Ensure unique value per option; API may return { key, label } or { id, label }
      const options = grades.map((g: any) => ({ label: g.label, value: g.key ?? g.id }));
      setGradeOptionsMap((prev) => ({
        ...prev,
        [categoryName]: [{ label: 'All', value: 'All' }, ...options],
      }));
    } catch (err) {
      console.error(`Error fetching grades for ${categoryName}:`, err);
    }
  };

  // Prefetch grades for existing Form F product rows on revisit when categories ready
  useEffect(() => {
    if (!categories.length) return;
    const allFormF = (getValues('formFDetails') || []) as Array<{ productDetails?: Array<{ category?: string }> }>;
    const names: string[] = [];
    allFormF.forEach((f) => {
      (f.productDetails || []).forEach((p) => p?.category && names.push(String(p.category)));
    });
    names.forEach((name) => {
      if (!gradeOptionsMap[name]) {
        const cat = categories.find((c) => c.name === name);
        if (cat?.id) fetchGrades(cat.id, name);
      }
    });
  }, [categories]);

  // useEffect(() => {
  //   reset({
  //     ...defaultValues,
  //     importedProducts: application.formData.importedProducts
  //   });
  // }, [application.formData, reset]);
  // useEffect(() => {
  //   reset({
  //     ...defaultValues,
  //     importedProducts: Array.isArray(importedProducts) ? importedProducts :
  //       importedProducts ? [importedProducts] : [],
  //   });
  // }, [application.formData, reset]);


  // useEffect(() => {
  //   register('importedProducts');
  // }, [register]);



  // const fertilizerTypeOptions = [

  //   {
  //     label: 'NPK Granulated Mixture',
  //     value: FLicenseEnums.NPK_GRANULATED_MIXTURE,
  //   },
  //   {
  //     label: 'AP Micro Nutrients',
  //     value: FLicenseEnums.AP_MICRO_NUTRIENTS,
  //   },
  //   {
  //     label: 'Other State Formulations',
  //     value: FLicenseEnums.OTHER_STATE_FORMULATIONS,
  //   },

  //   {
  //     label: 'Straight Micro Nutrients',
  //     value: ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS,
  //   },
  //   {
  //     label: 'Bio Fertilizers',
  //     value: ManufacturingA2License.BIO_FERTILIZERS,
  //   },
  //   {
  //     label: 'Non-Edible De-Oiled Cakes',
  //     value: ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES,
  //   },
  //   {
  //     label: 'Organic Fertilizers',
  //     value: ManufacturingA2License.ORGANIC_FERTILIZERS,
  //   },
  //   {
  //     label: 'Water Soluble Complex Fertilizers',
  //     value: ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS'],
  //   },
  //   {
  //     label: 'Water Soluble Mixture Fertilizers',
  //     value: ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS'],
  //   },
  //   {
  //     label: 'Straight Nitrogenous Fertilizers',
  //     value: ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS,
  //   },
  //   {
  //     label: 'Straight Phosphorous Fertilizers',
  //     value: ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS,
  //   },
  //   {
  //     label: 'Straight Potassium Fertilizers',
  //     value: ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS,
  //   },
  //   {
  //     label: 'Straight Sulphur Fertilizers',
  //     value: ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS,
  //   },
  //   {
  //     label: 'Fortified Fertilizers',
  //     value: ManufacturingA2License.FORTIFIED_FERTILIZERS,
  //   },
  //   {
  //     label: 'Beneficial Element Fertilizers',
  //     value: ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS,
  //   },
  //   {
  //     label: 'Liquid Fertilizers',
  //     value: ManufacturingA2License.LIQUID_FERTILIZERS,
  //   },
  //   {
  //     label: 'Customized Fertilizers',
  //     value: ManufacturingA2License.CUSTOMIZED_FERTILIZERS,
  //   },
  //   {
  //     label: 'Provisional Fertilizers',
  //     value: ManufacturingA2License.PROVISIONAL_FERTILIZERS,
  //   },
  //   // NOTE: Removed enum value that does not exist on ManufacturingA2License in mobile types

  //   {
  //     label: 'Nano Fertilizers',
  //     value: ManufacturingA2License.NANO_FERTILIZERS,
  //   },
  // ];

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
    name: 'storageAddress',
  });

  const {
    fields: formFFields,
    append: formFAppend,
    remove: formFRemove,
  } = useFieldArray({
    control,
    name: 'formFDetails',
  });

  const {
    fields: formOFields,
    append: formOAppend,
    remove: formORemove,
  } = useFieldArray({
    control,
    name: 'formODetails',
  });
  const {
    fields: formA2Fields,
    append: formA2Append,
    remove: formA2Remove,
  } = useFieldArray({
    control,
    name: 'formA2Details',
  });
  const {
    fields: importedFields,
    append: importedAppend,
    remove: importedRemove,
  } = useFieldArray({
    control,
    name: `importedProducts`,

  })
  // const getAvailiableCategories = (index: number) => {
  //   const watched = watch(`importedProducts`) ?? [];
  //   const allProducts = Array.isArray(watched) ? watched : [];
  //   const selected = allProducts[index]?.importCategory?.chooseFertilizerCategory;
  //   const used = allProducts.map((p, i) => i !== index && p?.importCategory?.chooseFertilizerCategory).filter(Boolean);
  //   return fertilizerTypeOptions.filter(
  //     (option) => !used.includes(option.value) || option.value === selected
  //   );
  // }


  const next = async (
    data: Partial<FertilizersManufacturingA2LicenseFormData>,
  ) => {
    nextStep(data as FertilizersManufacturingA2LicenseFormData);
  };

  const renderFormO = () => {
    const handleDocumentUploado = async (file: Upload, index: number) => {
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

          const existingDocs = watch(`formODetails.${index}.uploadFormO`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(`formODetails.${index}.uploadFormO`, updatedDocs, { shouldValidate: true });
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
        const docs = watch(`formODetails.${index}.uploadFormO`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          formData: {
            ...application.formData,
            formODetails: {
              ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails?.[index]?.uploadFormO,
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
          `formODetails.${index}.uploadFormO`,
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
          getValues(`formODetails.${index}.formOIssuerLicenseNumber`) &&
          getValues(`formODetails.${index}.dateOfIssue`) &&
          getValues(`formODetails.${index}.dateOfValidity`) &&
          getValues(`formODetails.${index}.uploadFormO`)?.length > 0
        )
        : true;
      const openLicenseModal = (index: number, formType: 'form-O' | 'form-F') => {
        setActiveIndex(index);
        setActiveFormType(formType);
        setLicenseSearchModal(true);
      }
      return (
        <View key={item.id}
        >
          <View style={style.topBorder}>
            <View
              style={style.removeContainer}
            >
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
                control={control}
                editable={false}
                name={`formODetails.${index}.formOIssuerLicenseNumber`}
                label="Form O Issuer License Number"
                errorMessage={errors?.formODetails?.[index]?.formOIssuerLicenseNumber?.message}
              />
            </TouchableOpacity>

            {/* Date of Issue */}
            <OLMSDatePicker
              control={control}
              name={`formODetails.${index}.dateOfIssue`}
              label="Date of Issue"
              errorMessage={errors.formODetails?.[index]?.dateOfIssue?.message}
              allowFutureDates={false}
            />

            {/* Date of Validity */}
            <OLMSDatePicker
              control={control}
              name={`formODetails.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.formODetails?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            {/* Upload Form O */}
            <OLMSFileUploadItem
              control={control}
              name={`formODetails.${index}.uploadFormO`}
              label="Upload Form O"
              text="Upload Form O"
              handleSelectFile={(upload) => handleDocumentUploado(upload, index)}
              handleRemoveFile={(name) => handleRemoveo(name, index)}
              errorMessage={errors.formODetails?.[index]?.uploadFormO?.message}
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
          const newDocs = res['Upload Notarized Form A2'].map(({ name, id, url, base64Url, label }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
            label
          }));

          const existingDocs = watch(`formA2Details.${index}.uploadNotarizedFormA2`) || [];
          const updatedDocs = [...existingDocs, ...newDocs].filter(
            (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
          );

          setValue(`formA2Details.${index}.uploadNotarizedFormA2`, updatedDocs, {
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
        const docs = watch(`formA2Details.${index}.uploadNotarizedFormA2`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
        const updatedApplication: any = {
          ...application,
          formData: {
            ...application.formData,
            formA2Details: {
              ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details?.[index]?.uploadNotarizedFormA2,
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
          `formA2Details.${index}.uploadNotarizedFormA2`,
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
          getValues(`formA2Details.${index}.selectState`) &&
          getValues(`formA2Details.${index}.dateOfIssuance`) &&
          getValues(`formA2Details.${index}.dateOfValidity`) &&
          getValues(`formA2Details.${index}.uploadNotarizedFormA2`)?.length > 0
        )
        : true;

      return (
        <View key={item.id}
        >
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
              name={`formA2Details.${index}.firmName`}
              label="Firm Name"
              errorMessage={errors.formA2Details?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              control={control}
              name={`formA2Details.${index}.selectState`}
              label="Select state"
              errorMessage={errors.formA2Details?.[index]?.selectState?.message}
              data={indianStatesOptions}
            />

            <OLMSInputField
              control={control}
              name={`formA2Details.${index}.formA2License`}
              label="Form A2 License Number"
              errorMessage={errors.formA2Details?.[index]?.formA2License?.message}
            />


            <OLMSDatePicker
              control={control}
              name={`formA2Details.${index}.dateOfIssuance`}
              label="Date of Issuance"
              errorMessage={errors.formA2Details?.[index]?.dateOfIssuance?.message}
              allowFutureDates={false}
            />


            <OLMSDatePicker
              control={control}
              name={`formA2Details.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.formA2Details?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            {/* Upload Notarized Form A2 */}
            <OLMSFileUploadItem
              control={control}
              name={`formA2Details.${index}.uploadNotarizedFormA2`}
              label="Upload Notarized Form A2"
              text="Upload Notarized Form A2"
              handleSelectFile={(upload) => handleDocumentUploadA2(upload, index)}
              handleRemoveFile={(name) => handleRemoveA2(name, index)}
              errorMessage={errors.formA2Details?.[index]?.uploadNotarizedFormA2?.message}
            />

            {index === formA2Fields.length - 1 && (
              <View style={style.addButtonContainer}>
                <OLMSButton
                  title="+ Add Another Form A2"
                  disabled={!isLastItemValid}
                  onPress={() =>
                    formA2Append({
                      firmName: '',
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
            const newDocs = res['Upload Form F'].map(({ name, id, url, base64Url, label }) => ({
              name: name || 'Document',
              id: id || Date.now().toString(),
              url: url || `data:application/pdf;base64,${base64Url}`,
              label
            }));

            const existingDocs = watch(`formFDetails.${index}.uploadFormF`) || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
              (doc, i, self) => i === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
            );

            setValue(`formFDetails.${index}.uploadFormF`, updatedDocs, {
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
          const docs = watch(`formFDetails.${index}.uploadFormF`) || [];
          const docToRemove = docs.find((doc) => doc.name === fileName);
          const updatedApplication: any = {
            ...application,
            formData: {
              ...application.formData,
              formFDetails: {
                ...(application.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails?.[index]?.uploadFormF,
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
            `formFDetails.${index}.uploadFormF`,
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
          getValues(`formFDetails.${index}.licensenumber`) &&
          getValues(`formFDetails.${index}.dateOfIssue`) &&
          getValues(`formFDetails.${index}.dateOfValidity`) &&
          getValues(`formFDetails.${index}.productDetails`)?.length > 0 &&
          getValues(`formFDetails.${index}.uploadFormF`)?.length > 0
        )
        : true;
      const productDetailsFields = watch(`formFDetails.${index}.productDetails`) || [];

      const renderProductDetails = () =>
        productDetailsFields.map((product: any, productIndex: number) => {
          const selectedCategory = watch(
            `formFDetails.${index}.productDetails.${productIndex}.category`,
          );
          // Ensure grades are fetched when a category is selected
          if (selectedCategory && !gradeOptionsMap[selectedCategory]) {
            const cat = categories.find((c) => c.name === selectedCategory);
            if (cat?.id) {
              fetchGrades(cat.id, selectedCategory);
            }
          }
          const gradeAndCompositionOptions = gradeOptionsMap[selectedCategory] || [];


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
                          `formFDetails.${index}.productDetails`,
                        );
                        if (currentProductDetails.length > 1) {
                          const updatedProductDetails = [...currentProductDetails];
                          updatedProductDetails.splice(productIndex, 1);
                          setValue(`formFDetails.${index}.productDetails`, updatedProductDetails);
                        }
                      }}
                    />
                  </View>
                )}
              </View>

              {/* Category Select */}
              <OLMSSelectField
                control={control}
                name={`formFDetails.${index}.productDetails.${productIndex}.category`}
                label="Select Category"
                errorMessage={
                  errors.formFDetails?.[index]?.productDetails?.[productIndex]?.category?.message
                }
                data={categories.map((c) => ({ label: humanize(c.name), value: c.name }))}
              />

              {/* Grade and Composition Multi Select */}
              {selectedCategory && (
                <OLMSMultiSelectField
                  control={control}
                  name={`formFDetails.${index}.productDetails.${productIndex}.gradeAndComposition`}
                  label="Select Grade and Composition"
                  errorMessage={
                    errors.formFDetails?.[index]?.productDetails?.[productIndex]
                      ?.gradeAndComposition?.message
                  }
                  data={gradeAndCompositionOptions}
                />
              )}

              {productIndex === productDetailsFields.length - 1 && (
                <View style={style.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Another Product"
                    onPress={() => {
                      const currentProductDetails =
                        getValues(`formFDetails.${index}.productDetails`) || [];
                      setValue(`formFDetails.${index}.productDetails`, [
                        ...currentProductDetails,
                        {
                          category: '',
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
                control={control}
                name={`formFDetails.${index}.licensenumber`}
                editable={false}
                label="License Number"
                errorMessage={errors?.formFDetails?.[index]?.licensenumber?.message}
              />
            </TouchableOpacity>
            {/* Date of Issue */}
            <OLMSDatePicker
              control={control}
              name={`formFDetails.${index}.dateOfIssue`}
              label="Date of Issue"
              errorMessage={errors.formFDetails?.[index]?.dateOfIssue?.message}
              allowFutureDates={false}
            />

            {/* Date of Validity */}
            <OLMSDatePicker
              control={control}
              name={`formFDetails.${index}.dateOfValidity`}
              label="Date of Validity"
              errorMessage={errors.formFDetails?.[index]?.dateOfValidity?.message}
              allowPastDates={false}
            />

            <OLMSFileUploadItem
              control={control}
              name={`formFDetails.${index}.uploadFormF`}
              label="Upload Form F"
              text="Upload Form F"
              handleSelectFile={(upload) => handleDocumentUploadFormF(upload, index)}
              handleRemoveFile={(name) => handleRemoveFormF(name, index)}
              errorMessage={errors.formFDetails?.[index]?.uploadFormF?.message}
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
                          category: '',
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
    })
  };
  const renderStorageAddress = () =>
    fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`storageAddress.${index}.doorNo`) &&
          getValues(`storageAddress.${index}.location`) &&
          getValues(`storageAddress.${index}.district`) &&
          getValues(`storageAddress.${index}.mmc`) &&
          getValues(`storageAddress.${index}.vtc`) &&
          getValues(`storageAddress.${index}.pinCode`) &&
          getValues(`storageAddress.${index}.coordinates`)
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
          <OLMSAddressField
            control={control}
            namePrefix={`storageAddress.${index}`}
            errors={errors.storageAddress?.[index]}
            onAddressSelect={(data) => {
              setValue(`storageAddress.${index}.coordinates`, data.coordinates);
              trigger(`storageAddress.${index}.coordinates`);
            }}
            isGeo={true}
          />

          {index === fields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Storage Address"
                // disabled={!isLastFieldValid}
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    district: '',
                    mmc: '',
                    vtc: '',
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
      'form-O': `formODetails.${index}.formOIssuerLicenseNumber`,
      'form-F': `formFDetails.${index}.licensenumber`
    } as const;
    const fieldPath = fieldMap[formType];
    if (fieldPath) {
      setValue(fieldPath, licenseNumber);
      trigger(fieldPath);
    }

  }
  const isManufacuringAddressFilled = watch(`addressOfManufacturingUnit`);

  const handleSameAddressToggle = () => {
    const presetManufacturingAddress = getValues(`addressOfManufacturingUnit`);
    if (presetManufacturingAddress)
      setValue(`storageAddress.${0}`, presetManufacturingAddress, { shouldValidate: true });
  }


  return (
    <View style={style.formContainer}>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Addition of fertilisers</Text>
      </View>
      <Text style={{ fontWeight: 'bold', padding: 10 }}>Choose the fertiliser type</Text>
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
      {fertilizerType.map(opt => (
        <OLMSCheckbox
          key={opt.value}
          text={opt.label}
          checked={(watch('fertilizersType') || []).includes(opt.value)}
          onChange={(checked) => onCheckboxChange(opt.value, checked)}
        />
      ))}
      {Array.isArray(selectedTypes) && selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS) && (
        <>
          <View style={style.textContainer}>
            <View style={style.textView}>
              <Text style={style.fieldsheader}>Imported Products</Text>
              <Text style={style.requiredIcon}>*</Text>
            </View>
          </View>
          {importedFields.map((field, index) => {
            const currentItem = watch(`importedProducts.${index}`);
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
                    basePath={`importedProducts.${index}`}
                    importedCategoryOptions={allSubcategories.map((s) => ({ label: humanize(s.name), value: s.id }))}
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
      {Array.isArray(selectedTypes) && selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) && (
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
      {Array.isArray(selectedTypes) && selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) && (
        <>
          <View style={style.textContainer}>
            <View style={style.textView}>
              <Text style={style.fieldsheader}>Form 'F' details</Text>
              <Text style={style.requiredIcon}>*</Text>
            </View>
          </View>
          {renderFormFDetails()}
        </>
      )}
      {Array.isArray(selectedTypes) && selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O) && (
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
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Address of manufacturing unit</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix={`addressOfManufacturingUnit`}
        onAddressSelect={(data) => {
          setValue(`addressOfManufacturingUnit.coordinates`, data.coordinates);
          trigger(`addressOfManufacturingUnit.coordinates`);
        }}
        isGeo={true}
        errors={errors.addressOfManufacturingUnit}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={style.textView}>
          <Text style={style.fieldsheader}>Address of Storage</Text>
          <Text style={style.requiredIcon}>*</Text>
        </View>
        <OLMSButton
          title="Same as Manufacturing Unit"
          onPress={() => handleSameAddressToggle()}
          disabled={!isManufacuringAddressFilled}
          buttonSizeStyle={{ width: 200 }}
        />
      </View>
      {renderStorageAddress()}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          // disabled={isValid || isSubmitting}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={'Next'}
          onPress={handleSubmit(next, handleValidations)}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.previewButton}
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
  nextButtonSize1: {
    paddingVertical: 15,
    width: 100,
    marginLeft: '60%',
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
    marginVertical: 10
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
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginVertical: 10,
  },
  cardHeading: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
    marginBottom: 5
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
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  topBorder: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
    paddingHorizontal: 20,
    paddingVertical: 5,
    marginVertical: 5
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
    marginVertical: 5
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
    justifyContent: 'space-between',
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
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
});

export default StepThreeScreen;
