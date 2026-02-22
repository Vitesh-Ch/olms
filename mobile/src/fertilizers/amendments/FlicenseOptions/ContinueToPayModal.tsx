import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSButtonField from '../../../shared/components/OLMSButtonField';
import { theme } from '../../../theme/core';
import { styles } from '../../../theme/stylesheet';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { FertilizersManufacturingLicenseAmendments } from '../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';


type ContinueToPayModalProps = {

    handleOk: () => void;
    handleContinueToPay: () => void;
    handleCloseModal: () => void;
};

const ContinueToPayModal: React.FC<ContinueToPayModalProps> = ({

    handleOk,
    handleContinueToPay,
    handleCloseModal
}: ContinueToPayModalProps) => {
    const [selected, setSelected] = useState<string | null>(null);

    const onSubmit = () => {
        if (selected === 'YES') {
            handleOk();
        } else if (selected === 'CONTINUE') {
            handleContinueToPay();
        }
        handleCloseModal();
    }
    const options = [
        { label: 'Yes', value: 'YES' },
        { label: 'Continue to pay ', value: 'CONTINUE' },
    ];

    return (
        <View>
            <View style={styles.flexReverse}>
                <Ionicons
                    name="close-sharp"
                    size={20}
                    color="#2F4859"
                    onPress={handleCloseModal}
                />
            </View>
            <Text style={customstyles.fieldsheader}>Would you like to add new amendment?</Text>
            <View style={[
                customstyles.licenseContainer,
            ]}>
                {options.map((option) => (
                    <View
                        key={option.value}
                        style={[
                            customstyles.licenseOption,
                            selected === option.value && customstyles.selectedLicenseContainer,
                        ]}
                    >
                        <TouchableOpacity
                            style={customstyles.licenseButton}
                            onPress={() => setSelected(option.value)}
                        >
                            <View
                                style={[
                                    styles.radioCircle,
                                    selected === option.value
                                        ? styles.selectedRadioCircle
                                        : styles.unSelectedRadioCircle,
                                ]}
                            >
                                {selected === option.value && (
                                    <View style={styles.innerCircle} />
                                )}
                            </View>
                            <Text
                                style={[
                                    customstyles.licenseText,
                                    selected === option.value
                                        ? styles.selectedRadioText
                                        : styles.unSelectedRadioText,
                                ]}
                            >
                                {option.label}
                            </Text>
                        </TouchableOpacity>
                    </View>
                ))}
                <View style={customstyles.applybuttonContainer}>
                    <OLMSButton
                        title="Submit"
                        onPress={onSubmit}
                        buttonStyle={styles.buttonText}
                        buttonSizeStyle={styles.buttonSize}
                    />
                </View>
            </View>
        </View>
    );
};

export default ContinueToPayModal;

export const customstyles = StyleSheet.create({
        fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
        marginBottom:10,
        
    },
    applybuttonContainer: {
        marginTop: 20,
    },
    licenseContainer: {
        borderRadius: 8,
        overflow: 'hidden',
        marginTop: 10,
        backgroundColor: '#fff',

    },
    licenseOption: {
        padding: 10,
        borderRadius: 8,
        backgroundColor: '#fff',
        marginBottom: 10,
        borderWidth: 1,

    },
    selectedLicense: {
        backgroundColor: '#FFF',
    },
    licenseButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    licenseText: {
        fontSize: 16,
        marginLeft: 10,
    },
    selectedLicenseContainer: {
        borderColor: theme.colors.olms_primary_dark_cyan,
    }
});
