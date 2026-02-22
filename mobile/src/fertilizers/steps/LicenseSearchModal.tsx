import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dimensions, Modal, View, ActivityIndicator, Text, FlatList, StyleSheet, Platform } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import z from "zod";
import { SearchLicenseDetails } from "../../../shared/interfaces/legacy/legacy.interface";
import { useAuth } from "../../composable/auth";
import { useFertilizers } from "../../composable/fertilizers";
import ConfirmLinkModal from "../../license/ConfirmLicenseModal";
import SelectableCard from "../../license/SelectableCard";
import OLMSButton from "../../shared/components/OLMSButton";
import OLMSInputField from "../../shared/components/OLMSInputField";
import ShowModal from "../../shared/components/ShowModal";
import { UserResponse } from "../../shared/interfaces/user-response.interface";
import OTPModal from "../../shared/modal/OTPModal";
import NumberModal from "../../shared/modal/PhoneNumberModal";
import { useKeychain } from "../../shared/utilities/async-storage";
import { theme } from "../../theme/core";

interface licenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (licenseNumber: string) => void;
}
const modalSchema = z.object({
    licenseNumber: z.string().min(3, { message: 'Please enter at least 3 characters.' }),
});
type FormData = z.infer<typeof modalSchema>;
const { width, height } = Dimensions.get('window');
const LicenseSearchModal: React.FC<licenseModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [isLoading, setLoading] = useState(false);
    const [showMatches, setShowMatches] = useState(false);
    const [matches, setMatches] = useState<SearchLicenseDetails[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  

    const { getAllSearchLicenses } = useFertilizers();
    const { getItem } = useKeychain();
    const { control, formState: { errors, isValid }, handleSubmit, reset, setError } = useForm({
        defaultValues: { licenseNumber: '' },
        mode: 'all',
        resolver: zodResolver(modalSchema)
    });

    const onSubmitInterval = async (data: FormData) => {
        if(isLoading) return; // Prevent multiple submissions
        console.log('triggered..')
        setLoading(true);
        try {
            const licenses: SearchLicenseDetails[] = await getAllSearchLicenses(data.licenseNumber) //actual api call reponse
            setMatches(licenses);
            setShowMatches(true);
        } catch (e) {
            setError('licenseNumber', { type: 'manual', message: 'An error occurred while fetching the license details.' });
        } finally {
            setLoading(false);
        }
    }
    const handleLink = () => {

        if (selectedIndex === null) return ;
            // onSubmit();pass on license number for linking
        const chosen = matches[selectedIndex];
        if (chosen.licenseNumber)
            onSubmit(chosen.licenseNumber);
            onClose();
    }
    console.log('matches[selectedIndex]: ', selectedIndex !== null ? matches[selectedIndex] : undefined)
    const LIST_MAX_HEIGHT = Dimensions.get('window').height * 0.3;
  

    return (
        <>
            {isLoading &&
                <Modal transparent animationType="none">
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#ffffff" />
                    </View>
                </Modal>}
            <View style={{ width: '100%', padding: 6}}>
                <View style={styles.closeIcon}>
                    <Ionicons name="close-sharp" size={20} onPress={() => onClose()} />
                </View>
                <Text style={styles.modalHeadingText}>Enter fertilizer license number</Text>
                <OLMSInputField
                    label="License number"
                    name='licenseNumber'
                    control={control}
                    // placeholder='Enter license number'
                    errorMessage={errors.licenseNumber?.message}

                />
                {showMatches &&
                    <>
                        <Text>{matches.length}{matches.length === 1 ? 'match' : 'matches'} found</Text>
                        <FlatList
                            data={matches}
                            style={[styles.list, { maxHeight: LIST_MAX_HEIGHT }]}
                            keyExtractor={(_, i) => i.toString()}
                            renderItem={({ item, index }) => {
                                const isSelected = selectedIndex === index;
                                return (
                                    <SelectableCard
                                        checked={isSelected}
                                        onPress={() => setSelectedIndex(isSelected ? null : index)}
                                    >
                                        {/* Bold, larger firm name */}
                                        <Text style={styles.firmName}>
                                            {`${item.firmName}`}
                                        </Text>
                                        <View>
                                            <Text style={styles.licenseNumber}>
                                                {item.licenseNumber}
                                            </Text>
                                        </View>
                                        <View style={{ height: 4 }} />

                                        {/* Normal address */}
                                        <Text style={styles.address}>
                                            {item.subDivision + ', ' +
                                                item.district + ', ' +
                                                item.mandal
                                                }
                                        </Text>
                                    </SelectableCard>
                                );
                            }}
                            ItemSeparatorComponent={() => <View style={styles.sep} />}
                        />
                    </>}
               
                <OLMSButton
                    title={showMatches&&  (selectedIndex!==null) ? 'Link' : 'Search'}
                    onPress={showMatches && (selectedIndex!==null) ? handleLink : handleSubmit(onSubmitInterval)}
                    disabled={!isValid}
                    buttonStyle={styles.fertilizerButton}
                    buttonSizeStyle={{marginTop:10}}
                />
            </View>
        </>

    )
}

export default LicenseSearchModal;

const styles = StyleSheet.create({
    closeIcon:{
        alignSelf:'flex-end'
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    modalHeadingText: {
        fontSize: theme.fontSizes.olms_medium_large,
        paddingVertical:8,
        fontWeight: '600',
        marginTop: 15,
        color: theme.colors.olms_dark_teal,
        textAlign: 'center',
    },
    list: {
        width: '100%',
        marginBottom: 16,
    },
    sep: {
        height: 1,
        backgroundColor: theme.colors.olms_light_gray,
    },
    fertilizerButton: {
        paddingHorizontal: 4,
        textAlign: 'left',
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginRight: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: '700',
        width:'100%'
    },
    firmName: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: '500'
    },
    licenseNumber: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: '400'
    },
    address: {
        fontSize: theme.fontSizes.olms_small,
        fontWeight: '400'
    }
})