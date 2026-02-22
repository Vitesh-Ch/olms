import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerRetailInspectionReport, RetailInspectionReportData, WeightBag } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { fertilizerRetailInspectionReportSchema1 } from '../../../../../shared/validation/insepection-reports-schema';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { Form } from '../../../../../shared/interfaces/license/myLicense.interface';
import { FertilizersRetailFormData } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface StepOneProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerRetailInspectionReport>) => void;
}

export default function StaffRetailStepOne({ applicationData, onNext }: StepOneProps) {
    const addressDetails = (applicationData.verificationData as any)?.address;
    const saleData = applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData;
    const formData = applicationData.application?.formData as FertilizersRetailFormData;
    const storageAddress = (applicationData.application?.formData as FertilizersRetailFormData)?.storageAddress;
    const findId = applicationData.application?.existingLicenseId;
    const applicant = applicationData.applicant;

    const [licenseData, setLicenseData] = useState<Form | undefined>();

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (findId) {
                    // Mock license data for now - in real implementation this would call findLicenseFormById
                    const mockLicense = {
                        id: findId,
                        number: 'LIC/2024/001',
                        validity: '2025-12-31',
                        // Add other required fields
                    } as unknown as Form;
                    setLicenseData(mockLicense);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [findId]);

    const form = useForm<FertilizerRetailInspectionReport>({
        resolver: zodResolver(fertilizerRetailInspectionReportSchema1),
        mode: 'all',
        defaultValues: {
            firmName: formData?.businessDetails?.nameOfConcern,
            licenseNumber: licenseData?.number ? licenseData?.number : 'N/A',
            validity: licenseData?.validity ? licenseData?.validity : 'N/A',
            address: addressDetails ?? {} as Address,
            storageAddress: storageAddress ?? [] as Address[],
            saleInspectionDetails: {
                nameOfApplicant: applicant?.fullName ?? 'N/A',
                qualificationOfApplicant: applicant?.qualification ?? '',
                designationOfApplicant: applicant?.designation ?? '',
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate || undefined,
                isDealerExhibitedPrice: saleData?.isDealerExhibitedPrice || undefined,
                isGodownSuitable: saleData?.isGodownSuitable || undefined,
                isNonStandardStocksAvailable: saleData?.isNonStandardStocksAvailable || undefined,
                weightBag: saleData?.weightBag?.length > 0 ? saleData?.weightBag : [{ nameOfWeightBag: '', avgWeight: '' }],
                isDealerIssuingFormM: saleData?.isDealerIssuingFormM || undefined,
                isBillBookCertified: saleData?.isBillBookCertified || undefined,
                isBillsPurchaseSigned: saleData?.isBillsPurchaseSigned || undefined,
                isDealerMaintainStoksInFormN: saleData?.isDealerMaintainStoksInFormN || undefined,
                isStocksUpdated: saleData?.isStocksUpdated || undefined,
                isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise || undefined,
                isDealerStockRegister: saleData?.isDealerStockRegister || undefined,
                isStockRegisterCertified: saleData?.isStockRegisterCertified || undefined,
            },
        },
    });

    const { control, reset, formState: { errors, isValid } } = form;

    const { fields: weightBagFields, append: appendWeightBag, remove: removeWeightBag , } = useFieldArray({
        control,
        name: 'saleInspectionDetails.weightBag',
    });

    const mockApplicationData = {
        verificationData: {
            firmName: formData?.businessDetails?.nameOfConcern,
            licenseNumber: licenseData?.number ? licenseData?.number : 'N/A',
            validity: licenseData?.validity ? licenseData?.validity : 'N/A',
            address: addressDetails ?? {} as Address,
            storageAddress: storageAddress ?? [] as Address[],
            saleInspectionDetails: {
                nameOfApplicant: applicant?.fullName ?? 'N/A',
                qualificationOfApplicant: applicant?.qualification ?? '',
                designationOfApplicant: applicant?.designation ?? '',
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate,
                isDealerExhibitedPrice: saleData?.isDealerExhibitedPrice,
                isGodownSuitable: saleData?.isGodownSuitable,
                isNonStandardStocksAvailable: saleData?.isNonStandardStocksAvailable,
                weightBag: saleData?.weightBag?.length > 0 ? saleData?.weightBag : [{ nameOfWeightBag: '', avgWeight: '' }],
                isDealerIssuingFormM: saleData?.isDealerIssuingFormM,
                isBillBookCertified: saleData?.isBillBookCertified,
                isBillsPurchaseSigned: saleData?.isBillsPurchaseSigned,
                isDealerMaintainStoksInFormN: saleData?.isDealerMaintainStoksInFormN,
                isStocksUpdated: saleData?.isStocksUpdated,
                isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise,
                isDealerStockRegister: saleData?.isDealerStockRegister,
                isStockRegisterCertified: saleData?.isStockRegisterCertified,
            },
        },
    };

    useEffect(() => {
        reset(mockApplicationData.verificationData);
    }, [applicationData, reset, licenseData]);

    const onSubmit = (data: Partial<FertilizerRetailInspectionReport>) => {
        onNext(data);
    };

    const onerror = (error: unknown) => {
        console.log('error', error);
    };

    return (
        <ScrollView style={styles.container}>
            {/* Firm Details Section */}
            <Text style={styles.sectionTitle}>Firm Details</Text>
            <View style={styles.firmDetailsContainer}>
                <OLMSInputField
                    control={control as any}
                    name="firmName"
                    label="Firm Name"
                    disabled
                />
                <OLMSInputField
                    control={control as any}
                    name="licenseNumber"
                    label="License Number"
                    disabled
                />
                <OLMSInputField
                    control={control as any}
                    name="validity"
                    label="Validity"
                    disabled
                />
            </View>

            {/* Sale Address Section */}
            <Text style={styles.sectionTitle}>Sale Address</Text>
            <View style={styles.addressContainer}>
                <OLMSAddressField
                    control={control as any}
                    namePrefix="address"
                    isLocation
                    isState
                    isDisable
                    editable={false}
                />
            </View>

            {/* Storage Address Section - Read Only from API */}
            <View style={styles.storageSection}>
                <Text style={styles.sectionTitle}>Address of Storage</Text>
                {storageAddress && storageAddress.length > 0 ? (
                    storageAddress.map((address, index) => (
                        <View key={index} style={styles.storageItem}>
                            <View style={styles.storageHeader}>
                                <Text style={styles.storageTitle}>Address of Storage {index + 1}</Text>
                            </View>
                            <OLMSAddressField
                                control={control as any}
                                namePrefix={`storageAddress.${index}`}
                                isLocation
                                isDisable
                                editable={false}
                            />
                        </View>
                    ))
                ) : (
                    <Text style={styles.noStorageText}>No storage addresses available</Text>
                )}
            </View>

            {/* Inspection Questions Section */}
            <View style={styles.questionsContainer}>
                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isDisplayedFAndA2Certificate"
                    question="1. Whether Dealer displayed License copy (Form A2)?"
                    errorMessage={errors?.saleInspectionDetails?.isDisplayedFAndA2Certificate?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isDealerExhibitedPrice"
                    question="2. Whether Dealer exhibited price & stock board?"
                    errorMessage={errors?.saleInspectionDetails?.isDealerExhibitedPrice?.message as string}
                />

                {/* Applicant Details */}
                {/*
                <View style={styles.applicantSection}>
                    <Text style={styles.questionTitle}>
                        2. Name, Qualification and Designation of the Applicant
                    </Text>
                    <OLMSInputField
                        control={control as any}
                        name="saleInspectionDetails.nameOfApplicant"
                        label="Name of the Applicant"
                        disabled
                    />
                    <OLMSInputField
                        label="Qualification of the Applicant"
                        control={control as any}
                        name="saleInspectionDetails.qualificationOfApplicant"
                        errorMessage={errors?.saleInspectionDetails?.qualificationOfApplicant?.message as string}
                    />
                    <OLMSInputField
                        label="Designation of the Applicant"
                        control={control as any}
                        name="saleInspectionDetails.designationOfApplicant"
                        errorMessage={errors?.saleInspectionDetails?.designationOfApplicant?.message as string}
                    />
                </View>

                {formData?.responsiblePerson?.length > 0 && (
                    <View style={styles.responsibleSection}>
                        <Text style={styles.questionTitle}>
                            4. Name, Qualification and Designation of Person Responsible
                        </Text>
                        <View style={styles.responsibleTable}>
                       
                            <View style={styles.tableHeader}>
                                <Text style={styles.tableHeaderText}>Name's of the Person Responsible</Text>
                                <Text style={styles.tableHeaderText}>Qualification of the Person Responsible</Text>
                                <Text style={styles.tableHeaderText}>Designation of Person Responsible</Text>
                            </View>
              
                            {formData.responsiblePerson.map((person, index) => (
                                <View key={index} style={styles.tableRow}>
                                    <Text style={styles.tableCellText}>{person.personResponsibleDetails.name}</Text>
                                    <Text style={styles.tableCellText}>{person.personResponsibleDetails.qualification}</Text>
                                    <Text style={styles.tableCellText}>{person.personResponsibleDetails.qualification}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )} 
                */}

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isGodownSuitable"
                    question="3. Is the godown suitable for fertilisers storage?"
                    errorMessage={errors?.saleInspectionDetails?.isGodownSuitable?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isNonStandardStocksAvailable"
                    question="4. Furnish information regarding Non standard stocks available if any?"
                    errorMessage={errors?.saleInspectionDetails?.isNonStandardStocksAvailable?.message as string}
                />

                {/* Weight Bag Section */}
                <View style={styles.weightBagSection}>
                    <Text style={styles.questionTitle}>
                        5. Check under weight bags if any (verify randomly and enter the weight of bags) <Text style={styles.mandatory}>*</Text>
                    </Text>
                    {weightBagFields.map((field, index) => (
                        <View key={field.id} style={styles.weightBagItem}>
                            <View style={styles.rowEnd}>
                                {weightBagFields.length > 1 && (
                                    <TouchableOpacity onPress={() => removeWeightBag(index)} style={styles.closeIcon}>
                                        <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
                                    </TouchableOpacity>
                                )}
                            </View>
                            <Text style={styles.weightBagTitle}>Weight bag {index + 1}</Text>
                            <OLMSInputField
                                control={control as any}
                                name={`saleInspectionDetails.weightBag.${index}.nameOfWeightBag`}
                                label="Name of the weight bag"
                                errorMessage={errors?.saleInspectionDetails?.weightBag?.[index]?.nameOfWeightBag?.message as string}
                            />
                            <OLMSInputField
                                control={control as any}
                                name={`saleInspectionDetails.weightBag.${index}.avgWeight`}
                                label="Average weight"
                                keyboardType="numeric"
                                errorMessage={errors?.saleInspectionDetails?.weightBag?.[index]?.avgWeight?.message as string}
                            />
                            <View style={styles.rowEnd}>
                                <OLMSButton
                                    title="+ Add bag"
                                    onPress={() => appendWeightBag({ nameOfWeightBag: '', avgWeight: '' })}
                                    buttonSizeStyle={styles.smallBtn}
                                    
                                />
                            </View>
                        </View>

                    ))}

                </View>

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isDealerIssuingFormM"
                    question="6. Is the dealer issuing invoice in Form M?"
                    errorMessage={errors?.saleInspectionDetails?.isDealerIssuingFormM?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isBillBookCertified"
                    question="7. Is the bill book certified?"
                    errorMessage={errors?.saleInspectionDetails?.isBillBookCertified?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isBillsPurchaseSigned"
                    question="8. Are the bills contains purchaser signature?"
                    errorMessage={errors?.saleInspectionDetails?.isBillsPurchaseSigned?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isDealerMaintainStoksInFormN"
                    question="9. Is the dealer maintaining stocks in Form N?"
                    errorMessage={errors?.saleInspectionDetails?.isDealerMaintainStoksInFormN?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isStocksUpdated"
                    question="10. Are the stocks updated as on date?"
                    errorMessage={errors?.saleInspectionDetails?.isStocksUpdated?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isStocksMaintainedGradeWise"
                    question="11. Are the stocks are maintained grade wise, company wise in the Stock Register?"
                    errorMessage={errors?.saleInspectionDetails?.isStocksMaintainedGradeWise?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isDealerStockRegister"
                    question="12. Is the dealer entering source and invoice number in Stock Register?"
                    errorMessage={errors?.saleInspectionDetails?.isDealerStockRegister?.message as string}
                />

                <OLMSYesNoNA
                    control={control as any}
                    name="saleInspectionDetails.isStockRegisterCertified"
                    question="13. Did the Stock Register certified?"
                    errorMessage={errors?.saleInspectionDetails?.isStockRegisterCertified?.message as string}
                />
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <OLMSButton
                    title="Next"
                    onPress={form.handleSubmit(onSubmit, onerror)}
                    buttonStyle={styles.nextButton}
                    // disabled={!isValid}
                    buttonSizeStyle={styles.nextButtonSize}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    header: {
        fontSize: theme.fontSizes.olms_large,
        color: theme.colors.olms_dark_teal,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 20,
    },
    firmDetailsContainer: {
        backgroundColor: theme.colors.olms_primary_white,
        padding: 16,
        borderRadius: 8,
        gap: 12,
        marginBottom: 16,
    },
    addressContainer: {
        backgroundColor: theme.colors.olms_primary_white,
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
    },
    storageSection: {
        backgroundColor: theme.colors.olms_primary_white,
        padding: 16,
        borderRadius: 8,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: theme.colors.olms_disabled_green,
    },
    storageItem: {
        backgroundColor: theme.colors.olms_white_smoke,
        padding: 16,
        borderWidth: 2,
        borderRadius: 8,
        marginBottom: 12,
        borderColor: theme.colors.olms_light_gray,
    },
    storageHeader: {
        marginBottom: 12,
    },
    storageTitle: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
    },
    noStorageText: {
        fontSize: theme.fontSizes.olms_small,
        color: theme.colors.olms_medium_gray,
        fontStyle: 'italic',
        textAlign: 'center',
        padding: 20,
    },
    questionsContainer: {
        backgroundColor: theme.colors.olms_primary_white,
        padding: 16,
        borderRadius: 8,
        gap: 16,
    },
    applicantSection: {
        gap: 12,
        marginTop: 16,
    },
    questionTitle: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    mandatory: {
        color: theme.colors.olms_error_red,
    },
    responsibleSection: {
        gap: 12,
        marginTop: 16,
    },
    responsibleTable: {
        borderWidth: 2,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 8,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: theme.colors.olms_white_smoke,
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.olms_light_gray,
    },
    tableHeaderText: {
        flex: 1,
        fontSize: theme.fontSizes.olms_small,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
    },
    tableRow: {
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.olms_light_gray,
    },
    tableCellText: {
        flex: 1,
        fontSize: theme.fontSizes.olms_small,
        color: theme.colors.olms_primary_black,
    },
    weightBagSection: {
        gap: 12,
        marginTop: 16,
    },
    weightBagItem: {
        backgroundColor: theme.colors.olms_white_smoke,
        padding: 16,
        borderRadius: 8,
        gap: 12,
        borderWidth: 2,
        borderColor: theme.colors.olms_light_gray,
    },
    weightBagTitle: {
        fontSize: theme.fontSizes.olms_medium,
        color: theme.colors.olms_primary_black,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    rowEnd: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    closeIcon: {
        padding: 4,
    },
    smallBtn: {
        alignSelf: 'flex-start',
        marginTop: 8,
        padding:5,
        width:100
    },
    footer: {
        marginTop: 20,
        alignItems: 'flex-end',
    },
    nextButton: {
        // backgroundColor: theme.colors.olms_success_green,
    },
    nextButtonSize: {
        width: 150,
    },
});
