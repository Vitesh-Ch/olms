import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import seedImage from '../shared/assets/seedImage.png';
import { styles } from '../theme/stylesheet';
import OLMSButton from '../shared/components/OLMSButton';
import { Messages } from '../../shared/utilities/messages';
import OLMSSelectField from '../shared/components/OLMSSelectField';
import { useForm } from 'react-hook-form';
import { SubCategory } from '../../shared/utilities/enum/type';

type SeedLicenseModalProps = {
  selectedOption: 'District' | 'State';
  handleSelectOption: (option: 'District' | 'State') => void;
  handleSubmit: (option: 'District' | 'State', appType?: SubCategory) => void;
  handleCloseModal: () => void;
};

const SeedLicenseModal = ({
  selectedOption,
  handleSelectOption,
  handleSubmit,
  handleCloseModal,
}: SeedLicenseModalProps) => {
  const { control, getValues } = useForm();
  const applicationTypeData = [
    { value: SubCategory.NOTIFIED, label: 'Notified' },
    { value: SubCategory.NON_NOTIFIED, label: 'Non-notified' },
    { value: SubCategory.BOTH, label: 'Both' },
  ];

  return (
    <View>
      <View style={styles.flexReverse}>
        <Ionicons name="close-sharp" size={20} color="#2F4859" onPress={handleCloseModal} />
      </View>
      <View style={styles.alignItemsCenter}>
        <Image source={seedImage} style={styles.seedLogo} />
      </View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText]}>
          {Messages.DisplayMessages.seed_modal_text}
        </Text>
        <Text style={[styles.modalSmallTextColor, styles.smallText]}>
          {Messages.DisplayMessages.seed_modal_subText}
        </Text>
      </View>

      {/* Radio Buttons */}
      <View style={styles.radioButtonContainer}>
        <TouchableOpacity
          style={[
            styles.radioButton,
            selectedOption === 'District' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => handleSelectOption('District')}>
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
              selectedOption === 'District' ? styles.selectedRadioText : styles.unSelectedRadioText,
            ]}>
            {Messages.DisplayMessages.district}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.radioButton,
            selectedOption === 'State' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => handleSelectOption('State')}>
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
              selectedOption === 'State' ? styles.selectedRadioText : styles.unSelectedRadioText,
            ]}>
            {Messages.DisplayMessages.state}
          </Text>
        </TouchableOpacity>
      </View>
      {selectedOption === 'State' && (
        <View style={{ paddingHorizontal: 15 }}>
          <OLMSSelectField
            label="Type of the Application"
            data={applicationTypeData}
            control={control}
            name={`stateApplicationType`}
          />
        </View>
      )}

      <OLMSButton
        title="Apply now"
        onPress={() => handleSubmit(selectedOption, getValues('stateApplicationType'))}
        buttonStyle={styles.buttonText}
        buttonSizeStyle={styles.buttonSize}
      />
    </View>
  );
};

export default SeedLicenseModal;
