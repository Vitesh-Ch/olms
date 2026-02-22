import { View, TouchableOpacity, Text } from "react-native";
import { authStyles } from "./auth.style";
import { useAuth } from "../composable/auth";


export const RoleSwitcher = () => {
    const { setMethod, setRole, role } = useAuth();

    return (<View style={{ justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => {
            setRole(role === 'applicant' ? 'staff' : 'applicant');
            setMethod('otp');
        }}>
            <Text style={authStyles.opacityStyle}>
                {role === 'applicant' ? 'Login as staff' : 'Back to applicant login!'}
            </Text>
        </TouchableOpacity>

    </View>
    )
};

export const MethodSwitcher = () => {
    const {role ,method ,setMethod} = useAuth();
    if(role!=='staff'){
        return null;
    }
    return (
    <View style={{ justifyContent: 'center' }}>
        <TouchableOpacity onPress={() => setMethod(method === 'otp' ? 'credentials' : 'otp')}>
            <Text style={authStyles.opacityStyle}>
                {method === 'credentials' ? 'Login with mobile number' : 'Login with Username?'}
            </Text>
        </TouchableOpacity>
    </View>
    )
 };
