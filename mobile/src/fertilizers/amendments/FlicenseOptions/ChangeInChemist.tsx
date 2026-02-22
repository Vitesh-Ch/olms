import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { DetailsOfChemist, } from '../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { usePreview } from '../../../composable/Pdf';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { theme } from '../../../theme/core';
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForChemist } from '../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersFLicenseAmendments } from '../../../../shared/utilities/enum/amendments';
import { ChangeInChemistDocs } from '../../../../shared/utilities/document-preview/fertilizers';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';

import { chemistQualificationSchema, addressValidation } from '../../../../shared/validation/validation-schema';



interface StepProps {
    nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    onDirtyChange: (dirty: boolean) => void;
    registerSubmit?: (submitFn: () => void) => void;
}
const chemistDetailsSchemaAmendments = z.object({
    chemistDetails: chemistQualificationSchema,

    presentChemistAddress: addressValidation(true, true, true, true, false, true),

    permanentChemistAddress: addressValidation(false, true, true, true, false, true),
});
const states = [
    { "label": "Andhra Pradesh", "value": "Andhra Pradesh" },
    { "label": "Arunachal Pradesh", "value": "Arunachal Pradesh" },
    { "label": "Assam", "value": "Assam" },
    { "label": "Bihar", "value": "Bihar" },
    { "label": "Chhattisgarh", "value": "Chhattisgarh" },
    { "label": "Goa", "value": "Goa" },
    { "label": "Gujarat", "value": "Gujarat" },
    { "label": "Haryana", "value": "Haryana" },
    { "label": "Himachal Pradesh", "value": "Himachal Pradesh" },
    { "label": "Jharkhand", "value": "Jharkhand" },
    { "label": "Karnataka", "value": "Karnataka" },
    { "label": "Kerala", "value": "Kerala" },
    { "label": "Madhya Pradesh", "value": "Madhya Pradesh" },
    { "label": "Maharashtra", "value": "Maharashtra" },
    { "label": "Manipur", "value": "Manipur" },
    { "label": "Meghalaya", "value": "Meghalaya" },
    { "label": "Mizoram", "value": "Mizoram" },
    { "label": "Nagaland", "value": "Nagaland" },
    { "label": "Odisha", "value": "Odisha" },
    { "label": "Punjab", "value": "Punjab" },
    { "label": "Rajasthan", "value": "Rajasthan" },
    { "label": "Sikkim", "value": "Sikkim" },
    { "label": "Tamil Nadu", "value": "Tamil Nadu" },
    { "label": "Telangana", "value": "Telangana" },
    { "label": "Tripura", "value": "Tripura" },
    { "label": "Uttar Pradesh", "value": "Uttar Pradesh" },
    { "label": "Uttarakhand", "value": "Uttarakhand" },
    { "label": "West Bengal", "value": "West Bengal" }
]
const PersonChemistAmendmentScreen: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersApplication, draftApplication, onDirtyChange, registerSubmit }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();
    const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
    const [showModal, setShowModal] = useState(false);
    const [selectedPersonIndex, setSelectedPersonIndex] = useState<number | null>(null);
    const { FertilizersChemistPreview } = usePreview();

    const stateData = states.map((state) => ({
        label: state.label,
        value: state.value,
    }));

    const emptyPerson: DetailsOfChemist = {
        detailsOfChemist: {
            name: "",
            fatherName: "",
            age: undefined,
            mobileNumber: "",
            designation: "",
            qualification: "",
            email: "",
        },
        presentChemistAddress: {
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
        permanentChemistAddress: {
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
    };

    // 2) Pull existing persons or fallback
    const raw = fertilizersApplication?.formData?.chemistDetails ?? {};
    console.log("type: ", raw)

    const personsArray = Array.isArray(raw) ? raw : Object.values(raw) as (DetailsOfChemist | undefined)[];

    // 3) drop any undefined/null slots
    const safePersons = personsArray.filter((p): p is DetailsOfChemist => !!p);
    const prefillledData = safePersons.length > 0 ? safePersons : [emptyPerson];
    const amendmentDatanewChemist = fertilizersApplication?.amendmentData?.changeInChemistDetails
    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        changeInChemistDetails: draftApplication?.changeInChemistDetails ?? {
            existingChemist: prefillledData, // show the same existing data 
            // leave IsnewChemist undefined until user toggles the checkbox
            newChemist: amendmentDatanewChemist?.newChemist ?? prefillledData,         // prefill the “new” section with the same data
            requiredDocs: {
                requestLetter: amendmentDatanewChemist?.requiredDocs?.requestLetter ?? [],
                existingFormF: amendmentDatanewChemist?.requiredDocs?.existingFormF ?? [],
                chemistsAppointment: amendmentDatanewChemist?.requiredDocs?.chemistsAppointment ?? [],
                chemistDetails: amendmentDatanewChemist?.requiredDocs?.chemistDetails ?? [],
            },
        },
    };
    const personResponsibleValidationDocs = z.object({
        changeInChemistDetails: z.object({
            newChemist: z.array(chemistDetailsSchemaAmendments),
            requiredDocs: z.object({
                // RequiredDocsForChemist
                requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                existingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                chemistsAppointment: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                chemistDetails: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
            })
        })


    });
    const {
        control,
        handleSubmit,
        formState: { errors, isValid, isDirty },
        watch,
        setValue,
        getValues,
        trigger,
        reset
    } = useForm({
        resolver: zodResolver(personResponsibleValidationDocs),
        defaultValues: _defaultValues,
        mode: 'all',
    });
    console.log("existingChemist in useForm:", getValues("changeInChemistDetails.newChemist"));

    useEffect(() => {
        onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
        if (registerSubmit) {
            // wrap your handleSubmit so it both validates & then calls nextStep
            registerSubmit(() =>
                handleSubmit((data) => {
                    nextStep('changeInChemistDetails', { changeInChemistDetails: data.changeInChemistDetails });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, draftApplication, reset]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: "changeInChemistDetails.newChemist",
    });


    const handleNext = (data: any) => {
           if (data.changeInChemistDetails) {
            nextStep('changeInChemistDetails', { changeInChemistDetails: data.changeInChemistDetails });
        }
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
            detailsOfChemist: {
                name: "",
                fatherName: "",
                age: undefined,
                mobileNumber: "",
                designation: "",
                qualification: "",
                email: "",
            },
            presentChemistAddress: {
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
            permanentChemistAddress: {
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
        const presentAddress = getValues(`changeInChemistDetails.newChemist.${index}.presentChemistAddress`);
        setValue(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress`, presentAddress, { shouldValidate: true });
    };

    const handleOutsideAPToggle = (index: number, value: boolean) => {
        setValue(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.isOutsideAp`, value);
    };

    const isPersonValid = (index: number): boolean => {
        const person = getValues(`changeInChemistDetails.newChemist.${index}`);
        if (!person) return false;

        return (
            !!person.detailsOfChemist?.name?.trim() &&
            !!person.detailsOfChemist?.fatherName?.trim() &&
            !!person.detailsOfChemist?.age &&
            !!person.detailsOfChemist?.qualification?.trim() &&
            !!person.detailsOfChemist?.designation?.trim() &&
            person.detailsOfChemist?.mobileNumber?.trim()?.length === 10 &&
            !!person.detailsOfChemist?.email?.trim() &&
            !!person.presentChemistAddress?.doorNo?.trim() &&
            !!person.presentChemistAddress?.vtc?.trim() &&
            !!person.presentChemistAddress?.mmc?.trim() &&
            !!person.presentChemistAddress?.district?.trim() &&
            person.presentChemistAddress?.pinCode?.trim()?.length === 6 &&
            !!person.permanentChemistAddress?.doorNo?.trim() &&
            !!person.permanentChemistAddress?.vtc?.trim() &&
            !!person.permanentChemistAddress?.mmc?.trim() &&
            !!person.permanentChemistAddress?.district?.trim() &&
            person.permanentChemistAddress?.pinCode?.trim()?.length === 6
        );
    };

    const handlePreview = async (index: number) => {
        const isValid = isPersonValid(index);
        if (!isValid) {
            Alert.alert('Please fill all required fields for this person before preview');
            return;
        }

        try {
            const personData = getValues(`changeInChemistDetails.newChemist.${index}`);
            if (
                !personData.detailsOfChemist ||
                !personData.presentChemistAddress ||
                !personData.permanentChemistAddress
            ) {
                throw new Error('Invalid person data');
            }
            const res = await FertilizersChemistPreview(personData);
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
        const person = getValues(`changeInChemistDetails.newChemist.${index}`);
        return `ResponsiblePerson_${person.detailsOfChemist?.name || `Person_${index + 1}`}.pdf`;
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsForChemist, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url ,label}));

                const existingDocs = watch(`changeInChemistDetails.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`changeInChemistDetails.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };



    const handleRemove = async (field: keyof RequiredDocsForChemist, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`changeInChemistDetails.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    changeInChemistDetails: {
                        requiredDocs: {
                            ...fertilizersApplication?.amendmentData?.changeInChemistDetails?.requiredDocs,
                            [field]: docs.reduce((acc: Document[], doc) => {
                                if (doc.name === fileName) {
                                    return acc;
                                } else {
                                    return [...acc, doc];
                                }
                            }, [] as Document[]),
                        }
                    },
                },
            };
            if (docToRemove && fertilizersApplication.id)
                await deleteUploadFile(docToRemove.url, fertilizersApplication.id, updatedfertilizersApplication);

            setValue(
                `changeInChemistDetails.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };


    return (
        <ScrollView style={styles.container}>
            <View style={styles.formContainer}>
                <Text style={styles.header}>
                    Existing Details of chemist
                    <Text style={styles.requiredIcon}>*</Text>
                </Text>

                {fields.map((field, index) => (
                    <View key={field.id} style={styles.personContainer}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={styles.subHeader}>Chemist {index + 1}</Text>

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
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.name`}
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.name?.message}
                        />

                        <OLMSInputField
                            label="Father's Name"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.fatherName`}
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.fatherName?.message}
                        />

                        <OLMSInputField
                            label="Age"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.age`}
                            keyboardType="numeric"
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.age?.message}
                        />

                        <OLMSInputField
                            label="Qualification"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.qualification`}
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.qualification?.message}
                        />

                        <OLMSInputField
                            label="Designation"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.designation`}
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.designation?.message}
                        />

                        <OLMSInputField
                            label="Mobile Number"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.mobileNumber`}
                            keyboardType="phone-pad"
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.mobileNumber?.message}
                        />

                        <OLMSInputField
                            label="Email"
                            control={control}
                            name={`changeInChemistDetails.newChemist.${index}.detailsOfChemist.email`}
                            keyboardType="email-address"
                            errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.detailsOfChemist?.email?.message}
                        />

                        <Text style={styles.sectionHeader}>Present Address of Chemist</Text>
                        <OLMSAddressField
                            control={control}
                            namePrefix={`changeInChemistDetails.newChemist.${index}.presentChemistAddress`}
                            errors={errors?.changeInChemistDetails?.newChemist?.[index]?.presentChemistAddress}
                            isState={true}
                            onAddressSelect={(data) => {
                                setValue(`changeInChemistDetails.newChemist.${index}.presentChemistAddress.coordinates`, data?.coordinates);
                                trigger(`changeInChemistDetails.newChemist.${index}.presentChemistAddress.coordinates`);
                            }}
                            isGeo={true}
                        />

                        <Text style={styles.sectionHeader}>Permanent address of chemist</Text>

                        <View style={styles.sameAddressButtonContainer}>
                            <OLMSButton
                                title="Same as Present Address"
                                onPress={() => handleSameAddressToggle(index)}
                                buttonStyle={styles.sameAddressButtonActive}
                            />
                        </View>

                        <View style={styles.checkboxContainer}>
                            <TouchableOpacity
                                style={styles.checkbox}
                                onPress={() => handleOutsideAPToggle(index, !watch(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.isOutsideAp`))}
                            >
                                <View style={[styles.checkboxBox, watch(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.isOutsideAp`) && styles.checkboxChecked]}>
                                    {watch(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.isOutsideAp`) && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.checkboxLabel}>Address is outside of AP State</Text>
                            </TouchableOpacity>
                        </View>

                        {watch(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.isOutsideAp`) ? (
                            <>
                                <OLMSInputField
                                    label="Door No"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.doorNo`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.doorNo?.message}
                                />
                                <OLMSInputField
                                    label="Location"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.location`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.location?.message}
                                />
                                <OLMSInputField
                                    label="City/Village"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.vtc`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.vtc?.message}
                                />
                                <OLMSInputField
                                    label="Mandal"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.mmc`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.mmc?.message}
                                />
                                <OLMSInputField
                                    label="District"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.district`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.district?.message}
                                />
                                <OLMSSelectField
                                    label="State"
                                    data={stateData}
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.state`}
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.state?.message}
                                />
                                <OLMSInputField
                                    label="Pincode"
                                    control={control}
                                    name={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.pinCode`}
                                    keyboardType="numeric"
                                    errorMessage={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress?.pinCode?.message}
                                />
                            </>
                        ) : (
                            <OLMSAddressField
                                control={control}
                                namePrefix={`changeInChemistDetails.newChemist.${index}.permanentChemistAddress`}
                                errors={errors?.changeInChemistDetails?.newChemist?.[index]?.permanentChemistAddress}
                                isState={false}
                                onAddressSelect={(data) => {
                                    setValue(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.coordinates`, data?.coordinates);
                                    trigger(`changeInChemistDetails.newChemist.${index}.permanentChemistAddress.coordinates`);
                                }}
                                isGeo={true}

                            />
                        )}

                        {index === fields.length - 1 && (
                            <OLMSButton
                                title="+ Add new chemist"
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
                <Text style={styles.fieldsheader}>
                    List of Required Documents
                    <Text style={styles.requiredIcon}>*</Text>
                </Text>
                <Text style={styles.heading}>{FertilizersFLicenseAmendments.CHANGE_IN_CHEMIST}</Text>

                {Object.entries(ChangeInChemistDocs).map(([key, text]) => (
                    <View key={key}>
                        <OLMSFileUploadItem
                            control={control}
                            text={text}
                            name={`changeInChemistDetails.requiredDocs.${key as keyof RequiredDocsForChemist}`}
                            label={key}
                            handleSelectFile={(upload) =>
                                handleDocumentUpload(key as keyof RequiredDocsForChemist, upload)
                            }
                            handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForChemist, name)}
                            errorMessage={errors?.changeInChemistDetails?.requiredDocs?.[key as keyof RequiredDocsForChemist]?.message}
                        />
                    </View>
                ))}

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
                    <OLMSFButton
                        title={Messages.DisplayMessages.submit}
                        onPress={handleSubmit(handleNext, (errors) => {
                            console.log('Validation errors:', JSON.stringify(errors));
                        })}
                        rightIcon="chevron-forward"
                        buttonSizeStyle={{width:100}}
                        buttonStyle={styles.buttonText}
                        isValid={isValid}
                    />
                </View>
            </View>
        </ScrollView>
    );
};


const styles = StyleSheet.create({
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    container: {
        flex: 1,
    },
    formContainer: {
        // padding: 20,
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
    heading: {
        marginTop: 8,
        marginBottom: 4,
        fontWeight: 500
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
    },
    sameAddressButton: {
        backgroundColor: theme.colors.olms_light_gray_2,
        color: '#fff',
    },
    sameAddressButtonActive: {
        // backgroundColor: theme.colors.olms_light_gray_2,
        width: 200,
        height: 45,
        borderRadius: 5,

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
    width: Platform.OS === 'android' ? 100 : 140,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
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

export default PersonChemistAmendmentScreen;