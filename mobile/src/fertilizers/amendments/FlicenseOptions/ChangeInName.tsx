import { useRoute, RouteProp } from "@react-navigation/native";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForNameOfManufacturingUnit } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";

import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { Person } from "../../../../shared/interfaces/person/person.interface";
import { useSeeds } from "../../../composable/seeds";
import { LicenceStackParamList } from "../../../routes/RootStackParam";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { Address } from "../../../../shared/interfaces/address/address.interface";
import { Document, Upload } from "../../../../shared/interfaces/document/document.interface";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { z } from "zod";
import { addressValidation, nameValidation } from "../../../../shared/validation/validation-schema";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import { View, Text, StyleSheet, Platform, Alert } from "react-native";
import { RequiredDocsPersonResponsibleDayToDay } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay";
import { pesticidesMarketingDeletionOfPersonResponsibleForQualityControl } from "../../../../shared/utilities/document-preview/pesticidesmarketing";
import { FertilizersFLicenseAmendments, PesticidesMarketingAmendments } from "../../../../shared/utilities/enum/amendments";
import { Messages } from "../../../../shared/utilities/messages";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import { theme } from "../../../theme/core";
import { ChangeInAddressOfManufacturingUnitDocs, ChangeInNameOfManufacturingUnitDocs } from "../../../../shared/utilities/document-preview/fertilizers";
import OLMSAddressField from "../../../shared/components/OLMSAddressField";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import OLMSInputField from "../../../shared/components/OLMSInputField";
import OLMSFButton from "../../../shared/components/OLMSFButton";


interface Step {
    nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    onDirtyChange: (dirty: boolean) => void;
    registerSubmit?: (submitFn: () => void) => void;
}

const ChangeInNameOfManufacturingUnitScreen: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep, draftApplication, onDirtyChange, registerSubmit }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();

    const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const applicationId = license?.id as string;
    const amendmentData = fertilizersApplication?.amendmentData?.changeInNameOfManufacturingUnit;
    console.log("applicationId: ", applicationId)

    const existingAdress: Address = fertilizersApplication?.formData?.premisesAddress || {} as Address;
    const adressAsString = Object.values(existingAdress).filter(value => value).join(', ');
    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        changeInNameOfManufacturingUnit: draftApplication?.changeInNameOfManufacturingUnit ?? {
            existingManufacturingUnit: fertilizersApplication?.formData?.firmName ?? '', // use the data from fertilizersApplication
            existingManufacturingUnitAddress: existingAdress,
            proposedName: amendmentData?.proposedName ?? '',
            requiredDocsForName: amendmentData?.requiredDocsForName || {
                requestLetter: [] as Document[],
                existingFormFOrA2: [] as Document[],
                registerOfCompanies: [] as Document[],
                selfAffidiviat: [] as Document[],
                copyOfMSME: [] as Document[],
            },
        },
    };

    const changeInNameSchema = z.object({
        changeInNameOfManufacturingUnit: z.object({
            proposedName: nameValidation('Proposed Name'),
            requiredDocsForName: z.object({
                requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                existingFormFOrA2: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                registerOfCompanies: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                selfAffidiviat: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                copyOfMSME: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required')
            })
        })
    })

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isValid ,isDirty},
        watch,
        setValue,
    } = useForm({
        mode: 'onChange',
        resolver: zodResolver(changeInNameSchema),
        defaultValues: _defaultValues
    });

      useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, draftApplication, reset]);

    useEffect(() => {
        onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
        if (registerSubmit) {
            // wrap your handleSubmit so it both validates & then calls nextStep
            registerSubmit(() =>
                handleSubmit((data) => {
                    nextStep('changeInNameOfManufacturingUnit', { changeInNameOfManufacturingUnit: data.changeInNameOfManufacturingUnit });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);

    const onValid = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        // Submit the selected person's details
        console.log('application submitted')
           if (data.changeInNameOfManufacturingUnit) {
            nextStep('changeInNameOfManufacturingUnit', { changeInNameOfManufacturingUnit: data.changeInNameOfManufacturingUnit });
        }
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsForNameOfManufacturingUnit, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url,label }));

                const existingDocs = watch(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };



    const handleRemove = async (field: keyof RequiredDocsForNameOfManufacturingUnit, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`changeInNameOfManufacturingUnit.requiredDocsForName.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    changeInNameOfManufacturingUnit: {
                        ...fertilizersApplication.amendmentData?.changeInNameOfManufacturingUnit,
                        requiredDocsForName: {
                            ...fertilizersApplication?.amendmentData?.changeInNameOfManufacturingUnit?.requiredDocsForName,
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
                `changeInNameOfManufacturingUnit.requiredDocsForName.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    return (
        <>
            <View style={styles.headingTextContainer}>
                <Text style={styles.headingText}>
                    Existing manufacturing unit address
                </Text>
            </View>

            <View style={styles.section1}>
                <Text style={styles.label}>Existing manufacturing unit name</Text>
                <Text style={styles.value}>{fertilizersApplication?.formData?.firmName ?? ''}</Text>
                <Text style={styles.label}>Existing address </Text>
                <Text style={styles.value}>{adressAsString}</Text>
            </View>

            <View style={styles.headingTextContainer}>
                <Text style={styles.headingText}>
                    Proposed manufacturing unit name
                </Text>
            </View>
            <OLMSInputField
                label="Manufacturing unit Name"
                control={control}
                name={`changeInNameOfManufacturingUnit.proposedName`}
                errorMessage={errors.changeInNameOfManufacturingUnit?.proposedName?.message}
            />


            <Text style={styles.fieldsheader}>
                List of Required Documents
                <Text style={styles.requiredIcon}>*</Text>
            </Text>
            <Text style={styles.heading}>{FertilizersFLicenseAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT}</Text>

            {Object.entries(ChangeInNameOfManufacturingUnitDocs).map(([key, text]) => (
                <View key={key}>
                    <OLMSFileUploadItem
                        control={control}
                        text={text}
                        name={`changeInNameOfManufacturingUnit.requiredDocsForName.${key as keyof RequiredDocsForNameOfManufacturingUnit}`}
                        label={key}
                        handleSelectFile={(upload) =>
                            handleDocumentUpload(key as keyof RequiredDocsForNameOfManufacturingUnit, upload)
                        }
                        handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForNameOfManufacturingUnit, name)}
                        errorMessage={errors.changeInNameOfManufacturingUnit?.requiredDocsForName?.[key as keyof RequiredDocsForNameOfManufacturingUnit]?.message}
                    />
                </View>
            ))}

            <View style={styles.buttonContainer}>

                <OLMSButton
                    title={Messages.DisplayMessages.back}
                    onPress={() => {
                        prevStep();
                    }}
                    leftIcon="chevron-back"
                    buttonSizeStyle={styles.prevButtonSize}
                    buttonStyle={styles.preButtonText}
                    linearColors={['#FFFFFF', '#FFFFFF']}
                    isPrev
                />
                <OLMSFButton
                    title={Messages.DisplayMessages.submit}
                    onPress={handleSubmit(onValid)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={
                        styles.nextButtonText
                    }
                    isValid={isValid}
                />


            </View>
        </>
    )
}

export default ChangeInNameOfManufacturingUnitScreen;
const styles = StyleSheet.create({

    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },

    headingTextContainer: {
        marginTop: 15,
        flexDirection: 'row',
        marginBottom: 8,
    },
    headingText: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 600,
        color: theme.colors.olms_dark_teal,
    },
    heading: {
        marginTop: 8,
        marginBottom: 4,
        fontWeight: 500
    },
    section1: {
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 5,
    },
    label: {
        fontWeight: 700,
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 10,
    },
    value: {
        fontSize: theme.fontSizes.olms_medium,
        marginBottom: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    nextButtonSize: {
        width: 100,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 100 : 140,
        borderWidth: 1,
        borderColor: theme.colors.olms_success_green,
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    preButtonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',

    },
})

