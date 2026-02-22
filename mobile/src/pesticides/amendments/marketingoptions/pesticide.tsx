import { Control, FieldErrors, useFieldArray } from 'react-hook-form';
import { Text, View } from 'react-native';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../../theme/core';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSButton from '../../../shared/components/OLMSButton';
import { StyleSheet } from 'react-native';
import { Platform } from 'react-native';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { useEffect } from 'react';

interface PesticideDetailsProps {
  control: Control<any>;
  namePrifix: string;
  pesticideOptions: { label: string; value: string }[];
  errors: FieldErrors<Partial<MarketingAmendmentType>>;
}

const PesticideDetails: React.FC<PesticideDetailsProps> = ({
  control,
  pesticideOptions,
  errors,
  namePrifix,
}) => {
  const {
    fields: pesticideFields,
    append: appendPesticide,
    remove: removePesticide,
  } = useFieldArray({
    control,
    name: `${namePrifix}`,
  });
  console.log('namePrifix', namePrifix);

    useEffect(() => {
    // This will run when the component mounts and whenever pesticideFields changes
    console.log('Pesticide details updated:', pesticideFields);
    
    // Ensure there's always at least one pesticide
    if (pesticideFields.length === 0) {
      appendPesticide({
        marketerPesticides: [],
        tradename: '',
      });
    }
  }, [pesticideFields, appendPesticide]);
  
 

  //const pesticideErrors = (errors as any)[namePrifix.split('.')[0]]?.[namePrifix.split('.')[1]]?.[Number(namePrifix.split('.')[2])]?.[namePrifix.split('.')[3]]?.[Number(namePrifix.split('.')[4])]?.[namePrifix.split('.')[5]];
  // Dynamically access pesticideErrors based on how many segments are in namePrifix
  let pesticideErrors: any = errors;
  const nameSegments = namePrifix.split('.');
  for (let i = 0; i < nameSegments.length; i++) {
    const segment = nameSegments[i];
    // If segment is a number, convert to number for array access
    const key = isNaN(Number(segment)) ? segment : Number(segment);
    if (pesticideErrors && pesticideErrors[key] !== undefined) {
      pesticideErrors = pesticideErrors[key];
    } else {
      break;
    }
  }
  console.log(pesticideErrors, "pesticideErrors");

  return (
    <View>
      {pesticideFields.map((pesticideField, pesticideIndex) => (
        <View key={pesticideField.id}>
          <View
            style={[styles.chemistBox, pesticideIndex > 0 && styles.sectionWithRemove]}>
            {pesticideIndex > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this company details ${pesticideIndex + 1}?`,
                      () => removePesticide(pesticideIndex),
                    )
                  }
                />
              </View>
            )}
            <Text style={styles.qDescription}>Pesticide {pesticideIndex + 1}</Text>
            <OLMSMultiSelectField
              control={control}
              name={`${namePrifix}.${pesticideIndex}.marketerPesticides`}
              label="pesticideName"
              errorMessage={
                pesticideErrors?.[pesticideIndex]?.marketerPesticides?.message
              }
              data={pesticideOptions}
            />
            <OLMSInputField
              control={control}
              name={`${namePrifix}.${pesticideIndex}.tradename`}
              label="tradeName"
              errorMessage={
                pesticideErrors?.[pesticideIndex]?.tradename?.message
              }
            />
          

          {/* Moved Add Pesticide button inside map */}
          {pesticideIndex === pesticideFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Pesticide"
                onPress={() =>
                  appendPesticide({
                    marketerPesticides: [],
                    tradename: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
          </View>
        </View>
      ))}
    </View>
  );
};

export default PesticideDetails;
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
    backgroundColor: theme.colors.olms_off_white,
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
