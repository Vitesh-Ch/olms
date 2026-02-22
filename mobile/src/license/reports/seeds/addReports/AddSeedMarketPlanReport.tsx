import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity, View, Platform, ScrollView, Modal } from 'react-native';
import {
    CompositeNavigationProp,
    RouteProp,
    useNavigation,
    useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z } from 'zod';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import { SeedsReportsApplication } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
import { SeedsReportsData, SeedsReportType } from '../../../../../shared/interfaces/seeds/reports/SeedsReportsData';
import { nameValidation, varietyValidation } from '../../../../../shared/validation/validation-schema';
import { usePreview } from '../../../../composable/Pdf';
import { useReports } from '../../../../composable/reports';
import { useSeeds } from '../../../../composable/seeds';
import { LicenceStackParamList, RootStackParamList } from '../../../../routes/RootStackParam';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import OLMSHeader from '../../../../shared/components/OLMSHeader';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import PreviewCheck from '../../../../shared/components/OLMSPreviewCheck';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../theme/core';
import OTPFlowModal from '../../utils/OTPFlowModal';
import locations from '../../../../../shared/locations/districts.json';
import { Level } from '../../../../../shared/utilities/enum/level';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import { handleDocumentUpload, handleRemove } from '../../utils/DocumentHandler';
import { seasonData } from '../../utils/ReportsConstants';

type ReportsScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'AddSeedMarketPlanReport'>,
    StackNavigationProp<RootStackParamList>
>;
function AddSeedMarketPlanReport(): React.JSX.Element {
    const [application, setApplication] = useState<SeedsReportsApplication>(
        {} as SeedsReportsApplication,
    );
    const [varieties, setVarieties] = useState<{ label: string; value: string }[]>([]);
    const [cropKind, setCropKind] = useState<{ label: string; value: string }[]>([]);
    const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
    const navigation = useNavigation<ReportsScreenNavigationProp>();
    const route = useRoute<RouteProp<LicenceStackParamList, 'AddSeedMarketPlanReport'>>();
    const license = route.params?.license as Form;
    const id = route.params?.id as string;
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { seedsReportMarketPlanPdfPreview } = usePreview();
    const { getSeedReportById, updateSeedReport } = useReports();
    const {
        getStateNotifiedSeedLicense,
        getStateNonNotifiedSeedLicense,
        getBothSeedLicense,
        fileUpload,
        deleteUploadFile,
    } = useSeeds();
    const [otpFlowVisible, setOtpFlowVisible] = useState(false);

    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const validationSchema = z.object({
        marketDetails: z.array(
            z.object({
                nameOfDistrict: z.string().min(1, 'District is required'),
                nameOfCrop: nameValidation('Name of Crop'),
                nameOfVariety: varietyValidation('Variety'),
                maxSalePrice: z.string().min(1, 'Max sale price is required'),
                quantityToBeMarketed: z.string().min(1, 'Quantity is required'),
                commercialRelease: z.string().min(1, 'Commercial release is required'),
            }),
        ),
        season: nameValidation('Season'),
        year: nameValidation('Year'),
        nameOfDealer: nameValidation('Dealer name'),
        address: nameValidation('Address'),
        uploadSignedFormD: z
            .array(
                z.object({
                    name: z.string().min(1, 'File name is required'),
                    id: z.string().min(1, 'File ID is required'),
                    url: z.string().min(1, 'File URL is required'),
                }),
            )
            .min(1, 'Document is required'),
    });

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                showLoading();
                if (!id || !license) return;
                if (license?.level === Level.STATE) {
                    let result;
                    switch (license.subCategory) {
                        case SubCategory.NOTIFIED:
                            result = await getStateNotifiedSeedLicense(id);
                            break;
                        case SubCategory.NON_NOTIFIED:
                            result = await getStateNonNotifiedSeedLicense(id);
                            break;
                        case SubCategory.BOTH:
                            result = await getBothSeedLicense(id);
                            break;
                        default:
                            return;
                    }

                    if (!isMounted || !result?.formData) return;
                    const ck: { label: string; value: string }[] = [];
                    const vt: { label: string; value: string }[] = [];
                    const fd = result.formData;
                    if ('notifiedKinds' in fd) {
                        for (const x of fd.notifiedKinds) {
                            if (x.crop != null) {
                                const cropStr = String(x.crop);
                                ck.push({ label: cropStr, value: cropStr });
                                vt.push({ label: x.variety, value: x.variety });
                            }
                        }
                    }
                    if ('nonNotifiedVarieties' in fd) {
                        for (const x of fd.nonNotifiedVarieties) {
                            ck.push({ label: x.NameOfCrop ?? '', value: x.NameOfCrop ?? '' });
                            vt.push({ label: x.nameOfVariety, value: x.nameOfVariety });
                        }
                    }
                    setCropKind(ck);
                    setVarieties(vt);
                }
            } catch (error) {
                console.error('Error fetching crop kinds & varieties:', error);
            } finally {
                if (isMounted) hideLoading();
            }
        };
        fetchData();
        return () => { isMounted = false; };
    }, [license, id]);

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                showLoading();
                if (id) {
                    const result = await getSeedReportById(id);
                    if (isMounted && JSON.stringify(application) !== JSON.stringify(result)) {
                        setApplication(result);
                    }
                }
            } catch (error) {
                console.error(error);
            } finally {
                hideLoading();
            }
        };

        fetchData();

        return () => {
            isMounted = false;
        };
    }, [id]);

    const _defaultValues: SeedsReportsData = {
        season: application.reportsData?.season ?? undefined,
        year: application.reportsData?.year ?? '',
        nameOfDealer: application.reportsData?.nameOfDealer ?? '',
        address: application.reportsData?.address ?? '',
        marketDetails: application.reportsData?.marketDetails?.length
            ? application.reportsData.marketDetails.map((detail) => ({
                ...detail,
                nameOfDistrict: detail.nameOfDistrict ?? undefined,
                nameOfCrop: detail.nameOfCrop ?? undefined,
            }))
            : [
                {
                    nameOfDistrict: '',
                    nameOfCrop: undefined,
                    nameOfVariety: '',
                    maxSalePrice: '',
                    quantityToBeMarketed: '',
                    commercialRelease: '',
                },
            ],
        uploadSignedFormD: application.reportsData?.uploadSignedFormD?.length
            ? application.reportsData.uploadSignedFormD
            : [],
        reportType: SeedsReportType.MARKET_PLAN,
    };

    const {
        control,
        handleSubmit,
        formState: { errors, isValid, isSubmitting },
        reset,
        watch,
        setValue,
        getValues,
    } = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [application, license, reset, control._defaultValues]);

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => {
        const year = currentYear - i;
        return { label: year.toString(), value: year.toString() };
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'marketDetails',
    });

    const [season, year, nameOfDealer, address] = watch([
        'season',
        'year',
        'nameOfDealer',
        'address',
    ]);

    const isHeaderComplete =
        Boolean(season) &&
        Boolean(year) &&
        Boolean((nameOfDealer ?? '').trim()) &&
        Boolean((address ?? '').trim());

    const isLastOperatorComplete = () => {
        const currentOperators = watch('marketDetails') || [];
        if (currentOperators.length === 0) return false;

        const lastOperator = currentOperators[currentOperators.length - 1];
        return (
            lastOperator.nameOfDistrict &&
            lastOperator.nameOfCrop &&
            lastOperator.nameOfVariety.trim() &&
            lastOperator.maxSalePrice.trim() &&
            lastOperator.quantityToBeMarketed.trim() &&
            lastOperator.commercialRelease.trim()
        );
    };

    const isFormReady = isHeaderComplete && isLastOperatorComplete();

    const handleValidation = (errors: unknown) => {
        console.log('Validation Errors:', errors);
    };
    const onSubmit = async (data: SeedsReportsData) => {
        try {
            showLoading();

            const dataWithReportType: SeedsReportsData = {
                ...data,
                reportType: SeedsReportType.MARKET_PLAN,
            };
            const updatedApplication: SeedsReportsApplication = {
                ...application,
                reportsData: dataWithReportType,
            };

            const result = await updateSeedReport(updatedApplication);
            setApplication(result);
            setOtpFlowVisible(true);
        } catch (error) {
            console.error('Update failed:', error);
        } finally {
            hideLoading();
        }
    };

    const renderProductionDetails = () =>
        fields.map((field, index) => (
            <View key={field.id} style={styles.certificateSection}>
                <View style={styles.removeContainer}>
                    <Text style={styles.subHeadingText}>
                        {'Marketing detail'} {index + 1}
                    </Text>
                    {fields.length > 1 && (
                        <View style={styles.closeIcon}>
                            <MaterialCommunityIcons
                                name="trash-can-outline"
                                size={18}
                                color={theme.colors.olms_error_red}
                                onPress={() =>
                                    confirmDelete(
                                        `Are you sure you want to delete this Production ${index + 1}?`,
                                        () => remove(index),
                                    )
                                }
                            />
                        </View>
                    )}
                </View>

                <OLMSSelectField
                    label="District"
                    data={districtData || []}
                    control={control}
                    name={`marketDetails.${index}.nameOfDistrict`}
                    errorMessage={errors?.marketDetails?.[index]?.nameOfDistrict?.message}
                />
                <OLMSSelectField
                    label="Name of the Crop"
                    data={cropKind}
                    control={control || []}
                    name={`marketDetails.${index}.nameOfCrop`}
                    errorMessage={errors?.marketDetails?.[index]?.nameOfCrop?.message}
                />
                <OLMSSelectField
                    label="Name of the variety"
                    data={varieties}
                    control={control}
                    name={`marketDetails.${index}.nameOfVariety`}
                    errorMessage={errors?.marketDetails?.[index]?.nameOfVariety?.message}
                />
                <OLMSInputField
                    label="Max. Sale price/retail (Rs.)"
                    control={control}
                    name={`marketDetails.${index}.maxSalePrice`}
                    errorMessage={errors?.marketDetails?.[index]?.maxSalePrice?.message}
                />
                <OLMSInputField
                    label="Quantity to be marketed (Qtls)"
                    control={control}
                    name={`marketDetails.${index}.quantityToBeMarketed`}
                    errorMessage={errors?.marketDetails?.[index]?.quantityToBeMarketed?.message}
                />
                <OLMSInputField
                    label="Commercial Release particulars (In the case of transgenic crops)"
                    control={control}
                    name={`marketDetails.${index}.commercialRelease`}
                    multiline
                    errorMessage={errors?.marketDetails?.[index]?.commercialRelease?.message}
                />
                {index === fields.length - 1 && (
                    <View style={styles.container1}>
                        <OLMSButton
                            title="+ Add Production"
                            onPress={() =>
                                append({
                                    nameOfDistrict: '',
                                    nameOfCrop: undefined,
                                    nameOfVariety: '',
                                    maxSalePrice: '',
                                    quantityToBeMarketed: '',
                                    commercialRelease: '',
                                })
                            }
                            disabled={!isLastOperatorComplete()}
                            buttonSizeStyle={styles.buttonContainer1}
                            buttonStyle={styles.buttonText}
                        />
                    </View>
                )}
            </View>
        ));

    const handleBack = () => {
        confirmDelete(
            'Do you want to save the details as draft and go back?',
            handleConfirmBack,
            'Save as Draft'
        );
    };

    const handleConfirmBack = async () => {
        try {
            showLoading();
            const dataWithReportType: SeedsReportsData = {
                ...getValues(),
                reportType: SeedsReportType.MARKET_PLAN,
            };
            const updatedApplication: SeedsReportsApplication = {
                ...application,
                reportsData: dataWithReportType,
            };

            await updateSeedReport(updatedApplication);
            navigation.goBack();
        } catch (error) {
            console.error('Error saving data:', error);
        } finally {
            hideLoading();
        }
    };

    const handlesPreview = async () => {
        setPdfBytes(null);
        const uploadSignedFormD = watch('uploadSignedFormD');

        const formData = getValues();

        const marketDetails = formData.marketDetails?.map((detail) => ({
            ...detail,
            nameOfDistrict: Array.isArray(detail.nameOfDistrict) ? detail.nameOfDistrict[0] : detail.nameOfDistrict,
            nameOfCrop: Array.isArray(detail.nameOfCrop) ? detail.nameOfCrop[0] : detail.nameOfCrop,
        }));

        const data: SeedsReportsData = {
            uploadSignedFormD: watch('uploadSignedFormD'),
            marketDetails,
            season: watch('season'),
            year: watch('year'),
            nameOfDealer: watch('nameOfDealer'),
            address: watch('address'),
        };
        try {
            const res = await seedsReportMarketPlanPdfPreview(data);
            setPdfBytes(res);
        } catch (error) {
            console.error('error', error);
        }
    };

    return (
        <OLMSHeader>
            <View style={styles.reportContainer}>
                <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                    <Ionicons
                        name="chevron-back-outline"
                        color={theme.colors.olms_primary_dark_cyan}
                        size={20}
                    />
                    <Text style={styles.back}>My Reports</Text>
                </TouchableOpacity>
                <View style={styles.row}>
                    <Text style={styles.headingText}>{'Market plan reports'}</Text>
                </View>

                <ScrollView keyboardShouldPersistTaps="handled">
                    <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
                        <View style={{ width: '47%' }}>
                            <OLMSSelectField
                                label="Season"
                                data={seasonData}
                                control={control}
                                name="season"
                                errorMessage={errors?.season?.message}
                            />
                        </View>
                        <View style={{ width: '47%' }}>
                            <OLMSSelectField
                                label="Year"
                                data={years}
                                control={control}
                                name="year"
                                errorMessage={errors?.year?.message}
                            />
                        </View>
                    </View>

                    <OLMSInputField
                        label="Dealer Full Name"
                        control={control}
                        name="nameOfDealer"
                        errorMessage={errors.nameOfDealer?.message}
                    />
                    <OLMSInputField
                        label="Address"
                        control={control}
                        name="address"
                        errorMessage={errors.address?.message}
                    />

                    <View style={styles.boxContainer}>{renderProductionDetails()}</View>

                    {isFormReady && (
                        <>
                            <Text style={styles.textHeader}>Must download document</Text>
                            <PreviewCheck
                                text="Download market plan doc."
                                onPress={() => handlesPreview()}
                                pdfBytes={pdfBytes}
                                fileName="Market Plan"
                            />

                            <View style={styles.bottomContainer}>
                                <Text style={styles.textHeader}>
                                    Must upload signed production program document
                                </Text>
                                <OLMSFileUploadItem
                                    control={control}
                                    name="uploadSignedFormD"
                                    text="Upload signed market plan doc."
                                    label="uploadSignedFormD"
                                    handleSelectFile={(upload) =>
                                        handleDocumentUpload(upload, {
                                            application,
                                            fileUpload,
                                            showLoading,
                                            hideLoading,
                                            deleteUploadFile,
                                            setValue,
                                            watch,
                                        })
                                    }
                                    handleRemoveFile={(name) =>
                                        handleRemove(name, {
                                            application,
                                            fileUpload,
                                            deleteUploadFile,
                                            showLoading,
                                            hideLoading,
                                            setValue,
                                            watch,
                                        })
                                    }
                                    errorMessage={errors?.uploadSignedFormD?.message}
                                />
                            </View>
                        </>
                    )}
                    <View style={styles.buttonContainer}>
                        <OLMSButton
                            title="Submit"
                            onPress={handleSubmit(onSubmit, handleValidation)}
                            buttonSizeStyle={styles.submitButtonSize}
                        />
                    </View>

                    <OTPFlowModal
                        visible={otpFlowVisible}
                        onClose={() => setOtpFlowVisible(false)}
                        applicationId={application?.id || ''}
                        referenceNo={application?.referenceNo || ''}
                        mobileNumber={application?.formData?.applicantDetails?.mobileNumber || ''}
                        title="Market Plan Report"
                    />
                </ScrollView>
            </View>
        </OLMSHeader>
    );
}


export default AddSeedMarketPlanReport;


const styles = StyleSheet.create({
    reportContainer: {
        flex: 1,
        padding: 30,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 5,
    },
    headingText: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
    },
    key: {
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: 'bold',
        paddingLeft: 5,
        paddingVertical: 2,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    back: {
        color: theme.colors.olms_primary_dark_cyan,
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    buttonContainer: { flexDirection: 'row-reverse' },
    submitButtonSize: { width: 100 },
    subHeadingText: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
        marginBottom: 8,
    },
    certificateSection: {
        marginBottom: 10,
    },
    buttonContainer1: {
        width: Platform.OS === 'android' ? 150 : 200,
        marginTop: 10,
    },
    buttonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginRight: Platform.OS === 'android' ? 0 : 30,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    container1: {
        flexDirection: 'row-reverse',
    },
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
    },
    closeIcon: {
        flexDirection: 'row-reverse',
    },
    boxContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray_2,
        borderRadius: 10,
        padding: 14,
        marginBottom: 20,
        marginTop: 10,
        backgroundColor: theme.colors.olms_primary_white,
    },
    textHeader: {
        fontWeight: 'bold',
        fontSize: theme.fontSizes.olms_large,
        color: theme.colors.olms_dark_teal,
    },
    bottomContainer: {
        marginVertical: 20,
    },
});