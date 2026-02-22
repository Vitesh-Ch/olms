import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, useController } from 'react-hook-form';
import { theme } from '../../../../theme/core';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';

interface MinimumInfrastructureProps {
  control: Control<any>;
  infrastructureName: string;
  equipName: string;
  packagingName: string;
}

const MinimumInfrastructure: React.FC<MinimumInfrastructureProps> = ({
  control,
  infrastructureName,
  equipName,
  packagingName,
}) => {
  const [expandedSections, setExpandedSections] = useState({
    infrastructure: false,
    qualityControl: false,
    packaging: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <View style={styles.container}>
      {/* Minimum Infrastructure Section */}
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection('infrastructure')}
        >
          <Text style={styles.sectionTitle}>
            Minimum infrastructure with respect to machinery & equipment
          </Text>
          <Text style={styles.expandIcon}>
            {expandedSections.infrastructure ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>
        
        {expandedSections.infrastructure && (
          <View style={styles.sectionContent}>
            <OLMSRadioGroup
              label="Feeding channel / Chute"
              name={`${infrastructureName}.feedingChannelChute`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Jaw Crusher"
              name={`${infrastructureName}.jawCrusher`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Raw material feed tank"
              name={`${infrastructureName}.rawMaterialFeedTank`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Pulveriser"
              name={`${infrastructureName}.pulveriser`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Blender"
              name={`${infrastructureName}.blender`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Siever"
              name={`${infrastructureName}.siever`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Bag Filter"
              name={`${infrastructureName}.bagFilter`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Homogenizer"
              name={`${infrastructureName}.homogenizer`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Ball mill"
              name={`${infrastructureName}.ballMill`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Weighing machine / platform balance"
              name={`${infrastructureName}.weighingMachinePlatformBalance`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Vessel with stirrer"
              name={`${infrastructureName}.vesselWithStirrer`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Drier"
              name={`${infrastructureName}.drier`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Cooling machine"
              name={`${infrastructureName}.coolingMachine`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Sprayer"
              name={`${infrastructureName}.sprayer`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Water tank for liquid"
              name={`${infrastructureName}.waterTankForLiquid`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Filter"
              name={`${infrastructureName}.filter`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
          </View>
        )}
      </View>

      {/* Quality Control Equipment Section */}
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection('qualityControl')}
        >
          <Text style={styles.sectionTitle}>
            Equipment for quality control laboratory
          </Text>
          <Text style={styles.expandIcon}>
            {expandedSections.qualityControl ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>
        
        {expandedSections.qualityControl && (
          <View style={styles.sectionContent}>
            <OLMSRadioGroup
              label="Analytical weighing balance"
              name={`${equipName}.weighingBalance`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Hot air oven"
              name={`${equipName}.oven`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Refrigerator"
              name={`${equipName}.refrigerator`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="pH meter"
              name={`${equipName}.phMeter`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Spectro photometer / Colourimeter"
              name={`${equipName}.spcMeter`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="GLC / HPLC depending on the products analytical process as in the specification"
              name={`${equipName}.ghAnalyzer`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Standard glassware, chemical and general requirements for laboratory"
              name={`${equipName}.labSGCR`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Pesticide Repository"
              name={`${equipName}.pestiRepo`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Specification / BIS standard of the product to be manufactured / formulated"
              name={`${equipName}.bismForm`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Sieve shaker"
              name={`${equipName}.sieveshaker`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Fume Hood"
              name={`${equipName}.fumeHood`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Distilled water still"
              name={`${equipName}.distilPure`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Flash point apparatus"
              name={`${equipName}.fpApparatus`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Melting Point Apparatus"
              name={`${equipName}.mpApparatus`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
          </View>
        )}
      </View>

      {/* Packaging Plant and Equipment Section */}
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection('packaging')}
        >
          <Text style={styles.sectionTitle}>
            Packaging plant and equipment
          </Text>
          <Text style={styles.expandIcon}>
            {expandedSections.packaging ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>
        
        {expandedSections.packaging && (
          <View style={styles.sectionContent}>
            <OLMSRadioGroup
              label="Packaging machinery"
              name={`${packagingName}.pMachinery`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Filling machine (Automatic / Semi Automatic)"
              name={`${packagingName}.fMachine`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Weighing machine"
              name={`${packagingName}.wMachine`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Bagging machine"
              name={`${packagingName}.bMachine`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Sealing machine"
              name={`${packagingName}.sMachine`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
            <OLMSRadioGroup
              label="Labeling equipment"
              name={`${packagingName}.lEquipment`}
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  sectionContainer: {
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_primary_white,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme.colors.olms_primary_white,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    flex: 1,
  },
  expandIcon: {
    fontSize: 16,
    color: theme.colors.olms_primary_dark_cyan,
    marginLeft: 8,
  },
  sectionContent: {
    padding: 12,
    backgroundColor: theme.colors.olms_light_white,
  },
});

export default MinimumInfrastructure;
