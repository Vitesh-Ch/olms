import { set, useForm } from 'react-hook-form';
import OLMSInputField from '../shared/components/OLMSInputField';
import { Modal, ActivityIndicator, Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { theme } from '../theme/core';
import OLMSButton from '../shared/components/OLMSButton';
import { useEffect, useState } from 'react';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { LegacyFertilizerDetails } from '../../shared/interfaces/legacy/legacy.interface';
import { FlatList } from 'react-native-gesture-handler';
import { useFertilizers } from '../composable/fertilizers';
import SelectableCard from './SelectableCard';
import ConfirmLinkModal from './ConfirmLicenseModal';
import ShowModal from '../shared/components/ShowModal';
import VerificationModal from '../shared/modal/VerificationModal';
import NumberModal from '../shared/modal/PhoneNumberModal';
import OTPModal from '../shared/modal/OTPModal';
import { useAuth } from '../composable/auth';
import { useKeychain } from '../shared/utilities/async-storage';
import { UserResponse } from '../shared/interfaces/user-response.interface';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface licenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (details: LegacyFertilizerDetails) => void;
}
const modalSchema = z.object({
    licenseNumber: z.string().min(3, { message: 'Please enter at least 3 characters.' }),
});
type FormData = z.infer<typeof modalSchema>;
const { width, height } = Dimensions.get('window');
const ExistingFertilizerModal: React.FC<licenseModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [isLoading, setLoading] = useState(false);
    const [showMatches, setShowMatches] = useState(false);
    const [userResponse, setUserResponse] = useState<UserResponse | null>(null);
    const [matches, setMatches] = useState<LegacyFertilizerDetails[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [showText , setShowText] = useState(false);
    const [otpModal, setOtpModal] = useState(false);
    const { mobileNumber } = useAuth();
    const [ModalVisible, setModalVisible] = useState(false);
    const { getAllLegacyDataForApplicant } = useFertilizers();
    const { getItem } = useKeychain();

    const [verificationModalVisible, setVerificationModalVisible] = useState(false);
    const { control, formState: { errors, isValid }, handleSubmit, reset, setError } = useForm({
        defaultValues: { licenseNumber: '' },
        mode: 'all',
        resolver: zodResolver(modalSchema)
    });
    useEffect(() => {
        const fetchResponse = async () => {
            const response: UserResponse | null = await getItem('responseData');
            console.log('Fetched user id:', response?.userId);
            setUserResponse(response);
        };
        fetchResponse();
    }, [])
    const onSubmitInterval = async (data: FormData) => {
        setLoading(true);
        try {
            const licenses: LegacyFertilizerDetails[] = await getAllLegacyDataForApplicant(data.licenseNumber) //actual api call reponse
            console.log('Fetched licenses:', licenses[0]?.formData);
            setMatches(licenses);
            setShowMatches(true);
        } catch (e) {
            setError('licenseNumber', { type: 'manual', message: 'An error occurred while fetching the license details.' });
        } finally {
            setLoading(false);
        }
    }
    const formatPremisesAddress = (p: {
        doorNo: string;
        location: string;
        vtc?: string;
        subDivision?: string;
        mmc?: string;
        district?: string;
        pinCode?: string;
    }) => {
        return [
            p.doorNo,
            p.location,
            p.vtc,
            p.subDivision,
            p.mmc,
            p.district,
            p.pinCode,
        ].filter((x) => x && x.trim().length > 0).join(',');
    }

    
    // const resetForm = () => {
    //     reset({ licenseNumber: '' });
    //     setShowMatches(false);
    //     setMatches([]);
    //     setSelectedIndex(null);
    // }

    const handleConfirm = () => {
        setShowConfirm(false);
        setModalVisible(true);
        // resetForm();
        // onClose();
    }

    const handleSecondModal = () => {
      setShowText(true);
    }
    const handleNavigate =() => {
        if (selectedIndex === null) return;
        const chosen = matches[selectedIndex];
        if (chosen.licenseNumber)
            onSubmit(chosen);
    }
    const handleCancelConfirm = () => {
        setShowConfirm(false);
    }
    const handleCloseModal = () => {
        setModalVisible(false);
    };
    const handleOpenOtpModal = (number: string) => {
        setModalVisible(false);
        setOtpModal(true);
    };
    const handleLink = () => {

        if (selectedIndex !== null) {
            // onSubmit();pass on license number for linking
            setShowConfirm(true);
        }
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
                <Text style={styles.modalHeadingText}>Enter existing fertilizer license number</Text>
                <OLMSInputField
                    label="License number"
                    name='licenseNumber'
                    control={control}
                    // placeholder='Enter license number'
                    errorMessage={errors.licenseNumber?.message}

                />
                <ShowModal visible={showConfirm} onClose={() => setShowConfirm(false)}>
                    <ConfirmLinkModal
                        visible={showConfirm}
                        text={"Once Linked can't be unlinked"}
                        onConfirm={handleConfirm}
                        onCancel={handleCancelConfirm}
                        isText={false}
                    />
                </ShowModal>
                <ShowModal visible={showText} onClose={() => setShowText(false)}>
                    <ConfirmLinkModal
                        visible={showText}
                        text={"Please enter only the existing details of your license"}
                        onConfirm={() => handleNavigate()}
                        onCancel={() => {}}
                        isText={true}
                    />
                </ShowModal>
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
                                            {`${item.formData.firmDetails.firmName}`}
                                        </Text>
                                        <View>
                                            <Text style={styles.licenseNumber}>
                                                {item.licenseNumber}
                                            </Text>
                                        </View>
                                        <View style={{ height: 4 }} />

                                        {/* Normal address */}
                                        <Text style={styles.address}>
                                            {formatPremisesAddress(
                                                item.formData.fertilizersQualificationPremisesInfo.applicantPremises
                                            )}
                                        </Text>
                                    </SelectableCard>
                                );
                            }}
                            ItemSeparatorComponent={() => <View style={styles.sep} />}
                        />
                    </>}
                <NumberModal
                    onClose={handleCloseModal}
                    onGetOtp={handleOpenOtpModal}
                    ModalVisible={ModalVisible}
                    mobileNumber={mobileNumber || ''}
                    applicationId={selectedIndex !== null && matches[selectedIndex] && matches[selectedIndex].id ? matches[selectedIndex].id : ''}
                    isFertilizersLegacy={true}
                    applicantId={userResponse?.userId || ''}
                    subTitle="We will send a One-Time Password (OTP) to your registered phone number to sign the application"
                />
                {otpModal && (
                    <OTPModal
                        onClose={() => setOtpModal(false)}
                        otpModal={otpModal}
                        number={mobileNumber || ''}
                        applicationId={selectedIndex !== null && matches[selectedIndex] && matches[selectedIndex].id ? matches[selectedIndex].id : ''}
                        onConfirmation={handleSecondModal}
                        isFertilizersLegacy={true}
                        applicantId={userResponse?.userId || ''}
                        data={selectedIndex !== null && matches[selectedIndex] ? matches[selectedIndex] : undefined}
                    />
                )}

                <OLMSButton
                    title={!showMatches ? 'Next' : 'Link'}
                    onPress={showMatches ? handleLink : handleSubmit(onSubmitInterval)}
                    disabled={!isValid || (showMatches && selectedIndex === null)}
                    buttonStyle={styles.fertilizerButton}
                    buttonSizeStyle={{marginTop:10}}
                />
            </View>
        </>

    )
}

export default ExistingFertilizerModal;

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