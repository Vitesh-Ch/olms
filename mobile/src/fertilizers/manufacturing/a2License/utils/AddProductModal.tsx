import React from 'react';
import {
    Modal,
    View,
    Text,
    Pressable,
    StyleSheet,
    Dimensions,
    TouchableWithoutFeedback,
    Keyboard,
    Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useForm } from 'react-hook-form';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import OLMSA2MultiSelectField from './OLMSA2MultiSelectField';

const { width, height } = Dimensions.get('window');

interface AddProductModalProps {
    visible: boolean;
    onClose: () => void;
    manufacturingCategories: { label: string; value: string }[];
    existingCategories: string[];
    onAddProduct: (newCategories: string[]) => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({
    visible,
    onClose,
    manufacturingCategories,
    existingCategories,
    onAddProduct,
}) => {
    const { control, handleSubmit, reset } = useForm<{ subCategories: string[] }>({
        defaultValues: { subCategories: [] },
    });

    const availableOptions = manufacturingCategories.filter(
        (cat) => !existingCategories.includes(cat.value)
    );

    const handleSave = (data: { subCategories: string[] }) => {
        // console.log('🧩 Modal will add these subCategories:', data.subCategories);
        onAddProduct(data.subCategories);
        reset();
        onClose();
    };
    return (
        <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.overlay}>
                    <View style={styles.container}>
                        <Pressable style={styles.closeButton} onPress={onClose}>
                            <Ionicons name="close" size={24} color="#333" />
                        </Pressable>
                        <Text style={styles.heading}>Add More Products</Text>
                        <OLMSA2MultiSelectField
                            label="Select Categories"
                            data={availableOptions}
                            name="subCategories"
                            control={control}
                        />
                        <View style={styles.buttonRow}>
                            <OLMSButton
                                title="Add"
                                onPress={handleSubmit(handleSave)}
                                buttonSizeStyle={styles.nextButtonSize}
                                buttonStyle={styles.previewButton}
                            />
                        </View>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

export default AddProductModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        width: width * 0.9,
        maxHeight: height * 0.8,
        backgroundColor: theme.colors.olms_primary_white,
        borderRadius: 16,
        padding: 20,
        elevation: 5,
        shadowColor: theme.colors.olms_primary_black,
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
    },
    closeButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        zIndex: 10,
        padding: 6,
    },
    heading: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 20,
        color: theme.colors.olms_primary_black,
    },
    buttonRow: {
        marginTop: 20,
        flexDirection: 'row-reverse',
        padding: 10
    },
    nextButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    previewButton: {
        textAlign: 'right',
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -30,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
});
