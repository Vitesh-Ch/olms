import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootStackParamList, UserTabsParamList } from './RootStackParam';
import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Text, View } from 'react-native';
import { styles } from '../theme/stylesheet';
import Initial from '../initial/Initial';
import Auth from '../auth/Auth';
import Home from '../home/Home';
import LicenceScreens from '../license/LicenseScreens';
import Profile from '../home/Profile';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<UserTabsParamList>();

function Alerts() {
  return (
    <View style={styles.container}>
      <Text>Alerts</Text>
    </View>
  );
}

function getTabBarIcon(routeName: string, color: string, size: number) {
  let iconName;
  if (routeName === 'Home') {
    iconName = 'home';
  } else if (routeName === 'Alerts') {
    iconName = 'email';
  } else if (routeName === 'Licence') {
    iconName = 'file-document';
  } else if (routeName === 'Profile') {
    iconName = 'account';
  } else {
    iconName = '';
  }
  return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
}

function UserTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => getTabBarIcon(route.name, color, size),
        tabBarActiveTintColor: 'green',
        tabBarInactiveTintColor: 'gray',
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
      })}>
      <Tab.Screen name="Home" component={Home} options={{ headerShown: false }} />
      <Tab.Screen name="Alerts" component={Alerts} options={{ headerShown: false }} />
      <Tab.Screen
        name="Licence"
        component={LicenceScreens}
        options={{ headerShown: false }}
        initialParams={{ screen: 'MyLicense' }}
      />
      <Tab.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
}

export const AppStack: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName={'UserTabs'}>
      {/* <Stack.Screen name="Initial" component={Initial} options={{ headerShown: false }} />
      <Stack.Screen name="Auth" component={Auth} options={{ headerShown: false }} /> */}
      <Stack.Screen name="UserTabs" component={UserTabs} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
};
