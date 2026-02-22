import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { Checkbox } from "react-native-paper";

interface SelectableCardProps {
    checked :boolean;
    disabled?:boolean;
    onPress: () => void ;
    children : React.ReactNode;
}

const SelectableCard :React.FC<SelectableCardProps> =({checked,disabled,onPress,children }) => (

    <TouchableOpacity
    disabled={disabled}
    onPress={onPress}
    style={[styles.checkboxContainer]}

    >
        <View style={styles.checkboxWrapper}>
              <Checkbox
          status={checked ? 'checked' : 'unchecked'}
          disabled={disabled}
          onPress={onPress}
          color="black"
        />
        </View>
        <View style={styles.textWrapper}>
            {children}
        </View>
        
    </TouchableOpacity>
)
export default SelectableCard;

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