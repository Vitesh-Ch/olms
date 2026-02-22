import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { EquipOrganicFertlizersReport } from '../../../../../shared/interfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { EquipmentCardData } from '../../../../../shared/interfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import EquipInline from '../../../../shared/components/OLMSEquipInline';
import ShowModal from '../../../../shared/components/ShowModal';
import ConfirmLinkModal from '../../../../license/ConfirmLicenseModal';
import { A2NonEditOiledSchema } from '../../../../../shared/validation/insepection-reports-schema';
import { theme } from '../../../../theme/core';
import OLMSFButton from '../../../../shared/components/OLMSFButton';

interface StaffNonEdibleEquipmentFormProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const StaffNonEdibleEquipmentForm: React.FC<StaffNonEdibleEquipmentFormProps> = ({
    applicationData,
    onNext,
    onPrevious,
}) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipNonEdibleReport: {
                hotAirOven: {
                    specification: equipData?.equipNonEdibleReport?.hotAirOven?.specification ?? 'Chamber size 24"x24"x24"',
                    numberOfEquip: equipData?.equipNonEdibleReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.hotAirOven?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumFiltration: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.vacuumFiltration?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.vacuumFiltration?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.vacuumPump?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.phMeter?.workingCondition ?? undefined,
                },
                weighingBalance: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.weighingBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.weighingBalance?.workingCondition ?? undefined,
                },
                conductivityMeter: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.conductivityMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.conductivityMeter?.workingCondition ?? undefined,
                },
                flamePhotometer: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.flamePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.flamePhotometer?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipNonEdibleReport?.spectrophotometer?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipNonEdibleReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                cumStirrer: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.cumStirrer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.cumStirrer?.workingCondition ?? undefined,
                },
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                assemblyForAAS: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.assemblyForAAS?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.assemblyForAAS?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                exhaustFacility: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.exhaustFacility?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.exhaustFacility?.workingCondition ?? undefined,
                },
                refluxing: {
                    numberOfEquip: equipData?.equipNonEdibleReport?.refluxing?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipNonEdibleReport?.refluxing?.workingCondition ?? undefined,
                },
            },
        },
    };

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        reset,
    } = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(A2NonEditOiledSchema),
        defaultValues,
        mode: 'all',
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined);

    useEffect(() => {
        reset(defaultValues);
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const nonEdibleReport = data.equipmentInspectionReport?.equipNonEdibleReport;

        if (nonEdibleReport) {
            nonEdibleReport.hotAirOven.title = 'Hot air oven (up to 250°C)';
            nonEdibleReport.rotaryShaker.title = 'Rotary shaker';
            nonEdibleReport.vacuumFiltration.title = 'Vacuum filtration device';
            nonEdibleReport.vacuumPump.title = 'Vacuum pump';
            nonEdibleReport.phMeter.title = 'pH meter';
            nonEdibleReport.weighingBalance.title = 'Weighing balance';
            nonEdibleReport.conductivityMeter.title = 'Conductivity meter';
            nonEdibleReport.flamePhotometer.title = 'Flame photometer';
            nonEdibleReport.spectrophotometer.title = 'Spectrophotometer';
            nonEdibleReport.muffleFurnace.title = 'Muffle furnace';
            nonEdibleReport.cumStirrer.title = 'Cum stirrer';
            nonEdibleReport.atomicAbsorption.title = 'Atomic absorption spectrophotometer';
            nonEdibleReport.assemblyForAAS.title = 'Assembly for AAS';
            nonEdibleReport.digestionUnit.title = 'Digestion unit';
            nonEdibleReport.distillationAssembly.title = 'Distillation assembly';
            nonEdibleReport.exhaustFacility.title = 'Exhaust facility';
            nonEdibleReport.refluxing.title = 'Refluxing';
        }

        setSubmitData(data);
        setIsModalOpen(true);
    };

    const handleConfirm = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Equipment Inspection Report for Non-Edible De-Oiled Cakes</Text>
                <Text style={styles.subtitle}>
                    List Of The Equipment Required<Text style={styles.required}> *</Text>
                </Text>
            </View>

            <View style={styles.equipmentSection}>
                <Text style={styles.sectionTitle}>Equipments</Text>
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.hotAirOven"
                    title="Hot air oven (up to 250°C)"
                    showSpecification={true}
                    specification={'Chamber size 24"x24"x24"'}
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.hotAirOven?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.hotAirOven?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.rotaryShaker"
                    title="Rotary shaker"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.rotaryShaker?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.rotaryShaker?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.vacuumFiltration"
                    title="Vacuum filtration device"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.vacuumFiltration?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.vacuumFiltration?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.vacuumPump"
                    title="Vacuum pump"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.vacuumPump?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.vacuumPump?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.phMeter"
                    title="pH meter"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.phMeter?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.phMeter?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.weighingBalance"
                    title="Weighing balance"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.weighingBalance?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.weighingBalance?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.conductivityMeter"
                    title="Conductivity meter"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.conductivityMeter?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.conductivityMeter?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.flamePhotometer"
                    title="Flame photometer"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.flamePhotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.flamePhotometer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.spectrophotometer"
                    title="Spectrophotometer"
                    showSpecification={true}
                    specification="360-960 nm"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.spectrophotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.spectrophotometer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.muffleFurnace"
                    title="Muffle furnace"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.muffleFurnace?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.muffleFurnace?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.cumStirrer"
                    title="Cum stirrer"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.cumStirrer?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.cumStirrer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.atomicAbsorption"
                    title="Atomic absorption spectrophotometer"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.atomicAbsorption?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.atomicAbsorption?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.assemblyForAAS"
                    title="Assembly for AAS"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.assemblyForAAS?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.assemblyForAAS?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.digestionUnit"
                    title="Digestion unit"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.digestionUnit?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.digestionUnit?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.distillationAssembly"
                    title="Distillation assembly"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.distillationAssembly?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.distillationAssembly?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.exhaustFacility"
                    title="Exhaust facility"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.exhaustFacility?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.exhaustFacility?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipNonEdibleReport.refluxing"
                    title="Refluxing"
                    errorMessage={errors.equipmentInspectionReport?.equipNonEdibleReport?.refluxing?.workingCondition?.message || errors.equipmentInspectionReport?.equipNonEdibleReport?.refluxing?.numberOfEquip?.message}
                />
                    <View style={styles.buttonContainer}>
                <OLMSFButton
                    title="Next"
                    onPress={handleSubmit(onSubmit)}
                    isValid={isValid}
                    buttonSizeStyle={styles.nextButton}
                    buttonStyle={styles.buttonText}
                />
            </View>
            </View>

        

            <ShowModal visible={isModalOpen} onClose={handleCancel}>
                <ConfirmLinkModal
                    visible={isModalOpen}
                    text="Once submitted, you cannot make any changes to the report"
                    onConfirm={handleConfirm}
                    onCancel={handleCancel}
                    isText={false}
                />
            </ShowModal>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        backgroundColor: 'white',
    },
    title: {
        fontSize: theme.fontSizes.olms_large,
        fontWeight: '600',
        color: theme.colors.olms_dark_teal,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0B5F72',
        marginTop: 10,
    },
    required: {
        color: '#D9534F',
    },
    equipmentSection: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0B5F72',
        marginBottom: 15,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingVertical: 10,
    },

    nextButton: {
        width: 130,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 20,
        fontWeight: '600',
    },
});

export default StaffNonEdibleEquipmentForm;
