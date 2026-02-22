import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inclusionOfPesticide } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { RequiredDocsForPesticideFormulationOrTechnical } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { z, isValid } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { multiSelectValidation } from '../../../../shared/validation/validation-schema';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { BioPesticidesFormData } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { PesticidesBothFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesLeaveLicenseFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';


interface Step {
    application: PesticidesManufacturingApplication;
    nextStep: (data: Partial<ManufacturingAmendmentType>) => void;
    prevStep: () => void;
}

const DeletionofPesticideFormulation: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const deletionofPesticideFormulation = application?.amendmentData?.deletionOfPesticide;
    const existedDetails = (application.formData as PesticidesBothFormData
        | PesticidesFormulationsFormData
        | PesticidesTechnicalFormData
        | PesticidesLeaveLicenseFormData
        | BioPesticidesFormData)?.cibrcDetails
    const defaultValues: Partial<ManufacturingAmendmentType> = {
        deletionOfPesticide:
        {
            existedPesticideFormulation: Array.isArray(deletionofPesticideFormulation?.existedPesticideFormulation) ? deletionofPesticideFormulation.existedPesticideFormulation : [],
            existingManufacturing: deletionofPesticideFormulation?.existingManufacturing || false,
            requiredDocs: {
                copyOfManufacturingLicense: deletionofPesticideFormulation?.requiredDocs?.copyOfManufacturingLicense || [] as Document[],
                copyOfFormII: deletionofPesticideFormulation?.requiredDocs?.copyOfFormII || [] as Document[],
                feeForEachProduct: deletionofPesticideFormulation?.requiredDocs?.feeForEachProduct || [] as Document[],
                attestedCopiesOfCIBRC: deletionofPesticideFormulation?.requiredDocs?.attestedCopiesOfCIBRC || [] as Document[],
                consentLetter: deletionofPesticideFormulation?.requiredDocs?.consentLetter || [] as Document[],
                authorizationLetter: deletionofPesticideFormulation?.requiredDocs?.authorizationLetter || [] as Document[],
                affidavit: deletionofPesticideFormulation?.requiredDocs?.affidavit || [] as Document[],
                undertakingOfMD: deletionofPesticideFormulation?.requiredDocs?.undertakingOfMD || [] as Document[],
                additionalFactory: deletionofPesticideFormulation?.requiredDocs?.additionalFactory || [] as Document[],
                changeOfCompany: deletionofPesticideFormulation?.requiredDocs?.changeOfCompany || [] as Document[],
            },
        },
    };
    const [hasSinglePesticide, setHasSinglePesticide] = useState(false);
    useEffect(() => {
        // Check if there's only one storage address
        if (existedDetails &&
            ((Array.isArray(existedDetails) && existedDetails.length === 1) ||
                (!Array.isArray(existedDetails) && existedDetails))) {
            setHasSinglePesticide(true);
        } else {
            setHasSinglePesticide(false);
        }
    }, [existedDetails]);

    const pesticideDeletionSchema = z.object({
        deletionOfPesticide: z.object({
            existedPesticideFormulation: z
                .array(z.string())
                .nonempty('Please select at least one pesticide'),
            existingManufacturing: z.boolean(),
            requiredDocs: z.object({
                copyOfManufacturingLicense: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Copy of manufacturing document is required'),
                copyOfFormII: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Copy of form II document is required'),
                feeForEachProduct: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Fee for each product document is required'),
                attestedCopiesOfCIBRC: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Attested copies of CIBRC document is required'),
                consentLetter: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Consent letter document is required'),
                authorizationLetter: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Authorization letter document is required'),
                affidavit: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Affidavit document is required'),
                undertakingOfMD: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Undertaking of MD document is required'),
                additionalFactory: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Additional factory document is required'),
                changeOfCompany: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Change of company document is required'),
            }),
        }),
    });

    const {
        control,
        formState: { errors, isValid, isSubmitting },
        handleSubmit,
        watch,
        setValue,
    } = useForm({
        resolver: zodResolver(pesticideDeletionSchema),
        mode: 'onChange',
        defaultValues,
    });

    const { fileUpload, deleteUploadFile } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();

    const existedDetailsOptions = (Array.isArray(existedDetails) ? existedDetails : []).map((item) => ({
        label: item.name,
        value: item.name, // using name as both label and value
    }));

    const handleFileUpload = async (field: keyof RequiredDocsForPesticideFormulationOrTechnical, file: Upload) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
            const res = await fileUpload(application.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
                const existingDocuments = watch(`deletionOfPesticide.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocuments, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`deletionOfPesticide.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
                console.log('Updated documents:', updatedDocs);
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
            const docs = watch(`deletionOfPesticide.requiredDocs.${field}`) || [];
            const removeDoc = docs.find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...application,
                amendmentData: {
                    ...application?.amendmentData,
                    requiredDocs: {
                        ...application?.amendmentData?.deletionOfPesticide?.requiredDocs,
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
                `deletionOfPesticide.requiredDocs.${field}`,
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
    const submitInclusionPesticideFormulation = (data: Partial<ManufacturingAmendmentType>) => {
        console.log('Validated Data for Amendment step of FirmNameChange:', data);
        nextStep(data);
    };

    return (
        <View style={style.mainContainer}>
            {hasSinglePesticide ? (
                <View style={style.warningContainer}>
                    <Text style={style.warningText}>
                        This license has only one pesticide formulation and cannot be deleted
                    </Text>
                </View>
            ) : (
                <>
                    <View style={style.textView}>
                        <Text style={style.fieldsheader}>List of the products with CIB & RCs to be deletion</Text>
                        <View style={{ width: '100%' }}>
                            <OLMSMultiSelectField
                                label="Choose the pesticide to be deletion"
                                data={existedDetailsOptions as { label: string; value: string }[]}
                                control={control}
                                name={`deletionOfPesticide.existedPesticideFormulation`}
                                errorMessage={errors.deletionOfPesticide?.existedPesticideFormulation?.message}
                            />
                        </View>
                    </View>
                    <View style={style.headingTextContainer}>
                        <Text style={style.text}>If the existing manufacturing company name / address as changed in endorsement</Text>
                        <View style={style.textView}>
                            <Controller
                                control={control}
                                name={`deletionOfPesticide.existingManufacturing`}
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
                        Deletion of Insecticide / Pesticide Formulation
                    </Text>
                    {
                        inclusionOfPesticide[0].newManufactureLicense.map((item) => (
                            <View key={item.key}>
                                <OLMSFileUploadItem
                                    control={control}
                                    text={item.text}
                                    name={`deletionOfPesticide.requiredDocs.${item.key as keyof RequiredDocsForPesticideFormulationOrTechnical}`}
                                    label={`${item.key as keyof RequiredDocsForPesticideFormulationOrTechnical}`}
                                    handleSelectFile={(upload) =>
                                        handleFileUpload(`${item.key}` as keyof RequiredDocsForPesticideFormulationOrTechnical, upload)
                                    }
                                    handleRemoveFile={(name) =>
                                        handleFileUploadRemove(`${item.key}` as keyof RequiredDocsForPesticideFormulationOrTechnical, name)
                                    }
                                    errorMessage={
                                        errors.deletionOfPesticide?.requiredDocs?.[item.key as keyof RequiredDocsForPesticideFormulationOrTechnical]?.message
                                    }
                                />
                            </View>

                        ))
                    }
        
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
            </>
            )}
        </View >
    );
};
const style = StyleSheet.create({
    mainContainer: {
        flex: 1,
        justifyContent: 'space-between'
    },
    textView: {
        flexDirection: 'column',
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
        marginLeft: '65%',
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
    text: {
        fontSize: 15,
        fontWeight: 'bold',
        lineHeight: 20,
        gap: 5,
    },
    warningContainer: {
        backgroundColor: '#FFF3E0',
        padding: 15,
        borderRadius: 5,
        marginVertical: 130,
        borderLeftWidth: 4,
        borderLeftColor: 'red',
 
    },
    warningText: {
        color: 'red',
        fontSize: theme.fontSizes.olms_medium,
    },
});
export default DeletionofPesticideFormulation;