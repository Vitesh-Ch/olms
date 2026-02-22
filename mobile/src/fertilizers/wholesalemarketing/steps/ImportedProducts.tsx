import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Control, FieldErrors, get, useFormContext, UseFormGetValues, UseFormSetValue, UseFormWatch, useWatch } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FertilizerGrade } from '../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { importGradeAndCompositionType } from '../../../../shared/utilities/enum/a2LicenseEnums';
import { useFertilizers } from '../../../composable/fertilizers';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { FertilizersWholesaleFormData } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';

interface ImportedProductsProps {
  basePath: `importedProducts.${number}`;
  fertilizerTypeOptions: DropdownItemProps[];
  getValues: UseFormGetValues<Partial<FertilizersWholesaleFormData>>;
  style?: any;
  control: Control<Partial<FertilizersWholesaleFormData>>;
  setValue: UseFormSetValue<Partial<FertilizersWholesaleFormData>>;
  watch: UseFormWatch<Partial<FertilizersWholesaleFormData>>;
  errors: FieldErrors<Partial<FertilizersWholesaleFormData>>;
  handleDocumentUpload: (field: any, file: any) => void;
  handleRemoveFile: (fileName: string, fieldPath: any) => void;
}
type DropdownItemProps = {
  label: string;
  value: string;
  subcategoryId?: string;
};

const ImportedProducts: React.FC<ImportedProductsProps> = ({
  basePath,
  getValues,
  fertilizerTypeOptions,
  style,
  control,
  setValue,
  watch,
  errors,
  handleDocumentUpload,
  handleRemoveFile,
}) => {


  const { getGradesBySubCategoryId } = useFertilizers();
  const categoryPath = `${basePath}.importCategory.chooseFertilizerCategory` as const;
  const gradesPath = `${basePath}.importCategory.gradeTypes` as const;
  const fertilizerGradesPath = `${basePath}.importCategory.fertilizerGrade` as const;
  const selectedCategory = useWatch({ control, name: categoryPath });
  const selectedGradeTypes = useWatch({ control, name: gradesPath, defaultValue: [] });
  const fertilizerGrades = useWatch({ control, name: fertilizerGradesPath, defaultValue: [] });

  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({});
  const [gradeOptions, setGradeOptions] = useState<{ value: string; label: string }[]>([]);

  // Fetch grades on demand when category is selected
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!selectedCategory) {
          if (mounted) setGradeOptions([]);
          return;
        }
        
        // Find the selected category data to get subcategoryId
        const selectedCategoryData = fertilizerTypeOptions.find(opt => opt.value === selectedCategory);
        if (!selectedCategoryData?.subcategoryId) {
          if (mounted) setGradeOptions([]);
          return;
        }
        
        // Fetch grades for the selected subcategory
        const grades = await getGradesBySubCategoryId(selectedCategoryData.subcategoryId);
        const options = (grades || []).map((g: any) => ({ 
          value: String(g.key || g.id), 
          label: String(g.label || g.name) 
        }));
        if (mounted) setGradeOptions(options);
      } catch (e) {
        if (mounted) setGradeOptions([]);
      }
    })();
    return () => { mounted = false; };
  }, [selectedCategory, fertilizerTypeOptions, getGradesBySubCategoryId]);

  const gradeTypeOptionsWithAll = gradeOptions.length > 0
    ? [{ value: 'All', label: 'ALL' }, ...gradeOptions]
    : [];

  const hasInitialized = useRef(false);
  const previousCategory = useRef(selectedCategory);

  useEffect(() => {
    if (!hasInitialized.current) {
      console.log('initial.')
      hasInitialized.current = true;
      previousCategory.current = selectedCategory; //initialize
      return;
    }
    console.log('removed')
    if (previousCategory.current !== selectedCategory) {
      console.log('second.')
      setValue(gradesPath, []);
      setValue(fertilizerGradesPath, []);
      setOpenGrades({});
    }
    previousCategory.current = selectedCategory;
  }, [selectedCategory, setValue, gradesPath, fertilizerGradesPath])

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      return;
    }
    const currentGrades = getValues(fertilizerGradesPath) || [];
    if (selectedGradeTypes && selectedGradeTypes.length > 0) {
      console.log('got in')


      const newGrades = selectedGradeTypes
        .filter(
          (gradeType: any) =>
            !currentGrades.some((grade: FertilizerGrade) => grade.grade === gradeType),
        )
        .map((gradeType: string) => ({
          grade: gradeType  as importGradeAndCompositionType,
          uploadBillOfLading: [],
          uploadCertificateOfOrigin: [],
          uploadCommercialInvoice: [],
          uploadAnalyticalReportFromRFQCL: [],
        }));

      const updatedGrades = currentGrades
        .filter((grade: FertilizerGrade) => selectedGradeTypes.includes(grade.grade))
        .concat(newGrades);
      if (JSON.stringify(updatedGrades) !== JSON.stringify(currentGrades)) {
        setValue(`${basePath}.importCategory.fertilizerGrade`, updatedGrades);
      }
    } else {
      if (currentGrades.length > 0 && selectedGradeTypes?.length === 0) {
        console.log('get in')
        setValue(fertilizerGradesPath, []);
      }
    }
  }, [selectedGradeTypes, setValue]);

  const toggleGrade = (gradeKey: string) => {
    setOpenGrades(prev => ({
      ...prev,
      [gradeKey]: !prev[gradeKey]
    }));
  };



  return (
    <View>
      <OLMSInputField
        control={control}
        name={`${basePath}.importCategory.firmName`}
        label="Firm Name"
        errorMessage={get(errors, `${basePath}.importCategory.firmName.message`)}
      />
      {/* Category Selection */}
      <OLMSSelectField
        control={control}
        name={`${basePath}.importCategory.chooseFertilizerCategory`}
        label="Choose Fertilizer Category"
        data={fertilizerTypeOptions}
        errorMessage={get(errors, `${basePath}.importCategory.chooseFertilizerCategory.message`)}
      />

      {/* Grade Types Selection (only shown when category is selected) */}
      {selectedCategory && (
        <OLMSMultiSelectField
          control={control}
          name={gradesPath}
          label="Select Grade Types"
          data={gradeTypeOptionsWithAll}
          errorMessage={get(errors, `${basePath}.importCategory.gradeTypes`)?.message}
        />
      )}

      {/* Document Upload Sections for each selected grade */}
      {fertilizerGrades.map((grade: FertilizerGrade, index: number) => {
        // Find the grade name from the current grade options
        const gradeName = gradeOptions.find((g: any) => g.value === grade.grade)?.label || grade.grade;
        
        return (
          <View key={grade.grade}
            style={style.importSection}
          >

            <View style={style.importTopHeaderInside}>
              <Text style={style.fieldsImportHeader}>{gradeName}</Text>
              <TouchableOpacity onPress={() => toggleGrade(grade.grade)}>
                <MaterialCommunityIcons
                  name={openGrades[grade.grade] ? 'chevron-up' : 'chevron-down'}
                  size={20}
                />
              </TouchableOpacity>
            </View>
            {openGrades[grade.grade] && (
              <View>
                <OLMSFileUploadItem
                  control={control}
                  name={`${basePath}.importCategory.fertilizerGrade.${index}.uploadBillOfLading`}
                  label="uploadBillOfLading"
                  text="Upload a copy of Bill of Lading"
                  handleSelectFile={(Upload) =>
                    handleDocumentUpload(
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadBillOfLading`,
                      Upload,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemoveFile(
                      name,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadBillOfLading`,
                    )
                  }
                  errorMessage={
                    get(
                      errors,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadBillOfLading.message`
                    )
                  }
                />

                <OLMSFileUploadItem
                  control={control}
                  name={`${basePath}.importCategory.fertilizerGrade.${index}.uploadCertificateOfOrigin`}
                  label="uploadCertificateOfOrigin"
                  text="Upload a copy of Certificate of Origin"
                  handleSelectFile={(file) =>
                    handleDocumentUpload(
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCertificateOfOrigin`,
                      file,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemoveFile(
                      name,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCertificateOfOrigin`,
                    )
                  }
                  errorMessage={
                    get(
                      errors,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCertificateOfOrigin.message`
                    )
                  }
                />

                <OLMSFileUploadItem
                  control={control}
                  name={`${basePath}.importCategory.fertilizerGrade.${index}.uploadCommercialInvoice`}
                  label="uploadCommercialInvoice"
                  text="Upload a copy of Commercial Invoice"
                  handleSelectFile={(file) =>
                    handleDocumentUpload(
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCommercialInvoice`,
                      file,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemoveFile(
                      name,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCommercialInvoice`,
                    )
                  }
                  errorMessage={
                    get(
                      errors,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadCommercialInvoice.message`
                    )

                  }
                />

                <OLMSFileUploadItem
                  control={control}
                  name={`${basePath}.importCategory.fertilizerGrade.${index}.uploadAnalyticalReportFromRFQCL`}
                  label="uploadAnalyticalReportFromRFQCL"
                  text="Upload a copy of Analytical Report from Regional Fertilizer Quality Control Lab"
                  handleSelectFile={(file) =>
                    handleDocumentUpload(
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadAnalyticalReportFromRFQCL`,
                      file,
                    )
                  }
                  handleRemoveFile={(name) =>
                    handleRemoveFile(
                      name,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadAnalyticalReportFromRFQCL`,
                    )
                  }
                  errorMessage={
                    get(
                      errors,
                      `${basePath}.importCategory.fertilizerGrade.${index}.uploadAnalyticalReportFromRFQCL.message`
                    )
                  }
                />
              </View>
            )}
          </View>
        )
      })}

      {/* <View style={style.textContainer}>
        <View style={style.textView}>
          <Text style={style.fieldsCenterHeader}>Import & Export Certificate details</Text>
          <Text style={style.requiredIcon}>*</Text>
        </View>
      </View> */}

      {/* Certificate of Import */}
      <Text style={style.fieldsheader}>Import & Export Certificate details
        <Text style={style.requiredIcon}>*</Text>
      </Text>
      <OLMSDatePicker
        control={control}
        name={`${basePath}.certificateIssueDate`}
        label="Certificate Issued Date"
        errorMessage={get(errors, `${basePath}.certificateIssueDate.message`)}
        allowFutureDates={false}
      />
      <OLMSFileUploadItem
        control={control}
        name={`${basePath}.uploadCopyOfImportCertificate`}
        label="uploadCopyOfImportCertificate"
        text="Upload a copy of certificate of Import and export issued by GOI"
        handleSelectFile={(file) =>
          handleDocumentUpload(`${basePath}.uploadCopyOfImportCertificate`, file)
        }
        handleRemoveFile={(name) =>
          handleRemoveFile(name, `${basePath}.uploadCopyOfImportCertificate`)
        }
        errorMessage={get(errors, `${basePath}.uploadCopyOfImportCertificate.message`)}
      />
    </View>
  );
};
export default ImportedProducts;
