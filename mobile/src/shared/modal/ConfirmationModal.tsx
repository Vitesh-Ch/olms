import React from 'react';
import { View, Text, Image } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { styles } from '../../theme/stylesheet';
import { Messages } from '../../../shared/utilities/messages';
import ShowModal from '../components/ShowModal';
import confirmation from '../assets/confirmationLogo.png';
import { theme } from '../../theme/core';

type NumberProps = {
  onClose: () => void;
  isConfirmation: boolean;
  id: string;
  fileName?: string;
  title: string;
  isLegacy?: boolean;
};

const ConfirmationModal: React.FC<NumberProps> = ({ onClose, isConfirmation, id, title , isLegacy }) => {
  const handleCloseModal = () => {
    onClose();
  };

  return (
    <ShowModal visible={isConfirmation} onClose={handleCloseModal}>
      <View style={styles.flexReverse}>
        <Ionicons name="close-sharp" size={20} color="#2F4859" onPress={handleCloseModal} />
      </View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText]}>
          {isLegacy ? `Your application linked sucessfully` :`${title} application submitted successfully`}
        </Text>
        <Image source={confirmation} style={{ backgroundColor: theme.colors.olms_dark_teal }} />
        <View style={{ flexDirection: 'row' }}>
          <Text
            style={{ color: theme.colors.olms_dark_teal, fontSize: theme.fontSizes.olms_small }}>
            {Messages.Modal.applicationID}
          </Text>
          <Text
            style={{ color: theme.colors.olms_dark_teal, fontSize: theme.fontSizes.olms_small }}>
            {id}
          </Text>
        </View>
      </View>
    </ShowModal>
  );
};

export default ConfirmationModal;
