import React from "react";
import { useMemo } from "react";
import { Control, FieldErrors, useFieldArray, useFormContext, UseFormSetValue, UseFormWatch } from "react-hook-form";
import Pesticides from '../../../../shared/locations/pesticidesData.json';
import BannedListPesticides from '../../../../shared/locations/bannedListPesticides.json';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { theme } from "../../../theme/core";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSInputField from "../../../shared/components/OLMSInputField";
import OLMSDatePicker from "../../../shared/components/OLMSDatePicker";
import OLMSSelectField from "../../../shared/components/OLMSSelectField";
import { Pesticide } from "../../../../shared/interfaces/pesticides/pesticide.interface";
import { confirmDelete } from "../../../shared/utilities/confirm-delete";
import { InclusionOfInsecticides, ProposedProducts } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionOfProducts";
import { MarketingAmendmentType } from "../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType";
interface PesticideFormItemProps {
  control: Control<any>;
  namePrefix: string;
  errors: FieldErrors;
  index?: number;
  defaultPesticide: Partial<Pesticide>;
  watch: UseFormWatch<Partial<MarketingAmendmentType>>;
  setValue: UseFormSetValue<Partial<MarketingAmendmentType>>;   
}

const PesticideFormItem: React.FC<PesticideFormItemProps> =({
control,
  namePrefix,
  errors,
  watch,
  setValue,
  defaultPesticide,
}) =>{
  // console.log('errors', errors);
  // useMemo to memoize the stateData array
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

    const{fields, 
        append,
        remove,
    } =useFieldArray({
        control,
        name: `${namePrefix}.pesticides`
    })
 return (
   <View style={styles.manufactureContainer}>
     {/* Header with unit name and toggle. Optionally, show a delete icon for the unit if onDeleteUnit is provided */}
     {fields.map((pesticideField, index) => {
       const path = `${namePrefix}.pesticides.${index}.pesticidesOption`;
       const selectedOption = watch(path as keyof Partial<MarketingAmendmentType>);
       const selectedCategory = watch(
         `${namePrefix}.pesticides.${index}.pesticidesCategory` as keyof Partial<MarketingAmendmentType>,
       );

       const pesticideErrors =
         (errors as any)[namePrefix.split('.')[0]]?.[namePrefix.split('.')[1]]?.[Number(namePrefix.split('.')[2])]?.pesticides?.[index]
           || {};
        // console.log('pesticideErrors', pesticideErrors);
       const bannedList = watch(
         `${namePrefix}.pesticides.${index}.name` as keyof Partial<MarketingAmendmentType>,
       );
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
           bannedList as string,
         ) ||
           BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(
             bannedList as string,
           ));
       const validityValue = watch(
         `${namePrefix}.pesticides.${index}.validityType` as keyof Partial<MarketingAmendmentType>,
       );
       return (
         <View key={pesticideField.id} style={styles.pesticideContainer}>
           <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
             <Text>Pesticide {index + 1}</Text>
             {index > 0 && (
               <TouchableOpacity
                 onPress={() =>
                   confirmDelete(`Are you sure you want to delete pesticide ${index + 1}?`, () =>
                     remove(index),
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
             name={`${namePrefix}.pesticides.${index}.pesticidesOption`}
             label="pesticidesOption"
             data={[
               { value: 'text', label: 'Enter Pesticides' },
               { value: 'dropdown', label: 'Choose Pesticides' },
             ]}
             onSelect={(value) => {
               if (value === 'text') {
                 setValue(
                   `${namePrefix}.pesticides.${index}.pesticidesCategory` as keyof Partial<MarketingAmendmentType>,
                   '',
                 );
                 setValue(
                   `${namePrefix}.pesticides.${index}.name` as keyof Partial<MarketingAmendmentType>,
                   '',
                 );
               }
             }}
             errorMessage={pesticideErrors?.pesticidesOption?.message}
           />
           {selectedOption === 'text' ? (
             <View>
               <OLMSInputField
                 label="Name of the Insecticide"
                 control={control}
                 name={`${namePrefix}.pesticides.${index}.name`}
                 errorMessage={pesticideErrors?.name?.message}
               />
               {isBanned && (
                 <Text style={styles.helpText}>
                   {bannedList as string} is banned for manufacture/import and use in India.
                 </Text>
               )}
             </View>
           ) : selectedOption === 'dropdown' ? (
             <View>
               <OLMSSelectField
                 control={control}
                 name={`${namePrefix}.pesticides.${index}.pesticidesCategory`}
                 label="Select Insecticide"
                 data={subCategoryData}
                 errorMessage={pesticideErrors?.pesticidesCategory?.message}
               />
               <OLMSSelectField
                 control={control}
                 name={`${namePrefix}.pesticides.${index}.name`}
                 label="Name of the Insecticide"
                 data={productsData()}
                 errorMessage={pesticideErrors?.name?.message}
               />
               {isBanned && (
                 <Text style={styles.helpText}>
                   {bannedList as string} is banned for manufacture/import and use in India.
                 </Text>
               )}
             </View>
           ) : null}
           <OLMSInputField
             label="Trade name"
             control={control}
             name={`${namePrefix}.pesticides.${index}.tradeName`}
             errorMessage={pesticideErrors?.tradeName?.message}
           />
           <OLMSInputField
             label="CIB & RC Registration number"
             control={control}
             name={`${namePrefix}.pesticides.${index}.cibrcRegistrationNo`}
             errorMessage={pesticideErrors?.cibrcRegistrationNo?.message}
           />
           <OLMSDatePicker
             label="CIB & RC Date of Issue"
             control={control}
             name={`${namePrefix}.pesticides.${index}.cibrcDateOfIssue`}
             errorMessage={pesticideErrors?.cibrcDateOfIssue?.message}
             allowPastDates={true}
           />
           <OLMSSelectField
             label="CIB & RC Validity"
             data={stateData}
             control={control}
             name={`${namePrefix}.pesticides.${index}.validityType`}
             errorMessage={pesticideErrors?.validityType?.message}
           />
           {validityValue === 'date' && (
             <OLMSDatePicker
               label="Valid upto"
               control={control}
               name={`${namePrefix}.pesticides.${index}.licenseValidity`}
               errorMessage={pesticideErrors?.licenseValidity?.message}
               allowPastDates={false}
             />
           )}
           {/* {requiresAgreement && (
                          <OLMSInputField
                            label="Agreement Period"
                            control={control}
                            name={`${namePrefix}.pesticides.${index}.agreementPeriod`}
                            errorMessage={pesticideErrors?.agreementPeriod?.message}
                          />
                        )} */}
         </View>
       );
     })}
     <View style={styles.addButtonContainer}>
       <OLMSButton
         title="+ Add Pesticide"
         onPress={() => append({ ...defaultPesticide } as Pesticide)}
         // disabled={!isLastPesticideValid(unitType, unitIndex, requiresAgreement) || pesticideFields.length >= 150}
         buttonSizeStyle={styles.addButton}
         buttonStyle={styles.previewButton}
       />
     </View>
   </View>
 );
}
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
        color: theme.colors.olms_primary_white,
        fontWeight: '500',
    },
    previewButton: {
      paddingLeft: Platform.OS === 'android' ? 10 : 30,
      paddingRight: Platform.OS === 'android' ? 10 : 20,
      marginBottom: Platform.OS === 'android' ? 0 : 20,
      marginLeft: Platform.OS === 'android' ? 0 : -20,
      color: theme.colors.olms_primary_white,
      fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    helpText: { fontSize: theme.fontSizes.olms_medium, fontWeight: 500, marginVertical: 5 },
});

export default PesticideFormItem;