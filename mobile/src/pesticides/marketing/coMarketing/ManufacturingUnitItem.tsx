import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Control, FieldErrors, useFieldArray, useFormContext } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import Pesticides from '../../../../shared/locations/pesticidesData.json';
import BannedListPesticides from '../../../../shared/locations/bannedListPesticides.json';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';

export interface ManufacturingUnitItemProps {
    control: Control<any>;
    unitPath: string;
    errors: FieldErrors;
    isExpanded: boolean;
    toggleUnit: () => void;
    defaultPesticide: Partial<Pesticide>;
    requiresAgreement: boolean;
    confirmDeletePesticide: (message: string, callback: () => void) => void;
    onDeleteUnit?: () => void;
    canDelete: boolean;
    unitType: 'own' | 'other' | 'coMarketing';
    suffix?: string;
}

const ManufacturingUnitItem: React.FC<ManufacturingUnitItemProps> = ({
    control,
    unitPath,
    errors,
    isExpanded,
    toggleUnit,
    defaultPesticide,
    requiresAgreement,
    confirmDeletePesticide,
    onDeleteUnit,
    canDelete,
    unitType,
    suffix,
}) => {
      const stateData = [
    {
      label: 'DATE',
      value: 'date',
    },
    {
      label: 'PERMANENT',
      value: 'permanent',
    },
  ];

  const subCategoryData = useMemo(() => {
      return Pesticides.pesticides.map((item) => ({
        value: item.name,
        label: item.name,
      }));
    }, []);
    
    const { fields: pesticideFields, append, remove } = useFieldArray({
        control,
        name: `${unitPath}.pesticides`,
    });


    const { getValues, watch,setValue } = useFormContext();
    const unitIndex = Number(unitPath.split('.')[1]);

    const isLastPesticideValid = (
        unitType: 'own' | 'other' | 'coMarketing',
        index: number,
        requiresAgreement: boolean = false
    ): boolean => {
        const unitPathMap = {
            own: `ownManufactureUnitDetails.${index}.pesticides`,
            other: `otherManufactureUnitDetails.${index}.pesticides`,
            coMarketing: `coMarketingManufactureUnitDetails.${index}.pesticides`,
        };

        const pesticides = watch(unitPathMap[unitType]) || [];
        const lastPesticideIndex = pesticides.length - 1;

        if (lastPesticideIndex < 0) return false;

        const last = pesticides[lastPesticideIndex];

        const basicValid =
            Boolean(last?.name?.trim()) &&
            Boolean(last?.tradeName?.trim()) &&
            Boolean(last?.cibrcRegistrationNo?.trim());

        const agreementValid = requiresAgreement ? Boolean(last?.agreementPeriod?.trim()) : true;

        return basicValid && agreementValid;
    };

    return (
      <View style={styles.manufactureContainer}>
        {/* Header with unit name and toggle. Optionally, show a delete icon for the unit if onDeleteUnit is provided */}
        <View style={styles.headerContainer}>
          <TouchableOpacity style={{ flex: 1 }} onPress={toggleUnit}>
            <Text style={styles.cardHeader}>
              {`${getValues(`${unitPath}.firmName`) ?? ''} - ${getValues(`${unitPath}.licenseNo`)}${suffix ?? ''}`.trim()
                ? `${getValues(`${unitPath}.firmName`) ?? ''} - ${getValues(`${unitPath}.licenseNo`)}${suffix ?? ''}`
                : 'Unit'}
            </Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row' }}>
            <TouchableOpacity onPress={toggleUnit}>
              <MaterialCommunityIcons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={24}
                color={theme.colors.olms_primary_black}
              />
            </TouchableOpacity>
            {/* {onDeleteUnit && canDelete && (
                        <TouchableOpacity onPress={onDeleteUnit}>
                            <MaterialCommunityIcons
                                name="trash-can-outline"
                                size={18}
                                color={theme.colors.olms_error_red}
                            />
                        </TouchableOpacity>
                    )} */}
          </View>
        </View>

        {isExpanded &&
          pesticideFields.map((pesticideField, index) => {
            const selectedOption = watch(`${unitPath}.pesticides.${index}.pesticidesOption`);
            const selectedCategory = watch(`${unitPath}.pesticides.${index}.pesticidesCategory`);

            const pesticideErrors =
              (errors as any)[unitPath.split('.')[0]]?.[Number(unitPath.split('.')[1])]
                ?.pesticides?.[index] || {};
            const bannedList = watch(`${unitPath}.pesticides.${index}.name`);
            const productsData = () => {
              const products = Pesticides.pesticides.find((item) => item.name === selectedCategory);
              return products
                ? products.products.map((product) => ({
                    value: product,
                    label: product,
                  }))
                : [];
            };
            const isBanned =
              bannedList &&
              (BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(
                bannedList,
              ) ||
                BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(
                  bannedList,
                ));
            const validityValue = watch(`${unitPath}.pesticides.${index}.validityType`);
            return (
              <View key={pesticideField.id} style={styles.pesticideContainer}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text>Pesticide {index + 1}</Text>
                  {index > 0 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDeletePesticide(
                          `Are you sure you want to delete pesticide ${index + 1}?`,
                          () => remove(index),
                        )
                      }>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={theme.colors.olms_error_red}
                      />
                    </TouchableOpacity>
                  )}
                </View>
                <OLMSSelectField
                  control={control}
                  name={`${unitPath}.pesticides.${index}.pesticidesOption`}
                  label="pesticidesOption"
                  data={[
                    { value: 'text', label: 'Enter Pesticides' },
                    { value: 'dropdown', label: 'Choose Pesticides' },
                  ]}
                  onSelect={(value) => {
                    if (value === 'text') {
                      setValue(`${unitPath}.pesticides.${index}.pesticidesCategory`, '');
                      setValue(`${unitPath}.pesticides.${index}.name`, '');
                    }
                  }}
                  errorMessage={pesticideErrors?.pesticidesOption?.message}
                />
                {selectedOption === 'text' ? (
                  <View>
                    <OLMSInputField
                      label="Name of the Insecticide"
                      control={control}
                      name={`${unitPath}.pesticides.${index}.name`}
                      errorMessage={pesticideErrors?.name?.message}
                    />
                    {isBanned && (
                      <Text style={styles.helpText}>
                        {bannedList} is banned for manufacture/import and use in India.
                      </Text>
                    )}
                  </View>
                ) : selectedOption === 'dropdown' ? (
                  <View>
                    <OLMSSelectField
                      control={control}
                      name={`${unitPath}.pesticides.${index}.pesticidesCategory`}
                      label="Select Insecticide"
                      data={subCategoryData}
                      errorMessage={pesticideErrors?.pesticidesCategory?.message}
                    />
                    <OLMSSelectField
                      control={control}
                      name={`${unitPath}.pesticides.${index}.name`}
                      label="Name of the Insecticide"
                      data={productsData()}
                      errorMessage={pesticideErrors?.name?.message}
                    />
                    {isBanned && (
                      <Text style={styles.helpText}>
                        {bannedList} is banned for manufacture/import and use in India.
                      </Text>
                    )}
                  </View>
                ) : null}
                <OLMSInputField
                  label="Trade name"
                  control={control}
                  name={`${unitPath}.pesticides.${index}.tradeName`}
                  errorMessage={pesticideErrors?.tradeName?.message}
                />
                <OLMSInputField
                  label="CIB & RC Registration number"
                  control={control}
                  name={`${unitPath}.pesticides.${index}.cibrcRegistrationNo`}
                  errorMessage={pesticideErrors?.cibrcRegistrationNo?.message}
                />
                <OLMSDatePicker
                  label="CIB & RC Date of Issue"
                  control={control}
                  name={`${unitPath}.pesticides.${index}.dateOfLicenseIssue`}
                  errorMessage={pesticideErrors?.dateOfLicenseIssue?.message}
                  allowFutureDates={false}
                />
                <OLMSSelectField
                  label="Validity"
                  data={stateData}
                  control={control}
                  name={`${unitPath}.pesticides.${index}.validityType`}
                  errorMessage={pesticideErrors?.validityType?.message}
                />
                {validityValue === 'date' && (
                  <OLMSDatePicker
                    label="Valid upto"
                    control={control}
                    name={`${unitPath}.pesticides.${index}.licenseValidity`}
                    errorMessage={pesticideErrors?.licenseValidity?.message}
                    allowPastDates={false}
                  />
                )}
                {requiresAgreement && (
                  <OLMSInputField
                    label="Agreement Period"
                    control={control}
                    name={`${unitPath}.pesticides.${index}.agreementPeriod`}
                    errorMessage={pesticideErrors?.agreementPeriod?.message}
                  />
                )}
              </View>
            );
          })}
        {isExpanded && (
          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add Pesticide"
              onPress={() => append({ ...defaultPesticide } as Pesticide)}
              disabled={
                !isLastPesticideValid(unitType, unitIndex, requiresAgreement) ||
                pesticideFields.length >= 150
              }
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.addButtonText}
            />
          </View>
        )}
      </View>
    );
};

const styles = StyleSheet.create({
    manufactureContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 10,
        marginTop: 10,
        padding: 15,
        backgroundColor: theme.colors.olms_primary_white,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardHeader: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '500',
        color: theme.colors.olms_primary_black,
    },
    pesticideContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 10,
        marginTop: 10,
        padding: 15,
        backgroundColor: theme.colors.olms_light_white,
    },
    addButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
    addButton: {
        width: Platform.OS === 'android' ? 180 : 200,
    },
    addButtonText: {
      paddingLeft: Platform.OS === 'android' ? 10 : 30,
      paddingRight: Platform.OS === 'android' ? 10 : 20,
      marginBottom: Platform.OS === 'android' ? 0 : 20,
      marginLeft: Platform.OS === 'android' ? 0 : -20,
      color: theme.colors.olms_primary_white,
      fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    helpText: { fontSize: theme.fontSizes.olms_medium, fontWeight: 500, marginVertical: 5 },
});

export default ManufacturingUnitItem;
