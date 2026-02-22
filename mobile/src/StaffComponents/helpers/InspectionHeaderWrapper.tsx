import { Keyboard, SafeAreaView, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native'
import React, { useRef } from 'react'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader'
import { theme } from '../../theme/core'

interface InspectionHeaderWrapperProps {
    children: React.ReactNode;
}

export default function InspectionHeaderWrapper({children}:InspectionHeaderWrapperProps) {
    const scrollViewRef = useRef<KeyboardAwareScrollView>(null);
    return (
        <OLMSLogoHeader isGradient={true}>
            <SafeAreaView style={styles.container}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <KeyboardAwareScrollView
                        ref={scrollViewRef}
                        enableOnAndroid={true}
                        keyboardShouldPersistTaps="handled"
                        contentContainerStyle={{ flexGrow: 1 }}
                        enableResetScrollToCoords={false}>
                            {children}
                    </KeyboardAwareScrollView>
                </TouchableWithoutFeedback>
            </SafeAreaView>
        </OLMSLogoHeader>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'stretch',

        backgroundColor: '#f8f9fa',
    },
    helpText: {
        color: theme.colors.olms_primary_dark_cyan,
        fontWeight: 'bold',
        fontSize: theme.fontSizes.olms_small,
    },
})