import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Checkbox } from 'react-native-paper';

interface OLMSCheckboxProps {
  text: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const OLMSCheckbox: React.FC<OLMSCheckboxProps> = ({ text, checked, onChange, disabled }) => {
  return (
    <View style={styles.checkboxContainer}>
      <View style={styles.checkboxWrapper}>
        <Checkbox
          status={checked ? 'checked' : 'unchecked'}
          disabled={disabled}
          onPress={() => onChange(!checked)}
          color="black"
        />
      </View>
      <TouchableOpacity onPress={() => onChange(!checked)} style={styles.textWrapper}>
        <Text style={styles.checkboxText}>{text}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default OLMSCheckbox;

const styles = StyleSheet.create({
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 1,
  },
  checkboxText: { 
    fontSize: 14,
    flexWrap:'wrap',
    flexShrink: 1,
    paddingRight: 5,
  },
  checkboxWrapper: {
    borderWidth: Platform.OS === 'ios' ? 1.5 : 0,
    borderRadius: 5,
    transform: [{ scale: Platform.OS === 'ios' ? 0.5 : 1 }],
  },
  textWrapper: {
    flex: 1,
  },
});
