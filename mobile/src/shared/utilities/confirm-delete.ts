import { Alert } from 'react-native';

export const confirmDelete = (message: string, onConfirm: () => void, heading?: string) => {
  Alert.alert(heading ? heading : 'Confirm Deletion', message, [
    {
      text: 'Cancel',
      style: 'cancel',
    },
    {
      text: 'OK',
      onPress: onConfirm,
    },
  ]);
};
