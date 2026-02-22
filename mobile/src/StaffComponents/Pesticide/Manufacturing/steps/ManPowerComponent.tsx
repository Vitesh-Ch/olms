import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../../../theme/core';
import InspectionRadioComponent from '../../../../shared/components/InspectionRadioComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface ManPowerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
}

const ManPowerComponent = <T extends FieldValues>({ control, name }: ManPowerProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.headerText}>
          The minimum infrastructure with respect to manpower shall be as under
        </Text>
        <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.colors.olms_primary_dark_cyan}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Production Manager</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.productionManager.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.productionManager.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Supervisor</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.supervisor.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.supervisor.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Instrument and process control personnel</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.instrumentAndProcessControl.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.instrumentAndProcessControl.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Maintenance Personnel (Plant and utilities)</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.maintenance.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.maintenance.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Store Keeper (Raw material and finished products)</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.storeKeeper.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.storeKeeper.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Quality Control Chemist</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.qualityControlChemist.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.qualityControlChemist.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />

          <Text style={styles.sectionTitle}>Security personnel</Text>
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.securityPersonnel.technicalPlant` as Path<T>} 
            title="For Technical plant" 
            trueLabel="R" 
            falseLabel="NR" 
          />
          <InspectionRadioComponent 
            control={control} 
            name={`${name}.securityPersonnel.formulationPlant` as Path<T>} 
            title="For formulation plant" 
            trueLabel="R" 
            falseLabel="NR" 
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
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginTop: 16,
    marginBottom: 8,
  },
});

export default ManPowerComponent;
