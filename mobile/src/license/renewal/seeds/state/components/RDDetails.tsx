import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useFieldArray } from 'react-hook-form';
import { SeedsStateApplicationType } from '../../../../../../shared/interfaces/seeds/seedsTypes';
import { PersonDetails } from '../../../../../../shared/interfaces/additionalInterfaces/rdPersonalDetails.interface';
import { Designation } from '../../../../../../shared/utilities/enum/nonNotified';
import { theme } from '../../../../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Import mobile components
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import OLMSDatePicker from '../../../../../shared/components/OLMSDatePicker';
import OLMSRadioGroup from '../../../../../shared/components/OLMSRadioGroup';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OlmsFileUploader from '../../../../../shared/components/OLMSFileUploader';

// Import dropdown options
import { Designation as DesignationEnum } from '../../../../../../shared/utilities/enum/nonNotified';
import { MultiplicationFarmType } from '../../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';

// Create dropdown options
const personDesignation = Object.entries(DesignationEnum).map(([key, value]) => ({
    label: value,
    value: key as DesignationEnum,
}));

interface RDDetailsProps {
    namePrefix: string;
    form: UseFormReturn<any>;
    applicationData?: SeedsStateApplicationType;
    disable?: boolean;
}

export function RDDetails({
    namePrefix,
    form,
    applicationData,
    disable = false,
}: RDDetailsProps) {
    const { control, watch, setValue } = useFormContext();

    // Watch values for conditional rendering
    const isDsirRegister = watch(`${namePrefix}.isDsirRegister`);
    const registerOtherUniversity = watch(`${namePrefix}.otherUniversity.registerOtherUniversity`);
    const isOutsideAp = watch(`${namePrefix}.unitAddress.isOutsideAp`);

    // Dynamic array for persons
    const { fields: personFields, append: appendPerson, remove: removePerson } = useFieldArray({
        control,
        name: `${namePrefix}.persons`
    });

    // Get application ID for file uploads
    const applicationId = applicationData?.id || '';

    // Validation for adding new person
    const persons = watch(`${namePrefix}.persons`) || [];
    const lastIndex = persons.length - 1;
    const lastEntry = persons.length > 0 ? persons[lastIndex] : {};

    const isLastEntryValid =
        persons.length === 0 ||
        (lastEntry.personType?.trim() &&
            (lastEntry.personType !== DesignationEnum.OTHERS || lastEntry.otherPersonType?.trim()) &&
            lastEntry.personName?.trim() &&
            lastEntry.fatherName?.trim() &&
            lastEntry.personAge?.trim() &&
            lastEntry.personDOJ &&
            watch(`${namePrefix}.unitAddress.doorNo`)?.trim() &&
            watch(`${namePrefix}.unitAddress.location`)?.trim() &&
            watch(`${namePrefix}.unitAddress.district`)?.trim() &&
            watch(`${namePrefix}.unitAddress.subDivision`)?.trim() &&
            watch(`${namePrefix}.unitAddress.mmc`)?.trim() &&
            watch(`${namePrefix}.unitAddress.vtc`)?.trim() &&
            watch(`${namePrefix}.unitAddress.pinCode`)?.trim() &&
            watch(`${namePrefix}.unitAddress.state`)?.trim());

    // File upload handlers
    const handleFileUpload = async (files: any, fieldName: string) => {
        // Implementation would depend on your file upload service
        console.log('File upload:', files, fieldName);
    };

    const handleFileRemove = async (docUrl: string, fieldName: string) => {
        // Implementation would depend on your file removal service
        console.log('File remove:', docUrl, fieldName);
    };

    return (
        <View style={styles.container}>
            {/* R&D Unit Address */}
            <Text style={styles.sectionTitle}>
                R&D Unit Address <Text style={styles.required}>*</Text>
            </Text>
            
            <OLMSRadioGroup
                control={control}
                name={`${namePrefix}.unitAddress.isOutsideAp`}
                trueLabelText="Outside AP"
                falseLabelText="Inside AP"
                isDisabled={disable}
            />
            
            <OLMSAddressField
                control={control}
                namePrefix={`${namePrefix}.unitAddress`}
                isState={true}
                isDisable={disable}
                setValue={setValue}
            />

            {/* Date of Establishment */}
            <OLMSDatePicker
                control={control}
                name={`${namePrefix}.dateOfEstablishment`}
                label="Date of Establishment"
                allowFutureDates={false}
                disabled={disable}
            />

            {/* R&D Personnel Details */}
            <View style={styles.personnelSection}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>R&D Personnel Details</Text>
                    <TouchableOpacity
                        style={[
                            styles.addButton,
                            !isLastEntryValid && styles.disabledButton
                        ]}
                        onPress={() => {
                            if (isLastEntryValid) {
                                appendPerson({
                                    personType: '',
                                    personName: '',
                                    fatherName: '',
                                    personAge: 0,
                                    personDOJ: undefined,
                                    otherPersonType: '',
                                });
                            }
                        }}
                        disabled={!isLastEntryValid || disable}>
                        <MaterialCommunityIcons name="plus" size={20} color="white" />
                        <Text style={styles.addButtonText}>Add Person</Text>
                    </TouchableOpacity>
                </View>

                {personFields.map((field, index) => {
                    const personType = watch(`${namePrefix}.persons.${index}.personType`);
                    
                    return (
                        <View key={field.id} style={styles.personCard}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTitle}>Head of R & D unit {index + 1}</Text>
                                {personFields.length > 1 && (
                                    <TouchableOpacity
                                        onPress={() => removePerson(index)}
                                        style={styles.removeButton}
                                        disabled={disable}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View style={styles.twoColumnContainer}>
                                <View style={styles.column}>
                                    <OLMSSelectField
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personType`}
                                        label="Person Type"
                                        data={personDesignation}
                                        isDisabled={disable}
                                    />
                                </View>
                                
                                    {personType === DesignationEnum.OTHERS && (
                                    <View style={styles.column}>
                                        <OLMSInputField
                                            control={control}
                                            name={`${namePrefix}.persons.${index}.otherPersonType`}
                                            label="Other"
                                            disabled={disable}
                                        />
                                    </View>
                                )}
                            </View>

                            <View style={styles.twoColumnContainer}>
                                <View style={styles.column}>
                                    <OLMSInputField
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personName`}
                                        label="Person Name"
                                        disabled={disable}
                                    />
                                </View>
                                
                                <View style={styles.column}>
                                    <OLMSInputField
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.fatherName`}
                                        label="Father's Name"
                                        disabled={disable}
                                    />
                                </View>
                            </View>

                            <View style={styles.twoColumnContainer}>
                                <View style={styles.column}>
                                    <OLMSInputField
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personAge`}
                                        label="Age"
                                        keyboardType="numeric"
                                        disabled={disable}
                                    />
                                </View>
                                
                                <View style={styles.column}>
                                    <OLMSDatePicker
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personDOJ`}
                                        label="Date of Joining"
                                        allowFutureDates={false}
                                        disabled={disable}
                                    />
                                </View>
                            </View>
                        </View>
                    );
                })}
            </View>

            {/* DSIR Registration */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Whether R & D is DSIR recognized?</Text>
                
                <OLMSRadioGroup
                    control={control}
                    name={`${namePrefix}.isDsirRegister`}
                    trueLabelText="Yes"
                    falseLabelText="No"
                    isDisabled={disable}
                />

                {isDsirRegister && (
                    <View style={styles.dsirSection}>
                        <View style={styles.twoColumnContainer}>
                            <View style={styles.column}>
                                <OLMSInputField
                                    control={control}
                                    name={`${namePrefix}.dsirRegisterNo`}
                                    label="DSIR Registration number"
                                    disabled={disable}
                                />
                            </View>
                            
                            <View style={styles.column}>
                                <OLMSDatePicker
                                    control={control}
                                    name={`${namePrefix}.dsirRegisterDateOfValidity`}
                                    label="Date of validity"
                                    allowPastDates={false}
                                    disabled={disable}
                                />
                            </View>
                        </View>

                        <OlmsFileUploader
                            control={control}
                            name={`${namePrefix}.dsirCertificateDoc`}
                            title="Upload DSIR registered document"
                            id={applicationId}
                            label="dsirCertificateDoc"
                            editable={!disable}
                        />
                    </View>
                )}
            </View>

            {/* Other University Registration */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Registration from any other university?</Text>
                
                <OLMSRadioGroup
                    control={control}
                    name={`${namePrefix}.otherUniversity.registerOtherUniversity`}
                    trueLabelText="Yes"
                    falseLabelText="No"
                    isDisabled={disable}
                />

                {registerOtherUniversity && (
                    <View style={styles.universitySection}>
                        <View style={styles.twoColumnContainer}>
                            <View style={styles.column}>
                                <OLMSInputField
                                    control={control}
                                    name={`${namePrefix}.otherUniversity.dsirRegisterUniversityNo`}
                                    label="University Registration number"
                                    disabled={disable}
                                />
                            </View>
                            
                            <View style={styles.column}>
                                <OLMSInputField
                                    control={control}
                                    name={`${namePrefix}.otherUniversity.recognizedBy`}
                                    label="Recognized By"
                                    disabled={disable}
                                />
                            </View>
                        </View>

                        <OLMSDatePicker
                            control={control}
                            name={`${namePrefix}.otherUniversity.dsirRegisterUniversityDate`}
                            label="Date of validity"
                            allowPastDates={false}
                            disabled={disable}
                        />

                        <OlmsFileUploader
                            control={control}
                            name={`${namePrefix}.otherUniversity.registerUniversityDoc`}
                            title="Upload university registered document"
                            id={applicationId}
                            label="registerUniversityDoc"
                            editable={!disable}
                        />
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 20,
        marginBottom: 15,
    },
    required: {
        color: theme.colors.olms_error_red,
    },
    personnelSection: {
        marginTop: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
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
    card: {
        backgroundColor: theme.colors.olms_primary_white,
        borderWidth: 2,
        borderColor: '#C1C1C1',
        borderRadius: 8,
        padding: 15,
        marginVertical: 10,
    },
    personCard: {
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
    dsirSection: {
        marginTop: 15,
    },
    universitySection: {
        marginTop: 15,
    },
});
