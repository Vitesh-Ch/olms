import React from 'react';
import {
  SafeAreaView,
  Image,
  Text,
  TouchableOpacity,
  ImageBackground,
  StyleSheet,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../routes/RootStackParam';
import { styles } from '../theme/stylesheet';
import backGroundImage from '../shared/assets/background.png';
import title from '../shared/assets/title.png';
import apGovLogo from '../shared/assets/andhra-pradesh-state-Logo.png';

type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Initial'>;

function Initial(): React.JSX.Element {
  const navigation = useNavigation<LoginScreenNavigationProp>();

  const onPress = () => {
    navigation.navigate('Auth');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground source={backGroundImage} style={styles.backgroundImage}>
        <View style={styles.container0}>
          <View style={styles.container1}>
            <Image source={title} style={styles.logoTitle} />
          </View>
          <View style={styles.container2}>
            <Image source={apGovLogo} style={styles.logo} />
          </View>
          <View style={styles.container3}>
            <TouchableOpacity style={initialStyles.button} onPress={onPress}>
              <Text>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

export default Initial;

export const initialStyles = StyleSheet.create({
  button: {
    width: '85%',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 5,
    alignSelf: 'center',
  },
});
