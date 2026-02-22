import { StyleSheet, Text, View } from 'react-native';
import OLMSInputField from '../shared/components/OLMSInputField';
import { useForm, SubmitHandler } from 'react-hook-form';
import OLMSButton from '../shared/components/OLMSButton';
import { zodResolver } from '@hookform/resolvers/zod';
import { nameValidation, passwordValidation } from '../../shared/validation/validation-schema';
import z from 'zod';
import { styles } from '../theme/stylesheet';
import { MethodSwitcher, RoleSwitcher } from './Switchers';
import { useAuth } from '../composable/auth';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { showErrorToast, showSuccessToast } from '../shared/utilities/toasts';

interface CredentialForm {
  username: string;
  password: string;
}

const credentialsSchema = z.object({
  username: nameValidation('user name'),
  password: passwordValidation(),
});

interface CredentialsFormProps {}

export default function CredentialsForm({}: CredentialsFormProps) {
  const { loginStaffWithCredentials, role } = useAuth();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const {
    control,
    formState: { errors, isValid, isSubmitting },
    watch,
    handleSubmit,
  } = useForm<CredentialForm>({
    resolver: zodResolver(credentialsSchema),
    mode: 'onChange',
  });

  const username = watch(`username`);
  const password = watch(`password`);

  const handleLogin: SubmitHandler<CredentialForm> = async (data) => {
    if (role !== 'staff') {
      console.error('Credentials login is only available for staff');
      return;
    }

    showLoading();
    try {
      const response = await loginStaffWithCredentials(data.username, data.password);

      if (response.success) {
        showSuccessToast('Login successful!');
        console.log('Staff login successful');
        // The auth context will handle setting the authentication state
      } else {
        showErrorToast(response.message || 'Login failed');
        console.error('Staff login failed:', response.message);
      }
    } catch (error) {
      showErrorToast('Login failed. Please try again.');
      console.error('Login error:', error);
    } finally {
      hideLoading();
    }
  };

  return (
    <View>
      <OLMSInputField
        label={'Enter user name'}
        inputValue={username}
        name="username"
        control={control}
        errorMessage={errors.username?.message}
      />
      <OLMSInputField
        label={'Enter Password'}
        inputValue={password}
        name="password"
        control={control}
        errorMessage={errors.password?.message}
        secureTextEntry={true}
      />
      <RoleSwitcher />
      <MethodSwitcher />
      <OLMSButton
        title="Login"
        onPress={handleSubmit(handleLogin)}
        buttonStyle={styles.buttonText}
        buttonSizeStyle={{
          marginTop: 20,
          width: 350,
        }}
        disabled={!isValid || isSubmitting}
      />
    </View>
  );
}
