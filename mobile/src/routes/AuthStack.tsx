import { createStackNavigator } from "@react-navigation/stack";
import { AuthStackParamList } from "./RootStackParam";
import Initial from "../initial/Initial";
import Auth from "../auth/Auth";

const AuthStack = createStackNavigator<AuthStackParamList>();

export const AuthStackFlow = () => (
    <AuthStack.Navigator initialRouteName="Initial" screenOptions={{ headerShown: false }}>
        <AuthStack.Screen name="Initial" component={Initial} />
        <AuthStack.Screen name="Auth" component={Auth} />
    </AuthStack.Navigator>
)