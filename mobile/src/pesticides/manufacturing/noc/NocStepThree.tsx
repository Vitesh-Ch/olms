import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import { theme } from '../../../theme/core';
import { RegistrationCategory } from '../../../../shared/utilities/enum/registrationCategory';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { PesticidesNocFormBApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesNocFormBFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { stepThreeNocValidation } from '../../../../shared/validation/pesticides-schemas';
// import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
interface Step {
  nextStep: (data: Partial<PesticidesNocFormBFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesNocFormBApplication;
}

const NocStepThree: React.FC<Step> = ({ nextStep, pesticidesData, prevStep }) => {
  const companyDetails = pesticidesData?.formData?.companyDetails ?? [];
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: zodResolver(stepThreeNocValidation),
    mode: 'all',
    defaultValues: {
      companyDetails:
        companyDetails.length > 0
          ? companyDetails
          : [{ productName: '', categoryofRegistration: '', registrationNo: '' }],
    },
  });
  useEffect(() => {
    const defaultValues = {};
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [control, reset]);

  const registrationCategoryData = [
    { label: '9(3)', value: RegistrationCategory.NINE_THREE },
    { label: '9(4)', value: RegistrationCategory.NINE_FOUR },
    { label: 'Export', value: RegistrationCategory.EXPORT },
    { label: 'Import', value: RegistrationCategory.IMPORT },
    { label: 'F1', value: RegistrationCategory.F_ONE },
    { label: 'T1', value: RegistrationCategory.T_ONE },
    { label: 'TIM', value: RegistrationCategory.TIM },
    { label: 'FIM', value: RegistrationCategory.FIM },
    { label: 'Others', value: RegistrationCategory.OTHERS },
  ];

  const handleStepThree = (data: Partial<PesticidesNocFormBFormData>) => {
    nextStep(data);
  };
  const handleStepThreePre = () => {
    prevStep();
  };
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const watchCompanyDetails = watch('companyDetails');


  //   const handlePreviewCheck = async() => {
  //     const data = watch('companyDetails');
  //     console.log("data", data)
  //   }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'companyDetails',
  });

  const renderCompanyDetails = () => {
    return fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
            getValues(`companyDetails.${index}.productName`) &&
            getValues(`companyDetails.${index}.categoryofRegistration`) &&
            getValues(`companyDetails.${index}.registrationNo`)
          )
        : true;
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Registered Company {index + 1}</Text>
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
          </View>
          <View style={styles.chemistCard}>
            <OLMSInputField
              control={control}
              name={`companyDetails.${index}.productName`}
              label="Name of Product"
              errorMessage={errors?.companyDetails?.[index]?.productName?.message}
            />
            <OLMSSelectField
              control={control}
              name={`companyDetails.${index}.categoryofRegistration`}
              label="ID Type"
              data={registrationCategoryData}
              errorMessage={errors?.companyDetails?.[index]?.categoryofRegistration?.message}
            />
            <OLMSInputField
              control={control}
              name={`companyDetails.${index}.registrationNo`}
              label="Certificate of Registration No"
              errorMessage={errors?.companyDetails?.[index]?.registrationNo?.message}
            />
          </View>
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add New Company"
                onPress={() => {
                  append({
                    productName: '',
                    categoryofRegistration: '',
                    registrationNo: '',
                  });
                  
                }}
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Endorsement company details</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <View style={styles.topMargin}>{renderCompanyDetails()}</View>
      {/* <View style={styles.topMargin}>
        <Text style={styles.description}>
          Download and scan the Statement Signed by the Authorized Signatory on the List of
          Machinery, Lab Equipment and infrastructural facilities available in the unit towards the
          products proposed for manufacturing as per Insecticides Act, 1968 & Chapter VIII of
          Insecticide Rules, 1971 and upload it in the checklist
          <Text style={styles.requiredIcon}>*</Text>
        </Text>
      </View>
      <View style={styles.topMargin}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Must download Form B document</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View> */}
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepThreePre}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleStepThree(data as Partial<PesticidesNocFormBFormData>),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default NocStepThree;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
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
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginHorizontal: 0,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    fontWeight: 'bold',
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    opacity: 1,
  },
});
