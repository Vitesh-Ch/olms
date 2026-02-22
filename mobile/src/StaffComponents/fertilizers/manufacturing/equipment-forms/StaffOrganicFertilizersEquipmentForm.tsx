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
import { A2OrganicFertilizersSchema } from '../../../../../shared/validation/insepection-reports-schema';
import { theme } from '../../../../theme/core';
import OLMSFButton from '../../../../shared/components/OLMSFButton';

interface StaffOrganicFertilizersEquipmentFormProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const StaffOrganicFertilizersEquipmentForm: React.FC<StaffOrganicFertilizersEquipmentFormProps> = ({
    applicationData,
    onNext,
    onPrevious,
}) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipOrganicFertlizersReport: {
                hotAirOven: {
                    specification: equipData?.equipOrganicFertlizersReport?.hotAirOven?.specification ?? 'Chamber size 24"x24"x24"',
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.hotAirOven?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumFiltration: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.vacuumFiltration?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.vacuumFiltration?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.vacuumPump?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.phMeter?.workingCondition ?? undefined,
                },
                weighingBalance: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.weighingBalance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.weighingBalance?.workingCondition ?? undefined,
                },
                conductivityMeter: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.conductivityMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.conductivityMeter?.workingCondition ?? undefined,
                },
                flamePhotometer: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.flamePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.flamePhotometer?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipOrganicFertlizersReport?.spectrophotometer?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                muffleFurnace: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.muffleFurnace?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.muffleFurnace?.workingCondition ?? undefined,
                },
                cumStirrer: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.cumStirrer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.cumStirrer?.workingCondition ?? undefined,
                },
                atomicAbsorption: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.atomicAbsorption?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.atomicAbsorption?.workingCondition ?? undefined,
                },
                assemblyForAAS: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.assemblyForAAS?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.assemblyForAAS?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                exhaustFacility: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.exhaustFacility?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.exhaustFacility?.workingCondition ?? undefined,
                },
                refluxing: {
                    numberOfEquip: equipData?.equipOrganicFertlizersReport?.refluxing?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipOrganicFertlizersReport?.refluxing?.workingCondition ?? undefined,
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
        resolver: zodResolver(A2OrganicFertilizersSchema),
        defaultValues,
        mode: 'all',
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined);

    useEffect(() => {
        reset(defaultValues);
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const organicReport = data.equipmentInspectionReport?.equipOrganicFertlizersReport;

        if (organicReport) {
            organicReport.hotAirOven.title = 'Hot air oven (up to 250°C)';
            organicReport.rotaryShaker.title = 'Rotary shaker';
            organicReport.vacuumFiltration.title = 'Vacuum filtration device';
            organicReport.vacuumPump.title = 'Vacuum pump';
            organicReport.phMeter.title = 'pH meter';
            organicReport.weighingBalance.title = 'Weighing balance';
            organicReport.conductivityMeter.title = 'Conductivity meter';
            organicReport.flamePhotometer.title = 'Flame photometer';
            organicReport.spectrophotometer.title = 'Spectrophotometer';
            organicReport.muffleFurnace.title = 'Muffle furnace';
            organicReport.cumStirrer.title = 'Cum stirrer';
            organicReport.atomicAbsorption.title = 'Atomic absorption spectrophotometer';
            organicReport.assemblyForAAS.title = 'Assembly for AAS';
            organicReport.digestionUnit.title = 'Digestion unit';
            organicReport.distillationAssembly.title = 'Distillation assembly';
            organicReport.exhaustFacility.title = 'Exhaust facility';
            organicReport.refluxing.title = 'Refluxing';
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
                <Text style={styles.title}>Equipment Inspection Report for Organic Fertilizers</Text>
                <Text style={styles.subtitle}>
                    List Of The Equipment Required<Text style={styles.required}> *</Text>
                </Text>
            </View>

            <View style={styles.equipmentSection}>
                <Text style={styles.sectionTitle}>Equipments</Text>
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.hotAirOven"
                    title="Hot air oven (up to 250°C)"
                    showSpecification={true}
                    specification={'Chamber size 24"x24"x24"'}
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.hotAirOven?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.hotAirOven?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.rotaryShaker"
                    title="Rotary shaker"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.rotaryShaker?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.rotaryShaker?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.vacuumFiltration"
                    title="Vacuum filtration device"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.vacuumFiltration?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.vacuumFiltration?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.vacuumPump"
                    title="Vacuum pump"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.vacuumPump?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.vacuumPump?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.phMeter"
                    title="pH meter"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.phMeter?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.phMeter?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.weighingBalance"
                    title="Weighing balance"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.weighingBalance?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.weighingBalance?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.conductivityMeter"
                    title="Conductivity meter"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.conductivityMeter?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.conductivityMeter?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.flamePhotometer"
                    title="Flame photometer"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.flamePhotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.flamePhotometer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.spectrophotometer"
                    title="Spectrophotometer"
                    showSpecification={true}
                    specification="360-960 nm"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.spectrophotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.spectrophotometer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.muffleFurnace"
                    title="Muffle furnace"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.muffleFurnace?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.muffleFurnace?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.cumStirrer"
                    title="Cum stirrer"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.cumStirrer?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.cumStirrer?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.atomicAbsorption"
                    title="Atomic absorption spectrophotometer"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.atomicAbsorption?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.atomicAbsorption?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.assemblyForAAS"
                    title="Assembly for AAS"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.assemblyForAAS?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.assemblyForAAS?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.digestionUnit"
                    title="Digestion unit"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.digestionUnit?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.digestionUnit?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.distillationAssembly"
                    title="Distillation assembly"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.distillationAssembly?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.distillationAssembly?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.exhaustFacility"
                    title="Exhaust facility"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.exhaustFacility?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.exhaustFacility?.numberOfEquip?.message}
                />
                
                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipOrganicFertlizersReport.refluxing"
                    title="Refluxing"
                    errorMessage={errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.refluxing?.workingCondition?.message || errors.equipmentInspectionReport?.equipOrganicFertlizersReport?.refluxing?.numberOfEquip?.message}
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

export default StaffOrganicFertilizersEquipmentForm;
