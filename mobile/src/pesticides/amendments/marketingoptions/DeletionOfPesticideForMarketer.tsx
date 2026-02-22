import React, { useEffect, useState } from 'react';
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
import { MarketersData } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const DeletionOfPesticideForMarketer: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const multiSelectValidation = (fieldName: string) =>
    z.array(z.string()).min(1, `${fieldName} is required`);

  const DeletionOfMarketerSchema = z.object({
    deletionOfMarketerPesticides: z.object({
      proposedMarketersData: z.array(
        z.object({
          marketerIndex: z.string().min(1, 'Marketer is required'),
          pesticidesIndex: multiSelectValidation('Pesticides'),
        }),
      ),
    }),
  });
  const amendmentApplication = application?.amendmentData?.deletionOfMarketerPesticides;

  const manufacturedByTypes =
    (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp || [];
  const other =
    (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitsOtherThanAp ||
    [];
  const combined = [...manufacturedByTypes, ...other];
  console.log('combined', combined);
  const manufacturedByOptions: { label: string; value: string }[] = Array.isArray(
    manufacturedByTypes,
  )
    ? combined
        .filter((p) => p.name !== undefined)
        .map((p, index) => ({
          label: `${p.marketerPesticidesDetails?.[0]?.marketerName} - ${p.firmName} - ${p.licenseNo}`,
          value: index.toString(),
        }))
    : [];
  console.log('manufacturedByOptions', manufacturedByOptions);

  const _defaultValues: Partial<MarketingAmendmentType> = {
    deletionOfMarketerPesticides: {
      ownexisitingUnitData:
        (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp ||
        [],
      otherexisitingUnitData:
        (application?.formData as PesticideMarketingByOthersFormData)
          ?.manufacturingUnitsOtherThanAp || [],
      proposedMarketersData:
        amendmentApplication?.proposedMarketersData &&
        amendmentApplication?.proposedMarketersData.length > 0
          ? amendmentApplication?.proposedMarketersData
          : ([
              {
                marketerIndex: 0,
                pesticidesIndex: [],
              },
            ] as MarketersData[]),
    },
  };
  const [hasSingleMarketer, setHasSingleMarketer] = useState(false);
  useEffect(() => {
    if (
      combined &&
      ((Array.isArray(combined) && combined.length === 1) || (!Array.isArray(combined) && combined))
    ) {
      setHasSingleMarketer(true);
    } else {
      setHasSingleMarketer(false);
    }
  }, [combined]);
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
    name: 'deletionOfMarketerPesticides.proposedMarketersData',
  });
  const renderManufacturedByOptions = () => {
    console.log('fields', fields);
    return fields.map((field, index) => {
      const selectedMarketer = watch(
        `deletionOfMarketerPesticides.proposedMarketersData.${index}.marketerIndex`,
      );
      const selectedMarketerData = combined[selectedMarketer];
      const pesticideOptions =
        selectedMarketerData?.pesticides?.map((pesticide, index) => ({
          label: pesticide.name,
          value: index.toString(),
        })) || [];

      console.log('selectedMarketerData', pesticideOptions);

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
            name={`deletionOfMarketerPesticides.proposedMarketersData.${index}.marketerIndex`}
            label="Select Category"
            errorMessage={
              errors.deletionOfMarketerPesticides?.proposedMarketersData?.[index]?.marketerIndex?.message
            }
            data={manufacturedByOptions}
          />
          <OLMSMultiSelectField
            control={control}
            name={`deletionOfMarketerPesticides.proposedMarketersData.${index}.pesticidesIndex`}
            label="Select Pesticide"
            errorMessage={
              errors.deletionOfMarketerPesticides?.proposedMarketersData?.[index]?.pesticidesIndex?.message
            }
            data={pesticideOptions}
          />

          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Marketer"
                onPress={() =>
                  append({
                    marketerIndex: 0,
                    pesticidesIndex: [],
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

export default DeletionOfPesticideForMarketer;
