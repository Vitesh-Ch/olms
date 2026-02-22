import React, { useEffect , useState} from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { RequiredDocsForStorageStockPoint } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { inclusionOfStorageStockPoint } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { usePesticides } from '../../../composable/pesticides';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';

interface Step {
    application: PesticidesManufacturingApplication | BioPesticidesApplication;
    nextStep: (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => void;
    prevStep: () => void;
}

const DeletionOfStorage: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const deletionOfStorage = application?.amendmentData?.deletionOfStorageStockPoint;
    const existedStorageAddress = application?.formData?.storageAddress;
    const defaultValues: Partial<ManufacturingAmendmentType | BioPesticideTypes> = {
        deletionOfStorageStockPoint:
        {
            existedStorageAddress: Array.isArray(deletionOfStorage?.existedStorageAddress)
                ? deletionOfStorage.existedStorageAddress
                : [],
            requiredDocs: {
                ownershipCertificate: deletionOfStorage?.requiredDocs?.ownershipCertificate || [] as Document[],
                proposedStorageStock: deletionOfStorage?.requiredDocs?.proposedStorageStock || [] as Document[],
                copyOfLicense: deletionOfStorage?.requiredDocs?.copyOfLicense || [] as Document[],
            }
        },
    };
    const [hasSingleStorage, setHasSingleStorage] = useState(false);
    useEffect(() => {
        // Check if there's only one storage address
        if (existedStorageAddress &&
            ((Array.isArray(existedStorageAddress) && existedStorageAddress.length === 1) ||
                (!Array.isArray(existedStorageAddress) && existedStorageAddress))) {
            setHasSingleStorage(true);
        } else {
            setHasSingleStorage(false);
        }
    }, [existedStorageAddress]);

    const StorageAddressDeletionSchema = z.object({
        deletionOfStorageStockPoint: z.object({
            existedStorageAddress: z
                .array(z.string())
                .nonempty('Please select at least one storage address'),
            requiredDocs: z.object({
                ownershipCertificate: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                proposedStorageStock: z
                    .array(DocumentSchemaMobile)
                    .nonempty('At least one document is required'),
                copyOfLicense: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
            }),
        }),
    });

    const {
        control,
        formState: { errors, isValid, isSubmitting },
        handleSubmit,
        setValue,
        watch
    } = useForm({
        resolver: zodResolver(StorageAddressDeletionSchema),
        mode: 'onChange',
        defaultValues,
    });

    const formatStorageAddress = (address: Address) => {
        if (!address) return null;
        return [
            address.doorNo,
            address.location,
            address.vtc,
            address.mmc,
            address.district,
            address.pinCode
        ].filter(Boolean).join(', ');
    };

    const storageAddressOptions = (
        existedStorageAddress
            ? Array.isArray(existedStorageAddress)
                ? existedStorageAddress
                : [existedStorageAddress]
            : []
    ).map((storageAddress: Address) => {
        const formatted = formatStorageAddress(storageAddress) || '';
        return {
            label: formatted,
            value: formatted,
        };
    });
    const submitInclusionStorage = (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => {
        console.log('Validated Data for Amendment step of FirmNameChange:', data);
        nextStep(data);
    };
    const { fileUpload, deleteUploadFile } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const handleFileUpload = async (field: keyof RequiredDocsForStorageStockPoint, file: Upload) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
            const res = await fileUpload(application.id, file);

            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
                const existingDocuments = watch(`deletionOfStorageStockPoint.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocuments, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`deletionOfStorageStockPoint.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleFileUploadRemove = async (field: keyof RequiredDocsForStorageStockPoint, fileName: string) => {
        try {
            if (!application?.id) return;
            showLoading();
            const docs = watch(`deletionOfStorageStockPoint.requiredDocs.${field}`) || [];
            const removeDoc = docs.find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...application,
                amendmentData: {
                    ...application?.amendmentData,
                    requiredDocs: {
                        ...application?.amendmentData?.changeOfFirmNameOrPremises?.requiredDocs,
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
                `deletionOfStorageStockPoint.requiredDocs.${field}`,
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
    return (
        <View style={style.mainContainer}>

            {hasSingleStorage ? (
                <View style={style.warningContainer}>
                    <Text style={style.warningText}>
                        This license has only one storage stock point and cannot be deleted
                    </Text>
                </View>
            ) : (
                <>
                    <View style={style.textView}>
                        <Text style={style.fieldsheader}>Existing storage address</Text>
                    </View>

                    <OLMSMultiSelectField
                        label="Choose the existing storage address"
                        data={storageAddressOptions}
                        control={control}
                        name={`deletionOfStorageStockPoint.existedStorageAddress`}
                        errorMessage={errors.deletionOfStorageStockPoint?.existedStorageAddress?.message}
                    />
                    <View style={style.headingTextContainer}>
                        <Text style={style.headingText}>
                            {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
                            <Text style={{ color: 'red' }}> *</Text>
                        </Text>
                    </View>
                    <Text style={style.sectionData}>
                        Deletion of Storage / Stock Point
                    </Text>
                    {inclusionOfStorageStockPoint[0].newManufactureLicense.map((item) => (
                        <View key={item.key}>
                            <OLMSFileUploadItem
                                control={control}
                                text={item.text}
                                name={`deletionOfStorageStockPoint.requiredDocs.${item.key as keyof RequiredDocsForStorageStockPoint}`}
                                label={`${item.key as keyof RequiredDocsForStorageStockPoint}`}
                                handleSelectFile={(upload) =>
                                    handleFileUpload(`${item.key as keyof RequiredDocsForStorageStockPoint}`, upload)
                                }
                                handleRemoveFile={(name) =>
                                    handleFileUploadRemove(`${item.key as keyof RequiredDocsForStorageStockPoint}`, name)
                                }
                                errorMessage={
                                    errors.deletionOfStorageStockPoint?.requiredDocs?.[item.key as keyof RequiredDocsForStorageStockPoint]?.message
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
                    onPress={handleSubmit(submitInclusionStorage)}
                    disabled={false}
                    buttonSizeStyle={style.nextButtonSize}
                    buttonStyle={style.nextButtonText}
                />
            </View>
            </>
            )}
        </View>
    );
}
const style = StyleSheet.create({
    mainContainer: {
        flex: 1,
        justifyContent: 'space-between'
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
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
        marginTop: 10,
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 5,
    },
    sectionTitle: {
        fontWeight: 700,
        fontSize: theme.fontSizes.olms_medium,
    },
    sectionData: {
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 5,
    },
    headingTextContainer: {
        flexDirection: 'row',
        marginBottom: 10,
        marginTop: 20,
    },
    headingText: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 600,
        color: theme.colors.olms_dark_teal,
    },
    addressContainer: { backgroundColor: theme.colors.olms_white_smoke, borderRadius: 10 },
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
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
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
    addButton: {
        width: '30%',
        height: Platform.OS === 'android' ? 50 : 70,
        backgroundColor: theme.colors.olms_success_green,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
    },
    nextButtonSize: {
        paddingVertical: 10,
        width: 110,
        marginLeft: '65%'
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',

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
export default DeletionOfStorage;