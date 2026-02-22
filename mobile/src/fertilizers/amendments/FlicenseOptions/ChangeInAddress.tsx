import { useRoute, RouteProp } from "@react-navigation/native";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForManufacturingAddress } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";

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
import { addressValidation } from "../../../../shared/validation/validation-schema";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import { View, Text, StyleSheet, Platform } from "react-native";
import { RequiredDocsPersonResponsibleDayToDay } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay";
import { pesticidesMarketingDeletionOfPersonResponsibleForQualityControl } from "../../../../shared/utilities/document-preview/pesticidesmarketing";
import { FertilizersFLicenseAmendments, PesticidesMarketingAmendments } from "../../../../shared/utilities/enum/amendments";
import { Messages } from "../../../../shared/utilities/messages";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import { theme } from "../../../theme/core";
import { ChangeInAddressOfManufacturingUnitDocs } from "../../../../shared/utilities/document-preview/fertilizers";
import OLMSAddressField from "../../../shared/components/OLMSAddressField";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import OLMSFButton from "../../../shared/components/OLMSFButton";


interface Step {
    nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    onDirtyChange: (dirty: boolean) => void;
    registerSubmit?: (submitFn: () => void) => void;

}

const ChangeInAddressOfManufacturingUnit: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep, draftApplication, onDirtyChange, registerSubmit }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();

    const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const applicationId = license?.id as string;
    const amendmentData = fertilizersApplication?.amendmentData?.changeInAddressOfManufacturingDetails;


    const existingAdress: Address = fertilizersApplication?.formData?.premisesAddress || {} as Address;
    const adressAsString = Object.values(existingAdress).filter(value => value).join(', ');
    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        changeInAddressOfManufacturingDetails: draftApplication?.changeInAddressOfManufacturingDetails ?? {
            // existingEndorsementNumber must be a string. If not available, default to 'N/A'
            existingManufacturingUnit: fertilizersApplication?.formData?.firmName ?? '', // use the data from fertilizersApplication
            existingManufacturingUnitAddress: existingAdress,
            proposedManufaturingAddress: amendmentData?.proposedManufaturingAddress ?? {} as Address,
            requiredDocs: amendmentData?.requiredDocs || {
                requestLetter: [] as Document[],
                existingFormF: [] as Document[],
                proofOfLeaseDeed: [] as Document[],
            },
        },
    };

    const changeInAddressSchema = z.object({
        changeInAddressOfManufacturingDetails: z.object({
            proposedManufaturingAddress: addressValidation(false, true, false, true, false, true),
            requiredDocs: z.object({
                requestLetter: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                existingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
                proofOfLeaseDeed: z.array(DocumentSchemaMobile).min(1, 'At least one Document is required'),
            })
        })
    })

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isValid, isDirty },
        watch,
        setValue,

    } = useForm({
        mode: 'onChange',
        resolver: zodResolver(changeInAddressSchema),
        defaultValues: _defaultValues
    });
    useEffect(() => {
        onDirtyChange(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
        if (registerSubmit) {
            // wrap your handleSubmit so it both validates & then calls nextStep
            registerSubmit(() =>
                handleSubmit((data) => {
                    nextStep('changeInAddressOfManufacturingDetails', { changeInAddressOfManufacturingDetails: data.changeInAddressOfManufacturingDetails });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, draftApplication, reset]);

    const submit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        // Submit the selected person's details
        console.log('application submitted')
        if (data.changeInAddressOfManufacturingDetails) {
            nextStep('changeInAddressOfManufacturingDetails', { changeInAddressOfManufacturingDetails: data.changeInAddressOfManufacturingDetails });
        }
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsForManufacturingAddress, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url,label }));

                const existingDocs = watch(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };



    const handleRemove = async (field: keyof RequiredDocsForManufacturingAddress, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    changeInAddressOfManufacturingDetails: {
                        requiredDocs: {
                            ...fertilizersApplication?.amendmentData?.changeInAddressOfManufacturingDetails?.requiredDocs,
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
                `changeInAddressOfManufacturingDetails.requiredDocs.${field}`,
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
            <>
                <OLMSAddressField
                    control={control}
                    namePrefix={`changeInAddressOfManufacturingDetails.proposedManufaturingAddress`}
                    errors={errors?.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress}
                    isState={false}
                    title='Proposed manufacturing unit details'
                    isGeo={false}
                />
            </>

            <Text style={styles.fieldsheader}>
                List of Required Documents
                <Text style={styles.requiredIcon}>*</Text>
            </Text>
            <Text style={styles.heading}>{FertilizersFLicenseAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_UNIT}</Text>

            {Object.entries(ChangeInAddressOfManufacturingUnitDocs).map(([key, text]) => (
                <View key={key}>
                    <OLMSFileUploadItem
                        control={control}
                        text={text}
                        name={`changeInAddressOfManufacturingDetails.requiredDocs.${key as keyof RequiredDocsForManufacturingAddress}`}
                        label={key}
                        handleSelectFile={(upload) =>
                            handleDocumentUpload(key as keyof RequiredDocsForManufacturingAddress, upload)
                        }
                        handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForManufacturingAddress, name)}
                        errorMessage={errors.changeInAddressOfManufacturingDetails?.requiredDocs?.[key as keyof RequiredDocsForManufacturingAddress]?.message}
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
                    onPress={handleSubmit(submit, (formErrors) => {
                        console.log('Form Validation Errors:', formErrors);
                    })}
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

export default ChangeInAddressOfManufacturingUnit;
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

