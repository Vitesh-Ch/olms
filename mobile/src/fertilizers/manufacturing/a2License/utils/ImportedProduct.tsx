import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Control, FieldErrors, get, UseFormGetValues, UseFormSetValue, UseFormWatch, useWatch } from 'react-hook-form';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { FertilizerGrade, FertilizersManufacturingA2LicenseFormData } from '../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { importGradeAndCompositionType } from '../../../../../shared/utilities/enum/a2LicenseEnums';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { useFertilizers } from '../../../../composable/fertilizers';

interface ImportedProductsProps {
  basePath: `importedProducts.${number}`;
  importedCategoryOptions: DropdownItemProps[];
  style?: any;
  getValues: UseFormGetValues<Partial<FertilizersManufacturingA2LicenseFormData>>;
  control: Control<Partial<FertilizersManufacturingA2LicenseFormData>>;
  setValue: UseFormSetValue<Partial<FertilizersManufacturingA2LicenseFormData>>;
  watch: UseFormWatch<Partial<FertilizersManufacturingA2LicenseFormData>>;
  errors: FieldErrors<Partial<FertilizersManufacturingA2LicenseFormData>>;
  handleDocumentUpload: (field: any, file: any) => void;
  handleRemoveFile: (fileName: string, fieldPath: any) => void;
}

type DropdownItemProps = {
  label: string;
  value: string;
  enum?: Record<string, string>;
};

const ImportedProducts: React.FC<ImportedProductsProps> = ({
  basePath,
  getValues,
  importedCategoryOptions,
  style,
  control,
  setValue,
  watch,
  errors,
  handleDocumentUpload,
  handleRemoveFile,
}) => {
  const categoryPath = `${basePath}.importCategory.chooseFertilizerCategory` as const;
  const gradesPath = `${basePath}.importCategory.gradeTypes` as const;
  const fertilizerGradesPath = `${basePath}.importCategory.fertilizerGrade` as const;
  const selectedCategory = useWatch({ control, name: categoryPath });
  const selectedGradeTypes = useWatch({ control, name: gradesPath, defaultValue: [] });
  const fertilizerGrades = useWatch({ control, name: fertilizerGradesPath, defaultValue: [] });

  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({});
  const [gradeOptions, setGradeOptions] = useState<DropdownItemProps[]>([]);
  const { getGradesBySubCategoryId } = useFertilizers();

  // Fetch grades on category selection
  useEffect(() => {
    const fetchGrades = async () => {
      if (!selectedCategory) {
        setGradeOptions([]);
        return;
      }
      try {
        const grades = await getGradesBySubCategoryId(String(selectedCategory));
        const opts: DropdownItemProps[] = (grades || []).map((g: Partial<{ id: string; key: string; label: string }>) => ({
          label: String(g.label ?? ''),
          value: String((g as any).key ?? g.id ?? ''),
        })).filter(o => o.value);
        setGradeOptions(opts);
      } catch (e) {
        setGradeOptions([]);
      }
    };
    fetchGrades();
  }, [selectedCategory, getGradesBySubCategoryId]);

  const gradeTypeOptionsWithAll: DropdownItemProps[] = gradeOptions.length > 0
    ? [{ value: 'All', label: 'All' }, ...gradeOptions]
    : [];

  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      return;
    }
    const currentGrades = getValues(fertilizerGradesPath) || [];
    if (selectedGradeTypes && selectedGradeTypes.length > 0) {
      const newGrades = selectedGradeTypes
        .filter(
          (gradeType: string) =>
            !currentGrades.some((grade: FertilizerGrade) => String(grade.grade) === gradeType),
        )
        .map((gradeType: string) => ({
          grade: gradeType  as importGradeAndCompositionType,
          uploadBillOfLading: [],
          uploadCertificateOfOrigin: [],
          uploadCommercialInvoice: [],
          uploadAnalyticalReportFromRFQCL: [],
        }));

      const updatedGrades = currentGrades
        .filter((grade: FertilizerGrade) => selectedGradeTypes.includes(String(grade.grade)))
        .concat(newGrades);
      if (JSON.stringify(updatedGrades) !== JSON.stringify(currentGrades)) {
        setValue(`${basePath}.importCategory.fertilizerGrade`, updatedGrades);
      }
    }
  }, [selectedGradeTypes, setValue]);

  useEffect(() => {
    const initialState: Record<string, boolean> = {};
    fertilizerGrades.forEach((g) => {
      initialState[g.grade] = true;
    });
    setOpenGrades(initialState);
  }, [fertilizerGrades]);

  const toggleGrade = (grade: string) => {
    setOpenGrades((prev) => ({
      ...prev,
      [grade]: !prev[grade],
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
      <OLMSSelectField
        control={control}
        name={categoryPath}
        label="Choose Fertilizer Category"
        data={importedCategoryOptions}
        errorMessage={get(errors, `${basePath}.importCategory.chooseFertilizerCategory`)?.message}
      />

      {selectedCategory && (
        <OLMSMultiSelectField
          control={control}
          name={gradesPath}
          label="Select Grade Types"
          data={gradeTypeOptionsWithAll}
          errorMessage={get(errors, `${basePath}.importCategory.gradeTypes`)?.message}
        />
      )}

      {fertilizerGrades.map((grade: FertilizerGrade, index: number) => {
        const gradeLabel = gradeOptions.find(o => o.value === String(grade.grade))?.label || String(grade.grade);
        return (
          <View key={grade.grade}
            style={style.importSection}
          >
            <View style={style.importTopHeaderInside}>
              <Text style={style.fieldsImportHeader}>{gradeLabel}</Text>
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
