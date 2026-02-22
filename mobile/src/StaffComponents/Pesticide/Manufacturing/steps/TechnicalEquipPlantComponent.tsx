import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../../../theme/core';
import InspectionRadioComponent from '../../../../shared/components/InspectionRadioComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface TechnicalEquipPlantProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
}

const TechnicalEquipPlantComponent = <T extends FieldValues>({ control, name }: TechnicalEquipPlantProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.headerText}>Technical plant</Text>
        <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.colors.olms_primary_dark_cyan}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.controlConsole` as Path<T>} 
            title="Control console" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.feedTankForRawMaterial` as Path<T>} 
            title="Feed tank for raw material" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.reactors` as Path<T>} 
            title="Reactors" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.distillationTowers` as Path<T>} 
            title="Distillation towers" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.evaporators` as Path<T>} 
            title="Evaporators" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.condenserBoilerPlantSystem` as Path<T>} 
            title="Condenser / heat exchanger / boiler/ extinguisher plant / chilling system / steam plant" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.crystallizer` as Path<T>} 
            title="Crystallizer" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.centrifuge` as Path<T>} 
            title="Centrifuge" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.drier` as Path<T>} 
            title="Drier" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.phaseSeparator` as Path<T>} 
            title="Phase separator" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.extractor` as Path<T>} 
            title="Extractor" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.storageTank` as Path<T>} 
            title="Storage tank" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.processWaterTank` as Path<T>} 
            title="Process water tank" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.pipelinesWithColourCode` as Path<T>} 
            title="Pipelines with conventional colour code" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.technicalPlant.gasPlant` as Path<T>} 
            title="Gas plant" 
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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

export default TechnicalEquipPlantComponent;
