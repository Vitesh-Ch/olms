import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { RequiredDocsForFirmNameOrPremises } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSButton from '../../../shared/components/OLMSButton';
import { changeFirmNameAddressSchema } from '../../../../shared/validation/amendments-schema';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload,Document } from '../../../../shared/interfaces/document/document.interface';
import { newManufactureCheckList1 } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import {  PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { usePesticides } from '../../../composable/pesticides';
import { z } from 'zod';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { addressValidation, dropDownValidation, nameValidation } from '../../../../shared/validation/validation-schema';

import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { SubCategory } from '../../../../shared/utilities/enum/type';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';

interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType >) => void;
  prevStep: () => void;
  subCategory?: SubCategory;
} 

const ChangeFirmNameAddress: React.FC<Step> = ({ application, nextStep, prevStep,subCategory }) => {
  const changeFirmName = application?.amendmentData?.changeOfFirmName;
  const ownManufactureData = (application?.formData as ApPesticideMarketingOwnProductsFormData)
    ?.ownManufactureUnitDetails;
  const otherManufactureData = (
    application?.formData as NonApPesticidesMarketingOwnProductsFormData
  )?.manufactureUnitDetails;

  const coMarketingUnitsdata = {
    own: (application?.formData as PesticideCoMarketingFormData)?.ownManufactureUnitDetails || [],
    other:
      (application?.formData as PesticideCoMarketingFormData)?.otherManufactureUnitDetails || [],
    coMarketing:
      (application?.formData as PesticideCoMarketingFormData)?.coMarketingManufactureUnitDetails ||
      [],
  };
  const marketingByOthersUnits = {
    own:
      (application?.formData as PesticideMarketingByOthersFormData)?.manufacturingUnitWithinAp ||
      [],
    other:
      (application?.formData as PesticideMarketingByOthersFormData)
        ?.manufacturingUnitsOtherThanAp || [],
    coMarketing:
      (application?.formData as PesticideMarketingByOthersFormData)
        ?.coMarketingbyOthersManufacturingUnit || [],
  };

  const getUnits = (): ManufacturingUnitDetails[] => {
    switch (subCategory) {
      case 'OWN_PRODUCTS_WITH_IN_AP':
        return ownManufactureData || [];
      case 'OWN_PRODUCTS_MARKETING_BY_OTHERS':
        return [
          ...marketingByOthersUnits.own,
          ...marketingByOthersUnits.other,
          ...marketingByOthersUnits.coMarketing,
        ];
      case 'OWN_PRODUCTS_AND_CO_MARKETING':
        return [
          ...coMarketingUnitsdata.own,
          ...coMarketingUnitsdata.other,
          ...coMarketingUnitsdata.coMarketing,
        ];
      case 'OWN_PRODUCTS_OTHER_THAN_AP':
        return otherManufactureData || [];
      default:
        return [];
    }
  };
  const manufacturingUnits = getUnits();
   const manufacturingUnitsData: { value: string; label: string }[] = useMemo(() => {
        const existingFirmNames = new Set<string>();
        
        manufacturingUnits.forEach((unit: ManufacturingUnitDetails) => {
            if (unit.firmName) {
                existingFirmNames.add(unit.firmName);
            }
        });

        return Array.from(existingFirmNames).map((firmName) => {
            const unit = manufacturingUnits.find((u) => u.firmName === firmName);
            const label = unit?.licenseNo ? `${firmName} (${unit.licenseNo})` : firmName;

            return {
                value: firmName,
                label: label,
            };
        });
    }, [manufacturingUnits]);

    console.log('existingFirmNames', manufacturingUnitsData);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();


  const changeFirmNameAddress = z.object({
    changeOfFirmName: z.array(
      z.object({
        existingFirmName: dropDownValidation('selection of Firm Name'),
        proposedFirmName: nameValidation('Firm Name'),
        proposedFirmAddress: nameValidation('Firm Address'),
      })
    )
  });

  const defaultValues: Partial<MarketingAmendmentType> = {
    changeOfFirmName:
      changeFirmName && changeFirmName.length > 0
        ? changeFirmName
        : [
            {
              existingFirmName: '',
              proposedFirmName: '',
              proposedFirmAddress: '',
            },
          ],
  };

  const data = z.object({
    changeOfFirmNameOrPremises: changeFirmNameAddress
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(changeFirmNameAddress),
    mode: 'onChange',
    defaultValues
  });
  const {fields, append , remove} = useFieldArray({
    control,
    name : 'changeOfFirmName'
  })

  
  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [application, control, reset]);

  const submitFirmNameChange = (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    nextStep(data);
  };
  const handleValidation = (errors: unknown) => {
    if (errors) {
      console.log('step data', JSON.stringify(errors));
    }
  }

  const renderfirmNamechange =()=>{
    return fields.map((field, index) => {
       return (
         <View key={field.id} style={[style.chemistBox, index > 0 && style.sectionWithRemove]}>
           {index > 0 && (
             <View style={style.closeIcon}>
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
           <Text style={style.qDescription}>Marketer {index + 1}</Text>
           <OLMSSelectField
             control={control}
             name={`changeOfFirmName.${index}.existingFirmName`}
             label="existingFirmName"
             errorMessage={errors.changeOfFirmName?.[index]?.existingFirmName?.message}
             data={manufacturingUnitsData}
           />
           <OLMSInputField
             label="Firm name"
             control={control}
             name={`changeOfFirmName.${index}.proposedFirmName`}
             errorMessage={errors.changeOfFirmName?.[index]?.proposedFirmName?.message}
           />
           <OLMSInputField
             label="Firm Address"
             control={control}
             name={`changeOfFirmName.${index}.proposedFirmAddress`}
             errorMessage={errors.changeOfFirmName?.[index]?.proposedFirmAddress?.message}
           />
           {index === fields.length - 1 && (
             <View style={style.addButtonContainer}>
               <OLMSButton
                 title="+ Add Firm"
                 onPress={() =>
                   append({
                     existingFirmName: '',
                     proposedFirmName: '',
                     proposedFirmAddress: '',
                   })
                 }
                 buttonSizeStyle={style.addButton}
                 buttonStyle={style.previewButton}
               />
             </View>
           )}
         </View>
       );
    })
  }
  const handlePrevious = () => {
    prevStep();
  };
//   const handleFileUpload = async (field: keyof RequiredDocsForFirmNameOrPremises, file: Upload) => {
//     if (!file || !application?.id) return;
//     showLoading();
//     try {
//       const res = await fileUpload(application.id, file);
      
//       if (res && Array.isArray(res[field])) {
//         const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
//         const existingDocs = watch(`changeOfFirmNameOrPremises.requiredDocs.${field}`) || [];
//         const updatedDocs = [...existingDocs, ...newDocs].filter(
//           (doc, index, self) =>
//             index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
//         );
//         setValue(`changeOfFirmNameOrPremises.requiredDocs.${field}`, updatedDocs, {
//           shouldValidate: true,
//         });
//       }
//     } catch (error) {
//       console.error('Upload error:', error);
//     } finally {
//       hideLoading();
//     }
//   };

//   const handleFileUploadRemove = async (field: keyof RequiredDocsForFirmNameOrPremises, fileName: string) => {
//       try {
//         if (!application?.id) return;
//         showLoading();
//         const docs = watch(`changeOfFirmNameOrPremises.requiredDocs.${field}`) || [];
//         const removeDoc = docs.find((doc) => doc.name === fileName);

//         const updatedApplication: any = {
//           ...application,
//           amendmentData: {
//             ...application?.amendmentData,
//             requiredDocs: {
//               ...application?.amendmentData?.changeOfFirmNameOrPremises?.requiredDocs,
//               [field]: docs.reduce((acc: Document[], doc) => {
//                 if (doc.name === fileName) {
//                   return acc;
//                 } else {
//                   return [...acc, doc];
//                 }
//               }, [] as Document[]),
//             },
//           },
//         };

//         if (removeDoc && application.id)
//         await deleteUploadFile(removeDoc.url, application.id,updatedApplication);
//         setValue(
//           `changeOfFirmNameOrPremises.requiredDocs.${field}`,
//             docs.filter((doc) => doc.name !== fileName),
//         );
//       } catch (error) {
//         console.error(error);
//       } finally {
//         hideLoading();
//       }
//     };

  return (
    <View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmName.title2}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      {renderfirmNamechange()}
     
      {/* <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View> */}
      {/* {newManufactureCheckList1[0].newManufactureLicense.map((item) => (
        <View key={item.key}>
          <OLMSFileUploadItem
            control={control}
            text={item.text}
            name={`changeOfFirmNameOrPremises.requiredDocs.${item.key as keyof RequiredDocsForFirmNameOrPremises}`}
            label={`${item.key as keyof RequiredDocsForFirmNameOrPremises}`}
            handleSelectFile={(upload) =>
              handleFileUpload(`${item.key as keyof RequiredDocsForFirmNameOrPremises}` , upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(`${item.key as keyof RequiredDocsForFirmNameOrPremises}`, name)
            }
            errorMessage={
              errors.changeOfFirmNameOrPremises?.requiredDocs?.[item.key as keyof RequiredDocsForFirmNameOrPremises]?.message
            }
          />
        </View>
      ))} */}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={style.prevButtonSize}
          buttonStyle={style.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitFirmNameChange,handleValidation)}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.nextButtonText}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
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
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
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
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSubHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 15,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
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
  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
  },
  insideAddress: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
    chemistBox: {
    backgroundColor: theme.colors.olms_light_gray_4,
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
});

export default ChangeFirmNameAddress;

