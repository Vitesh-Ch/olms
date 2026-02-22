import React, { useEffect, useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import seedImage from '../shared/assets/pesticides_logo.png';
import { styles } from '../theme/stylesheet';
import OLMSButton from '../shared/components/OLMSButton';
import { Messages } from '../../shared/utilities/messages';
import OLMSSelectField from '../shared/components/OLMSSelectField';
import { useForm } from 'react-hook-form';
import { SubCategory } from '../../shared/utilities/enum/type';
interface PesticidesModalProps {
  selectedOption: 'District' | 'State';
  handleSelectOption: (option: 'District' | 'State') => void;
  pesticideOption: string;
  handleSubmit: (
    selectedOption: 'District' | 'State',
    selectedType?: string,
    categoryOption?: string,
  ) => Promise<void>;
  handleCloseModal: () => void;
}

const PesticidesModal = ({ handleSubmit, handleCloseModal }: PesticidesModalProps) => {
  const { control, watch, getValues, setValue } = useForm();
  const [selectedCategoryOption, setSelectedCategoryOption] = useState('');
  const [selectedOption, setSelectedOption] = useState<'District' | 'State'>('District');

  const selectedApplicationType =
    selectedOption === 'District'
      ? watch('districtApplicationType')
      : watch('stateApplicationType');
  const windowHeight = Dimensions.get('window').height;
  const maxHeight = windowHeight * 0.7;

  useEffect(() => {
    if (selectedApplicationType !== 'marketing' && selectedApplicationType !== 'manufacturing') {
      setSelectedCategoryOption('');
      setValue('categoryOptions', '');
    }
  }, [selectedApplicationType, setValue]);

  const applicationTypeData = [
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'commercial_pco_fumigation', label: 'Commercial_PCO_Fumigation' },
    { value: 'bio_pesticides', label: 'BioPesticides' },
  ];

  const districtTypeData = [
    { value: "commercial_pco_non_fumigation_license", label: "Commercial PCO - Non Fumigation License" },
    { value: "insecticide_license", label: "Insecticide License" },
  ];
  const manufacturingOptions = [
    {
      label: 'Manufacturing Pesticides Formulations',
      value: SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS,
    },
    {
      label: 'Manufacturing Pesticides Technicals',
      value: SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS,
    },
    {
      label: 'Both Formulations & Technicals',
      value: SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS,
    },
    { label: 'Leave License', value: SubCategory.LEAVE_LICENSE },
    { label: 'NOC - Form B', value: SubCategory.NOC_FORM_B },
  ];

  const marketingOptions = [
    { label: 'Own Products within AP', value: SubCategory.OWN_PRODUCTS_WITH_IN_AP },
    { label: 'Own Products other than AP', value: SubCategory.OWN_PRODUCTS_OTHER_THAN_AP },
    { label: 'Own and Co-Marketing Products', value: SubCategory.OWN_PRODUCTS_AND_CO_MARKETING },
    {
      label: 'Own Products - Marketed by Others',
      value: SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS,
    },
  ];

  const handleApply = () => {
    const selectedCategoryOption = getValues('categoryOptions');
    handleSubmit(selectedOption, selectedApplicationType, selectedCategoryOption);
    // console.log('Selected Option:', selectedOption);
    // console.log('Selected Application Type:', selectedApplicationType);
    // console.log('Selected Category Option:', selectedCategoryOption);
  };
  return (
    <View style={[styles.modalContentContainer, { maxHeight }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <View style={styles.flexReverse}>
            <Ionicons name="close-sharp" size={20} color="#2F4859" onPress={handleCloseModal} />
          </View>
          <View style={styles.alignItemsCenter}>
            <Image source={seedImage} style={styles.seedLogo} />
          </View>
          <View style={styles.alignItemsCenter}>
            <Text style={[styles.textColor, styles.modalHeadingText]}>
              {Messages.pesticides_modal_title}
            </Text>
            <Text style={[styles.modalSmallTextColor, styles.smallText]}>
              {Messages.Pesticides_Description}
            </Text>
          </View>

          <View style={styles.radioButtonContainer}>

            <TouchableOpacity
              style={[
                styles.radioButton,
                selectedOption === 'State' ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => setSelectedOption('State')}>
              <View
                style={[
                  styles.radioCircle,
                  selectedOption === 'State'
                    ? styles.selectedRadioCircle
                    : styles.unSelectedRadioCircle,
                ]}>
                {selectedOption === 'State' && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  selectedOption === 'State'
                    ? styles.selectedRadioText
                    : styles.unSelectedRadioText,
                ]}>
                {Messages.DisplayMessages.state}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioButton,
                selectedOption === 'District' ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => setSelectedOption('District')}>
              <View
                style={[
                  styles.radioCircle,
                  selectedOption === 'District'
                    ? styles.selectedRadioCircle
                    : styles.unSelectedRadioCircle,
                ]}>
                {selectedOption === 'District' && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  selectedOption === 'District'
                    ? styles.selectedRadioText
                    : styles.unSelectedRadioText,
                ]}>
                {Messages.DisplayMessages.district}
              </Text>
            </TouchableOpacity>

            
          </View>

          {selectedOption === 'District' && (
            <View style={{ marginHorizontal: 15 }}>
              <OLMSSelectField
                label="Type of the Application"
                data={districtTypeData}
                control={control}
                name="districtApplicationType"
              />
            </View>
          )}

          {selectedOption === 'State' && (
            <View style={{ marginHorizontal: 15 }}>
              <OLMSSelectField
                label="Type of the Application"
                data={applicationTypeData}
                control={control}
                name="stateApplicationType"
              />
              {selectedApplicationType === 'marketing' && (
                <View>
                  {marketingOptions.map((option) => (
                    <View style={styles.marketingRadioButtonContainer} key={option.value}>
                      <TouchableOpacity
                        style={[
                          styles.marketingRadioButton,
                          selectedCategoryOption === option.value
                            ? styles.selectedRadio
                            : styles.unselectedRadio,
                        ]}
                        onPress={() => {
                          setSelectedCategoryOption(option.value);
                          setValue('categoryOptions', option.value);
                        }}>
                        <View
                          style={[
                            styles.radioCircle,
                            selectedCategoryOption === option.value
                              ? styles.selectedRadioCircle
                              : styles.unSelectedRadioCircle,
                          ]}>
                          {selectedCategoryOption === option.value && (
                            <View style={styles.innerCircle} />
                          )}
                        </View>
                        <Text
                          style={[
                            styles.radioText,
                            selectedCategoryOption === option.value
                              ? styles.selectedRadioText
                              : styles.unSelectedRadioText,
                          ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {selectedApplicationType === 'manufacturing' && (
                <View>
                  {manufacturingOptions.map((option) => (
                    <View style={styles.marketingRadioButtonContainer} key={option.value}>
                      <TouchableOpacity
                        style={[
                          styles.marketingRadioButton,
                          selectedCategoryOption === option.value
                            ? styles.selectedRadio
                            : styles.unselectedRadio,
                        ]}
                        onPress={() => {
                          setSelectedCategoryOption(option.value);
                          setValue('categoryOptions', option.value);
                        }}>
                        <View
                          style={[
                            styles.radioCircle,
                            selectedCategoryOption === option.value
                              ? styles.selectedRadioCircle
                              : styles.unSelectedRadioCircle,
                          ]}>
                          {selectedCategoryOption === option.value && (
                            <View style={styles.innerCircle} />
                          )}
                        </View>
                        <Text
                          style={[
                            styles.radioText,
                            selectedCategoryOption === option.value
                              ? styles.selectedRadioText
                              : styles.unSelectedRadioText,
                          ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          <OLMSButton
            title="Apply"
            onPress={handleApply}
            buttonStyle={styles.buttonText}
            buttonSizeStyle={styles.buttonSize}
          />
        </View>
        {/* }} */}

        {/* <OLMSButton
        title="Apply"
        onPress={handleApply}
        buttonStyle={styles.buttonText}
        buttonSizeStyle={styles.buttonSize}
      /> */}
      </ScrollView>
    </View>
  );
};

export default PesticidesModal;
