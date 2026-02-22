import { StyleSheet } from "react-native";

export const modalStyles = StyleSheet.create({
    otpButton: {
        width: 150
    },
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 5,
        marginVertical: 10
    },
    buttonImage: {
        width: 20,
        height: 20,
        marginRight: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 10
    },
    view: {
        display: 'flex',
        flexDirection: 'row',
        marginLeft: 15
    }
})