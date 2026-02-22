import { StyleSheet, Platform } from 'react-native';
import { theme } from './core';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'black',
  },
  container0: {
    flex: 1,
    justifyContent: 'space-between',
  },
  container1: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '10%',
  },
  container2: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom:'10%'
  },
  container3: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom:'10%'
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  logoTitle: {
    // marginLeft: "20%",
    // marginTop: "10%",
  },
  logo: {
    // marginLeft: "25%",
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    color: theme.colors.olms_primary_white,
  },
  homeContainer: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 20 : 0,
  },
  imageContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  imageStyle: {
    marginHorizontal: 20,
    marginVertical: 20,
    alignSelf: 'center',
  },
  input: {
    borderColor: theme.colors.olms_success_green,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    width: 350,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
  },
  helpText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
  },
  buttonText: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: Platform.OS === 'ios' ? 20 : 0,
    marginRight: Platform.OS === 'android' ? 0 : 10,
  },
  adjustButton:{
    paddingHorizontal: 8,
  },
  item: {
    marginTop: 15,
    height: 90,
    borderRadius: 5,
    alignSelf: 'center',
    width:'90%'
  },
  buttonSize: {
    width: 200,
  },
  flexReverse: {
    flexDirection: 'row-reverse',
  },
  alignItemsCenter: {
    alignItems: 'center',
  },
  selectField: {
    marginHorizontal: 15,
  },
  seedLogo: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textColor: {
    color: theme.colors.olms_dark_teal,
    textAlign: 'center',
  },
  modalSmallTextColor: {
    color: theme.colors.olms_primary_black,
    textAlign: 'center',
    marginBottom: 10,
  },
  smallText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    marginTop: 5,
  },
  modalHeadingText: {
    fontSize: theme.fontSizes.olms_medium_large,
    fontWeight: '600',
    marginTop: 15,
  },
  // radio buttons
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginVertical: 20,
    gap: 30,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
  },
  marketingRadioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginVertical: 10,
    gap: 30,
  },
  marketingRadioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '100%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  selectedCircle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  // radio buttons end

  // modal css
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: Platform.OS === 'ios' ? 0.99 : 0.95,
  },
  modalContent: {
    width: '90%',
    padding: 20,
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 5,
  },
  // modal css end

  // Image slide
  imageSlideContainer: {
    width: '100%',
    height: 200,
    position: 'relative',
    marginTop: 10,
    marginBottom: 50,
  },
  slideImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginRight: 40,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'gray',
    margin: 5,
  },
  activeIndicator: {
    backgroundColor: '#fff',
  },

  // Input field
  inputLabel: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_light_gray,
    fontFamily: theme.fonts.olms_medium,
  },
  inputError: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_medium,
  },
  // Input field end

  // Button css
  buttonContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gradientBackground: {
    borderRadius: 5,
    paddingVertical: 10,
    paddingHorizontal: 0,
    width: 'auto',
    height: Platform.OS === 'ios' ? 65 : 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Button css end

  alignStart: {
    alignSelf: 'stretch',
    marginLeft: 30,
    marginRight: 30,
  },
  errorText: {
    color: 'red',
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },

  inputButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 30,
  },
  modalContentContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  scrollContent: {
    paddingBottom: 24,
  },
});
