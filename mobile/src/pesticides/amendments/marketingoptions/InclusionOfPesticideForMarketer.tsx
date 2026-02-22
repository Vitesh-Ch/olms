import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { FieldErrors, useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';
import {z} from 'zod';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { LicenceStackParamList } from '../../../routes/RootStackParam';
import { RouteProp, useRoute } from '@react-navigation/native';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { InclusionOfMarketerPesticides } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer';
import PesticideDetail from './pesticide.tsx';
// Import the schema and interface created
interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfPesticideForMarketer: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const amendmentData =
    application?.amendmentData?.inclusionOfMarketerPesticides ||
    ({} as InclusionOfMarketerPesticides);


  const validationSchema = z.object({
    inclusionOfMarketerPesticides: z.object({
      proposedMarketerPesticides: z.array(
        z.object({
          marketerName: z.string().nonempty({ message: 'Marketer Name is required' }),
          pesticidesDetails: z.array(
            z.object({
              marketerPesticides: z
                .array(z.string())
                .nonempty({ message: 'Pesticide is required' }),
              tradename: z.string().nonempty({ message: 'Trade Name is required' }),
            }),
          ),
        }),
      ),
    }),
  });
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
    const existingMarketers = new Set<string>();

    manufacturingUnits.forEach((unit: ManufacturingUnitDetails) => {
      unit.marketerPesticidesDetails?.forEach((item) => {
        if (item.marketerName) {
          existingMarketers.add(item.marketerName);
        }
      });
    });

    return Array.from(existingMarketers).map((marketerName) => {
      const unit = manufacturingUnits.find((u) =>
        u.marketerPesticidesDetails?.some((item) => item.marketerName === marketerName),
      );
      const label = unit?.firmName
        ? `${marketerName} - ${unit.firmName} - Licno: ${unit.licenseNo}`
        : marketerName;

      return {
        value: label,
        label,
      };
    });
  }, [application]);

  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfMarketerPesticides: {
      ownexisitingUnitData:
        (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp ||
        [],
      otherexisitingUnitData:
        (application?.formData as PesticideMarketingByOthersFormData)
          ?.manufacturingUnitsOtherThanAp || [],
      proposedMarketerPesticides:
        amendmentData?.proposedMarketerPesticides &&
        amendmentData?.proposedMarketerPesticides.length > 0
          ? amendmentData?.proposedMarketerPesticides
          : [
              {
                marketerName: '',
                pesticidesDetails: [],
              },
            ],
    },
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(validationSchema),
    defaultValues: _defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfMarketerPesticides.proposedMarketerPesticides',
  });
  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [application, reset, control._defaultValues]);

  const submit = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.fieldsheader}>
          Detail of Marketer<Text style={styles.requiredIcon}>*</Text>
        </Text>

        {fields.map((field, index) => {
          const selectedMarketerName = watch(
            `inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.marketerName`,
          ) as string;

          const selectedUnit = manufacturingUnits.find((u) =>
            u.marketerPesticidesDetails?.some(
              (item) => item.marketerName === selectedMarketerName?.split('-')[0]?.trim(),
            ),
          );

          const pesticideOptions = (selectedUnit?.pesticides ?? []).map((p) => ({
            value: p.name,
            label: p.name,
          }));

          return (
            <View key={field.id} style={styles.cardContainer}>
              {fields.length > 1 && (
                <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
              <OLMSSelectField
                label={'Choose Marketer'}
                data={manufacturingUnitsData}
                control={control}
                name={`inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.marketerName`}
                errorMessage={
                  errors?.inclusionOfMarketerPesticides?.proposedMarketerPesticides?.[index]
                    ?.marketerName?.message
                }
                onSelect={(value) => {
                  setValue(
                    `inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.marketerName`,
                    value,
                    { shouldValidate: true },
                  );
                }}
              />
              <PesticideDetail
                control={control}
                namePrifix={`inclusionOfMarketerPesticides.proposedMarketerPesticides.${index}.pesticidesDetails`}
                pesticideOptions={pesticideOptions}
                errors={errors}
              />
              <View style={{ alignSelf: 'flex-end', marginTop: 24 }}>
                <OLMSButton
                  title="+ Add Marketer"
                  onPress={() =>
                    append({
                      marketerName: '',
                      pesticidesDetails: [],
                    })
                  }
                  buttonStyle={{ fontWeight: 500, color: 'white', paddingHorizontal: 8 }}
                />
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={prevStep}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit)}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  cardContainer: {
    padding: 10,
    marginVertical: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray_2,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  closeIcon: {
    alignSelf: 'flex-end',
  },
  personHeading: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  section1: {
    marginTop: 10,
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
  },

  section: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 5,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_light_gray,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  nextButtonSize: {
    width: 100,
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
});

export default InclusionOfPesticideForMarketer;
