import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { styles } from '../theme/stylesheet';
import OLMSButton from '../shared/components/OLMSButton';
import OLMSButtonField from '../shared/components/OLMSButtonField';
import { theme } from '../theme/core';
import { Form } from '../../shared/interfaces/license/myLicense.interface';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';

type DeleteLicenseModalProps = {
  license: Form |ApplicationFormSearchParams;
  handleDelete: (license: Form |ApplicationFormSearchParams) => void;
  handleCloseModal: () => void;
  isDraft?:boolean 
};

const DeleteLicenseModal: React.FC<DeleteLicenseModalProps> = ({
  license,
  handleDelete,
  handleCloseModal,
  isDraft
}: DeleteLicenseModalProps) => {
  return (
    <View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText]}>Confirm Deletion</Text>
        <Text style={[styles.modalSmallTextColor, styles.smallText]}>
          {`Are you sure you want to delete ${isDraft ? 'this draft' : (license as Form)?.number}?`}
        </Text>
      </View>

      <View style={deleteStyles.buttonContainer}>
        <OLMSButton
          title="Cancel"
          onPress={handleCloseModal}
          buttonStyle={deleteStyles.buttonText}
          buttonSizeStyle={deleteStyles.buttonSize}
        />
        <OLMSButtonField
          title="Delete"
          onPress={() => handleDelete(license)}
          customStyle={deleteStyles.deleteBtn}
          customText={deleteStyles.deleteBtnText}
        />
      </View>
    </View>
  );
};

export default DeleteLicenseModal;

const deleteStyles = StyleSheet.create({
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
