import { StyleSheet, Platform } from "react-native";
import { theme } from "../theme/core";

export const LicenseStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  licenseContainer: {
    flex: 1,
    padding: 30,
  },
  header: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  renewalBtn: {
    width: Platform.OS === 'android' ? 130 : 130,

  },
  inspectionbutton:{
    width:150,
    height:40
  },
  gradientBtn: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  fertilizerButton: {
    paddingHorizontal: 4,
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: '600',
  },
  cardContainer: {
    padding: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 5,
    marginVertical: 10,
  },
  row: {
    flexDirection: 'row',
    padding: 5,
    flexWrap: 'wrap',
    alignItems: 'center',
    // marginTop: 5,
  },
  smallText: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 400,
    paddingHorizontal: 10,
    color: theme.colors.olms_light_gray_2,
  },
  space: { justifyContent: 'space-between' },
  refNo: {
    color: theme.colors.olms_dark_teal,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 500,
  },
  refValue: {
    color: theme.colors.olms_success_green,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  key: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    paddingLeft: 5,
    paddingVertical: 2,
  },
  value: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 500,
    paddingRight: 5,
    paddingVertical: 3,
    width: 150,
  },
  deleteBtn: { borderColor: theme.colors.olms_error_red, borderWidth: 1.5, width: 100 },
  deleteBtnText: { color: theme.colors.olms_error_red },
  buttonText: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: Platform.OS === 'ios' ? 20 : 0,
    marginRight: Platform.OS === 'android' ? 0 : 10,
  },
});
