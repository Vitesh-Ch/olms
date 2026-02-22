import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { FertilizersRetailFormData, RetailLicenseType } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { F2ApplicationType } from '../../../../shared/utilities/enum/fertilizers';
import OLMSDynamicRadioGroup from '../../../shared/components/OLMSDynamicRadioGroup';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import { z } from 'zod';
import { nameValidation } from '../../../../shared/validation/validation-schema';
import { patterns } from '../../../../shared/utilities/regEx';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import { useEffect } from 'react';
import { LegacyFertilizerDetails } from '../../../../shared/interfaces/legacy/legacy.interface';

interface StepTwoProps {
    fertilizersApplication: FertilizerRetailApplication | LegacyFertilizerDetails;
    nextStep: (data: Partial<FertilizersRetailFormData>) => void;
    prevStep: () => void;
    isLegacy: boolean;
}

const StepTwo: React.FC<StepTwoProps> = ({
    fertilizersApplication,
    nextStep,
    prevStep,
    isLegacy
}) => {
    // Cast form data based on isLegacy flag
    const formData = isLegacy 
        ? (fertilizersApplication.formData as FertilizersRetailFormData)
        : (fertilizersApplication.formData as FertilizersRetailFormData);
    const retailLicenseType = formData?.retailLicenseType as RetailLicenseType;
    const applicantAddress = formData?.storageAddress ?? [];
    const toApply = formData?.toApplyFor;
    const saleAddress = formData?.saleAddress ?? {};
    const retailLicenseOptions = Object.entries(RetailLicenseType).map(([key, value]) => ({
        label: value,
        value: value
    }));
    const F2ApplicationOptions = Object.entries(F2ApplicationType).map(([key, value]) => ({
        label: value,
        value: key
    }));
    const _defaultValues: Partial<FertilizersRetailFormData> = {
        retailLicenseType: retailLicenseType,
        toApplyFor: formData?.toApplyFor,
        businessDetails: {
            nameOfConcern: formData?.businessDetails?.nameOfConcern || '',
            f2ApplicationType: formData?.businessDetails?.f2ApplicationType || '',
        },
        saleAddress: {
            doorNo: saleAddress?.doorNo || '',
            location: saleAddress?.location || '',
            district: saleAddress?.district || '',
            mmc: saleAddress?.mmc,
            vtc: saleAddress?.vtc || '',
            pinCode: saleAddress?.pinCode || '',
            subDivision: saleAddress?.subDivision || '',
            coordinates: saleAddress?.coordinates || '',
        },
        storageAddress: applicantAddress.length > 0
            ? applicantAddress
            : [
                {
                    doorNo: '',
                    district: '',
                    subDivision: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    pinCode: '',
                    coordinates: '',
                },
            ],
    };
    const addressValidation = z.object({
        doorNo: nameValidation('Door Number', patterns.door_number, true),
        location: nameValidation('Street / Area / Location'),
        vtc: nameValidation('Village / Town / City'),
        mmc: nameValidation('Mandal / Muncipality'),
        district: nameValidation('District'),
        subDivision: nameValidation('Subdivision'),
        pinCode: z
            .string({ required_error: Messages.ErrorMessages.address.pincode.required })
            .min(1, { message: Messages.ErrorMessages.address.pincode.required })
            .length(6, { message: Messages.ErrorMessages.address.pincode.length })
            .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
        coordinates:
            z
                .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
                .trim()
                .min(1, {
                    message: Messages.ErrorMessages.address.coordinates.required,
                })

    });
    const stepTwoSchema = z
        .object({
            retailLicenseType: nameValidation('Retail License Type'),
            toApplyFor: z.boolean().optional(),
            businessDetails: z.object({
                nameOfConcern: nameValidation('Name of Concern'),
                f2ApplicationType: nameValidation('Application Type'),
            }),
            saleAddress: addressValidation,
            storageAddress: z.array(addressValidation),
        })
        .refine(
            (data) => {
                if (data.retailLicenseType === RetailLicenseType.PRIVATE_RETAIL) {
                    return data.toApplyFor === true;
                }
                return true;
            },
            {
                message: "Can't apply without the certificate",
                path: ['toApplyFor'],
            }
        );
    const {
        control,
        setValue,
        trigger,
        reset,
        getValues,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: zodResolver(stepTwoSchema),
        mode: 'all',
        defaultValues: _defaultValues,
    });
    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues);
        }
    }, [
        applicantAddress,
        saleAddress,
        toApply,
        reset,
        control._defaultValues,
    ]);
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'storageAddress',
    });
    const selectedLicenseType = useWatch({
        control,
        name: 'retailLicenseType'
    });
    const toApplyFor = useWatch({
        control,
        name: 'toApplyFor',
    });
    useEffect(() => {
        trigger(['toApplyFor']);
    }, [ toApplyFor, trigger]);

    const handleStepTwo = (data: Partial<FertilizersRetailFormData>) => {
        nextStep(data);
    };

    const isAddressValid = (index: number): boolean => {
        const person = getValues(`storageAddress.${index}`);
        if (!person) return false;

        return (
            !!person.doorNo &&
            !!person.location?.trim() &&
            !!person.vtc?.trim() &&
            !!person.mmc?.trim() &&
            !!person.district?.trim() &&
            !!person.subDivision?.trim() &&
            person.pinCode?.trim()?.length === 6 &&
            !!person.coordinates?.trim()
        );
    };
    const handlePrevious = () => {
        prevStep();
    };
    const handleValidation = (errors: unknown) => {
        console.log('errors for step one', JSON.stringify(errors));
    };

    return (
        <View style={style.formContainer}>
            <View style={style.textView}>
                <Text style={style.fieldsheader}>Retail license type</Text>
                <Text style={style.requiredIcon}>*</Text>
            </View>
            <View style={style.card}>
                <OLMSSelectField
                    label="Choose retail marketing license type"
                    data={retailLicenseOptions}
                    control={control}
                    name="retailLicenseType"
                    errorMessage={errors.retailLicenseType?.message}
                    isDisabled={isLegacy}
                />
            </View>
            {selectedLicenseType === RetailLicenseType.PRIVATE_RETAIL && (
                <View style={style.headingTextContainer}>
                    <View style={style.textView}>
                        <Text style={style.text}>
                            To apply for a Private retail License, you must possess a Bachelor of Science in Agriculture or Chemistry or Diploma in Agriculture Science from a recognised University. Continue?
                        </Text>
                    </View>
                    <OLMSRadioGroup
                        control={control}
                        name="toApplyFor"
                        errorMessage={errors?.toApplyFor?.message}
                        falseLabelText="No"
                        trueLabelText="Yes"
                    />
                    {toApplyFor === false && (
                        <Text style={style.errorText}>
                            Can't apply without the certificate
                        </Text>
                    )}
                </View>
            )}
            <View style={style.textView}>
                <Text style={style.fieldsheader}>Business Details</Text>
                <Text style={style.requiredIcon}>*</Text>
            </View>
            <OLMSInputField
                label={'Name of the concern'}
                control={control}
                name={'businessDetails.nameOfConcern'}
                errorMessage={errors.businessDetails?.nameOfConcern?.message}
            />
            <Text style={style.text}>
                Whether the application is for
                <Text style={style.requiredIcon}>*</Text>
            </Text>
            <OLMSDynamicRadioGroup
                control={control}
                name="businessDetails.f2ApplicationType"
                options={F2ApplicationOptions}
                errorMessage={errors.businessDetails?.f2ApplicationType?.message}
            />
            <View style={style.textView}>
                <Text style={style.fieldsheader}>Address of sale unit</Text>
                <Text style={style.requiredIcon}>*</Text>
            </View>
            <View style={{ marginTop: 10 }}>
                <OLMSAddressField
                    control={control}
                    namePrefix={'saleAddress'}
                    errors={errors.saleAddress}
                    setValue={setValue}
                    onAddressSelect={(address: Address) => {
                        setValue(`saleAddress.coordinates`, address.coordinates || '');
                        trigger(`saleAddress.coordinates`);
                    }}
                    isGeo={true}
                    isLegacy={isLegacy}
                    isDisable={isLegacy ? true : false}
                />
            </View>
            <View style={style.textView}>
                <Text style={style.fieldsheader}>
                    {'Address of Storage'}
                </Text>
                <Text style={style.requiredIcon}>*</Text>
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
                        namePrefix={`storageAddress.${index}`}
                        errors={errors.storageAddress?.[index]}
                        isDisable={false}
                        onAddressSelect={(data) => {
                            setValue(`storageAddress.${index}.coordinates`, data?.coordinates || '');
                            trigger(`storageAddress.${index}.coordinates`);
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
            <View style={style.buttonContainer}>
                <OLMSButton
                    title={Messages.DisplayMessages.prev}
                    onPress={handlePrevious}
                    leftIcon="chevron-back"
                    isPrev={true}
                    buttonSizeStyle={style.prevButtonSize}
                    buttonStyle={style.preButtonText}
                    linearColors={['#FFFFFF', '#FFFFFF']}

                />
                <OLMSFButton
                    title={'Next'}
                    onPress={handleSubmit(handleStepTwo, handleValidation)}
                    rightIcon='chevron-forward'
                    disabled={false}
                    buttonSizeStyle={style.nextButtonSize1}
                    buttonStyle={style.nextButtonText}
                    isValid={isValid}
                />
            </View>
        </View>
    );
};
export default StepTwo;

const style = StyleSheet.create({
    formContainer: {
        flex: 1,
        paddingHorizontal: 30,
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
        padding: 15,
        marginTop: 10,
    },
    sectionTitle: {
        fontWeight: 700,
        fontSize: theme.fontSizes.olms_medium,
    },
    sectionData: {
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 5,
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    card: {
        marginTop: 10
    },
    optionsContainer: {
        marginTop: 10,
        paddingLeft: 10,
    },
    text: {
        fontSize: 14,
        fontWeight: 'bold',
        lineHeight: 20,
        gap: 5,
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
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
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
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    nextButtonSize: {
        justifyContent: 'center',
        width: Platform.OS === 'android' ? 110 : 130,
    },
    nextButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    headingTextContainer: {
        flexDirection: 'column',
        marginBottom: 10,
        marginTop: 10,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    preButtonText: {
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        fontWeight: '500',
    },
    nextButtonSize1: {
        width: Platform.OS === 'android' ? 110 : 130,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
    },
    addButtonContainer: {
        justifyContent: 'flex-end',
        alignSelf: 'flex-end',
        marginTop: 10,
        marginBottom: 10
    },
    errorText: {
        color: 'red',
        fontSize: theme.fontSizes.olms_small,
        marginBottom: 5,
    },
});