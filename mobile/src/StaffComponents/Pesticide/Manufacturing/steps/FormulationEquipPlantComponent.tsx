import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../../../theme/core';
import InspectionRadioComponent from '../../../../shared/components/InspectionRadioComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface FormulationEquipPlantProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
}

const FormulationEquipPlantComponent = <T extends FieldValues>({ control, name }: FormulationEquipPlantProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.headerText}>Formulation plant</Text>
        <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.colors.olms_primary_dark_cyan}
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Feeding channel / Chute</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.feedingChannelChute.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.feedingChannelChute.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.feedingChannelChute.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Jaw Crusher</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.jawCrusher.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.jawCrusher.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.jawCrusher.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Raw material feed tank</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.rawMaterialFeedTank.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.rawMaterialFeedTank.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.rawMaterialFeedTank.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pulveriser</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.pulveriser.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.pulveriser.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.pulveriser.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Blender</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.blender.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.blender.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.blender.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Siever</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.siever.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.siever.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.siever.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bag Filter</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.bagFilter.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.bagFilter.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.bagFilter.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Homogenizer</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.homogenizer.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.homogenizer.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.homogenizer.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ball mill</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.ballMill.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.ballMill.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.ballMill.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Weighing machine / platform balance</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.weighingMachinePlatformBalance.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.weighingMachinePlatformBalance.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.weighingMachinePlatformBalance.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vessel with stirrer</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.vesselWithStirrer.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.vesselWithStirrer.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.vesselWithStirrer.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Drier</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.drier.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.drier.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.drier.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cooling machine</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.coolingMachine.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.coolingMachine.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.coolingMachine.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sprayer</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.sprayer.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.sprayer.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.sprayer.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Water tank for liquid</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.waterTankForLiquid.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.waterTankForLiquid.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.waterTankForLiquid.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Filter</Text>
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.filter.solid` as Path<T>} 
              title="Solid, DP, WG, SP, etc" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.filter.wgOrG` as Path<T>} 
              title="WG/G" 
              trueLabel="R" 
              falseLabel="NR" 
            />
            <InspectionRadioComponent 
              control={control} 
              name={`${name}.formulationPlant.filter.liquid` as Path<T>} 
              title="Liquid (EC, EW, SL)" 
              trueLabel="R" 
              falseLabel="NR" 
            />
          </View>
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
    borderTopColor: theme.colors.olms_light_gray_3,
  },
  section: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
});

export default FormulationEquipPlantComponent;
