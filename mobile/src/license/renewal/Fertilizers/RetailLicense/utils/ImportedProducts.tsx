import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Control, FieldErrors, get, useFormContext, UseFormGetValues, UseFormSetValue, UseFormWatch, useWatch } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { NPKGranulatedMixtureFertilizerType, APMixtureMicroNutrientsType, AssamStateGrades, BiharMicronutrientGrades, ChhattisgarhMicronutrientGrades, UttarPradeshStateGrades, WestBengalStateGrades, TelanganaStateGrades, TamilNaduStateGrades, KarnatakaStateGrades, DelhiStateGrades, GujaratStateGrades, HaryanaStateGrades, HimachalPradeshStateGrades, JharkhandStateGrades, MadhyaPradeshStateGrades, MaharashtraStateGrades, OrissaStateGrades, PunjabStateGrades, RajasthanStateGrades } from '../../../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerGrade } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { ManufacturingA2RenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { WaterSolubleComplexFertilizersType, WaterSolubleMixtureFertilizersType, StraightNitrogenousFertilizersType, StraightPhosphorousFertilizersType, StraightPotassiumFertilizersType, StraightSulphurFertilizersType, FortifiedFertilizersType, BeneficialElementFertilizersType, LiquidFertilizersType, CustomizedFertilizersType, NonEdibleDeOiledCakesType, importGradeAndCompositionType, BioFertilizersType, BioStimulantsType, NanoFertilizersType, OrganicFertilizersType, ProvisionalFertilizersType } from '../../../../../../shared/utilities/enum/a2LicenseEnums';
import { ImportProductsCategory, FLicenseEnums, ManufacturingA2License } from '../../../../../../shared/utilities/enum/fertilizers';
import OLMSDatePicker from '../../../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../../../shared/components/OLMSFileUploadItem';
import OLMSMultiSelectField from '../../../../../shared/components/OLMSMultiSelectField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import { FertilizersRetailRenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';


interface ImportedProductsProps {
  basePath: `praposedData.importedProducts.${number}`;
  getValues: UseFormGetValues<Partial<FertilizersRetailRenewalFormData>>;
  fertilizerTypeOptions: DropdownItemProps[];
  style?: any;
  control: Control<Partial<FertilizersRetailRenewalFormData>>;
  setValue: UseFormSetValue<Partial<FertilizersRetailRenewalFormData>>;
  watch: UseFormWatch<Partial<FertilizersRetailRenewalFormData>>;
  errors: FieldErrors<Partial<FertilizersRetailRenewalFormData>>;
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
  fertilizerTypeOptions,
  style,
  control,
  setValue,
  watch,
  errors,
  handleDocumentUpload,
  handleRemoveFile,
}) => {


  function mapImportProductsCategory(
    category: ImportProductsCategory,
  ): { value: string; label: string }[] {
    switch (category) {
      // FLicenseEnums cases
      case FLicenseEnums.NPK_GRANULATED_MIXTURE:
        return Object.values(NPKGranulatedMixtureFertilizerType).map((value) => ({
          value,
          label: value,
        }));
      case FLicenseEnums.AP_MICRO_NUTRIENTS:
        return Object.values(APMixtureMicroNutrientsType).map((value) => ({
          value,
          label: value,
        }));
      case FLicenseEnums.OTHER_STATE_FORMULATIONS:
        return [
          ...Object.values(AssamStateGrades),
          ...Object.values(BiharMicronutrientGrades),
          ...Object.values(ChhattisgarhMicronutrientGrades),
          ...Object.values(BiharMicronutrientGrades),
          ...Object.values(BiharMicronutrientGrades),
          ...Object.values(BiharMicronutrientGrades),
          ...Object.values(UttarPradeshStateGrades),
          ...Object.values(WestBengalStateGrades),
          ...Object.values(TelanganaStateGrades),
          ...Object.values(TamilNaduStateGrades),
          ...Object.values(KarnatakaStateGrades),
          ...Object.values(DelhiStateGrades),
          ...Object.values(GujaratStateGrades),
          ...Object.values(HaryanaStateGrades),
          ...Object.values(HimachalPradeshStateGrades),
          ...Object.values(JharkhandStateGrades),
          ...Object.values(MadhyaPradeshStateGrades),
          ...Object.values(MaharashtraStateGrades),
          ...Object.values(OrissaStateGrades),
          ...Object.values(PunjabStateGrades),
          ...Object.values(RajasthanStateGrades),
        ].map((value) => ({
          value,
          label: value,
        }));

      // ManufacturingA2License cases
      case ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS:
        return Object.values(APMixtureMicroNutrientsType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS']:
        return Object.values(WaterSolubleComplexFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS']:
        return Object.values(WaterSolubleMixtureFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS:
        return Object.values(StraightNitrogenousFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS:
        return Object.values(StraightPhosphorousFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS:
        return Object.values(StraightPotassiumFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS:
        return Object.values(StraightSulphurFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.FORTIFIED_FERTILIZERS:
        return Object.values(FortifiedFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS:
        return Object.values(BeneficialElementFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.LIQUID_FERTILIZERS:
        return Object.values(LiquidFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.CUSTOMIZED_FERTILIZERS:
        return Object.values(CustomizedFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES:
        return Object.values(NonEdibleDeOiledCakesType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.BIO_FERTILIZERS:
        return Object.values(BioFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.ORGANIC_FERTILIZERS:
        return Object.values(OrganicFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.PROVISIONAL_FERTILIZERS:
        return Object.values(ProvisionalFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.BIO_STIMULANTS:
        return Object.values(BioStimulantsType).map((value) => ({
          value,
          label: value,
        }));
      case ManufacturingA2License.NANO_FERTILIZERS:
        return Object.values(NanoFertilizersType).map((value) => ({
          value,
          label: value,
        }));
      default:
        return [];
    }
  }

  const categoryPath = `${basePath}.importCategory.chooseFertilizerCategory` as const;
  const gradesPath = `${basePath}.importCategory.gradeTypes` as const;
  const fertilizerGradesPath = `${basePath}.importCategory.fertilizerGrade` as const;
  const selectedCategory = useWatch({ control, name: categoryPath });
  const selectedGradeTypes = useWatch({ control, name: gradesPath, defaultValue: [] });
  const fertilizerGrades = useWatch({ control, name: fertilizerGradesPath, defaultValue: [] });

  const [openGrades, setOpenGrades] = useState<Record<string, boolean>>({});

  // Get grade types based on selected category
  const gradeTypeOptions = selectedCategory ? mapImportProductsCategory(selectedCategory) : [];
  const gradeTypeOptionsWithAll = gradeTypeOptions.length > 0
    ? [{ value: 'ALL', label: 'All Grades' }, ...gradeTypeOptions]
    : [];

  const toggleGrade = (gradeKey: string) => {
    setOpenGrades(prev => ({
      ...prev,
      [gradeKey]: !prev[gradeKey]
    }));
  };

  // When category changes, reset grade types and fertilizer grades
  const hasInitialized = useRef(false);
  const previousCategory = useRef(selectedCategory);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      previousCategory.current = selectedCategory; //initialize
      return;
    }
    if (previousCategory.current !== selectedCategory) {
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

      const newGrades = selectedGradeTypes
        .filter(
          (gradeType: any) =>
            !currentGrades.some((grade: FertilizerGrade) => grade.grade === gradeType),
        )
        .map((gradeType: importGradeAndCompositionType) => ({
          grade: gradeType,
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
        setValue(fertilizerGradesPath, []);
      }
    }
  }, [selectedGradeTypes, setValue]);

  useEffect(() => {
    const initialState: Record<string, boolean> = {};
    fertilizerGrades.forEach((g) => {
      initialState[g.grade] = true; // default to open
    });
    setOpenGrades(initialState);
  }, [fertilizerGrades]);

  return (
    <View>
      {/* Category Selection */}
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
        data={fertilizerTypeOptions}
        errorMessage={get(errors, `${basePath}.importCategory.chooseFertilizerCategory`)?.message}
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
        return (
          <View key={grade.grade}
            style={style.importSection}
          >

            <View style={style.importTopHeaderInside}>
              <Text style={style.fieldsImportHeader}>{grade.grade}</Text>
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

      <View style={style.textContainer}>
        <View style={style.textView}>
          <Text style={style.fieldsCenterHeader}>Import & Export Certificate details</Text>
          <Text style={style.requiredIcon}>*</Text>
        </View>
      </View>

      {/* Certificate of Import ---> Not required repeated twice
      <Text style={style.fieldsheader}>Import & Export Certificate details
        <Text style={style.requiredIcon}>*</Text>
      </Text> */}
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