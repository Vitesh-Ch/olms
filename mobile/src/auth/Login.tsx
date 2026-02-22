import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { styles } from '../theme/stylesheet';
import { Messages } from '../../shared/utilities/messages';
import { authStyles } from './auth.style';
import { useAuth } from '../composable/auth';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import OTPform from './OTPform';
import CredentialsForm from './CredentialsForm';

export interface RegisterProps {
  setIsLogin: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface FormData {
  number: string;
}

function Login({ setIsLogin }: RegisterProps): React.JSX.Element {
  const [showExtraUI, setShowExtraUI] = useState(true);
  const { method, role } = useAuth();

  return (
    <KeyboardAwareScrollView>
      <View>
        <View style={authStyles.registerAndLoginContainer}>
          {showExtraUI && <>
            <Text style={authStyles.authTitle}>{role === 'applicant' ? Messages.DisplayMessages.login_acc : Messages.DisplayMessages.staff_acc}</Text>
            <Text style={authStyles.subText}>{Messages.DisplayMessages.login_sub_title}</Text>
          </>
          }
          <View style={styles.alignStart}>
            {method === 'otp' ?
               (
                 <OTPform setIsLogin={setIsLogin} onOtpStart={() => setShowExtraUI(false)} />
               )
               : (<CredentialsForm />
               )}
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}

export default Login;

