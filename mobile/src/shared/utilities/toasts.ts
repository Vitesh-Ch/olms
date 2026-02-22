import Toast from 'react-native-toast-message';


export const showErrorToast = (message: string) => {
  Toast.show({
    type: 'error',
    text2: message,
    position: 'top',
    visibilityTime: 4000,
    autoHide: true,
    topOffset: 50,
  });
};

export const showSuccessToast = (message: string) => {
  Toast.show({
    type: 'success',
    text2: message,
    position: 'top',
    visibilityTime: 4000,
    autoHide: true,
    topOffset: 50,
    props: {
      style: { borderLeftColor: 'pink' },
    },
    text1Style: { fontSize: 15, fontWeight: '400' },
  });
};

