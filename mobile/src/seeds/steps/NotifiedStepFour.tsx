import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { notifiedKindSchema } from '../../../shared/validation/validation-schema';
import { Messages } from '../../../shared/utilities/messages';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import { SeedsStateNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedFormData';
import { Crop } from '../../../shared/utilities/enum/crop';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { formStyles } from './formstyles';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { ClassOfSeeds } from '../../../shared/utilities/enum/classOfSeeds';
import { calculatePermittedDate } from '../../shared/utilities/years-difference';

interface Step {
  seedsStateNotifiedApplication: SeedsStateNotifiedApplication;
  nextStep: (data: Partial<SeedsStateNotifiedFormData>) => void;
  prevStep: () => void;
}

const NotifiedStep4: React.FC<Step> = ({ seedsStateNotifiedApplication, nextStep, prevStep }) => {
  const notifiedKindsData = seedsStateNotifiedApplication?.formData?.notifiedKinds ?? [];
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<Partial<SeedsStateNotifiedFormData>>({
    resolver: zodResolver(notifiedKindSchema),
    mode: 'onChange',
    defaultValues: {
      notifiedKinds:
        notifiedKindsData.length > 0
          ? notifiedKindsData
          : [
            {
              crop: undefined,
              variety: '',
              classOfSeed: '',
              quantity: undefined,
              billNo: '',
              billDate: undefined,
              universityDetails: '',
              permittedForSaleUpTo: undefined,
            },
          ],
    },
  });

  useEffect(() => {
    const defaultValues = {
      notifiedKinds: notifiedKindsData || [],
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [notifiedKindsData, reset, control._defaultValues]);

  const { fields, append, remove } = useFieldArray({ control, name: 'notifiedKinds' });

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));

  const classOfSeeds = Object.entries(ClassOfSeeds).map(([key, value]) => ({
    label: key === 'BREEDER_SEED' ? 'Breeder seed (B/s)' : 
           key === 'FOUNDATION_SEED' ? 'Foundation seed (F/s)' : 
           key === 'CERTIFIED_SEED' ? 'Certified seed (C/s)' : value,
    value: value,
  }));

  const notifiedKinds = useWatch({ control, name: "notifiedKinds" });
  
  useEffect(() => {
    if (!notifiedKinds) return;
  
    notifiedKinds.forEach((item, index) => {
      const { billDate, classOfSeed, permittedForSaleUpTo } = item || {};
  
      if (billDate && classOfSeed) {
        const permittedDate = calculatePermittedDate(billDate, classOfSeed);
  
        if (
          permittedDate &&
          permittedForSaleUpTo &&
          new Date(permittedDate).getTime() !== new Date(permittedForSaleUpTo).getTime()
        ) {
          setValue(`notifiedKinds.${index}.permittedForSaleUpTo`, permittedDate);
        }
  
        if (!permittedForSaleUpTo && permittedDate) {
          setValue(`notifiedKinds.${index}.permittedForSaleUpTo`, permittedDate);
        }
      }
    });
  }, [notifiedKinds, setValue]);

  const renderNotifiedKinds = () =>
    fields.map((field, index) => (
      <View key={field.id} style={style.notifiedKindSection}>
        <View style={style.removeContainer}>
          <Text style={style.subHeadingText}>
            {Messages.PageDescriptions.step4.notifiedSubTitle} {index + 1}
          </Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this Notified Kind ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSSelectField
          label="Crop Name"
          data={cropData}
          control={control}
          name={`notifiedKinds.${index}.crop`}
          errorMessage={errors?.notifiedKinds?.[index]?.crop?.message}
        />

        <OLMSInputField
          label="Variety"
          control={control}
          name={`notifiedKinds.${index}.variety`}
          errorMessage={errors.notifiedKinds?.[index]?.variety?.message}
          //onInput={(value) => console.log('Input changed:', value)}
        />
        <Text style={style.subHeadingText}>{Messages.PageDescriptions.step4.displayMessage}</Text>

        <OLMSSelectField
          control={control}
          label="Class of seed"
          data={classOfSeeds}
          name={`notifiedKinds.${index}.classOfSeed`}
          errorMessage={errors.notifiedKinds?.[index]?.classOfSeed?.message}
        />

        <OLMSInputField
          label="Purchased quantity"
          control={control}
          name={`notifiedKinds.${index}.quantity`}
          errorMessage={errors.notifiedKinds?.[index]?.quantity?.message}
          //onInput={(value) => console.log('Input changed:', value)}
        />
        <OLMSInputField
          label="Bill No"
          control={control}
          name={`notifiedKinds.${index}.billNo`}
          errorMessage={errors.notifiedKinds?.[index]?.billNo?.message}
         // onInput={(value) => console.log('Input changed:', value)}
        />
        <OLMSDatePicker
          label="Date of purchase"
          name={`notifiedKinds.${index}.billDate`}
          control={control}
          allowFutureDates={false}
        />

        <OLMSInputField
          label={Messages.NonNotifiedForm.notifiedKind.universityDetails}
          control={control}
          name={`notifiedKinds.${index}.universityDetails`}
          errorMessage={errors.notifiedKinds?.[index]?.universityDetails?.message}
          //onInput={(value) => console.log('Input changed:', value)}
        />

        <OLMSDatePicker
          label="Permitted for sale up to"
          name={`notifiedKinds.${index}.permittedForSaleUpTo`}
          control={control}
          disabled={true}
          allowPastDates={true}
        />

        {index === fields.length - 1 && (
          <View style={style.container1}>
            <OLMSButton
              title="+ Add Kind"
              onPress={() =>
                append({
                  crop: undefined,
                  variety: '',
                  classOfSeed: '',
                  quantity: 0,
                  billNo: '',
                  billDate: undefined,
                  universityDetails: '',
                  permittedForSaleUpTo: undefined,
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isValid || isSubmitting}
            />
          </View>
        )}
      </View>
    ));

  const handleStepFour = (data: Partial<SeedsStateNotifiedFormData>) => {
   
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('erros', errors);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View style={style.container}>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>{Messages.PageDescriptions.step4.title}</Text>
      </View>
      <View style={style.boxContainer}>{renderNotifiedKinds()}</View>
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev={true}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepFour, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    padding: 20,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  notifiedKindSection: {
    marginBottom: 10,
  },

  container1: {
    alignSelf: 'flex-end',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },

  closeIcon: {
    flexDirection: 'row-reverse',
  },
});

export default NotifiedStep4;
