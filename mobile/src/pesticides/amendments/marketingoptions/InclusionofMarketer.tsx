import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z } from 'zod';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import PesticideDetail from './pesticide.tsx';
import { dateValidation, multiSelectValidation, nameValidation } from '../../../../shared/validation/validation-schema.ts';
import { ManufactureUnitMarketers } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfMarketer.ts';
import MarketerDetails from './marketer.tsx'
interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfMarketerComponent: React.FC<Step> = ({ application, nextStep, prevStep }) => {
 const marketerSchema = z.array(z.object({
   marketerPesticides: multiSelectValidation('Pesticides'),
   tradename: nameValidation('Trade Name'),
 }));
  const PesticideSchema = z.object({
      marketerName: nameValidation('marketer name is required'),
      marketerFirmAddress: nameValidation('Addres is required'),
      selectedMarketerPesticides:marketerSchema,
      marketerValidity: nameValidation('Validity Type'),
      marketerValidUpto: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
    }).refine(
      (data) => data.marketerValidity !== 'date' || data.marketerValidUpto instanceof Date,
      {
        message: 'Valid Upto is required when validity is DATE',
        path: ['validUpto'],
      }
    );
  const InclusionOfMarketerSchema = z.object({
    inclusionOfMarketers: z.object({
      proposedMarketers: z.array(
        z.object({
          manufactureunit: z.string().min(1, 'Marketer Name is required'),
          marketerDetails: z.array(PesticideSchema),
        }),
      ),
    }),
  });
  const data = application?.formData as ApPesticideMarketingOwnProductsFormData;
  const firmdata = data?.ownManufactureUnitDetails || [];
  console.log('data', firmdata);

  const amendmentApplication = application?.amendmentData?.inclusionOfMarketers;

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
        .map((p) => ({
          label: `${p.marketerPesticidesDetails?.[0]?.marketerName} - ${p.firmName} - ${p.licenseNo}`,
          value: `${p.marketerPesticidesDetails?.[0]?.marketerName} - ${p.firmName} - ${p.licenseNo}`,
        }))
    : [];
  console.log('manufacturedByOptions', manufacturedByOptions);

  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfMarketers: {
      proposedMarketers:
        amendmentApplication?.proposedMarketers &&
        amendmentApplication?.proposedMarketers.length > 0
          ? amendmentApplication?.proposedMarketers
          : [{
            manufactureunit: '',
            marketerDetails:[]

          }]as ManufactureUnitMarketers[],
    },
  };

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(InclusionOfMarketerSchema),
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
    name: 'inclusionOfMarketers.proposedMarketers',
  });

  const renderManufacturedByOptions = () => {
    console.log('fields', fields);
    return fields.map((field, index) => {
      const selectedMarketer = watch(
        `inclusionOfMarketers.proposedMarketers.${index}.manufactureunit`,
      );
      const selectedMarketerData = combined.find(
        (item) =>
          `${item.marketerPesticidesDetails?.[0]?.marketerName} - ${item.firmName} - ${item.licenseNo}` ===
          selectedMarketer,
      );
      const pesticideOptions =
        selectedMarketerData?.pesticides?.map((pesticide) => ({
          label: pesticide.name,
          value: pesticide.name,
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
            name={`inclusionOfMarketers.proposedMarketers.${index}.manufactureunit`}
            label="Select Category"
            errorMessage={
              errors.inclusionOfMarketers?.proposedMarketers?.[index]?.manufactureunit?.message
            }
            data={manufacturedByOptions}
          />
          {selectedMarketer && (
            <>
              <MarketerDetails
                control={control}
                pesticideOptions={pesticideOptions}
                errors={errors}
                watch={watch}
                namePrifix={`inclusionOfMarketers.proposedMarketers.${index}`}
              />
            </>
          )}
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Manufactureunit"
                onPress={() =>
                  append({
                    manufactureunit: '',
                    marketerDetails: [],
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
    console.log('Data being sent to the next step:', data);
    nextStep(data);
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Details of Marketer<Text style={styles.requiredIcon}>*</Text>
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
  fieldContainer: {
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
  chemistBox: {
    backgroundColor: theme.colors.olms_white_smoke,
    padding: 10,
    borderRadius: 10,
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    marginTop: 10,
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
  closeIcon: {
    flexDirection: 'row-reverse',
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

export default InclusionOfMarketerComponent;
