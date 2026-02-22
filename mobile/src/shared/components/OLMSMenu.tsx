import React from 'react';
import { View } from 'react-native';
import { Menu, MenuOptions, MenuOption, MenuTrigger } from 'react-native-popup-menu';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme/core';

interface OLMSMenuOptions {
  option: string;
  disabled: boolean;
}

interface OLMSMenuProps {
  options: OLMSMenuOptions[];
  onPress: (option: string) => void;
}

const OLMSMenu: React.FC<OLMSMenuProps> = ({ options, onPress }) => {
  return (
    <View style={{ overflow: 'visible' }}>
      <Menu>
        <MenuTrigger>
          <MaterialCommunityIcons
            name="menu"
            size={24}
            color={theme.colors.olms_light_gray}
          />
        </MenuTrigger>

        <MenuOptions
          customStyles={{
            optionsContainer: { width: 150, marginLeft: -20, borderRadius: 5 },
            optionWrapper: {
              borderBottomWidth: 1,
              borderBottomColor: '#D0D0D0',
              paddingVertical: 15,
            },
            optionText: {
              fontSize: theme.fontSizes.olms_medium,
              marginLeft: 10,
              fontWeight: '500',
            },
          }}>
          {options.map((option, index) => (
            <MenuOption
              key={index}
              disabled={option.disabled}
              onSelect={() => onPress(option.option)}
              text={option.option}
            />
          ))}
        </MenuOptions>
      </Menu>
    </View>
  );
};

export default OLMSMenu;
