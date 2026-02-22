import React from 'react';

import { Image, Text, View, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import ShowModal from '../../../../shared/components/ShowModal';
import { styles } from '../../../../theme/stylesheet';
import { theme } from '../../../../theme/core';
import { formStyles } from '../../../../seeds/steps/formstyles';
import OLMSButton from '../../../../shared/components/OLMSButton';
type VerificationModalProps = {
  visible: boolean;
  id?:string;
  onClose: () => void;
  onProceed: () => void;
};

const ConformationModal: React.FC<VerificationModalProps> = ({
  visible,
  id,
  onClose,
onProceed,
}) => {
  return (
    <ShowModal visible={visible} onClose={onClose}>
      <View style={styles.flexReverse}>
        <Ionicons
          name="close-sharp"
          size={20}
          color="#2F4859"
          onPress={onClose}
        />
      </View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText]}>
          Your licence: {id} still valid till
        </Text>
        {/* <Image source={confirmation} style={{ backgroundColor: theme.colors.olms_dark_teal }} /> */}
        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <Text
            style={{
              color: theme.colors.olms_tomato_primary,
              fontSize: theme.fontSizes.olms_medium,
              marginBottom: 10,
            }}>
            03 Oct 2025
          </Text>
        </View>
        <OLMSButton
          title={'OK'}
          onPress={onProceed}
          // disabled={!isValid || isSubmitting}
        //   rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </ShowModal>
  );
};

export default ConformationModal;