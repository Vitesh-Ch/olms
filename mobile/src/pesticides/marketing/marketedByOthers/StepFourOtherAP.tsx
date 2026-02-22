import React, { useEffect, useState } from 'react';
import { View, Text, Platform, StyleSheet } from 'react-native';
import { useFieldArray, useForm, FormProvider } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { theme } from '../../../theme/core';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import ManufacturingUnitItem from './ManufacturingUnitItem';
import MarketerItem from './MarketerItem';
import { Messages } from '../../../../shared/utilities/messages';
import { dateValidation } from '../../../../shared/validation/validation-schema';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticidesMarketerDetails } from '../../../../shared/interfaces/additionalInterfaces/marketerPesticidesDetails';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';

interface Step {
    nextStep: (data: Partial<PesticideMarketingByOthersFormData>) => void;
    pesticidesData: PesticideMarketingByOthersApplication;
    prevStep: () => void;
}



const StepFourOtherApmbo: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {

    const nameValidation = (fieldName: string) => z.string().min(1, `${fieldName} is required`);


  const pesticideDetailSchema = z.object({
    pesticidesOption: nameValidation('Pesticides Option'),
    pesticidesCategory: z.string().optional(),
    name: nameValidation('Name of the Insecticide'),
    tradeName: nameValidation('Trade Name'),
    validityType: nameValidation('Validity Type'),
    cibrcRegistrationNo: nameValidation('CIBRC Registration Number'),
    dateOfLicenseIssue: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
  }).refine(
    (data) => data.validityType !== 'date' || data.dateOfLicenseIssue instanceof Date,
    {
      message: 'Valid Upto is required when validity is DATE',
      path: ['validUpto'],
    }
  ).refine(data => {
  // If dropdown is selected, validate pesticidesCategory is required
  if (data.pesticidesOption === 'dropdown') {
    return !!data.pesticidesCategory;
  }
  return true;
}, {
  message: 'Pesticides Category is required when choosing from dropdown',
  path: ['pesticidesCategory']
}).refine(data => {
  // If text is selected, validate name is required (though it's already required)
  if (data.pesticidesOption === 'text') {
    return !!data.name;
  }
  return true;
}, {
  message: 'Name is required when entering manually',
  path: ['name']
});

const coPesticideDetailSchema = z.object({
    name: nameValidation('Name of the Insecticide'),
    tradeName: nameValidation('Trade Name'),
    cibrcRegistrationNo: nameValidation('CIB & RC Registration number'),
    dateOfLicenseIssue: dateValidation('Date of License Issue'),
    agreementPeriod: nameValidation('Agreement Period is Required'),
});

const marketerDetailSchema = z.object({
    marketerName: nameValidation('Marketer Name'),
    marketerFirmAddress: nameValidation('Marketer Firm Address'),
    marketerPesticides: z.array(nameValidation('Pesticides')),
    marketerValidity: dateValidation('Marketer Validity'),
});

const stepFourValidation = z.object({
    manufacturingUnitWithinAp: z.array(
        z.object({
            name: z.string().optional(),
            address: z.string().optional(),
            firmName: z.string().optional(),
            licenseNo: z.string().optional(),
            licenseAuthority: z.string().optional(),
            licenseAuthorityAddress: z.string().optional(),
            // pesticides: z.array(z.string()).optional(),
            marketerPesticidesDetails: z.array(marketerDetailSchema).optional(),
        })
        .refine(
            (unit) => {
                const isEmpty =
                    !unit.name &&
                    !unit.address &&
                    !unit.firmName &&
                    !unit.licenseNo &&
                    !unit.licenseAuthority &&
                    !unit.licenseAuthorityAddress;
                
                if (isEmpty) return true;
                
                return (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0);
            },
            {
                message: 'At least one pesticide or marketer is required for non-empty manufacturing units',
            }
        )
    )
    .transform((units) =>
        units.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress
        )
    ),
    manufacturingUnitsOtherThanAp: z.array(
        z.object({
            name: z.string().optional(),
            address: z.string().optional(),
            firmName: z.string().optional(),
            licenseNo: z.string().optional(),
            licenseAuthority: z.string().optional(),
            licenseAuthorityAddress: z.string().optional(),
            // pesticides: z.array(pesticideDetailSchema).optional(),
            marketerPesticidesDetails: z.array(marketerDetailSchema).optional(),
        })
        .refine(
            (unit) => {
                const isEmpty =
                    !unit.name &&
                    !unit.address &&
                    !unit.firmName &&
                    !unit.licenseNo &&
                    !unit.licenseAuthority &&
                    !unit.licenseAuthorityAddress;
                
                if (isEmpty) return true;
                return (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0);
            },
            {
                message: 'At least one pesticide or marketer is required for non-empty manufacturing units',
            }
        )
    )
    .transform((units) =>
        units.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress
        )
    ),
    coMarketingbyOthersManufacturingUnit: z.array(
        z.object({
            name: z.string().optional(),
            address: z.string().optional(),
            firmName: z.string().optional(),
            licenseNo: z.string().optional(),
            licenseAuthority: z.string().optional(),
            licenseAuthorityAddress: z.string().optional(),
            // pesticides: z.array(coPesticideDetailSchema).optional(),
            marketerPesticidesDetails: z.array(marketerDetailSchema).optional(),
        })
        .refine(
            (unit) => {
                const isEmpty =
                    !unit.name &&
                    !unit.address &&
                    !unit.firmName &&
                    !unit.licenseNo &&
                    !unit.licenseAuthority &&
                    !unit.licenseAuthorityAddress;
                
                if (isEmpty) return true;
                return (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0);
            },
            {
                message: 'At least one pesticide or marketer is required for non-empty manufacturing units',
            }
        )
    )
    .transform((units) =>
        units.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress
        )
    ),
});
    const transformManufactureUnitDetails = (details: any): ManufacturingUnitDetails[] => {
        if (Array.isArray(details)) return details;
        if (typeof details === 'object' && details !== null) {
            return Object.values(details);
        }
        return [];
    };

    const manufacturingUnitWithinAp = transformManufactureUnitDetails(
        pesticidesData?.formData?.manufacturingUnitWithinAp || []
    );
    const manufacturingUnitsOtherThanAp = transformManufactureUnitDetails(
        pesticidesData?.formData?.manufacturingUnitsOtherThanAp || []
    );
    const coMarketingbyOthersManufacturingUnit = transformManufactureUnitDetails(
        pesticidesData?.formData?.coMarketingbyOthersManufacturingUnit || []
    );

    // const defaultPesticide: Pesticide = {
    //     name: '',
    //     tradeName: '',
    //     cibrcRegistrationNo: '',
    //     dateOfLicenseIssue: undefined,
    // };

    // const CoDefaultPesticide: Pesticide = {
    //     name: '',
    //     tradeName: '',
    //     cibrcRegistrationNo: '',
    //     agreementPeriod: '',
    //     dateOfLicenseIssue: undefined,
    // };

    const defaultMarketer: PesticidesMarketerDetails = {
        marketerName: '',
        marketerFirmAddress: '',
        marketerPesticides: '',
        marketerValidity:undefined,
    };

    const _defaultValues: Partial<PesticideMarketingByOthersFormData> = {
        manufacturingUnitWithinAp:
            manufacturingUnitWithinAp.length > 0
                ? manufacturingUnitWithinAp
                      .filter(
                          (unit) =>
                              unit.name ||
                              unit.address ||
                              unit.firmName ||
                              unit.licenseNo ||
                              unit.licenseAuthority ||
                              unit.licenseAuthorityAddress
                      )
                      .map((unit) => ({
                          ...unit,
                        //   pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
                          marketerPesticidesDetails: unit.marketerPesticidesDetails?.length ? unit.marketerPesticidesDetails : [defaultMarketer],
                      }))
                : [],
        manufacturingUnitsOtherThanAp:
            manufacturingUnitsOtherThanAp.length > 0
                ? manufacturingUnitsOtherThanAp
                      .filter(
                          (unit) =>
                              unit.name ||
                              unit.address ||
                              unit.firmName ||
                              unit.licenseNo ||
                              unit.licenseAuthority ||
                              unit.licenseAuthorityAddress
                      )
                      .map((unit) => ({
                          ...unit,
                        //   pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
                          marketerPesticidesDetails: unit.marketerPesticidesDetails?.length ? unit.marketerPesticidesDetails : [defaultMarketer],
                      }))
                : [],
        coMarketingbyOthersManufacturingUnit:
            coMarketingbyOthersManufacturingUnit.length > 0
                ? coMarketingbyOthersManufacturingUnit
                      .filter(
                          (unit) =>
                              unit.name ||
                              unit.address ||
                              unit.firmName ||
                              unit.licenseNo ||
                              unit.licenseAuthority ||
                              unit.licenseAuthorityAddress
                      )
                      .map((unit) => ({
                          ...unit,
                        //   pesticides: unit.pesticides?.length ? unit.pesticides : [CoDefaultPesticide],
                          marketerPesticidesDetails: unit.marketerPesticidesDetails?.length ? unit.marketerPesticidesDetails : [defaultMarketer],
                      }))
                : [],
    };

    const methods = useForm<PesticideMarketingByOthersFormData>({
        resolver: zodResolver(stepFourValidation),
        mode: 'onChange',
        defaultValues: _defaultValues,
    });

    const { control, handleSubmit, formState: { errors }, reset, getValues, watch } = methods;

    const { fields: ownFields, remove: removeOwnFields } = useFieldArray({ control, name: 'manufacturingUnitWithinAp' });
    const { fields: otherFields, remove: removeOther } = useFieldArray({ control, name: 'manufacturingUnitsOtherThanAp' });
    const { fields: coFields, remove: removeCoFields } = useFieldArray({ control, name: 'coMarketingbyOthersManufacturingUnit' });

    const [expandedUnitsOwn, setExpandedUnitsOwn] = useState<boolean[]>(ownFields.map(() => true));
    const [expandedUnitsOther, setExpandedUnitsOther] = useState<boolean[]>(otherFields.map(() => true));
    const [expandedUnitsCo, setExpandedUnitsCo] = useState<boolean[]>(coFields.map(() => true));

    const [expandedMarketersOwn, setExpandedMarketersOwn] = useState<boolean[]>(ownFields.map(() => true));
    const [expandedMarketersOther, setExpandedMarketersOther] = useState<boolean[]>(otherFields.map(() => true));
    const [expandedMarketersCo, setExpandedMarketersCo] = useState<boolean[]>(coFields.map(() => true));

    useEffect(() => {
        reset(_defaultValues);
        setExpandedUnitsOwn(ownFields.map(() => true));
        setExpandedUnitsOther(otherFields.map(() => true));
        setExpandedUnitsCo(coFields.map(() => true));
        setExpandedMarketersOwn(ownFields.map(() => true));
        setExpandedMarketersOther(otherFields.map(() => true));
        setExpandedMarketersCo(coFields.map(() => true));
    }, [JSON.stringify(pesticidesData?.formData)]);

    const toggleUnitOther = (index: number) => {
        setExpandedUnitsOther((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const toggleUnitOwn = (index: number) => {
         setExpandedUnitsOwn((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const toggleUnitCo = (index: number) => {
        setExpandedUnitsCo((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const toggleMarketerOwn = (index: number) => {
        setExpandedMarketersOwn((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const toggleMarketerOther = (index: number) => {
        setExpandedMarketersOther((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const toggleMarketerCo = (index: number) => {
        setExpandedMarketersCo((prev) => {
            const newArr = [...prev];
            newArr[index] = !newArr[index];
            return newArr;
        });
    };

    const handleDeleteOtherUnit = (index: number) => {
        confirmDelete(`Are you sure you want to delete this Other than AP manufacturing details?`, () => {
            removeOther(index);
            setExpandedUnitsOther((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
            setExpandedMarketersOther((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
        });
    };

    const handleDeleteOwnUnit = (index: number) => {
        confirmDelete(`Are you sure you want to delete this With in AP manufacturing details?`, () => {
            removeOwnFields(index);
            setExpandedUnitsOwn((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
            setExpandedMarketersOwn((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
        });
    };

    const handleDeleteCoUnit = (index: number) => {
        confirmDelete(`Are you sure you want to delete this Co - Marketing manufacturing details?`, () => {
            removeCoFields(index);
             setExpandedUnitsCo((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
            setExpandedMarketersCo((prev) => {
                const newArr = [...prev];
                newArr.splice(index, 1);
                return newArr;
            });
        });
    };

    const getPesticideOptions = (unitIndex: number, unitType: string) => {
        const unitPathMap = {
            own: `manufacturingUnitWithinAp.${unitIndex}.pesticides`,
            other: `manufacturingUnitsOtherThanAp.${unitIndex}.pesticides`,
            coMarketing: `coMarketingbyOthersManufacturingUnit.${unitIndex}.pesticides`,
        };
        
        const pesticides = watch(unitPathMap[unitType]) || [];
        return pesticides.map(p => ({
            label: p.tradeName || p.name || 'Unnamed Pesticide',
            value: p.cibrcRegistrationNo || p.name || '',
        }));
    };

    const handleSubmitForm = (data: Partial<PesticideMarketingByOthersFormData>) => {
        const currentValues = getValues();

        const filteredOwn = currentValues.manufacturingUnitWithinAp.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress ||
                (unit.pesticides && unit.pesticides.length > 0) ||
                (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0)
        );

        const filteredOther = currentValues.manufacturingUnitsOtherThanAp.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress ||
                (unit.pesticides && unit.pesticides.length > 0) ||
                (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0)
        );

        const filteredCo = currentValues.coMarketingbyOthersManufacturingUnit.filter(
            (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress ||
                (unit.pesticides && unit.pesticides.length > 0) ||
                (unit.marketerPesticidesDetails && unit.marketerPesticidesDetails.length > 0)
        );

        const mergedData = {
            ...pesticidesData.formData,
            ...data,
            manufacturingUnitWithinAp: filteredOwn,
            manufacturingUnitsOtherThanAp: filteredOther,
            coMarketingbyOthersManufacturingUnit: filteredCo,
        };

        nextStep(mergedData);
    };

    const handleValidation = (err: unknown) => {
        console.log('Validation Errors:', err);
    };

    const handlePrevious = () => {
        prevStep();
    };

    return (
        <FormProvider {...methods}>
            <View style={styles.formContainer}>
                <View style={styles.textContainer}>
                    <View style={styles.textView}>
                        <Text style={styles.fieldsheader}>Details of Pesticides and Marketers</Text>
                        <Text style={styles.requiredIcon}>*</Text>
                    </View>
                </View>

                {ownFields
                    .map((field, index) => ({ field, originalIndex: index }))
                    .filter(
                        ({ field }) =>
                            field.name ||
                            field.address ||
                            field.firmName ||
                            field.licenseNo ||
                            field.licenseAuthority ||
                            field.licenseAuthorityAddress
                    )
                    .map(({ field, originalIndex }, index) => (
                        <React.Fragment key={field.id}>   
                            <MarketerItem
                                control={control}
                                unitPath={`manufacturingUnitWithinAp.${originalIndex}`}
                                errors={errors}
                                isExpanded={expandedMarketersOwn[originalIndex]}
                                toggleUnit={() => toggleMarketerOwn(originalIndex)}
                                defaultMarketer={defaultMarketer}
                                confirmDeleteMarketer={confirmDelete}
                                onDeleteUnit={() => handleDeleteOwnUnit(originalIndex)}
                                canDelete={ownFields.length > 1}
                                pesticideOptions={getPesticideOptions(originalIndex, 'own')}
                                
                            />
                        </React.Fragment>
                    ))}

                {otherFields
                    .map((field, index) => ({ field, originalIndex: index }))
                    .filter(
                        ({ field }) =>
                            field.name ||
                            field.address ||
                            field.firmName ||
                            field.licenseNo ||
                            field.licenseAuthority ||
                            field.licenseAuthorityAddress
                    )
                    .map(({ field, originalIndex }, index) => (
                        <React.Fragment key={field.id}>
                            
                            <MarketerItem
                                control={control}
                                unitPath={`manufacturingUnitsOtherThanAp.${originalIndex}`}
                                errors={errors}
                                isExpanded={expandedMarketersOther[originalIndex]}
                                toggleUnit={() => toggleMarketerOther(originalIndex)}
                                defaultMarketer={defaultMarketer}
                                confirmDeleteMarketer={confirmDelete}
                                onDeleteUnit={() => handleDeleteOtherUnit(originalIndex)}
                                canDelete={otherFields.length > 1}
                                pesticideOptions={getPesticideOptions(originalIndex, 'other')}
                            />
                        </React.Fragment>
                    ))}
                
                {coFields
                    .map((field, index) => ({ field, originalIndex: index }))
                    .filter(
                        ({ field }) =>
                            field.name ||
                            field.address ||
                            field.firmName ||
                            field.licenseNo ||
                            field.licenseAuthority ||
                            field.licenseAuthorityAddress
                    )
                    .map(({ field, originalIndex }, index) => (
                        <React.Fragment key={field.id}>
                            
                            <MarketerItem
                                control={control}
                                unitPath={`coMarketingbyOthersManufacturingUnit.${originalIndex}`}
                                errors={errors}
                                isExpanded={expandedMarketersCo[originalIndex]}
                                toggleUnit={() => toggleMarketerCo(originalIndex)}
                                defaultMarketer={defaultMarketer}
                                confirmDeleteMarketer={confirmDelete}
                                onDeleteUnit={() => handleDeleteCoUnit(originalIndex)}
                                canDelete={coFields.length > 1}
                                pesticideOptions={getPesticideOptions(originalIndex, 'coMarketing')}
                            />
                        </React.Fragment>
                    ))}

                <View style={styles.buttonContainer}>
                    <OLMSButton
                        title={Messages.DisplayMessages.prev}
                        onPress={handlePrevious}
                        isPrev={true}
                        leftIcon="chevron-back"
                        buttonSizeStyle={styles.navButton}
                        buttonStyle={styles.navButtonText}
                        linearColors={['#fff', '#fff']}
                    />
                    <OLMSButton
                        title={Messages.DisplayMessages.next}
                        onPress={handleSubmit(handleSubmitForm, handleValidation)}
                        rightIcon="chevron-forward"
                        buttonSizeStyle={styles.navButton}
                        buttonStyle={styles.navButtonText}
                        disabled={false}
                    />
                </View>
            </View>
        </FormProvider>
    );
};

export default StepFourOtherApmbo;

const styles = StyleSheet.create({
    formContainer: {
        flex: 1,
        paddingHorizontal: 30,
    },
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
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
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        marginTop: 20,
    },
    navButton: {
        width: Platform.OS === 'android' ? 110 : 130,
    },
    navButtonText: {
        color: theme.colors.olms_primary_white,
        fontWeight: 'bold',
    },
});