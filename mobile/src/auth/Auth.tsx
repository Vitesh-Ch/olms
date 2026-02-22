import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native';
import Login from './Login';
import Register from './Register';
import OLMSLogoHeader from '../shared/components/OLMSLogoHeader';
import { authStyles } from './auth.style';


function InitializePage({ route }: { route: { params?: { isLogin?: boolean } } }): React.JSX.Element {
  const [isLogin, setIsLogin] = useState(false);

  useEffect(() => {
    if (route?.params?.isLogin) {
      setIsLogin(true);
    }
  }, [route?.params?.isLogin]);

  return (
      <SafeAreaView style={authStyles.authContainer}>
        <OLMSLogoHeader isAuth={true}>
          {isLogin ? <Login setIsLogin={setIsLogin} /> : <Register setIsLogin={setIsLogin} />}
        </OLMSLogoHeader>
      </SafeAreaView>
  );
}

export default InitializePage;
