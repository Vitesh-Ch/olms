import React from 'react';
import { Modal, View, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { styles } from '../../theme/stylesheet';

type ShowModalProps = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  customStle?: ViewStyle;
};

const ShowModal = ({ visible, onClose, children, customStle }: ShowModalProps) => (
  <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
    <LinearGradient
      colors={['#4BBA5C', '#0B5F72']}
      style={styles.modalBackground}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}>
      <View style={{ ...styles.modalContent, ...customStle }}>{children}</View>
    </LinearGradient>
  </Modal>
);

export default ShowModal;
