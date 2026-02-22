import { useRoute, RouteProp } from "@react-navigation/native";
import { FertilizersManufacturingLicenseAmendments, RequiredDocsForManufacturingAddress } from "../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments";

import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { useSeeds } from "../../../composable/seeds";
import { LicenceStackParamList } from "../../../routes/RootStackParam";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { Address } from "../../../../shared/interfaces/address/address.interface";
import { Document, Upload } from "../../../../shared/interfaces/document/document.interface";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { z } from "zod";
import { addressValidation, nameValidation } from "../../../../shared/validation/validation-schema";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import { View, Text, StyleSheet, Platform, TouchableOpacity, Alert } from "react-native";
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
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";


interface Step {
    nextStep: (key: keyof FertilizersManufacturingLicenseAmendments, data: Partial<FertilizersManufacturingLicenseAmendments>) => void;
    prevStep: () => void;
    fertilizersApplication: FertilizersManufacturingFLicenseApplication;
    draftApplication: Partial<FertilizersManufacturingLicenseAmendments> | undefined;
    registerSubmit?: (submitFn: () => void) => void;
    onDirtyChange: (dirty: boolean) => void;
}

const AdditionOfStorageUnitScreen: React.FC<Step> = ({ fertilizersApplication, nextStep, prevStep, draftApplication, onDirtyChange, registerSubmit }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();

    const route =
        useRoute<RouteProp<LicenceStackParamList, 'FertilizerFLicenseAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const applicationId = license?.id as string;
    const amendmentData = fertilizersApplication?.amendmentData?.additionOfStorageUnit;
    console.log("applicationId: ", applicationId)

    const existingAdress: Address = fertilizersApplication?.formData?.premisesAddress || {} as Address;
    const adressAsString = Object.values(existingAdress).filter(value => value).join(', ');
    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        additionOfStorageUnit: draftApplication?.additionOfStorageUnit ?? {
            storageAddress: amendmentData?.storageAddress && amendmentData?.storageAddress.length > 0 ?
                amendmentData?.storageAddress : [{
                    location: '',
                    vtc: '',
                    mmc: '',
                    subDivision: '',
                    district: '',
                    pinCode: '',
                }],
            requiredDocs: amendmentData?.requiredDocs || {
                requestLetter: [] as Document[],
                existingFormF: [] as Document[],
                proofOfLeaseDeed: [] as Document[],

            },
        },
    };

    const AdditionOfAddressSchema = z.object({
        additionOfStorageUnit: z.object({
            storageAddress: z.array(addressValidation(true, true, false, true, false, true)),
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
        trigger,
        getValues
    } = useForm({
        mode: 'onChange',
        resolver: zodResolver(AdditionOfAddressSchema),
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
                    nextStep('additionOfStorageUnit', { additionOfStorageUnit: data.additionOfStorageUnit });
                })()
            );
        }
    }, [handleSubmit, nextStep, registerSubmit]);


    const { fields, append, remove } = useFieldArray({
        control,
        name: 'additionOfStorageUnit.storageAddress'
    })
    console.log('draft application:', draftApplication)

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [fertilizersApplication, draftApplication, reset]);

    const onValid = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        // Submit the selected storageAddress's details
        if (data.additionOfStorageUnit) {
            nextStep('additionOfStorageUnit', { additionOfStorageUnit: data.additionOfStorageUnit });
        }
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsForManufacturingAddress, file: Upload) => {
        if (!file || !fertilizersApplication?.id) return;

        showLoading();
        try {

            const res = await fileUpload(fertilizersApplication.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));

                const existingDocs = watch(`additionOfStorageUnit.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`additionOfStorageUnit.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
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
            const docs = watch(`additionOfStorageUnit.requiredDocs.${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedfertilizersApplication: any = {
                ...fertilizersApplication,
                amendmentData: {
                    ...fertilizersApplication.amendmentData,
                    additionOfStorageUnit: {
                        ...fertilizersApplication.amendmentData?.additionOfStorageUnit,
                        requiredDocs: {
                            ...fertilizersApplication?.amendmentData?.additionOfStorageUnit?.requiredDocs,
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
                `additionOfStorageUnit.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };
    const isAddressValid = (index: number): boolean => {
        const storageAddress = getValues(`additionOfStorageUnit.storageAddress.${index}`);
        if (!storageAddress) return false;

        return (
            !!storageAddress.doorNo &&
            !!storageAddress.location?.trim() &&
            !!storageAddress.vtc?.trim() &&
            !!storageAddress.mmc?.trim() &&
            !!storageAddress.district?.trim() &&
            !!storageAddress.subDivision?.trim() &&
            !!storageAddress.coordinates?.trim() &&
            storageAddress.pinCode?.trim()?.length === 6
        );
    };

    return (
        <>
            <View style={style.textView}>
                <Text style={style.fieldsheader}>Details to add Storage units(s)</Text>
                <Text style={style.requiredIcon}>{Messages.ApplicantFormMessages.asterisk}</Text>
            </View>

            {fields.map((field, index) => (
                <View key={field.id} style={style.insideAddress}>
                    <View style={style.removeContainer}>
                        <Text style={style.cardHeader}>Storage address {index + 1}</Text>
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
                    <OLMSAddressField
                        control={control}
                        namePrefix={`additionOfStorageUnit.storageAddress.${index}`}
                        errors={errors?.additionOfStorageUnit?.storageAddress?.[index]}
                        isDisable={false}
                        onAddressSelect={(data) => {
                            setValue(`additionOfStorageUnit.storageAddress.${index}.coordinates`, data?.coordinates || '');
                            trigger(`additionOfStorageUnit.storageAddress.${index}.coordinates`);
                        }}
                        isGeo={true}
                    />
                    {index === fields.length - 1 && (
                        <View style={style.addButtonContainer}>
                            <OLMSButton
                                title={'+ Add Storage'}
                                onPress={() =>
                                    append({
                                        doorNo: '',
                                        location: '',
                                        vtc: '',
                                        mmc: '',
                                        district: '',
                                        pinCode: '',
                                        coordinates: '',
                                    })
                                }
                                disabled={!isAddressValid(fields.length - 1)}
                                buttonSizeStyle={style.nextButtonSize}
                                buttonStyle={style.nextButtonText}
                            />
                        </View>
                    )}
                </View>
            ))}


            <Text style={style.fieldsheader}>
                List of Required Documents
                <Text style={style.requiredIcon}>*</Text>
            </Text>
            <Text style={style.heading}>{FertilizersFLicenseAmendments.ADDITION_OF_STORAGE_UNIT}</Text>

            {Object.entries(ChangeInAddressOfManufacturingUnitDocs).map(([key, text]) => (
                <View key={key}>
                    <OLMSFileUploadItem
                        control={control}
                        text={text}
                        name={`additionOfStorageUnit.requiredDocs.${key as keyof RequiredDocsForManufacturingAddress}`}
                        label={key}
                        handleSelectFile={(upload) =>
                            handleDocumentUpload(key as keyof RequiredDocsForManufacturingAddress, upload)
                        }
                        handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsForManufacturingAddress, name)}
                        errorMessage={errors.additionOfStorageUnit?.requiredDocs?.[key as keyof RequiredDocsForManufacturingAddress]?.message}
                    />
                </View>
            ))}

            <View style={style.buttonContainer}>

                <OLMSButton
                    title={Messages.DisplayMessages.back}
                    onPress={() => {
                        prevStep();
                    }}
                    leftIcon="chevron-back"
                    buttonSizeStyle={style.prevButtonSize}
                    buttonStyle={style.preButtonText}
                    linearColors={['#FFFFFF', '#FFFFFF']}
                    isPrev
                />
                <OLMSFButton
                    title={Messages.DisplayMessages.submit}
                    onPress={handleSubmit(onValid)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={style.nextButtonSize}
                    buttonStyle={
                        style.nextButtonText
                    }
                    isValid={isValid}
                />


            </View>
        </>
    )
}

export default AdditionOfStorageUnitScreen;
const style = StyleSheet.create({

    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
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
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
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
    addButtonContainer: {
        justifyContent: 'flex-end',
        alignSelf: 'flex-end',
        marginTop: 10,
        marginBottom: 10
    },
    heading: {
        marginTop: 8,
        marginBottom: 4,
        fontWeight: 500
    },
    closeIcon: { flexDirection: 'row-reverse' },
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

