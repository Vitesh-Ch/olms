import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import {
  FertilizerA2Type,
  FLicenseEnums,
  ImportProductsCategory,
  ManufacturingA2License,
} from '../../../../shared/utilities/enum/fertilizers';
import { Resolver, useFieldArray, useForm } from 'react-hook-form';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSButton from '../../../shared/components/OLMSButton';
import { LicenseType } from '../../../home/ChecklistModal';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { otherStates } from '../../../../shared/locations/statesWithoutAP.json';
import { Document } from '../../../../shared/interfaces/document/document.interface';

import {
  categoryType,
  ProductDetails,
  gradeAndCompositionType,
} from '../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
  FormODetails,
  FormFDetails,
  FormA2Details,
  ImportedProducts,
  FertilizerGrade,
} from '../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { OtherIndianStates } from '../../../../shared/utilities/enum/states';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { dateValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import { usePesticides } from '../../../composable/pesticides';
import OLMSCheckbox from '../../../shared/components/OLMSCheckbox';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import ImportedProduct from './ImportedProducts';
import { FertilizersWholesaleApplication } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleFormData } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { Address } from 'react-native-maps';
import { Category } from '../../../../shared/utilities/enum/category';
import { patterns } from '../../../../shared/utilities/regEx';
import ShowModal from '../../../shared/components/ShowModal';
import LicenseSearchModal from '../../steps/LicenseSearchModal';
import { importGradeAndCompositionType } from '../../../../shared/utilities/enum/a2LicenseEnums';
import { useFertilizers } from '../../../composable/fertilizers';
import { FertilizersSubcategory } from '../../../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';
import { LegacyFertilizerDetails } from '../../../../shared/interfaces/legacy/legacy.interface';
interface props {
  application: FertilizersWholesaleApplication | LegacyFertilizerDetails;
  nextStep: (data: FertilizersWholesaleFormData) => void;
  prevStep: () => void;
  isMarketing?: boolean;
  licenseType?: LicenseType;
  isLegacy?: boolean;
}

const StepThreeScreen: React.FC<props> = ({ application, nextStep, prevStep, isLegacy = false }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const [licenseSearchModal, setLicenseSearchModal] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeFormType, setActiveFormType] = useState<'form-O' | 'form-F' | null>(null);
  const storage = application?.formData?.storageAddress || [];
  const formData = isLegacy ?
    (application.formData as any) : application.formData;
  const formODetails = formData?.formODetails || ([] as FormODetails[]);
  const formFDetails = formData?.formFDetails || ([] as FormFDetails[]);
  const importedProducts = formData?.importedProducts || ([] as ImportedProducts[]);
  const formA2Details = formData?.formA2Details || ([] as FormA2Details[]);
  const defaultValues: Partial<FertilizersWholesaleFormData> = {
    formODetails:
      formODetails.length > 0
        ? formODetails.map((formODetail: FormODetails) => ({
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
        ? formFDetails.map((item: FormFDetails) => ({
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
    fertilizerType: formData?.fertilizerType || [],
  };

  // console.log('DEFAULT VALUES SET:', JSON.stringify(defaultValues.formFDetails, null, 2));

  // Dynamic categories and grades (web parity)
  const { findAllFertilizersCategories, getGradesBySubCategoryId } = useFertilizers();
  const [formFSubcategoryOptions, setFormFSubcategoryOptions] = useState<{ label: string; value: string }[]>([]);
  const [importedSubcategoryOptions, setImportedSubcategoryOptions] = useState<{ label: string; value: string; subcategoryId: string }[]>([]);
  const [formFGradesBySubId, setFormFGradesBySubId] = useState<Record<string, { label: string; value: string }[]>>({});

  const formFSchema = z.object({
    // fertilizerA2Type: nameValidation('Fertilizer A2 Type'),
    licensenumber: z.string().min(1, 'License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormF: z.array(DocumentSchemaMobile).nonempty('Qualification certificate required'),
    productDetails: z.array(
      z.object({
        category: z.string().min(1, 'Category is required'),
        gradeAndComposition: z.array(z.string()).nonempty('Grade and Composition is required'),
      }),
    ),
  });

  const formOSchema = z.object({
    formOIssuerLicenseNumber: z.string().min(1, 'License number is required'),
    dateOfIssue: dateValidation('date Of Issue'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadFormO: z.array(DocumentSchemaMobile).nonempty('Form O Certificate required'),
  });

  const formA2Schema = z.object({
    firmName: nameValidation('Firm name'),
    selectState: z.string().min(1, 'State is required'),
    formA2License: z.string().min(1, 'License number is required'),
    dateOfIssuance: dateValidation('date Of Issuance'),
    dateOfValidity: dateValidation('date Of Validity'),
    uploadNotarizedFormA2: z.array(DocumentSchemaMobile).nonempty('Notarized Form A2 required'),
  });

  // 1) describe the shape of each FertilizerGrade item
  const FertilizerGradeSchema = z.object({
    grade: z.string().min(1, 'Fertilizer Level is required'),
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
    chooseFertilizerCategory: z.string().min(1, 'Fertilizer category is required'),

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


  // 📌 2) Include fertilizerType in your zod‑validation schema
  const getValidationSchema = (selectedTypes: FertilizerA2Type[] = []) => {
    const base = z.object({
      fertilizerType: z.array(z.string()).nonempty('Please select at least one fertilizer type'),
      // fertilizerType: z.any().optional()
    });
    const dynamic: Record<string, any> = {};
    if (selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) dynamic.formFDetails = z.array(formFSchema).nonempty('At least one Form F is required');
    else dynamic.formFDetails = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) dynamic.formODetails = z.array(formOSchema).nonempty('At least one Form O is required');
    else dynamic.formODetails = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) dynamic.formA2Details = z.array(formA2Schema).nonempty('At least one Form A2 is required');
    else dynamic.formA2Details = z.array(z.any()).optional();

    if (selectedTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) dynamic.importedProducts = z.array(importedProductsSchema).optional();
    else dynamic.importedProducts = z.array(z.any()).optional();

    return base.extend(dynamic);
  };

  const indianStatesOptions = otherStates.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  const dynamicResolver: Resolver<Partial<FertilizersWholesaleFormData>> = (
    values,
    context,
    options,
  ) => {
    const schema = getValidationSchema(values.fertilizerType ?? []);
    return zodResolver(schema)(values, context, options);
  };

  const methods = useForm<Partial<FertilizersWholesaleFormData>>({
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
    formState: { errors, isValid, isSubmitting },
    handleSubmit,
    trigger,
  } = methods;

  //  const {
  //   control,
  //   handleSubmit,
  //   getValues,
  //   formState: { errors, isSubmitting, isValid },
  //   setValue,
  //   watch,
  //   trigger,
  // } = useForm({
  //   resolver: zodResolver(getValidationSchema(values.fertilizerType ?? [])),
  //   mode: 'all',
  //   defaultValues,
  // });

  const selectedTypes: FertilizerA2Type[] = watch('fertilizerType') ?? [];

  const onCheckboxChange = (optValue: FertilizerA2Type, checked: boolean) => {
    const newTypes: FertilizerA2Type[] = checked
      ? [...selectedTypes, optValue]
      : selectedTypes.filter((v) => v !== optValue);
    setValue('fertilizerType', newTypes, { shouldValidate: true });
  };

  useEffect(() => {
    const subscription = watch(() => {
      trigger();  // re-run validation whenever any watched field changes
    });
    return () => subscription.unsubscribe();
  }, [watch, trigger]);

  // Fetch categories/subcategories (without grades - fetch on demand)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Fetch categories and subcategories only
        const categories = await findAllFertilizersCategories(false);
        if (!mounted) return;
        const subcats = (categories || []).flatMap((c: any) => c?.subcategories || []);

        // Create imported product options without grades (fetch on demand)
        const allImportedOptions = subcats.map((s: any) => ({
          label: s.name as string,
          value: s.name as string,  // Store name as value (web parity)
          subcategoryId: s.id as string  // Store ID for grade fetching
        }));
        setImportedSubcategoryOptions(allImportedOptions);

        // Form F options (keep existing logic for now)
        const allowedNames = new Set(['NPK granulated mixture fertiliser', 'AP mixtures of micronutrients']);
        const formFSubs = subcats.filter((s: any) => allowedNames.has(String(s.name)));
        const formFOpts = formFSubs.map((s: any) => ({ label: String(s.name), value: String(s.id) }));
        setFormFSubcategoryOptions(formFOpts);

        // Preload Form F grades (only for allowed subcategories)
        const gradeEntries = await Promise.all(
          formFSubs.map(async (s: any) => {
            const grades = await getGradesBySubCategoryId(String(s.id));
            return [String(s.id), (grades || []).map((g: any) => ({ label: String(g.label), value: String(g.label) }))] as const;
          })
        );
        const gradeMap: Record<string, { label: string; value: string }[]> = {};
        gradeEntries.forEach(([id, items]) => { gradeMap[id] = items; });
        if (mounted) setFormFGradesBySubId(gradeMap);
      } catch (e) {
        // silent fail -> empty options
      }
    })();
    return () => { mounted = false; };
  }, [findAllFertilizersCategories, getGradesBySubCategoryId]);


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

  const { reset } = methods;

  useEffect(() => {
    // whenever application.formData changes, re‑initialize the form
    reset({
      ...defaultValues,
      importedProducts: Array.isArray(formData?.importedProducts)
        ? formData?.importedProducts
        : ([] as ImportedProducts[])
    });
  }, [application.formData, reset]);

  // useEffect(() => {
  //   // whenever application.formData changes, re‑initialize the form
  //   reset({
  //     ...defaultValues,
  //     formA2Details: application.formData?.formA2Details,
  //   });
  // }, [application.formData, reset]);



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

  const next = async (data: Partial<FertilizersWholesaleFormData>) => {
    nextStep(data as FertilizersWholesaleFormData);
  };

  const renderFormO = () => {
    const handleDocumentUploado = async (file: Upload, index: number) => {
      // console.log('file', application?.id);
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

          // console.log('newDocs', newDocs);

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
              ...(application.formData as FertilizersWholesaleFormData)?.formODetails?.[index]?.uploadFormO,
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
          const newDocs = res['Upload Notarized Form A2'].map(({ name, id, url, base64Url }) => ({
            name: name || 'Document',
            id: id || Date.now().toString(),
            url: url || `data:application/pdf;base64,${base64Url}`,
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
              ...(application.formData as FertilizersWholesaleFormData)?.formA2Details?.[index]?.uploadNotarizedFormA2,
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
            const newDocs = res['Upload Form F'].map(({ name, id, url, base64Url }) => ({
              name: name || 'Document',
              id: id || Date.now().toString(),
              url: url || `data:application/pdf;base64,${base64Url}`,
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
                ...(application.formData as FertilizersWholesaleFormData)?.formFDetails?.[index]?.uploadFormF,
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
          const gradeAndCompositionOptions = selectedCategory
            ? (formFGradesBySubId[selectedCategory] || [])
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
                data={formFSubcategoryOptions}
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
      const openLicenseModal = (index: number, formType: 'form-F' | 'form-O') => {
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
                name={`formFDetails.${index}.licensenumber`}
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

  const handlePrevious = () => {
    prevStep();
  };

  // // 1) Turn the API shape into a real array + parse your dates:
  // function normalizeA2Details(raw: any): FormA2Details[] {
  //   if (Array.isArray(raw)) return raw;
  //   // if it's an object keyed by "0", "1", etc.
  //   return Object.keys(raw)
  //     .sort((a, b) => Number(a) - Number(b)) // ensure correct order
  //     .map((idx) => {
  //       const d = raw[idx];
  //       return {
  //         ...d,
  //         dateOfIssuance: d.dateOfIssuance ? new Date(d.dateOfIssuance) : undefined,
  //         dateOfValidity: d.dateOfValidity ? new Date(d.dateOfValidity) : undefined,
  //         // uploadNotarizedFormA2 should already be an array
  //       };
  //     });
  // }

  // 2) Whenever your application comes back from the server:
  // useEffect(() => {
  //   const rawA2 = application?.formData?.formA2Details;
  //   if (rawA2) {
  //     const arr = normalizeA2Details(rawA2);
  //     reset({
  //       // keep everything else
  //       ...methods.getValues(),
  //       formA2Details: arr,
  //     });
  //   }
  // }, [application?.formData?.formA2Details, reset]);
  const getAvailiableCategories = (index: number) => {
    const watched = watch(`importedProducts`) ?? [];
    const allProducts = Array.isArray(watched) ? watched : [];
    const selected = allProducts[index]?.importCategory?.chooseFertilizerCategory;
    const used = allProducts.map((p, i) => i !== index && p?.importCategory?.chooseFertilizerCategory).filter(Boolean);
    return importedSubcategoryOptions.filter(
      (option) => !used.includes(option.value) || option.value === selected
    );
  }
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
          checked={(watch('fertilizerType') || []).includes(opt.value)}
          onChange={(checked) => onCheckboxChange(opt.value, checked)}
        />
      ))}
      {errors.fertilizerType && (
        <Text style={style.errorText}>
          {errors.fertilizerType.message}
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
                      basePath={`importedProducts.${index}`}                // ← and your basePath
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
      {Array.isArray(selectedTypes) &&
        selectedTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) && (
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
          rightIcon='chevron-forward'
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
