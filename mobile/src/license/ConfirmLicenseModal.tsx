import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import OLMSButton from '../shared/components/OLMSButton';
import OLMSButtonField from '../shared/components/OLMSButtonField';
import { theme } from '../theme/core';
import { styles } from '../theme/stylesheet';

type ConfirmLinkModalProps = {
  visible: boolean;
  text:string;
  onConfirm: () => void;
  onCancel: () => void;
  isText :boolean
};

const ConfirmLinkModal: React.FC<ConfirmLinkModalProps> = ({
  visible,
  text,
  onConfirm,
  onCancel,
  isText,
}) => {
  if (!visible) return null;

  return (
    <View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText ,{marginBottom:15}]}>{text}</Text>
      </View>
      
      <View style={[confirmStyles.buttonContainer ,  isText && { justifyContent: 'flex-end' }]}>
       { !isText && <OLMSButtonField
          title="Cancel"
          onPress={() => onCancel()}
          customStyle={confirmStyles.deleteBtn}
          customText={confirmStyles.deleteBtnText}
        />}
         <OLMSButton
          title="Proceed"
          onPress={onConfirm}
          buttonStyle={confirmStyles.buttonText}
          buttonSizeStyle={confirmStyles.buttonSize}
        />
      </View>
    </View>
  );
};

export default ConfirmLinkModal;


const confirmStyles = StyleSheet.create({
   deleteBtn: { borderColor: theme.colors.olms_error_red, borderWidth: 1.5, width: 120 },
  deleteBtnText: { color: theme.colors.olms_error_red },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  buttonSize: { width: 100 },
  buttonText: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: '600',
  },
});
