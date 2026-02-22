import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import {
  DeletionMarketersData,
  MarketersData,
} from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const DeletionOfMarketerComponent: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const multiSelectValidation = (fieldName: string) =>
    z.array(z.string()).min(1, `${fieldName} is required`);

  const DeletionOfMarketerSchema = z.object({
    deletionOfMarketers: z.object({
      proposedDeletionMarketers: z.array(
        z.object({
          marketersIndex: multiSelectValidation('Marketer is required'),
          manufactureUnit: z.string().nonempty('Marketer is required'),
        }),
      ),
    }),
  });
  const amendmentApplication = application?.amendmentData?.deletionOfMarketers;

  const marketingByOthersUnits = {
    own:
      (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp ||
      [],
    other:
      (application?.formData as PesticideMarketingByOthersFormData)
        ?.manufacturingUnitsOtherThanAp || [],
  };

  const getUnits = (): ManufacturingUnitDetails[] => {
    return [...marketingByOthersUnits.own, ...marketingByOthersUnits.other];
  };

  const manufacturingUnits = getUnits();

  const manufacturingUnitsData = useMemo(() => {
    const existingManufacturingUnit = new Set<string>();

    return manufacturingUnits
      .filter((unit) => {
        if (unit.firmName && !existingManufacturingUnit.has(unit.firmName)) {
          existingManufacturingUnit.add(unit.firmName);
          return true;
        }
        return false;
      })
      .map((unit) => ({
        label: unit.firmName || '',
        value: unit.firmName || '',
      }));
  }, [application]);

  const _defaultValues: Partial<MarketingAmendmentType> = {
    deletionOfMarketers: {
      proposedDeletionMarketers:
        amendmentApplication?.proposedDeletionMarketers &&
        amendmentApplication?.proposedDeletionMarketers.length > 0
          ? amendmentApplication?.proposedDeletionMarketers
          : ([
              {
                marketersIndex: [] as number[],
                manufactureUnit: '',
              },
            ] as DeletionMarketersData[]),
    },
  };
  const [hasSingleMarketer, setHasSingleMarketer] = useState(false);
  useEffect(() => {
    if (
      manufacturingUnitsData &&
      ((Array.isArray(manufacturingUnitsData) && manufacturingUnitsData.length === 1) ||
        (!Array.isArray(manufacturingUnitsData) && manufacturingUnitsData))
    ) {
      setHasSingleMarketer(true);
    } else {
      setHasSingleMarketer(false);
    }
  }, [manufacturingUnitsData]);
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(DeletionOfMarketerSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues, { keepErrors: true, keepDirty: true });
    }
  }, [amendmentApplication, _defaultValues, control, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'deletionOfMarketers.proposedDeletionMarketers',
  });
  const renderManufacturedByOptions = () => {
    console.log('fields', fields);
    return fields.map((field, index) => {
      const selectedManufactureunit = watch(
        `deletionOfMarketers.proposedDeletionMarketers.${index}.manufactureUnit`,
      );

      const selectedUnit = manufacturingUnits.find(
        (item) => item.firmName === selectedManufactureunit,
      );

      const marketerOptions = (selectedUnit?.marketerPesticidesDetails ?? []).map(
        (marketer, marketerIndex) => ({
          value: marketerIndex.toString(),
          label: marketer.marketerName,
        }),
      );

      return (
        <View key={field.id} style={[styles.chemistBox, index > 0 && styles.sectionWithRemove]}>
          {index > 0 && (
            <View style={styles.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this company details ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
          <Text style={styles.qDescription}>Marketer {index + 1}</Text>
          <OLMSSelectField
            control={control}
            name={`deletionOfMarketers.proposedDeletionMarketers.${index}.manufactureUnit`}
            label="Select Category"
            errorMessage={
              errors.deletionOfMarketers?.proposedDeletionMarketers?.[index]?.manufactureUnit
                ?.message
            }
            data={manufacturingUnitsData}
          />
          <OLMSMultiSelectField
            control={control}
            name={`deletionOfMarketers.proposedDeletionMarketers.${index}.marketersIndex`}
            label="Select Pesticide"
            errorMessage={
              errors.deletionOfMarketers?.proposedDeletionMarketers?.[index]?.marketersIndex
                ?.message
            }
            data={marketerOptions}
          />

          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Marketer"
                onPress={() =>
                  append({
                    marketersIndex: [] as number[],
                    manufactureUnit: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleNext = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

  return (
    <View style={styles.formContainer}>
      {hasSingleMarketer ? (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            This license has only one storage stock point and cannot be deleted
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.fieldsheader}>
            Details of Marketer <Text style={styles.requiredIcon}>*</Text>
          </Text>
          {renderManufacturedByOptions()}
          <View style={styles.buttonContainer}>
            <OLMSButton
              title={Messages.DisplayMessages.back}
              onPress={handlePrevious}
              leftIcon="chevron-back"
              buttonSizeStyle={styles.prevButtonSize}
              buttonStyle={styles.preButtonText}
              linearColors={['#FFFFFF', '#FFFFFF']}
              isPrev
            />
            <OLMSButton
              title={Messages.DisplayMessages.submit}
              onPress={handleSubmit(handleNext)}
              buttonSizeStyle={styles.nextButtonSize}
              buttonStyle={styles.nextButtonText}
            />
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 5,
    paddingBottom: Platform.OS === 'ios' ? 80 : 60,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
    marginBottom: 15,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 20,
    marginBottom: 10,
  },
  warningContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 5,
    marginVertical: 130,
    borderLeftWidth: 4,
    borderLeftColor: 'red',
  },
  warningText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_medium,
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default DeletionOfMarketerComponent;
