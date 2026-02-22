import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../../../theme/core';
import InspectionRadioComponent from '../../../../shared/components/InspectionRadioComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface QualityControlAndPackageProps<T extends FieldValues> {
  control: Control<T>;
  qualityControlName: Path<T>;
  packageName: Path<T>;
}

const QualityControlAndPackageComponent = <T extends FieldValues>({ 
  control, 
  qualityControlName, 
  packageName 
}: QualityControlAndPackageProps<T>) => {
  const [isQualityControlExpanded, setIsQualityControlExpanded] = useState(false);
  const [isPackageExpanded, setIsPackageExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Equipment for quality control laboratory</Text>
      
      <View style={styles.accordionContainer}>
        <TouchableOpacity
          style={styles.header}
          onPress={() => setIsQualityControlExpanded(!isQualityControlExpanded)}
          activeOpacity={0.7}
        >
          <Text style={styles.headerText}>Technical & Formulation plant</Text>
          <MaterialCommunityIcons
            name={isQualityControlExpanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={theme.colors.olms_primary_dark_cyan}
          />
        </TouchableOpacity>

        {isQualityControlExpanded && (
          <View style={styles.content}>
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.analyticalWeighingBalance` as Path<T>} 
              title="Analytical weighing balance" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.hotAirOven` as Path<T>} 
              title="Hot air over" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.refrigerator` as Path<T>} 
              title="Refrigerator" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.pHmeter` as Path<T>} 
              title="pH meter" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.spectroPhotometerOrColourimeter` as Path<T>} 
              title="Spectro photometer / Colourimeter" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.glcOrHplc` as Path<T>} 
              title="GLC / HPLC depending on the products analytical process as in the specification" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.standardGlasswareChemicalRequirements` as Path<T>} 
              title="Standard glassware, chemical and general requirements for laboratory" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.pesticideRepository` as Path<T>} 
              title="Pesticide Repository" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.specificationOrBISStandard` as Path<T>} 
              title="Specification / BIS standard of the product to be manufactured / formulated" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.sieveShaker` as Path<T>} 
              title="Sieve shaker" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.fumeHood` as Path<T>} 
              title="Fume Hood" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.distilledWaterStill` as Path<T>} 
              title="Distilled water still" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.flashPointApparatus` as Path<T>} 
              title="Flash point apparatus" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${qualityControlName}.meltingPointApparatus` as Path<T>} 
              title="Melting point apparaturs" 
            />
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Packaging plant and equipment</Text>
      
      <View style={styles.accordionContainer}>
        <TouchableOpacity
          style={styles.header}
          onPress={() => setIsPackageExpanded(!isPackageExpanded)}
          activeOpacity={0.7}
        >
          <Text style={styles.headerText}>Technical & Formulation plant</Text>
          <MaterialCommunityIcons
            name={isPackageExpanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={theme.colors.olms_primary_dark_cyan}
          />
        </TouchableOpacity>

        {isPackageExpanded && (
          <View style={styles.content}>
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.packagingMachinery` as Path<T>} 
              title="Packaging machinery" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.fillingMachineAutomaticOrSemiAutomatic` as Path<T>} 
              title="Filling machine (automatic / semi automatic)" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.weighingMachine` as Path<T>} 
              title="Weighing machine" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.baggingMachine` as Path<T>} 
              title="Bagging machine" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.sealingMachine` as Path<T>} 
              title="Sealing machine" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${packageName}.labellingEquipment` as Path<T>} 
              title="Labelling equipment" 
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginBottom: 12,
    marginTop: 16,
  },
  accordionContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark_cyan,
    borderRadius: 8,
    backgroundColor: theme.colors.olms_primary_white,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerText: {
    flex: 1,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
  },
  content: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.olms_light_gray,
  },
});

export default QualityControlAndPackageComponent;
