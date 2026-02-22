import { useFieldArray, useForm } from "react-hook-form";
import React from 'react';
import { StyleSheet, TouchableOpacity, View, Text, Platform } from "react-native";
import OLMSInputField from "../../../shared/components/OLMSInputField";
import OLMSDatePicker from "../../../shared/components/OLMSDatePicker";
import OLMSMultiSelectField from "../../../shared/components/OLMSMultiSelectField";
import OLMSButton from "../../../shared/components/OLMSButton";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { theme } from "../../../theme/core";
import { ApPesticideMarketingOwnProductsFormData } from "../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { ApPesticideMarketingOwnProductsApplication } from "../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import locations from '../../../../shared/locations/districts.json';
import { Messages } from "../../../../shared/utilities/messages";
import OLMSSelectField from "../../../shared/components/OLMSSelectField";
import { NonApPesticidesMarketingOwnProductsFormData } from "../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface";
import { NonApPesticidesMarketingOwnProductsApplication } from "../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import { cibNumberValidation } from "../../../../shared/validation/validation-schema";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface Step {
    nextStep: (data: 
        Partial<ApPesticideMarketingOwnProductsFormData>
        | Partial<NonApPesticidesMarketingOwnProductsFormData>
    ) => void;
    prevStep: () => void;
    pesticidesData: ApPesticideMarketingOwnProductsApplication | NonApPesticidesMarketingOwnProductsApplication;
}
const DistributorStep: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {

    const distributorDetailsData = pesticidesData?.formData?.distributors || [];

    const distributorSchema = z.object({
        licenseNo: cibNumberValidation('License number'),
    });

    const fullSchema = z.object({
        distributors: z.array(distributorSchema)
    });

    const { control, handleSubmit, formState: { errors }, watch } = useForm({
        defaultValues: {
            distributors: distributorDetailsData && distributorDetailsData?.length > 0
                ? distributorDetailsData :
                [{
                    distributorName: '',
                    stockAddress: '',
                    sourceAddress: '',
                    licenseNo: '',
                    validUpto: undefined,
                    validity: '',
                    districtsForSupply: []
                }]
        },
        mode: 'onChange',
        resolver: zodResolver(fullSchema),
    });
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'distributors'
    })

    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const isLastDistributorValid = (index: number) => {
        const currentDistributor = watch(`distributors.${index}`);

        return !!(
            currentDistributor.distributorName?.trim() &&
            currentDistributor.stockAddress?.trim() &&
            currentDistributor.licenseNo?.trim() &&
            currentDistributor.validity &&
            (currentDistributor.districtsForSupply || []).length > 0
        )

    }


    const submit = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
        nextStep(data)
    }

    const handlePrevious = () => {
        prevStep();
    }

    const stateData = [{
        label: 'DATE',
        value: 'date',
    },
    {
        label: 'PERMANENT',
        value: 'permanent'
    }];


    const renderDistributors = () =>
        fields.map((field, index) => {
            const validityValue = watch(`distributors.${index}.validity`);
            return (
                <View key={field.id} >


                    <View style={styles.pesticideContainer}>
                        <View style={styles.distributorHeader}>
                            <Text style={styles.distributorTitle}>Distributor {index + 1}</Text>
                            {index > 0 && (
                                <TouchableOpacity
                                    onPress={() => remove(index)}>
                                    <MaterialCommunityIcons
                                        name="trash-can-outline"
                                        size={18}
                                        color={theme.colors.olms_error_red}
                                    />
                                </TouchableOpacity>
                            )}
                        </View>
                        <OLMSInputField
                            label="Name of the Distributor"
                            control={control}
                            name={`distributors.${index}.distributorName`}
                            errorMessage={errors.distributors?.[index]?.distributorName?.message}
                        />
                        <OLMSInputField
                            label="Detail address of the sources"
                            control={control}
                            name={`distributors.${index}.sourceAddress`}
                            errorMessage={String(errors.distributors?.[index]?.sourceAddress?.message || '')}
                        />
                        <OLMSInputField
                            label="License number"
                            control={control}
                            name={`distributors.${index}.licenseNo`}
                            errorMessage={errors.distributors?.[index]?.licenseNo?.message}
                        />
                        <OLMSSelectField
                            label="Date of validity of the license"
                            data={stateData}
                            control={control}
                            name={`distributors.${index}.validity`}
                            errorMessage={errors?.distributors?.[index]?.validity?.message}
                        />
                        {validityValue === 'date' && (
                            <OLMSDatePicker
                                label="Valid upto"
                                control={control}
                                name={`distributors.${index}.validUpto`}
                                errorMessage={errors?.distributors?.[index]?.validUpto?.message}
                                allowPastDates={false}
                            />
                        )}
                        <OLMSInputField
                            label="Complete address of the premises where the distributers is/are stacking insecticides"
                            control={control}
                            name={`distributors.${index}.stockAddress`}
                            errorMessage={errors.distributors?.[index]?.stockAddress?.message}
                            multiline={true}
                        />

                        <OLMSMultiSelectField
                            label="Name(s) of the Districts to which supplies shall be made"
                            data={districtData}
                            control={control}
                            name={`distributors.${index}.districtsForSupply`}
                            errorMessage={errors.distributors?.[index]?.districtsForSupply?.message}
                        />
                        {index === fields.length - 1 && (
                            <View style={styles.addButtonContainer}>
                                <OLMSButton
                                    title="+ Add Distributor"
                                    onPress={() => append({
                                        distributorName: '',
                                        stockAddress: '',
                                        licenseNo: '',
                                        validUpto: undefined,
                                        validity: '',
                                        districtsForSupply: []
                                    })}
                                    disabled={!isLastDistributorValid(index)}
                                    buttonSizeStyle={styles.addButton}
                                    buttonStyle={styles.addButtonStyle}
                                />
                            </View>
                        )}
                    </View>

                </View>
            );
        });

    return (
        <View style={styles.formContainer}>
       
            <View style={styles.textView}>
                <Text style={styles.fieldsheader}>Distributer details</Text>
            </View>
           <View>
            {renderDistributors()}
            </View>
       
            <View style={styles.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handlePrevious}
                    isPrev={true}
                    leftIcon="chevron-back"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.buttonText}
                    linearColors={['#fff', '#fff']}
                />
                <OLMSButton
                    title={Messages.DisplayMessages.next}
                    onPress={handleSubmit(submit)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.previewButton}
                />
            </View>
        
        </View>

    )

}
export default DistributorStep;

const styles = StyleSheet.create({
    formContainer: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === 'ios' ? 80 : 60,
    },
    previewButton: {
        paddingLeft: Platform.OS === 'android' ? 10 : 30,
        paddingRight: Platform.OS === 'android' ? 10 : 20,
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    buttonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
        marginRight: Platform.OS === 'android' ? 0 : 20,
    },
    chemistContainer: {
        marginVertical: 30,
      },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
        marginBottom: 15,
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',

      },
    requiredIcon: {
        color: theme.colors.olms_error_red,
    },
    distributorContainer: {
        borderWidth: 0,
        borderColor: theme.colors.olms_medium_gray,
        borderRadius: 10,
        paddingHorizontal: 24,
        backgroundColor: theme.colors.olms_primary_white,
    },
    distributorHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

    },
    distributorTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.olms_primary_black,
    },
    pesticideContainer: {
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        borderRadius: 10,
        marginTop: 10,
        padding: 15,
        backgroundColor: theme.colors.olms_light_white,
    },
    addButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    addButton: {
        width: '100%',
      },
    addButtonStyle: {
        paddingLeft: Platform.OS === 'android' ? 10 : 30,
        paddingRight: Platform.OS === 'android' ? 10 : 20,
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    nextButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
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
    sectionTitle: {
        fontSize: theme.fontSizes.olms_medium,
        fontWeight: 'bold',
        color: theme.colors.olms_primary_black,
        marginTop: 20,
        marginBottom: 10,
    },
})