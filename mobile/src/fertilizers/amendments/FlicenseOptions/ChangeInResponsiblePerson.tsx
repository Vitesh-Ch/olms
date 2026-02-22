import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { PersonResponsibleDetails } from '../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { addressValidation, chemistQualificationSchema, personResponsibleValidation } from '../../../../shared/validation/validation-schema';
import { usePreview } from '../../../composable/Pdf';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { theme } from '../../../theme/core';
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForManufacturingAddress, RequiredDocsForResponsiblePerson } from '../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersFLicenseAmendments } from '../../../../shared/utilities/enum/amendments';
import { ChangeInAddressOfManufacturingUnitDocs, ChangeInResponsiblePersonDocs } from '../../../../shared/utilities/document-preview/fertilizers';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';



interface StepProps {
     nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
     prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    onDirtyChange: (dirty: boolean) => void;
    registerSubmit?: (submitFn: () => void) => void;
}
const personResponsibleDetailsSchemaAmendments = z.object({
    personResponsibleDetails: chemistQualificationSchema,

    presentAddressOfResponsiblePerson: addressValidation(true, true, true, true, false, true),

    permanentAddressOfresponsiblePersons: addressValidation(false, true, true, true, false, true),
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

const PersonResponsibleAmendmentScreen: React.FC<StepProps> = ({ nextStep, prevStep, fertilizersApplication, draftApplication, onDirtyChange, registerSubmit }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();
    const [pdfBytes, setPdfBytes] = useState<{ [key: number]: Uint8Array | null }>({});
    const [showModal, setShowModal] = useState(false);
    const [selectedPersonIndex, setSelectedPersonIndex] = useState<number | null>(null);
    const { FertilizersResponsiblePersonPreview } = usePreview();

    const stateData = states.map((state) => ({
        label: state.label,
        value: state.value,
    }));

    const emptyPerson: PersonResponsibleDetails = {
        personResponsibleDetails: {
            name: '',
            fatherName: '',
            age: undefined,
            mobileNumber: '',
            designation: '',
            qualification: '',
            email: '',
        },
        presentAddressOfResponsiblePerson: {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            subDivision: '',
            district: '',
            state: 'Andhra Pradesh',
            pinCode: '',
            jurisdiction: undefined,
            coordinates: '',
            isOutsideAp: false,
        },
        permanentAddressOfresponsiblePersons: {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            subDivision: '',
            district: '',
            state: 'Andhra Pradesh',
            pinCode: '',
            jurisdiction: undefined,
            coordinates: '',
            isOutsideAp: false,
        },
    };

    // 2) Pull existing persons or fallback
    const raw = fertilizersApplication?.formData?.responsiblePerson ?? {};
    const personsArray = Object.values(raw) as (PersonResponsibleDetails | undefined)[];

    // 3) drop any undefined/null slots
    const safePersons = personsArray.filter((p): p is PersonResponsibleDetails => !!p);
    const prefillledData = safePersons.length > 0 ? safePersons : [emptyPerson];
    console.log("prefilled data : ", fertilizersApplication?.formData?.responsiblePerson)
    console.log('draft application: ', draftApplication)
    const amendmentDataNewPerson = fertilizersApplication?.amendmentData?.changeInResponsiblePerson
    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        changeInResponsiblePerson: draftApplication?.changeInResponsiblePerson ?? {
            existingPerson: prefillledData, // show the same existing data 
            // leave IsNewPerson undefined until user toggles the checkbox
            newPerson: amendmentDataNewPerson?.newPerson ?? prefillledData,         // prefill the “new” section with the same data
            requiredDocs: {
                requestLetter: amendmentDataNewPerson?.requiredDocs?.requestLetter ?? [],
                existingFormF: amendmentDataNewPerson?.requiredDocs?.existingFormF ?? [],
                person: amendmentDataNewPerson?.requiredDocs?.person ?? [],
            },
        },
    };

    const personResponsibleValidationDocs = z.object({
        changeInResponsiblePerson: z.object({
            newPerson: z.array(personResponsibleDetailsSchemaAmendments),
            requiredDocs: z.object({
                requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                existingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                person: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
            })
        })


    });
    const {
        control,
        handleSubmit,
        formState: { errors, isValid ,isDirty},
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

    useEffect(() => {
        reset(_defaultValues)
    }, [fertilizersApplication])
    
    useEffect(() => {
        onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
        if (registerSubmit) {
            // wrap your handleSubmit so it both validates & then calls nextStep
            registerSubmit(() =>
                handleSubmit((data) => {
                    nextStep('changeInResponsiblePerson', { changeInResponsiblePerson: data.changeInResponsiblePerson });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: "changeInResponsiblePerson.newPerson",
    });


    const handleNext = (data: any) => {
          if (data.changeInResponsiblePerson) {
            nextStep('changeInResponsiblePerson', { changeInResponsiblePerson: data.changeInResponsiblePerson });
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
        const presentAddress = getValues(`changeInResponsiblePerson.newPerson.${index}.presentAddressOfResponsiblePerson`);
        setValue(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons`, presentAddress, { shouldValidate: true });
    };

    const handleOutsideAPToggle = (index: number, value: boolean) => {
        setValue(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`, value);
    };

    const isPersonValid = (index: number): boolean => {
        const person = getValues(`changeInResponsiblePerson.newPerson.${index}`);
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
            !!person.permanentAddressOfresponsiblePersons?.doorNo?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.vtc?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.mmc?.trim() &&
            !!person.permanentAddressOfresponsiblePersons?.district?.trim() &&
            person.permanentAddressOfresponsiblePersons?.pinCode?.trim()?.length === 6
        );
    };

    const handlePreview = async (index: number) => {
        const isValid = isPersonValid(index);
        if (!isValid) {
            Alert.alert('Please fill all required fields for this person before preview');
            return;
        }

        try {
            const personData = getValues(`changeInResponsiblePerson.newPerson.${index}`);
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
        const person = getValues(`changeInResponsiblePerson.newPerson.${index}`);
        return `ResponsiblePerson_${person.personResponsibleDetails?.name || `Person_${index + 1}`}.pdf`;
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsForResponsiblePerson, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url ,label}));

                const existingDocs = watch(`changeInResponsiblePerson.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`changeInResponsiblePerson.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };



    const handleRemove = async (field: keyof RequiredDocsForResponsiblePerson, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`changeInResponsiblePerson.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    changeInResponsiblePerson: {
                        requiredDocs: {
                            ...fertilizersApplication?.amendmentData?.changeInResponsiblePerson?.requiredDocs,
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
                `changeInResponsiblePerson.requiredDocs.${field}`,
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
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.name`}
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.name?.message}
                        />

                        <OLMSInputField
                            label="Father's Name"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.fatherName`}
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.fatherName?.message}
                        />

                        <OLMSInputField
                            label="Age"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.age`}
                            keyboardType="numeric"
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.age?.message}
                        />

                        <OLMSInputField
                            label="Qualification"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.qualification`}
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.qualification?.message}
                        />

                        <OLMSInputField
                            label="Designation"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.designation`}
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.designation?.message}
                        />

                        <OLMSInputField
                            label="Mobile Number"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.mobileNumber`}
                            keyboardType="phone-pad"
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.mobileNumber?.message}
                        />

                        <OLMSInputField
                            label="Email"
                            control={control}
                            name={`changeInResponsiblePerson.newPerson.${index}.personResponsibleDetails.email`}
                            keyboardType="email-address"
                            errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.personResponsibleDetails?.email?.message}
                        />

                        <Text style={styles.sectionHeader}>Present Address of Person Responsible</Text>
                        <OLMSAddressField
                            control={control}
                            namePrefix={`changeInResponsiblePerson.newPerson.${index}.presentAddressOfResponsiblePerson`}
                            errors={errors?.changeInResponsiblePerson?.newPerson?.[index]?.presentAddressOfResponsiblePerson}
                            isState={true}
                            onAddressSelect={(data) => {
                                setValue(`changeInResponsiblePerson.newPerson.${index}.presentAddressOfResponsiblePerson.coordinates`, data?.coordinates);
                                trigger(`changeInResponsiblePerson.newPerson.${index}.presentAddressOfResponsiblePerson.coordinates`);
                            }}
                            isGeo={true}
                        />

                        <Text style={styles.sectionHeader}>Permanent Address of Person Responsible</Text>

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
                                onPress={() => handleOutsideAPToggle(index, !watch(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`))}
                            >
                                <View style={[styles.checkboxBox, watch(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && styles.checkboxChecked]}>
                                    {watch(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.checkboxLabel}>Address is outside of AP State</Text>
                            </TouchableOpacity>
                        </View>

                        {watch(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.isOutsideAp`) ? (
                            <>
                                <OLMSInputField
                                    label="Door No"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.doorNo`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.doorNo?.message}
                                />
                                <OLMSInputField
                                    label="Location"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.location`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.location?.message}
                                />
                                <OLMSInputField
                                    label="City/Village"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.vtc`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.vtc?.message}
                                />
                                <OLMSInputField
                                    label="Mandal"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.mmc`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.mmc?.message}
                                />
                                <OLMSInputField
                                    label="District"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.district`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.district?.message}
                                />
                                <OLMSSelectField
                                    label="State"
                                    data={stateData}
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.state`}
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.state?.message}
                                />
                                <OLMSInputField
                                    label="Pincode"
                                    control={control}
                                    name={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.pinCode`}
                                    keyboardType="numeric"
                                    errorMessage={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons?.pinCode?.message}
                                />
                            </>
                        ) : (
                            <OLMSAddressField
                                control={control}
                                namePrefix={`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons`}
                                errors={errors?.changeInResponsiblePerson?.newPerson?.[index]?.permanentAddressOfresponsiblePersons}
                                isState={false}
                                onAddressSelect={(data) => {
                                    setValue(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.coordinates`, data?.coordinates);
                                    trigger(`changeInResponsiblePerson.newPerson.${index}.permanentAddressOfresponsiblePersons.coordinates`);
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
                <Text style={styles.fieldsheader}>
                    List of Required Documents
                    <Text style={styles.requiredIcon}>*</Text>
                </Text>
                <Text style={styles.heading}>{FertilizersFLicenseAmendments.CHANGE_IN_RESPONSIBLE_PERSON}</Text>

                {Object.entries(ChangeInResponsiblePersonDocs).map(([key, text]) => (
                    <View key={key}>
                        <OLMSFileUploadItem
                            control={control}
                            text={text}
                            name={`changeInResponsiblePerson.requiredDocs.${key as keyof RequiredDocsForResponsiblePerson}`}
                            label={key}
                            handleSelectFile={(upload) =>
                                handleDocumentUpload(key as keyof RequiredDocsForResponsiblePerson, upload)
                            }
                            handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForResponsiblePerson, name)}
                            errorMessage={errors?.changeInResponsiblePerson?.requiredDocs?.[key as keyof RequiredDocsForResponsiblePerson]?.message}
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
                        buttonSizeStyle={{width: 100}}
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

export default PersonResponsibleAmendmentScreen;