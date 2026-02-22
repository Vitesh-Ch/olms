import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useFieldArray } from 'react-hook-form';
import { SeedsStateApplicationType } from '../../../../../../shared/interfaces/seeds/seedsTypes';
import { RandDFarmDetails as RandDFarmDetailsType } from '../../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import { ProcessingType } from '../../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import { theme } from '../../../../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Import mobile components
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import OLMSDatePicker from '../../../../../shared/components/OLMSDatePicker';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OlmsFileUploader from '../../../../../shared/components/OLMSFileUploader';

// Import dropdown options
import { MultiplicationFarmType } from '../../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';

// Create dropdown options
const FarmMultiplicationTypes = Object.entries(MultiplicationFarmType).map(([key, value]) => ({
    label: value,
    value: key as MultiplicationFarmType,
}));

const Ownership = [
    { label: 'Own', value: 'Own' },
    { label: 'Rented', value: 'Rented' },
];

interface RandDFarmDetailsProps {
    namePrefix: string;
    form: UseFormReturn<any>;
    applicationData?: SeedsStateApplicationType;
}

export const RandDFarmDetails = ({
    namePrefix,
    form,
    applicationData,
}: RandDFarmDetailsProps) => {
    const { watch, setValue } = useFormContext();

    // Dynamic array for farms
    const { fields: farmFields, append: appendFarm, remove: removeFarm } = useFieldArray({
        control: form.control,
        name: namePrefix
    });

    // Get application ID for file uploads
    const applicationId = applicationData?.id || '';

    // Watch farm details for validation
    const seedMultiplicationDetails = watch(namePrefix) || [];
    const lastIndex = seedMultiplicationDetails.length - 1;
    const lastEntry = seedMultiplicationDetails[lastIndex] || {};

    const isLastEntryValid =
        lastEntry?.farmDetails?.surveyNumber?.trim() &&
        lastEntry?.farmDetails?.address?.vtc?.trim() &&
        lastEntry?.farmDetails?.address?.mmc?.trim() &&
        lastEntry?.farmDetails?.address?.district?.trim() &&
        lastEntry?.farmDetails?.address?.subDivision?.trim() &&
        lastEntry?.farmDetails?.address?.pinCode?.trim() &&
        lastEntry?.farmDetails?.address?.state?.trim() &&
        lastEntry?.farmDetails?.areaInAcres &&
        lastEntry?.farmDetails?.irrigationFacility?.trim() &&
        lastEntry?.farmDetails?.mechanizationDetails?.trim() &&
        lastEntry?.farmDetails?.typeOfOwnership;

    // File upload handlers
    const handleFileUpload = async (files: any, fieldName: string, index: number) => {
        // Implementation would depend on your file upload service
        console.log('File upload:', files, fieldName, index);
    };

    const handleFileRemove = async (docUrl: string, fieldName: string, index: number) => {
        // Implementation would depend on your file removal service
        console.log('File remove:', docUrl, fieldName, index);
    };

    // Effect to reset farm details when type changes
    useEffect(() => {
        const subscriptions = seedMultiplicationDetails.map((_: any, index: number) => {
            return watch((value, { name }) => {
                if (name === `${namePrefix}.${index}.type`) {
                    const currentType = value[name];
                    // Only reset farmDetails if the type has actually changed to avoid infinite loops
                    if (currentType) {
                        form.setValue(`${namePrefix}.${index}.farmDetails`, {
                            surveyNumber: '',
                            address: {
                                vtc: '',
                                location: '',
                                mmc: '',
                                district: '',
                                subDivision: '',
                                pinCode: '',
                                state: undefined,
                            },
                            areaInAcres: undefined,
                            irrigationFacility: '',
                            mechanizationDetails: '',
                            typeOfOwnership: '',
                            taxDocument: undefined,
                            dateOfValidity: undefined,
                            lessorDocument: undefined,
                            leaseDocument: undefined,
                        });
                        form.clearErrors(`${namePrefix}.${index}.farmDetails`);
                    }
                }
            });
        });

        // Cleanup all subscriptions when the component unmounts or dependencies change
        return () => {
            subscriptions.forEach((subscription: { unsubscribe: () => any }) => subscription.unsubscribe());
        };
    }, [watch, form, namePrefix, seedMultiplicationDetails.length]);

    // Effect to handle ownership type changes
    const ownerShip = watch(`${namePrefix}`);
    useEffect(() => {
        ownerShip?.forEach((farm: any, index: number) => {
            const type = farm?.farmDetails?.typeOfOwnership;
            if (type === 'Own') {
                setValue(`${namePrefix}.${index}.farmDetails.dateOfValidity`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`${namePrefix}.${index}.farmDetails.lessorDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
                setValue(`${namePrefix}.${index}.farmDetails.leaseDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            } else if (type === 'Rented') {
                setValue(`${namePrefix}.${index}.farmDetails.taxDocument`, undefined, {
                    shouldValidate: true,
                    shouldDirty: true,
                });
            }
        });
    }, [ownerShip, setValue, namePrefix]);

    return (
        <View style={styles.container}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                    R & D farm details <Text style={styles.required}>*</Text>
                </Text>
                
                <TouchableOpacity
                    style={[
                        styles.addButton,
                        !isLastEntryValid && styles.disabledButton
                    ]}
                    onPress={() => {
                        if (isLastEntryValid) {
                            appendFarm({
                                type: undefined,
                                farmDetails: {
                                    surveyNumber: '',
                                    address: {
                                        vtc: '',
                                        location: '',
                                        mmc: '',
                                        district: '',
                                        subDivision: '',
                                        pinCode: '',
                                        state: undefined,
                                    },
                                    areaInAcres: undefined,
                                    irrigationFacility: '',
                                    mechanizationDetails: '',
                                    typeOfOwnership: '',
                                    taxDocument: undefined,
                                    dateOfValidity: undefined,
                                    lessorDocument: undefined,
                                    leaseDocument: undefined,
                                },
                            });
                        }
                    }}
                    disabled={!isLastEntryValid}>
                    <MaterialCommunityIcons name="plus" size={20} color="white" />
                    <Text style={styles.addButtonText}>Add More</Text>
                </TouchableOpacity>
            </View>

            {farmFields.map((field, index) => {
                const entry = seedMultiplicationDetails[index]?.farmDetails || {};
                const typeOfOwnership = entry.typeOfOwnership;
                const farmType = watch(`${namePrefix}.${index}.type`);

                return (
                    <View key={field.id} style={styles.farmCard}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle}>Farm {index + 1}</Text>
                            {farmFields.length > 1 && (
                                <TouchableOpacity
                                    onPress={() => removeFarm(index)}
                                    style={styles.removeButton}>
                                    <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <OLMSSelectField
                            control={form.control}
                            name={`${namePrefix}.${index}.type`}
                            label="Type of Farm"
                            data={FarmMultiplicationTypes}
                        />

                        {farmType && (
                            <>
                                {/* Address Fields */}
                                <OLMSAddressField
                                    control={form.control}
                                    namePrefix={`${namePrefix}.${index}.farmDetails.address`}
                                    isState={true}
                                    isGeo={false}
                                />

                                {/* Farm Details */}
                                <View style={styles.twoColumnContainer}>
                                    <View style={styles.column}>
                                        <OLMSInputField
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.surveyNumber`}
                                            label="Survey Number"
                                        />
                                    </View>
                                    
                                    <View style={styles.column}>
                                        <OLMSInputField
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.areaInAcres`}
                                            label="Area in Acres"
                                            keyboardType="numeric"
                                        />
                                    </View>
                                </View>

                                <View style={styles.twoColumnContainer}>
                                    <View style={styles.column}>
                                        <OLMSInputField
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.irrigationFacility`}
                                            label="Irrigation Facility"
                                        />
                                    </View>
                                    
                                    <View style={styles.column}>
                                        <OLMSInputField
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.mechanizationDetails`}
                                            label="Mechanization Details"
                                        />
                                    </View>
                                </View>

                                <OLMSSelectField
                                    control={form.control}
                                    name={`${namePrefix}.${index}.farmDetails.typeOfOwnership`}
                                    label="Type of Ownership"
                                    data={Ownership}
                                />

                                {/* Conditional fields based on ownership type */}
                                {typeOfOwnership === 'Own' && (
                                    <OlmsFileUploader
                                        control={form.control}
                                        name={`${namePrefix}.${index}.farmDetails.taxDocument`}
                                        title="Upload owner proof"
                                        id={applicationId}
                                        label="taxDocument"
                                    />
                                )}

                                {typeOfOwnership === 'Rented' && (
                                    <>
                                        <OLMSDatePicker
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.dateOfValidity`}
                                            label="Date of Validity"
                                            allowPastDates={false}
                                        />

                                        <OlmsFileUploader
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.lessorDocument`}
                                            title="Upload Lessor Proof"
                                            id={applicationId}
                                            label="lessorDocument"
                                        />

                                        <OlmsFileUploader
                                            control={form.control}
                                            name={`${namePrefix}.${index}.farmDetails.leaseDocument`}
                                            title="Upload Lease Agreement"
                                            id={applicationId}
                                            label="leaseDocument"
                                        />
                                    </>
                                )}
                            </>
                        )}
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 20,
    },
    required: {
        color: theme.colors.olms_error_red,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.olms_success_green,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    disabledButton: {
        backgroundColor: theme.colors.olms_light_gray,
    },
    addButtonText: {
        color: 'white',
        marginLeft: 5,
        fontWeight: 'bold',
    },
    farmCard: {
        backgroundColor: theme.colors.olms_light_gray_3,
        borderWidth: 1,
        borderColor: '#C1C1C1',
        borderRadius: 8,
        padding: 15,
        marginVertical: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    cardTitle: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
    },
    removeButton: {
        padding: 5,
    },
    twoColumnContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    column: {
        flex: 1,
        marginHorizontal: 5,
    },
});
