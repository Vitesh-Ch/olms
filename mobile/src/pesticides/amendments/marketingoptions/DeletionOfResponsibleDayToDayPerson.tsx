import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { pesticidesMarketingDeletionOfPersonResponsibleForDayToDay } from "../../../../shared/utilities/document-preview/pesticidesmarketing";
import { useForm } from "react-hook-form";
import { PesticidesMarketingAmendments } from "../../../../shared/utilities/enum/amendments";
import { Document } from "../../../../shared/interfaces/document/document.interface";
import { theme } from "../../../theme/core";
import OLMSButton from "../../../shared/components/OLMSButton";
import { Messages } from "../../../../shared/utilities/messages";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";
import { Upload } from "../../../../shared/interfaces/document/document.interface";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { useSeeds } from "../../../composable/seeds";
import { PesticidesMarketingApplication } from "../../../../shared/interfaces/seeds/seedsTypes";
import { RouteProp, useRoute } from "@react-navigation/native";
import { LicenceStackParamList } from "../../../routes/RootStackParam";
import { Form } from "../../../../shared/interfaces/license/myLicense.interface";
import { MarketingAmendmentType } from "../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType";
import { zodResolver } from "@hookform/resolvers/zod";
import { deletionOfPersonResponsibleDayToDay } from "../../../../shared/validation/PesticidesMarketingAmendmentSchema";
import { Person } from "../../../../shared/interfaces/person/person.interface";
import { RequiredDocsPersonResponsibleDayToDay } from "../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay";
import OLMSMultiSelectField from "../../../shared/components/OLMSMultiSelectField";
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';

interface StepProps {
    Application: PesticidesMarketingApplication;
    nextStep: (data: Partial<MarketingAmendmentType>) => void;
    prevStep: () => void;
}

const DeletionOfPersonOfDayToDayPerson: React.FC<StepProps> = ({ Application, nextStep, prevStep }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();

    const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingingAmendmentLicenseForm'>>();
    const license = route.params?.license as Form;
    const applicationId = license?.id as string;
    const amendmentData = Application?.amendmentData?.deletionOfPersonResponsibleDayToDay;
    console.log("applicationId: ", applicationId);

    // Normalize responsibleDayToDayPerson to an array
    const rawPersons = Application?.formData?.responsibleDayToDayPerson;
    const persons: Person[] = Array.isArray(rawPersons)
        ? rawPersons
        : rawPersons && typeof rawPersons === 'object' && Object.keys(rawPersons).length > 0
            ? [rawPersons]
            : [];
    console.log('persons of day to day administrator:', persons);

    // Check if there is only one person
    if (persons.length === 1) {
        return (
            <View style={styles.warningContainer}>
                <Text style={styles.warningText}>This license has only one Person Responsible and cannot be deleted
                </Text>
            </View>
        );
    }

    // Prepare data for OLMSMultiSelectField
    const personOptions = persons.length > 0
        ? persons.map((person, index) => ({
            label: person?.name || `Person ${index + 1}`,
            value: index.toString(),
        }))
        : [];

    const _defaultValues: Partial<MarketingAmendmentType> = {
        deletionOfPersonResponsibleDayToDay: {
            existingPersonResponsibleDayToDay: persons,
            indexesToDelete: amendmentData?.indexesToDelete || [],
            chooseThePerson: amendmentData?.chooseThePerson || '',
            requiredDocs: amendmentData?.requiredDocs || {
                copyOfPreviousEndorsement: [] as Document[],
                letterOfRequestingApproval: [] as Document[],
                copyOfResolutionBoard: [] as Document[],
                copiesOfPcs: [] as Document[],
            },
        },
    };

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors },
        watch,
        setValue,
        getValues,
    } = useForm({
        mode: 'onChange',
        resolver: zodResolver(deletionOfPersonResponsibleDayToDay),
        defaultValues: {
            ..._defaultValues,
        },
    });

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [Application, reset, control._defaultValues]);

    const submit = (data: Partial<MarketingAmendmentType>) => {
        // Ensure indexesToDelete contains the selected indices
        const formData = getValues();
        const selectedIndices = formData.deletionOfPersonResponsibleDayToDay?.indexesToDelete || [];

        const submissionData: Partial<MarketingAmendmentType> = {
            ...data,
            deletionOfPersonResponsibleDayToDay: {
                ...data.deletionOfPersonResponsibleDayToDay,
                indexesToDelete: selectedIndices.map(index => Number(index)), // Convert string indices to numbers
                existingPersonResponsibleDayToDay: persons,
                chooseThePerson: data.deletionOfPersonResponsibleDayToDay?.chooseThePerson || '', // Ensure it's always a string
                requiredDocs: data.deletionOfPersonResponsibleDayToDay?.requiredDocs || {
                    copyOfPreviousEndorsement: [],
                    letterOfRequestingApproval: [],
                    copyOfResolutionBoard: [],
                    copiesOfPcs: [],
                }, // Ensure requiredDocs is always defined
            }
        };

        console.log("Submitted data:", submissionData);
        nextStep(submissionData);
    };

    const handleDocumentUpload = async (field: keyof RequiredDocsPersonResponsibleDayToDay, file: Upload) => {
        if (!file || !Application?.id) return;

        showLoading();
        try {
            const res = await fileUpload(Application.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

                const existingDocs = watch(`deletionOfPersonResponsibleDayToDay.requiredDocs`) || [];
                const updatedDocs = [...(Array.isArray(existingDocs) ? existingDocs : []), ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`deletionOfPersonResponsibleDayToDay.requiredDocs`, {
                    ...watch(`deletionOfPersonResponsibleDayToDay.requiredDocs`),
                    [field]: updatedDocs,
                }, {
                    shouldValidate: true,
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleRemove = async (field: keyof RequiredDocsPersonResponsibleDayToDay, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`deletionOfPersonResponsibleDayToDay.requiredDocs`) || [];
            const docToRemove = Object.values(docs).flat().find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...Application,
                amendmentData: {
                    ...Application.amendmentData,
                    deletionOfPersonResponsibleDayToDay: {
                        ...Application?.amendmentData?.deletionOfPersonResponsibleDayToDay,
                        requiredDocs: {
                            ...Application?.amendmentData?.deletionOfPersonResponsibleDayToDay?.requiredDocs,
                            [field]: docs.filter((doc: Document) => doc.name !== fileName),
                        },
                    },
                },
            };

            if (docToRemove && Application.id) {
                await deleteUploadFile(docToRemove.url, Application.id, updatedApplication);
            }

            setValue(
                `deletionOfPersonResponsibleDayToDay.requiredDocs`,
                {
                    ...docs,
                    [field]: docs[field]?.filter((doc: Document) => doc.name !== fileName) || []
                }
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    // Watch selected indices
    const selectedIndices = watch('deletionOfPersonResponsibleDayToDay.indexesToDelete') || [];

    return (
        <>
            <View style={styles.headingTextContainer}>
                <Text style={styles.headingText}>Select Persons to Delete</Text>
            </View>
            {personOptions.length > 0 ? (
                <OLMSMultiSelectField
                    label="Select Persons"
                    data={personOptions}
                    name="deletionOfPersonResponsibleDayToDay.indexesToDelete"
                    control={control}
                    errorMessage={errors.deletionOfPersonResponsibleDayToDay?.indexesToDelete?.message}
                />
            ) : (
                <Text style={styles.noPersonsText}>No persons available to delete.</Text>
            )}

            {selectedIndices.length > 0 && (
                <View style={styles.selectedPersonsContainer}>
                    <Text style={styles.headingText}>Selected Persons Details</Text>
                    {selectedIndices.map((index: number) => {
                        const personIndex = index; // Convert string index to number
                        const person = persons[personIndex];
                        if (!person) return null;
                        return (
                            <View key={index} style={styles.section1}>
                                <Text style={styles.label}>Name of the Person:</Text>
                                <Text style={styles.value}>{person.name || 'N/A'}</Text>

                                <Text style={styles.label}>Person father's name:</Text>
                                <Text style={styles.value}>{person.fatherName || 'N/A'}</Text>

                                <Text style={styles.label}>Age:</Text>
                                <Text style={styles.value}>{person.age || 'N/A'}</Text>

                                <Text style={styles.label}>Designation:</Text>
                                <Text style={styles.value}>{person.designation || 'N/A'}</Text>

                                <Text style={styles.label}>Postal address:</Text>
                                <Text style={styles.value}>{person.postalAddress || 'N/A'}</Text>

                                <Text style={styles.label}>Phone number:</Text>
                                <Text style={styles.value}>{person.mobileNumber || 'N/A'}</Text>

                                <Text style={styles.label}>Aadhaar number:</Text>
                                <Text style={styles.value}>{person.aadhaarNumber || 'N/A'}</Text>
                            </View>
                        );
                    })}
                </View>
            )}

            <Text style={styles.fieldsheader}>
                List of Required Documents
                <Text style={styles.requiredIcon}>*</Text>
            </Text>
            <Text style={styles.heading}>
                {PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION}
            </Text>
            {Object.entries(pesticidesMarketingDeletionOfPersonResponsibleForDayToDay).map(([key, text]) => (
                <View key={key}>
                    <OLMSFileUploadItem
                        control={control}
                        text={text}
                        name={`deletionOfPersonResponsibleDayToDay.requiredDocs.${key as keyof RequiredDocsPersonResponsibleDayToDay}`}
                        label={key}
                        handleSelectFile={(upload) =>
                            handleDocumentUpload(key as keyof RequiredDocsPersonResponsibleDayToDay, upload)
                        }
                        handleRemoveFile={(name) => handleRemove(key as keyof RequiredDocsPersonResponsibleDayToDay, name)}
                        errorMessage={
                            (errors.deletionOfPersonResponsibleDayToDay?.requiredDocs as Record<
                                keyof RequiredDocsPersonResponsibleDayToDay,
                                { message?: string }
                            >)?.[key as keyof RequiredDocsPersonResponsibleDayToDay]?.message
                        }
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
                <OLMSButton
                    title={Messages.DisplayMessages.submit}
                    onPress={handleSubmit(submit)}
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.nextButtonText}
                />
            </View>
        </>
    );
};

// Styles remain the same
const styles = StyleSheet.create({
    container: {
        padding: 10,
    },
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
        fontWeight: 500,
    },
    section1: {
        marginTop: 10,
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 5,
    },
    selectedPersonsContainer: {
        marginTop: 20,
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
        height: Platform.OS === 'android' ? 50 : 70,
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
    noPersonsText: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_error_red,
        marginTop: 10,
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

export default DeletionOfPersonOfDayToDayPerson;