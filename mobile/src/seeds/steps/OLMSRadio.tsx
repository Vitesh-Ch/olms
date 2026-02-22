import { Controller } from "react-hook-form";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { ProcessingType } from "../../../shared/interfaces/additionalInterfaces/seedsShared.interface";
import { styles } from "../../theme/stylesheet";

interface OLMSRadioButtonProps {
  control: any;
  name: string;
  options: { label: string; value: ProcessingType }[];
  errorMessage?: string;
}

const OLMSRadioButton: React.FC<OLMSRadioButtonProps> = ({ control, name, options, errorMessage }) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <View style={radioStyles.wrapper}>
          <View style={radioStyles.container}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.radioButton,
                  value === option.value ? styles.selectedRadio : styles.unselectedRadio,
                ]}
                onPress={() => onChange(option.value)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    value === option.value ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                  ]}
                >
                  {value === option.value && <View style={styles.innerCircle} />}
                </View>
                <Text
                  style={[
                    styles.radioText,
                    value === option.value ? styles.selectedRadioText : styles.unSelectedRadioText,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errorMessage ? (
            <Text style={radioStyles.errorText}>{errorMessage}</Text>
          ) : null}
        </View>
      )}
    />
  );
};


export default OLMSRadioButton;

const radioStyles = StyleSheet.create({
 wrapper: {
    width: '100%',
    marginVertical: 20,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 8,
    marginLeft: 4,
  },
});