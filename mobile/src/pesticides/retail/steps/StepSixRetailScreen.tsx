import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { InsecticideApplication } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideRequiredDocs } from '../../../../shared/interfaces/pesticides/insecticide/insecticideRequiredDocs.interface';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { useSeeds } from '../../../composable/seeds';
import { formStyles } from '../../../seeds/steps/formstyles';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';

interface Step {
    nextStep: (data: InsecticideRequiredDocs) => void;
    prevStep: () => void;
    pesticidesData: InsecticideApplication;
}

const StepSixScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
    const requiredDocsData =
        pesticidesData?.formData?.insecticideRequiredDocs ?? ({} as InsecticideRequiredDocs);
    const { fileUpload, deleteUploadFile } = useSeeds();
    const { showLoading, hideLoading } = useLoadingSpinner();

    const RetailRequiredDocs = z.object({
        formII: z.array(DocumentSchemaMobile).nonempty('form-II document is required'),
        declaration: z.array(DocumentSchemaMobile).nonempty('Declaration document is required'),
        salePointDoc: z.array(DocumentSchemaMobile).nonempty('SalePoint document is required'),
        godownDoc: z.array(DocumentSchemaMobile).nonempty('Godown document is required'),
    });

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(RetailRequiredDocs),
        mode: 'all',
        defaultValues: {
            formII: requiredDocsData.formII ?? ([] as Document[]),
            declaration: requiredDocsData.declaration ?? ([] as Document[]),
            salePointDoc: requiredDocsData.salePointDoc ?? ([] as Document[]),
            godownDoc: requiredDocsData.godownDoc ?? ([] as Document[]),
        },
    });

    useEffect(() => {
        if (JSON.stringify(requiredDocsData) !== JSON.stringify(control._defaultValues)) {
            reset(requiredDocsData);
        }
    }, [pesticidesData, requiredDocsData, control, reset]);

    const handleDocumentUpload = async (field: keyof InsecticideRequiredDocs, file: Upload) => {
        if (!file || !pesticidesData?.id) return;

        showLoading();
        try {
            const res = await fileUpload(pesticidesData.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url,label }) => ({ name, id, url, label }));
                const existingDocs = watch(`${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`${field}`, updatedDocs, { shouldValidate: true });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleRemove = async (label: keyof InsecticideRequiredDocs, fileName: string) => {
        try {
            showLoading();
            const docs = watch(`${label}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);
            const updatedApplication: any = {
                ...pesticidesData,
                formData: {
                    ...pesticidesData.formData,
                    requiredDocs: {
                        ...pesticidesData.formData.insecticideRequiredDocs,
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
            if (docToRemove && pesticidesData.id)
                await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedApplication);

            setValue(
                `${label}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error('Remove error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', JSON.stringify(errors));
    };

    const handlePrevious = () => {
        prevStep();
    };

    const handleStepNine = async (data: InsecticideRequiredDocs) => {
        nextStep(data);
    };

    return (
        <View style={formStyles.sixth_form_head}>
            <View style={formStyles.sixth_form}>
                <View style={formStyles.header_view}>
                    <Text style={formStyles.sixth_header_text}>
                        {Messages.ApplicantFormMessages.six_header_text}
                    </Text>
                    <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
                </View>
                <OLMSFileUploadItem
                    control={control}
                    name="formII"
                    text="Application in Form – II for Grant of license"
                    label="formII"
                    handleSelectFile={(upload) => handleDocumentUpload('formII', upload)}
                    handleRemoveFile={(name) => handleRemove('formII', name)}
                    errorMessage={errors.formII?.message}
                />
                <OLMSFileUploadItem
                    control={control}
                    name="declaration"
                    text="Declaration by the Applicant/Dealer about no food articles are stored in the premises of sale point/godown"
                    label="declaration"
                    handleSelectFile={(upload) => handleDocumentUpload('declaration', upload)}
                    handleRemoveFile={(name) => handleRemove('declaration', name)}
                    errorMessage={errors.declaration?.message}
                />
                <OLMSFileUploadItem
                    control={control}
                    name="salePointDoc"
                    text="Ownership Document / Rental Agreement for Sale / Sale Deed of Sale Point"
                    label="salePointDoc"
                    handleSelectFile={(upload) => handleDocumentUpload('salePointDoc', upload)}
                    handleRemoveFile={(name) => handleRemove('salePointDoc', name)}
                    errorMessage={errors.salePointDoc?.message}
                />
                <OLMSFileUploadItem
                    control={control}
                    name="godownDoc"
                    text="Ownership Document / Rental Agreement for Sale / Sale Deed of Godown"
                    label="godownDoc"
                    handleSelectFile={(upload) => handleDocumentUpload('godownDoc', upload)}
                    handleRemoveFile={(name) => handleRemove('godownDoc', name)}
                    errorMessage={errors.godownDoc?.message}
                />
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
                <OLMSButton
                    title="Preview"
                    onPress={handleSubmit(
                        (data) => handleStepNine(data as unknown as InsecticideRequiredDocs),
                        handleValidation,
                    )}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={formStyles.nextButtonSize}
                    buttonStyle={formStyles.PreviewButton}
                />
            </View>
        </View>
    );
};

export default StepSixScreen;