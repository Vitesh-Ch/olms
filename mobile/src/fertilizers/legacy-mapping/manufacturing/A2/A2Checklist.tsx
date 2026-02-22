import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { View, Text, Alert } from "react-native";
import z from "zod";
import { LegacyFertilizerDetails } from "../../../../../shared/interfaces/legacy/legacy.interface";
import { FertilizersManufacturingA2LicenseFormData } from "../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { DocumentSchemaMobile } from "../../../../../shared/validation/schemas";
import { RequiredDocsForA2License } from "../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { useSeeds } from "../../../../composable/seeds";
import { useLoadingSpinner } from "../../../../shared/components/OLMSLoading";
import { Document } from "../../../../../shared/interfaces/document/document.interface";
import { Upload } from "../../../../../shared/interfaces/document/document.interface";
import { Messages } from "../../../../../shared/utilities/messages";
import { formStyles } from "../../../../seeds/steps/formstyles";
import OLMSButton from "../../../../shared/components/OLMSButton";
import OLMSFButton from "../../../../shared/components/OLMSFButton";
import OLMSFertilizerUpload from "../../../../shared/components/OLMSFertizerUpload";
import OLMSFileUploadItem from "../../../../shared/components/OLMSFileUploadItem";
import { ManufacturingA2LegacyMapping } from "../../../../../shared/interfaces/checkList/fertilizers/manufacturingFLicence";

interface Step {
    Application: LegacyFertilizerDetails;
    nextStep: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    prevStep: () => void;
}

const stepSixSchema = z.object({
    requiredDocsForA2License: z.object({
        responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
        chemistDetailsDoc: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
        existingFormA2: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    })
});

// Helper function to get initial documents
const getInitialDocs = (data?: FertilizersManufacturingA2LicenseFormData): RequiredDocsForA2License => ({
    responsiblePerson: data?.requiredDocsForA2License?.responsiblePerson ?? [],
    chemistDetailsDoc: data?.requiredDocsForA2License?.chemistDetailsDoc ?? [],
    existingFormA2: data?.requiredDocsForA2License?.existingFormA2 ?? [],
});

const A2LegacyChecklist: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
    const { fileUpload, deleteUploadFile } = useSeeds();
    const { showLoading, hideLoading } = useLoadingSpinner();
    
    // Get initial documents using helper function
    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForA2License>(() =>
        getInitialDocs(Application.formData as FertilizersManufacturingA2LicenseFormData)
    );

    const responsiblepersonlength = Application?.formData?.responsiblePerson
        ? Object.keys(Application.formData.responsiblePerson).length
        : 0;

    const chemistlength = (Application?.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails
        ? (Application.formData as FertilizersManufacturingA2LicenseFormData)?.chemistDetails?.length
        : 0;

    const initialDocs: Partial<FertilizersManufacturingA2LicenseFormData> = {
        requiredDocsForA2License: {
            responsiblePerson: uploadDocuments.responsiblePerson ?? [] as Document[],
            chemistDetailsDoc: uploadDocuments.chemistDetailsDoc ?? [] as Document[],
            existingFormA2: uploadDocuments.existingFormA2 ?? [] as Document[],
        }
    }

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(stepSixSchema),
        mode: 'all',
        defaultValues: initialDocs,
    });

    useEffect(() => {
        if (Application && Application.formData) {
            reset({
                requiredDocsForA2License: {
                    ...(Application.formData as FertilizersManufacturingA2LicenseFormData)?.requiredDocsForA2License,
                },
            });
        }
    }, [Application]);

    const handleDocumentUpload = async (field: keyof RequiredDocsForA2License, file: Upload) => {
        if (!file || !Application?.id) {
            return;
        }
        showLoading();
        try {
            const res = await fileUpload(Application?.id, file);
            if (res && res[field]) {
                const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
                const existingDocs = watch(`requiredDocsForA2License.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`requiredDocsForA2License.${field}`, updatedDocs, { shouldValidate: true });
                
                // Update uploadDocuments state
                setUploadDocuments(prev => ({
                    ...prev,
                    [field]: updatedDocs
                }));
            } else {
                console.error('No response or field data in upload response');
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleRemove = async (label: keyof RequiredDocsForA2License, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`requiredDocsForA2License.${label}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);
            const updatedApplication: any = {
                ...Application,
                formData: {
                    ...Application.formData,
                    requiredDocs: {
                        ...(Application.formData as FertilizersManufacturingA2LicenseFormData).requiredDocsForA2License,
                        [label]: docs.reduce((acc: Document[], doc) => {
                            if (doc.name === fileName) {
                                return acc;
                            } else {
                                return [...acc, doc];
                            }
                        }, [] as Document[]),
                    },
                },
            };
            if (docToRemove && Application.id)
                await deleteUploadFile(docToRemove.url, Application.id, updatedApplication);

            const updatedDocs = docs.filter((doc) => doc.name !== fileName);
            setValue(`requiredDocsForA2License.${label}`, updatedDocs);
            
            // Update uploadDocuments state
            setUploadDocuments(prev => ({
                ...prev,
                [label]: updatedDocs
            }));
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    const handlePrevious = () => {
        prevStep();
    };

    const handleStepSix = (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        nextStep(data);
    };
    
    const handleValidation = (errors: unknown) => {
        console.log('DOCUMENTS', errors);
    };

    // Function to show upload confirmation dialog
    const showUploadConfirmDialog = (): Promise<boolean> => {
        return new Promise((resolve) => {
            Alert.alert(
                "Upload Confirmation",
                "Please upload only the downloaded, Signed & scanned document",
                [
                    {
                        text: "Cancel",
                        onPress: () => resolve(false),
                        style: "cancel"
                    },
                    {
                        text: "Upload",
                        onPress: () => resolve(true)
                    }
                ]
            );
        });
    };

    // Enhanced document upload with confirmation
    const handleDocumentUploadWithConfirmation = async (field: keyof RequiredDocsForA2License, file: Upload) => {
        const shouldUpload = await showUploadConfirmDialog();
        if (shouldUpload) {
            await handleDocumentUpload(field, file);
        }
    };
    
    return (
        <View style={{ padding: 20 }}>
            <View style={formStyles.sixth_form_head}>
                <View style={formStyles.header_view}>
                    <Text style={formStyles.sixth_header_text}>
                        {Messages.ApplicantFormMessages.six_header_text}
                    </Text>
                    <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
                </View>
                <View>
                    <OLMSFileUploadItem
                        control={control}
                        name="requiredDocsForA2License.responsiblePerson"
                        text={ManufacturingA2LegacyMapping[0].newManufacturingA2Licence[1].text}
                        label="responsiblePerson"
                        handleSelectFile={(upload) => handleDocumentUploadWithConfirmation('responsiblePerson', upload)}
                        handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
                        errorMessage={errors.requiredDocsForA2License?.responsiblePerson?.message}
                        //requiredDocs={responsiblepersonlength}
                    />
                    <OLMSFertilizerUpload
                        control={control}
                        name="requiredDocsForA2License.chemistDetailsDoc"
                        text={ManufacturingA2LegacyMapping[0].newManufacturingA2Licence[2].text}
                        label="chemistDetailsDoc"
                        handleSelectFile={(upload) => handleDocumentUploadWithConfirmation('chemistDetailsDoc', upload)}
                        handleRemoveFile={(name) => handleRemove('chemistDetailsDoc', name)}
                        errorMessage={errors.requiredDocsForA2License?.chemistDetailsDoc?.message}
                        requiredDocs={chemistlength}
                    />
                    <OLMSFileUploadItem
                        control={control}
                        name="requiredDocsForA2License.existingFormA2"
                        text={ManufacturingA2LegacyMapping[0].newManufacturingA2Licence[0].text}
                        label="existingFormA2"
                        handleSelectFile={(upload) => handleDocumentUploadWithConfirmation('existingFormA2', upload)}
                        handleRemoveFile={(name) => handleRemove('existingFormA2', name)}
                        errorMessage={errors.requiredDocsForA2License?.existingFormA2?.message}
                    />
                </View>
            </View>
            <View style={formStyles.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handlePrevious}
                    isPrev={true}
                    leftIcon="chevron-back"
                    buttonSizeStyle={formStyles.nextButtonSize}
                    buttonStyle={formStyles.buttonText}
                    linearColors={['#fff', '#fff']}
                />
                <OLMSFButton
                    title="Finish"
                    onPress={handleSubmit(handleStepSix, handleValidation)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={formStyles.nextButtonSize}
                    buttonStyle={formStyles.PreviewButton}
                    isValid={isValid}
                />
            </View>
        </View>
    );
};

export default A2LegacyChecklist;
