import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { RequiredDocsForPesticideFormulationOrTechnical } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { CibrcDetailsSchema } from '../../../../shared/validation/validation-schema';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { Pesticide } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';

interface Step {
    application: BioPesticidesApplication;
    nextStep: (data: Partial<BioPesticideTypes>) => void;
    prevStep: () => void;
}

const InclusionofPesticide: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const inclusionOfPesticide = application?.amendmentData?.inclusionOfPesticide;
    const defaultValues: Partial<BioPesticideTypes> = {
        inclusionOfPesticide:
        {
            proposedPesticideFormulation: inclusionOfPesticide?.proposedPesticideFormulation || [
                {
                    name: '',
                    registrationNo: '',
                    validity: undefined,
                    appcbOperations: undefined,

                },
            ],
            existingManufacturing: inclusionOfPesticide?.existingManufacturing || false,
            requiredDocs: {
                copyOfManufacturingLicense: inclusionOfPesticide?.requiredDocs?.copyOfManufacturingLicense || [] as Document[],
                copyOfFormII: inclusionOfPesticide?.requiredDocs?.copyOfFormII || [] as Document[],
                feeForEachProduct: inclusionOfPesticide?.requiredDocs?.feeForEachProduct || [] as Document[],
                attestedCopiesOfCIBRC: inclusionOfPesticide?.requiredDocs?.attestedCopiesOfCIBRC || [] as Document[],
                consentLetter: inclusionOfPesticide?.requiredDocs?.consentLetter || [] as Document[],
                authorizationLetter: inclusionOfPesticide?.requiredDocs?.authorizationLetter || [] as Document[],
                affidavit: inclusionOfPesticide?.requiredDocs?.affidavit || [] as Document[],
                undertakingOfMD: inclusionOfPesticide?.requiredDocs?.undertakingOfMD || [] as Document[],
                additionalFactory: inclusionOfPesticide?.requiredDocs?.additionalFactory || [] as Document[],
                changeOfCompany: inclusionOfPesticide?.requiredDocs?.changeOfCompany || [] as Document[],
            },
        },
    }

    const inclusionOfPesticideSchema = z.object({
        inclusionOfPesticide: z.object({
            proposedPesticideFormulation: z.array(CibrcDetailsSchema),
            existingManufacturing: z.boolean(),
            requiredDocs: z.object({
                copyOfManufacturingLicense: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                copyOfFormII: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                feeForEachProduct: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                attestedCopiesOfCIBRC: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                consentLetter: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                authorizationLetter: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                affidavit: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                undertakingOfMD: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                additionalFactory: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                changeOfCompany: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
            }),
        })
    });
    const {
        control,
        formState: { errors, isValid, isSubmitting },
        handleSubmit,
        watch,
        setValue,
    } = useForm({
        resolver: zodResolver(inclusionOfPesticideSchema),
        mode: 'onChange',
        defaultValues,
    });
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'inclusionOfPesticide.proposedPesticideFormulation',
    });
    const { fileUpload, deleteUploadFile } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const handleFileUpload = async (field: keyof RequiredDocsForPesticideFormulationOrTechnical, file: Upload) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
            const res = await fileUpload(application.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
                const existingDocuments = watch(`inclusionOfPesticide.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocuments, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`inclusionOfPesticide.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleFileUploadRemove = async (field: keyof RequiredDocsForPesticideFormulationOrTechnical, fileName: string) => {
        try {
            if (!application?.id) return;
            showLoading();
            const docs = watch(`inclusionOfPesticide.requiredDocs.${field}`) || [];
            const removeDoc = docs.find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...application,
                amendmentData: {
                    ...application?.amendmentData,
                    requiredDocs: {
                        ...application?.amendmentData?.inclusionOfPesticide?.requiredDocs,
                        [field]: docs.reduce((acc: Document[], doc) => {
                            if (doc.name === fileName) {
                                return acc;
                            } else {
                                return [...acc, doc];
                            }
                        }, [] as Document[]),
                    },
                },
            };

            if (removeDoc && application.id)
                await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
            setValue(
                `inclusionOfPesticide.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error(error);
        } finally {
            hideLoading();
        }
    };

    const handlePrevious = () => {
        prevStep();
    };
    const submitInclusionPesticideFormulation = (data: Partial<BioPesticideTypes>) => {
        nextStep(data);
    };

    return (
        <View>
            <View style={style.textView}>
                <Text style={style.fieldsheader}>List of the products with CIB & RCs to be included</Text>
            </View>
            {fields.map((field, index) => (
                <View key={field.id} style={style.insideAddress}>
                    <View style={style.removeContainer}>
                        <Text style={style.cardHeader}>Insecticides/Pesticide {index + 1}</Text>
                        {fields.length > 1 && (
                            <TouchableOpacity onPress={() => remove(index)} style={style.closeIcon}>
                                <MaterialCommunityIcons
                                    name="trash-can-outline"
                                    size={18}
                                    color={theme.colors.olms_error_red}
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                    <OLMSInputField
                        label="Name of the Insecticides/Pesticide"
                        control={control}
                        name={`inclusionOfPesticide.proposedPesticideFormulation.${index}.name`}
                        errorMessage={errors.inclusionOfPesticide?.proposedPesticideFormulation?.[index]?.name?.message}
                    />
                    <OLMSInputField
                        label="CIB & RC Registration No"
                        control={control}
                        name={`inclusionOfPesticide.proposedPesticideFormulation.${index}.registrationNo`}
                        errorMessage={errors.inclusionOfPesticide?.proposedPesticideFormulation?.[index]?.registrationNo?.message}
                    />
                    <OLMSDatePicker
                        label="Validity"
                        control={control}
                        name={`inclusionOfPesticide.proposedPesticideFormulation.${index}.validity`}
                        errorMessage={
                            errors?.inclusionOfPesticide?.proposedPesticideFormulation?.[index]?.validity
                                ?.message
                        }
                    />
                    {index === fields.length - 1 && (
                        <OLMSButton
                            title={'+ Add new'}
                            onPress={() =>
                                append({
                                    name: '',
                                    registrationNo: '',
                                    validity: undefined,
                                    appcbOperations: undefined, // Match interface optionality
                                })
                            }
                            disabled={false}
                            buttonSizeStyle={style.addButtonSize}
                            buttonStyle={style.nextButtonText}
                        />
                    )}
                </View>
            ))}
            <View style={style.headingTextContainer}>
                <Text style={style.text}>If the existing manufacturing company name / address as changed in endorsement</Text>
                <View style={style.textView}>
                    <Controller
                        control={control}
                        name={`inclusionOfPesticide.existingManufacturing`}
                        render={({ field: { onChange, value } }) => (
                            <View style={style.radioButtonContainer}>
                                <TouchableOpacity
                                    style={[
                                        style.radioButton,
                                        value === false ? style.selectedRadio : style.unselectedRadio,
                                    ]}
                                    onPress={() => onChange(false)}>
                                    <View
                                        style={[
                                            style.radioCircle,
                                            value === false ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                                        ]}>
                                        {value === false && <View style={style.innerCircle} />}
                                    </View>
                                    <Text
                                        style={[
                                            style.radioText,
                                            value === false ? style.selectedRadioText : style.unSelectedRadioText,
                                        ]}>
                                        No
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        style.radioButton,
                                        value === true ? style.selectedRadio : style.unselectedRadio,
                                    ]}
                                    onPress={() => onChange(true)}>
                                    <View
                                        style={[
                                            style.radioCircle,
                                            value === true ? style.selectedRadioCircle : style.unSelectedRadioCircle,
                                        ]}>
                                        {value === true && <View style={style.innerCircle} />}
                                    </View>
                                    <Text
                                        style={[
                                            style.radioText,
                                            value === true ? style.selectedRadioText : style.unSelectedRadioText,
                                        ]}>
                                        Yes
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    />
                </View>
            </View>
            <View style={style.headingTextContainer}>
                <Text style={style.fieldsheader}>
                    List of the required documnets
                    <Text style={{ color: 'red' }}> *</Text>
                </Text>
            </View>
            <Text style={style.sectionData}>
                Inclusion / Deletion of Insecticide / Pesticide Formulation
            </Text>
            {Pesticide[0]?.newManufactureLicense?.map((item) => (
                <View key={item.key}>
                    <OLMSFileUploadItem
                        control={control}
                        text={item.text}
                        name={`inclusionOfPesticide.requiredDocs.${item.key as keyof RequiredDocsForPesticideFormulationOrTechnical}`}
                        label={`${item.key as keyof RequiredDocsForPesticideFormulationOrTechnical}`}
                        handleSelectFile={(upload) =>
                            handleFileUpload(`${item.key}` as keyof RequiredDocsForPesticideFormulationOrTechnical, upload)
                        }
                        handleRemoveFile={(name) =>
                            handleFileUploadRemove(`${item.key}` as keyof RequiredDocsForPesticideFormulationOrTechnical, name)
                        }
                        errorMessage={
                            errors.inclusionOfPesticide?.requiredDocs?.[item.key as keyof RequiredDocsForPesticideFormulationOrTechnical]?.message
                        }
                    />
                </View>
            ))}
            <View style={style.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.back}
                    onPress={handlePrevious}
                    leftIcon="chevron-back"
                    disabled={isValid || isSubmitting}
                    buttonSizeStyle={style.prevButtonSize}
                    buttonStyle={style.preButtonText}
                    linearColors={['#FFFFFF', '#FFFFFF']}
                    isPrev
                />
                <OLMSButton
                    title={Messages.DisplayMessages.submit}
                    onPress={handleSubmit(submitInclusionPesticideFormulation)}
                    disabled={false}
                    buttonSizeStyle={style.nextButtonSize}
                    buttonStyle={style.nextButtonText}
                />
            </View>
        </View>
    );
};
const style = StyleSheet.create({
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    section: {
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
    },
    sectionTitle: {
        fontWeight: 700,
        fontSize: theme.fontSizes.olms_medium,
    },
    sectionData: {
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 5,
    },
    insideAddress: {
        backgroundColor: theme.colors.olms_white_smoke,
        borderRadius: 10,
        padding: 10,
        width: '100%',
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        marginTop: 10,
    },
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    closeIcon: { flexDirection: 'row-reverse' },
    cardHeader: {
        textAlign: 'left',
        fontSize: theme.fontSizes.olms_medium,
        letterSpacing: 0,
        color: theme.colors.olms_primary_black,
        opacity: 1,
        marginTop: 5,
    },
    nextButtonSize: {
        paddingVertical: 10,
        width: 110,
        marginTop: 10
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    headingTextContainer: {
        flexDirection: 'column',
        marginBottom: 10,
        marginTop: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 'auto' : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
    },
    preButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginRight: Platform.OS === 'android' ? 0 : 45,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    radioButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',

    },
    radioButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 5,
        padding: 10,
        width: '40%',
    },
    selectedRadio: {
        borderColor: theme.colors.olms_primary_dark_cyan,
        backgroundColor: theme.colors.olms_off_white,
    },
    unselectedRadio: {
        borderColor: theme.colors.olms_primary_black,
        backgroundColor: theme.colors.olms_primary_white,
    },
    selectedRadioCircle: {
        borderColor: theme.colors.olms_primary_dark_cyan,
    },
    unSelectedRadioCircle: {
        borderColor: theme.colors.olms_primary_black,
    },
    selectedRadioText: {
        color: theme.colors.olms_primary_dark_cyan,
    },
    unSelectedRadioText: {
        color: theme.colors.olms_primary_black,
    },
    radioCircle: {
        width: 15,
        height: 15,
        borderRadius: 10,
        borderWidth: 2,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    innerCircle: {
        width: 8,
        height: 8,
        borderRadius: 6,
        backgroundColor: theme.colors.olms_primary_dark_cyan,
    },
    radioText: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    text:{
        fontSize: 15,
        fontWeight: 'bold',
        lineHeight: 20,
        gap: 5,
    },
    addButtonSize: {
        paddingVertical: 10,
        width: 110,
        marginTop: 10,
        marginLeft: '60%'
    }
});
export default InclusionofPesticide;

