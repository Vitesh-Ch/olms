import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import { usePreview } from '../../composable/Pdf';
import { Alert } from 'react-native';
import Pdf from 'react-native-pdf';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import states from '../../../shared/locations/states.json';
import { FertilizersManufacturingFLicenseFormData, PersonResponsibleDetails } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { ageValidation, fullnameValidation, mobileNumberValidation, nameValidation, personResponsibleValidation } from '../../../shared/validation/validation-schema';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import OLMSFButton from '../../shared/components/OLMSFButton';
import { LegacyFertilizerDetails } from '../../../shared/interfaces/legacy/legacy.interface';
import LinearGradient from 'react-native-linear-gradient';

interface StepProps {
    nextStep: (data: FertilizersManufacturingFLicenseFormData) => void;
    prevStep: () => void;
    fertilizersApplication?: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
}

const PersonResponsibleScreen: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersApplication }) => {
    const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
    const [showModal, setShowModal] = useState(false);
    const [selectedPersonIndex, setSelectedPersonIndex] = useState<number | null>(null);
    const { FertilizersResponsiblePersonPreview } = usePreview();

    const stateData = states.states.map((state) => ({
        label: state.label,
        value: state.value,
    }));

    // Replace the _defaultValues initialization with this:
    const getDefaultValues = () => {
        // Safely get the persons array or default to empty array
        const persons = fertilizersApplication?.formData?.responsiblePerson || {};

        // Convert the object to an array of values
        const personsArray = Object.values(persons) as PersonResponsibleDetails[];

        // If there are no persons in the application data, return one empty person
        if (personsArray.length === 0) {
            return {
                responsiblePerson: [
                    {
                        personResponsibleDetails: {
                            name: "",
                            fatherName: "",
                            age: undefined,
                            mobileNumber: "",
                            designation: "",
                            qualification: "",
                            email: "",
                        },
                        presentAddressOfResponsiblePerson: {
                            doorNo: "",
                            location: "",
                            vtc: "",
                            mmc: "",
                            subDivision: "",
                            district: "",
                            state: "Andhra Pradesh",
                            pinCode: "",
                            jurisdiction: undefined,
                            coordinates: "",
                            isOutsideAp: false,
                        },
                        permanentAddressOfresponsiblePersons: {
                            doorNo: "",
                            location: "",
                            vtc: "",
                            mmc: "",
                            subDivision: "",
                            district: "",
                            state: "Andhra Pradesh",
                            pinCode: "",
                            jurisdiction: undefined,
                            coordinates: "",
                            isOutsideAp: false,
                        },
                    },
                ],
            };
        }

        // Map through all persons in the application data
        return {
            responsiblePerson: personsArray.map(person => ({
                personResponsibleDetails: {
                    name: person.personResponsibleDetails?.name || "",
                    fatherName: person.personResponsibleDetails?.fatherName || "",
                    age: person.personResponsibleDetails?.age || undefined,
                    mobileNumber: person.personResponsibleDetails?.mobileNumber || "",
                    designation: person.personResponsibleDetails?.designation || "",
                    qualification: person.personResponsibleDetails?.qualification || "",
                    email: person.personResponsibleDetails?.email || "",
                },
                presentAddressOfResponsiblePerson: {
                    doorNo: person.presentAddressOfResponsiblePerson?.doorNo || "",
                    location: person.presentAddressOfResponsiblePerson?.location || "",
                    vtc: person.presentAddressOfResponsiblePerson?.vtc || "",
                    mmc: person.presentAddressOfResponsiblePerson?.mmc || "",
                    subDivision: person.presentAddressOfResponsiblePerson?.subDivision || "",
                    district: person.presentAddressOfResponsiblePerson?.district || "",
                    state: person.presentAddressOfResponsiblePerson?.state || "Andhra Pradesh",
                    pinCode: person.presentAddressOfResponsiblePerson?.pinCode || "",
                    jurisdiction: person.presentAddressOfResponsiblePerson?.jurisdiction || undefined,
                    coordinates: person.presentAddressOfResponsiblePerson?.coordinates || "",
                    isOutsideAp: person.presentAddressOfResponsiblePerson?.isOutsideAp || false,
                },
                permanentAddressOfresponsiblePersons: {
                    doorNo: person.permanentAddressOfresponsiblePersons?.doorNo || "",
                    location: person.permanentAddressOfresponsiblePersons?.location || "",
                    vtc: person.permanentAddressOfresponsiblePersons?.vtc || "",
                    mmc: person.permanentAddressOfresponsiblePersons?.mmc || "",
                    subDivision: person.permanentAddressOfresponsiblePersons?.subDivision || "",
                    district: person.permanentAddressOfresponsiblePersons?.district || "",
                    state: person.permanentAddressOfresponsiblePersons?.state || "Andhra Pradesh",
                    pinCode: person.permanentAddressOfresponsiblePersons?.pinCode || "",
                    jurisdiction: person.permanentAddressOfresponsiblePersons?.jurisdiction || undefined,
                    coordinates: person.permanentAddressOfresponsiblePersons?.coordinates || "",
                    isOutsideAp: person.permanentAddressOfresponsiblePersons?.isOutsideAp || false,
                },
            })),
        };
    };

    const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = getDefaultValues();
    const addressSchema = z.object({
        doorNo: z.string().min(1, 'Door No is required'),
        location: z.string().min(1, 'Location is required'),
        vtc: z.string().min(1, 'City/Village is required'),
        mmc: z.string().min(1, 'Mandal is required'),
        subDivision: z.string().min(1, 'Sub Division is required'),
        district: z.string().min(1, 'District is required'),
        state: z.string().min(1, 'State is required'),
        pinCode: z.string().min(6, 'Pincode must be 6 digits').max(6, 'Pincode must be 6 digits'),
        jurisdiction: z.number().optional(),
        coordinates: z.string().optional(),
        isOutsideAp: z.boolean(),
    }).refine(
        (data) => {
            // If isOutsideAp is true, coordinates can be empty or undefined
            if (data.isOutsideAp) {
                return true;
            }
            // If isOutsideAp is false, coordinates must be non-empty
            return data.coordinates && data.coordinates.trim() !== '';
        },
        {
            message: 'Coordinates are required when address is within AP',
            path: ['coordinates'], // Specify the field to attach the error to
        }
    );

    const chemistQualificationSchema = z.object({
        name: fullnameValidation(),

        fatherName: nameValidation("Father's name"),

        age: ageValidation(),

        mobileNumber: mobileNumberValidation().optional(),

        designation: nameValidation('Designation'),

        qualification: nameValidation('Qualification'),

        experience: z.string().min(1, 'Experience is required').optional(),

        isQualified: z.boolean().optional(),

        email: z.string().email().optional(),
    });
    const personResponsibleDetailsSchema = z.object({
        personResponsibleDetails: chemistQualificationSchema,

        presentAddressOfResponsiblePerson: addressSchema,

        permanentAddressOfresponsiblePersons: addressSchema,
    });
    const personResponsibleValidation = z.object({
        responsiblePerson: z.array(personResponsibleDetailsSchema),
    });
    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        watch,
        setValue,
        getValues,
        trigger,
    } = useForm({
        resolver: zodResolver(personResponsibleValidation),
        defaultValues: _defaultValues,
        mode: 'all',
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "responsiblePerson",
    });

    const watchedValues = watch();

    const handleNext = (data: any) => {
        nextStep(data);
    };

    const handlePrevious = () => {
        prevStep();
    };

    const handleAddPerson = () => {
        const allFieldsFilled = isPersonValid(fields.length - 1);
        if (fields.length > 0 && !allFieldsFilled) {
            Alert.alert('Please complete current person details before adding new');
            return;
        }
        append({
            personResponsibleDetails: {
                name: "",
                fatherName: "",
                age: undefined,
                mobileNumber: "",
                designation: "",
                qualification: "",
                email: "",
            },
            presentAddressOfResponsiblePerson: {
                doorNo: "",
                location: "",
                vtc: "",
                mmc: "",
                subDivision: "",
                district: "",
                state: "Andhra Pradesh",
                pinCode: "",
                jurisdiction: undefined,
                coordinates: "",
                isOutsideAp: false,
            },
            permanentAddressOfresponsiblePersons: {
                doorNo: "",
                location: "",
                vtc: "",
                mmc: "",
                subDivision: "",
                district: "",
                state: "Andhra Pradesh",
                pinCode: "",
                jurisdiction: undefined,
                coordinates: "",
                isOutsideAp: false,
            },
        });
    };

    const handleRemovePerson = (index: number) => {
        if (fields.length > 1) {
            // Remove the PDF data for this person if it exists
            const newPdfBytes = { ...pdfBytes };
            delete newPdfBytes[index];
            setPdfBytes(newPdfBytes);

            remove(index);
        }
    };

    const handleSameAddressToggle = (index: number) => {
        const presentAddress = getValues(`responsiblePerson.${index}.presentAddressOfResponsiblePerson`);
        setValue(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons`, presentAddress, { shouldValidate: true });
    };

    const handleOutsideAPToggle = (index: number, value: boolean) => {
        setValue(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`, value);
        // Trigger validation for coordinates when isOutsideAp changes
        trigger(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`);
    };

    const isPersonValid = (index: number): boolean => {
        const person = getValues(`responsiblePerson.${index}`);
        if (!person) return false;
        return (
            !!person.personResponsibleDetails?.name?.trim() &&
            !!person.personResponsibleDetails?.fatherName?.trim() &&
            !!person.personResponsibleDetails?.age &&
            !!person.personResponsibleDetails?.qualification?.trim() &&
            !!person.personResponsibleDetails?.designation?.trim() &&
            person.personResponsibleDetails?.mobileNumber?.trim()?.length === 10 &&
            !!person.personResponsibleDetails?.email?.trim() &&
            !!person.presentAddressOfResponsiblePerson?.doorNo?.trim() &&
            !!person.presentAddressOfResponsiblePerson?.vtc?.trim() &&
            !!person.presentAddressOfResponsiblePerson?.mmc?.trim() &&
            !!person.presentAddressOfResponsiblePerson?.district?.trim() &&
            person.presentAddressOfResponsiblePerson?.pinCode?.trim()?.length === 6 &&
            (!person.presentAddressOfResponsiblePerson?.isOutsideAp ? !!person.presentAddressOfResponsiblePerson?.coordinates?.trim() : true) &&
            !!person.permanentAddressOfresponsiblePersons?.doorNo?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.vtc?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.mmc?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.district?.trim() &&
            person.permanentAddressOfresponsiblePersons?.pinCode?.trim()?.length === 6 &&
            (!person.permanentAddressOfresponsiblePersons?.isOutsideAp ? !!person.permanentAddressOfresponsiblePersons?.coordinates?.trim() : true)
        );
    };

    const handlePreview = async (index: number) => {
        const isValid = isPersonValid(index);
        if (!isValid) {
            Alert.alert('Please fill all required fields for this person before preview');
            return;
        }

        try {
            const personData = getValues(`responsiblePerson.${index}`);
            if (
                !personData.personResponsibleDetails ||
                !personData.presentAddressOfResponsiblePerson ||
                !personData.permanentAddressOfresponsiblePersons
            ) {
                throw new Error('Invalid person data');
            }
            const res = await FertilizersResponsiblePersonPreview(personData);
            setPdfBytes(prev => ({
                ...prev,
                [index]: res,
            }));
            setSelectedPersonIndex(index);
            setShowModal(true);
        } catch (error) {
            console.error('Error generating preview:', error);
            Alert.alert('Error generating preview');
        }
    };

    const generateFileName = (index: number) => {
        const person = getValues(`responsiblePerson.${index}`);
        return `ResponsiblePerson_${person.personResponsibleDetails?.name || `Person_${index + 1}`}.pdf`;
    };

    // Update PDF when form data changes for the selected person
    // useEffect(() => {
    //     const updatePdfData = async () => {
    //         if (selectedPersonIndex !== null) {
    //             const personData = getValues(`responsiblePerson.${selectedPersonIndex}`);
    //             if (isPersonValid(selectedPersonIndex)) {
    //                 try {
    //                     const res = await FertilizersResponsiblePersonPreview(personData);
    //                     setPdfBytes(prev => ({
    //                         ...prev,
    //                         [selectedPersonIndex]: res
    //                     }));
    //                 } catch (error) {
    //                     console.error('Error updating PDF:', error);
    //                 }
    //             }
    //         }
    //     };

    //     const debounceTimer = setTimeout(() => {
    //         updatePdfData();
    //     }, 500); // Debounce to avoid too many API calls

    //     return () => clearTimeout(debounceTimer);
    // }, [watchedValues, selectedPersonIndex]);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.formContainer}>
                <Text style={styles.header}>
                    Details of Person Responsible for Legal Matters as per FCO 1985
                    <Text style={styles.requiredIcon}>*</Text>
                </Text>

                {fields.map((field, index) => (
                    <View key={field.id} style={styles.personContainer}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={styles.subHeader}>Person Responsible {index + 1}</Text>

                            {fields.length > 1 && (
                                <TouchableOpacity
                                    onPress={() =>
                                        confirmDelete(
                                            `Are you sure you want to delete this person?`,
                                            () => handleRemovePerson(index)
                                        )
                                    }
                                >
                                    <MaterialCommunityIcons
                                        name="trash-can-outline"
                                        size={18}
                                        color={theme.colors.olms_error_red}
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                        <OLMSInputField
                            label="Full Name"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.name`}
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.name?.message}
                        />

                        <OLMSInputField
                            label="Father's Name"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.fatherName`}
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.fatherName?.message}
                        />

                        <OLMSInputField
                            label="Age"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.age`}
                            keyboardType="numeric"
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.age?.message}
                        />

                        <OLMSInputField
                            label="Qualification"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.qualification`}
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.qualification?.message}
                        />

                        <OLMSInputField
                            label="Designation"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.designation`}
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.designation?.message}
                        />

                        <OLMSInputField
                            label="Mobile Number"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.mobileNumber`}
                            maxlength={10}
                            keyboardType="numeric"
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.mobileNumber?.message}
                        />

                        <OLMSInputField
                            label="Email"
                            control={control}
                            name={`responsiblePerson.${index}.personResponsibleDetails.email`}
                            keyboardType="email-address"
                            errorMessage={errors.responsiblePerson?.[index]?.personResponsibleDetails?.email?.message}
                        />

                        <Text style={styles.sectionHeader}>Present Address of Person Responsible</Text>
                        <OLMSAddressField
                            control={control}
                            namePrefix={`responsiblePerson.${index}.presentAddressOfResponsiblePerson`}
                            errors={errors.responsiblePerson?.[index]?.presentAddressOfResponsiblePerson}
                            isState={true}
                            onAddressSelect={(data) => {
                                setValue(`responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`, data?.coordinates);
                                trigger(`responsiblePerson.${index}.presentAddressOfResponsiblePerson.coordinates`);
                            }}
                            isGeo={true}
                        />

                        <Text style={styles.sectionHeader}>Permanent Address of Person Responsible</Text>

                        <LinearGradient
                            colors={[ 
                                    theme.colors.olms_primary_dark_cyan,
                                    theme.colors.olms_primary_dark_cyan,
                                    theme.colors.olms_success_green,]} // Adjust colors to match your design
                            start={{ x: 0, y: 0 }}   // Gradient start point (left)
                            end={{ x: 1, y: 0 }}     // Gradient end point (right)
                            style={styles.sameAddressButtonActive}
                        >
                            {/* <OLMSButton
                                title="Same as Present Address"
                                onPress={() => handleSameAddressToggle(index)}
                                buttonStyle={styles.sameAddressButtonActive}
                            /> */}
                            <TouchableOpacity onPress={() => handleSameAddressToggle(index)}>
                                <Text style={[styles.sameAddressButton]}>
                                    Same as Present Address
                                </Text>
                            </TouchableOpacity>
                        </LinearGradient>

                        <View style={styles.checkboxContainer}>
                            <TouchableOpacity
                                style={styles.checkbox}
                                onPress={() => handleOutsideAPToggle(index, !watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`))}
                            >
                                <View style={[styles.checkboxBox, watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && styles.checkboxChecked]}>
                                    {watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.checkboxLabel}>Address is outside of AP State</Text>
                            </TouchableOpacity>
                        </View>

                        {watch(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) ? (
                            <>
                                <OLMSInputField
                                    label="Door No"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.doorNo`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.doorNo?.message}
                                />
                                <OLMSInputField
                                    label="Location"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.location`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.location?.message}
                                />
                                <OLMSInputField
                                    label="City/Village"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.vtc`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.vtc?.message}
                                />
                                <OLMSInputField
                                    label="Mandal"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.mmc`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.mmc?.message}
                                />
                                <OLMSInputField
                                    label="District"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.district`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.district?.message}
                                />
                                <OLMSInputField
                                    label="Sub Division"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.subDivision`}
                                    errorMessage={
                                        errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons
                                            ?.subDivision?.message
                                    }
                                />
                                <OLMSSelectField
                                    label="State"
                                    data={stateData}
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.state`}
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.state?.message}
                                />
                                <OLMSInputField
                                    label="Pincode"
                                    control={control}
                                    name={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.pinCode`}
                                    keyboardType="numeric"
                                    errorMessage={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons?.pinCode?.message}
                                />

                            </>
                        ) : (
                            <OLMSAddressField
                                control={control}
                                namePrefix={`responsiblePerson.${index}.permanentAddressOfresponsiblePersons`}
                                errors={errors.responsiblePerson?.[index]?.permanentAddressOfresponsiblePersons}
                                isState={false}
                                onAddressSelect={(data) => {
                                    setValue(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`, data?.coordinates);
                                    trigger(`responsiblePerson.${index}.permanentAddressOfresponsiblePersons.coordinates`);
                                }}
                                isGeo={true}

                            />
                        )}

                        {index === fields.length - 1 && (
                            <OLMSButton
                                title="Add Person Responsible"
                                onPress={handleAddPerson}
                                buttonSizeStyle={styles.addButton}
                                buttonStyle={
                                    styles.previewButton
                                }
                                disabled={!isPersonValid(fields.length - 1)}
                            />
                        )}
                    </View>
                ))}

                <View style={styles.docsSection}>
                    <Text style={styles.docsText}>
                        Fill in the data, download the document, sign it, and upload it in the checklist section.
                    </Text>
                    {fields.map((_, index) => (
                        isPersonValid(index) && (
                            <PreviewCheck
                                key={index}
                                text={`Download Document for Person ${index + 1}`}
                                onPress={() => handlePreview(index)}
                                pdfBytes={pdfBytes[index] || null}
                                fileName={generateFileName(index)}
                            />
                        )
                    ))}
                </View>
                <View style={styles.buttonContainer}>
                    <OLMSButton
                        title={Messages.DisplayMessages.prev}
                        onPress={handlePrevious}
                        isPrev={true}
                        leftIcon="chevron-back"
                        buttonSizeStyle={styles.buttonSize}
                        buttonStyle={styles.buttonText}
                        linearColors={['#fff', '#fff']}
                    />
                    {/* <OLMSButton
                        title={Messages.DisplayMessages.next}
                        onPress={handleSubmit(handleNext, (errors) => {
                            console.log('Validation errors:', errors);
                        })}
                        rightIcon="chevron-forward"
                        buttonSizeStyle={styles.buttonSize}
                        buttonStyle={[
                            styles.nextButton,
                            isValid ? styles.nextButtonValid1 : styles.nextButtonDisabled1,
                        ]}
                        
                    /> */}
                    <OLMSFButton
                        title={Messages.DisplayMessages.next}
                        onPress={handleSubmit(handleNext, (errors) => {
                            console.log('Validation errors:', JSON.stringify(errors, null, 2));

                        })}
                        rightIcon="chevron-forward"
                        buttonSizeStyle={styles.buttonSize}
                        buttonStyle={styles.buttonText}
                        isValid={isValid}
                    />
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    formContainer: {
        padding: 20,
    },
    header: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginBottom: 20,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
    },
    subHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginBottom: 15,
        marginTop: 10,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 15,
        marginBottom: 10,
    },
    personContainer: {
        backgroundColor: theme.colors.olms_light_white,
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 5,
        padding: 15,
        marginBottom: 20,
        position: 'relative',
    },
    sameAddressButtonContainer: {
        marginVertical: 10,
        flexDirection: 'row',
        alignContent: 'center',
    },
    sameAddressButton: {
        // backgroundColor: '#2F4859',
        color: '#fff',
    },
    sameAddressButtonActive: {
        // backgroundColor: theme.colors.olms_success_green,
        width: 200,
        height: 41,
        borderRadius: 5,
        padding: 10,
        color: '#fff',
    },
    checkboxContainer: {
        marginTop: 10,
    },
    checkbox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    checkboxBox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    checkboxChecked: {
        backgroundColor: theme.colors.olms_primary_black,
        borderColor: theme.colors.olms_primary_black,
    },
    checkmark: {
        color: '#fff',
        fontSize: 12,
    },
    checkboxLabel: {
        fontSize: 14,
    },

    removeButton: {
        marginTop: 10,
    },
    docsSection: {
        marginTop: 20,
        marginBottom: 30,
    },
    docsText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    buttonSize: {
        width: 120,
    },
    buttonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
    },
    nextButton: {
        // backgroundColor: theme.colors.olms_success_green,
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
    },
    nextButtonDisabled: {
        backgroundColor: theme.colors.olms_error_red,
    },
    nextButtonValid: {
        backgroundColor: '#4CAF50',

    },
    previewButton: {
        textAlign: 'left',
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -30,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    addButton: {
        marginTop: 10,
        width: 250,
        marginLeft: 50,
    },
    addButtonActive: {
        // backgroundColor: theme.colors.olms_success_green,
        // color: theme.colors.olms_primary_white,
    },
    addButtonDisabled: {
        // backgroundColor: theme.colors.olms_light_gray,
        // color: theme.colors.olms_primary_black,
    },
    nextButtonValid1: {
        // backgroundColor: theme.colors.olms_success_green,
        color: theme.colors.olms_primary_white,
    },
    nextButtonDisabled1: {
        backgroundColor: theme.colors.olms_error_red,
        color: theme.colors.olms_primary_white,
        width: 100,
        height: 45,
        borderRadius: 5,
    },
});

export default PersonResponsibleScreen;