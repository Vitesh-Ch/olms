import { Platform, StyleSheet } from 'react-native';
import { theme } from '../../theme/core';

export const formStyles = StyleSheet.create({
  sixth_form_head: {
    padding: 5,
  },
  sixth_form: {
    margin: 20,
    padding: 0,
  },
  header_view: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sixth_header_text: {
    color: theme.colors.olms_dark_teal,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
  },
  asterisk: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_normal,
    marginLeft: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    marginTop: 20,
  },
  prevButton: {
    borderRadius: 5,
    paddingVertical: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginBottom: 10,
    marginRight: Platform.OS === 'android' ? 0 : 45,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '500',
  },
  PreviewButton: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
  },
  nextButtonSize: {
    width: 100,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  nonNotifiedButtonSize: {
    width: 200,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  addButton: {
    width: '100%',
  },
  addPreviewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});
