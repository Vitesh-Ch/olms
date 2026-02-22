import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { View, Text } from "react-native";
import z from "zod";
import { ManufacturingFLicenceRenewal } from "../../../../shared/interfaces/checkList/fertilizers/manufacturingFLicence";
import { Upload, Document } from "../../../../shared/interfaces/document/document.interface";
import { FertilizersManufacturingFLicenseFormData, RequiredDocsForFLicense } from "../../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { FertilizersManufacturingFLicenseApplication } from "../../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { Messages } from "../../../../shared/utilities/messages";
import { DocumentSchemaMobile } from "../../../../shared/validation/schemas";
import { useSeeds } from "../../../composable/seeds";
import { formStyles } from "../../../seeds/steps/formstyles";
import OLMSButton from "../../../shared/components/OLMSButton";
import OLMSFButton from "../../../shared/components/OLMSFButton";
import OLMSFertilizerUpload from "../../../shared/components/OLMSFertizerUpload";
import { useLoadingSpinner } from "../../../shared/components/OLMSLoading";
import { LegacyFertilizerDetails } from "../../../../shared/interfaces/legacy/legacy.interface";
import OLMSFileUploadItem from "../../../shared/components/OLMSFileUploadItem";

interface Step {
    Application: LegacyFertilizerDetails;
    nextStep: (data: Partial<FertilizersManufacturingFLicenseFormData>) => void;
    prevStep: () => void;
}
const stepSixSchema = z.object({
    requiredDocsForFLicense:z.object({
    responsiblePerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    chemistPerson: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    copyOfExixtingFormF: z.array(DocumentSchemaMobile).min(1, 'At least one document is required'),
    })
});

const FLegacyChecklist: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
    const requiredDocsData =
        (Application?.formData as FertilizersManufacturingFLicenseFormData)?.requiredDocsForFLicense ?? ({} as RequiredDocsForFLicense);
    const { fileUpload, deleteUploadFile } = useSeeds();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const responsiblepersonlength = Application?.formData?.responsiblePerson
        ? Object.keys(Application.formData.responsiblePerson).length
        : 0;

    const chemistlength = (Application?.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails
        ? (Application.formData as FertilizersManufacturingFLicenseFormData)?.chemistDetails?.length
        : 0;

    const initialDocs: Partial<FertilizersManufacturingFLicenseFormData> = {
        requiredDocsForFLicense: {
            responsiblePerson: requiredDocsData.responsiblePerson ?? [] as Document[],
            chemistPerson: requiredDocsData.chemistPerson ?? [] as Document[],
            copyOfExixtingFormF: requiredDocsData.copyOfExixtingFormF ?? [] as Document[],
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
        reset(initialDocs);
    }, [Application.id]);

    const handleDocumentUpload = async (field: keyof RequiredDocsForFLicense, file: Upload) => {
        if (!file || !Application?.id) {
            return;
        }

        showLoading();
        try {
            const res = await fileUpload(Application?.id, file);
            if (res && res[field]) {
                const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
                const existingDocs = watch(`requiredDocsForFLicense.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`requiredDocsForFLicense.${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleRemove = async (label: keyof RequiredDocsForFLicense, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`requiredDocsForFLicense.${label}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);
            const updatedApplication: any = {
                ...Application,
                formData: {
                    ...Application.formData,
                    requiredDocs: {
                        ...(Application.formData as FertilizersManufacturingFLicenseFormData).requiredDocsForFLicense,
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

            setValue(
                `requiredDocsForFLicense.${label}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };


    const handlePrevious = () => {
        prevStep();
    };

    const handleStepSix = (data: Partial<FertilizersManufacturingFLicenseFormData>) => {
        nextStep(data);
    };
    const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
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
                    {/* <OLMSFileUploadItem
            control={control}
            name="chemistPerson"
            text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[5].text}
            label="chemistPerson"
            handleSelectFile={(upload) => handleDocumentUpload('chemistPerson', upload)}
            handleRemoveFile={(name) => handleRemove('chemistPerson', name)}
            errorMessage={errors.chemistPerson?.message}
            requiredDocs={chemistlength}
          /> */}
                    <OLMSFertilizerUpload
                        control={control}
                        name="requiredDocsForFLicense.responsiblePerson"
                        text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[3].text}
                        label="responsiblePerson"
                        handleSelectFile={(upload) => handleDocumentUpload('responsiblePerson', upload)}
                        handleRemoveFile={(name) => handleRemove('responsiblePerson', name)}
                        errorMessage={errors.requiredDocsForFLicense?.responsiblePerson?.message}
                        requiredDocs={responsiblepersonlength}
                    />
                    <OLMSFertilizerUpload
                        control={control}
                        name="requiredDocsForFLicense.chemistPerson"
                        text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[4].text}
                        label="chemistPerson"
                        handleSelectFile={(upload) => handleDocumentUpload('chemistPerson', upload)}
                        handleRemoveFile={(name) => handleRemove('chemistPerson', name)}
                        errorMessage={errors.requiredDocsForFLicense?.chemistPerson?.message}
                        requiredDocs={chemistlength}
                    />
                    <OLMSFileUploadItem
                        control={control}
                        name="requiredDocsForFLicense.copyOfExixtingFormF"
                        text={ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal[2].text}
                        label="copyOfExixtingFormF"
                        handleSelectFile={(upload) => handleDocumentUpload('copyOfExixtingFormF', upload)}
                        handleRemoveFile={(name) => handleRemove('copyOfExixtingFormF', name)}
                        errorMessage={errors.requiredDocsForFLicense?.copyOfExixtingFormF?.message}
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
                    title="Next"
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

export default FLegacyChecklist;