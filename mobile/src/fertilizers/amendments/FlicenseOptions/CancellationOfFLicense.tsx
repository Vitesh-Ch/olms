import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { View, Text, StyleSheet, Platform } from "react-native";
import { z } from "zod";
import { Upload } from "../../../../shared/interfaces/document/document.interface";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForCancellationOfLicense } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";
import { FertilizerManufacturingA2LicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { Messages } from "../../../../shared/utilities/messages";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import { usePesticides } from "../../../composable/pesticides";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSFButton from "../../../shared/components/OLMSFButton";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { theme } from "../../../theme/core";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";


interface Step {
    application: FertilizersManufacturingFLicenseApplication;
    nextStep: (data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
}

const CancellationLicenses: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = usePesticides();

    const cancellationOfLicense = application?.amendmentData?.cancellationOfLicense;


    const DocSchema = z.object({
        requestLetter: z.array(DocumentSchemaMobile).nonempty('requestLetter is required'),
        existingFormF: z.array(DocumentSchemaMobile).nonempty('FormF document is required'),
    });


    const defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        cancellationOfLicense: {
            requiredDocs: {
                requestLetter: cancellationOfLicense?.requiredDocs?.requestLetter || [],
                existingFormF: cancellationOfLicense?.requiredDocs?.existingFormF || [],
            },
        },
    };

    const validity = z.object({
        cancellationOfLicense: z.object({
            requiredDocs: DocSchema,
        }),
    });


    const {
        control,
        handleSubmit,
        watch,
        setValue,
        clearErrors,
        formState: { errors, isSubmitting, isValid },
    } = useForm({
        resolver: zodResolver(validity),
        mode: 'all',
        defaultValues,
    });

    const handleDocumentUpload = async (
        field: keyof RequiredDocsForCancellationOfLicense,
        file: Upload,
    ) => {
        if (!file || !application?.id) return;

        showLoading();
        try {
            const res = await fileUpload(application.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
                const existingDocs = watch(`cancellationOfLicense.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`cancellationOfLicense.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
                clearErrors(`cancellationOfLicense.requiredDocs.${field}`);
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleRemove = async (field: keyof RequiredDocsForCancellationOfLicense, fileName: string) => {
        try {
            console.log('File name to remove:', application?.id);
            if (!application?.id) return;
            showLoading();
            const docs = watch(`cancellationOfLicense.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...application,
                amendmentData: {
                    ...application?.amendmentData,
                    cancellationOfLicense: {
                        ...application?.amendmentData?.cancellationOfLicense,
                        requiredDocs: {
                            ...application?.amendmentData?.cancellationOfLicense?.requiredDocs,
                            [field]: docs.reduce((acc: Document[], doc) => {
                                if (doc.name === fileName) {
                                    return acc;
                                } else {
                                    return [...acc, doc];
                                }
                            }, [] as Document[]),
                        },
                    }
                },
            };
            if (docToRemove && application.id)
                await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
            setValue(
                `cancellationOfLicense.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    const submit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        console.log(
            'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
            data,
        );
        nextStep(data);
    };

    const handleValidation = (errors: unknown) => {
        console.log('step data', JSON.stringify(errors));
    };

    return (
        <View>
            <View style={styles.formContainer}>
                <Text style={styles.fieldsheader}>
                    List of the required documents <Text style={styles.astrick}>*</Text>
                </Text>
                <Text>Cancellation of license</Text>

                <OLMSFileUploadItem
                    control={control}
                    name={`cancellationOfLicense.requiredDocs.requestLetter`}
                    label="requestLetter"
                    text="Request Letter of the ApplicantI"
                    handleSelectFile={(upload) =>
                        handleDocumentUpload('requestLetter' as keyof RequiredDocsForCancellationOfLicense, upload)
                    }
                    handleRemoveFile={(name) =>
                        handleRemove('requestLetter' as keyof RequiredDocsForCancellationOfLicense, name)
                    }
                    errorMessage={errors?.cancellationOfLicense?.requiredDocs?.requestLetter?.message}
                />

                <OLMSFileUploadItem
                    control={control}
                    name="cancellationOfLicense.requiredDocs.existingFormF"
                    label="existingFormF"
                    text="Existing Form F"
                    handleSelectFile={(upload) =>
                        handleDocumentUpload('existingFormF' as keyof RequiredDocsForCancellationOfLicense, upload)
                    }
                    handleRemoveFile={(name) =>
                        handleRemove('existingFormF' as keyof RequiredDocsForCancellationOfLicense, name)
                    }
                    errorMessage={errors?.cancellationOfLicense?.requiredDocs?.existingFormF?.message}
                />


            </View>
            <View style={styles.textContainer}>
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
                    onPress={handleSubmit(submit, handleValidation)}
                    //disabled={false}
                    isValid={isValid}
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.nextButtonText}
                />
            </View>
        </View>
    );
};

export default CancellationLicenses;

const styles = StyleSheet.create({
    formContainer: {
        width: '100%',
    },
    addressBox: {
        marginTop: 10,
        backgroundColor: theme.colors.olms_light_gray_2,
        padding: 15,
        borderColor: theme.colors.olms_light_gray_2,
        borderWidth: 1,
        borderRadius: 5,
    },
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    cardHeader: {
        textAlign: 'left',
        fontSize: theme.fontSizes.olms_medium,
        letterSpacing: 0,
        color: theme.colors.olms_primary_black,
        opacity: 1,
        marginTop: 5,
        fontWeight: 'bold',
    },
    astrick: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    buttonSize: {
        width: Platform.OS === 'android' ? 150 : 120,
        height: Platform.OS === 'android' ? 40 : 60,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    buttonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
        marginRight: Platform.OS === 'android' ? 0 : 20,
    },
    nextButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    preButtonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_medium,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
        marginBottom: 10
    },
    input: {
        borderColor: theme.colors.olms_success_green,
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 12,
        height: Platform.OS === 'android' ? 45 : 40,
        marginBlockStart: 7,
        width: 350,
        backgroundColor: theme.colors.olms_primary_white,
        color: theme.colors.olms_primary_black,
    },
    errorText: {
        color: 'red',
        fontSize: 12,
    },
    topMargin: {
        marginTop: 10,
    },
    buttonContainer: {
        justifyContent: 'flex-end',
        alignSelf: 'flex-end',
        marginBottom: 20,
    },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    bottomSheet: { justifyContent: 'flex-end', margin: 0 },
    sheetContent: {
        backgroundColor: 'white',
        padding: 10,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    sheetTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: '#008F83' },
    option: { flexDirection: 'row', alignItems: 'center', padding: 10 },
    optionText: { fontSize: 16, marginLeft: 10 },
    icon: { width: 35, height: 30, marginLeft: 5 },
    galleryicon: { width: 45, height: 35, marginBottom: 10 },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 100 : 140,
        borderWidth: 1,
        borderColor: theme.colors.olms_success_green,
    },
    closeIcon: {
        flexDirection: 'row-reverse',
    },

    section: {
        marginBottom: -8,
    },
    bottomTextContainer: {
        marginTop: 10,
        marginBottom: 5,
    },
    addButtonContainer: {
        marginTop: 10,
        alignSelf: 'flex-end',
    },
    addButton: {
        width: 170,
    },
    questionText: {
        fontSize: theme.fontSizes.olms_normal,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
    },
    previewButton: {
        color: theme.colors.olms_medium_gray,
    },
});