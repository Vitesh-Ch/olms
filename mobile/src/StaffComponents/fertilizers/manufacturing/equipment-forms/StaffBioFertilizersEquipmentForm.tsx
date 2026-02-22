import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { EquipBioFertlizersReport } from '../../../../../shared/interfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { EquipmentCardData } from '../../../../../shared/interfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import EquipInline from '../../../../shared/components/OLMSEquipInline';
import ShowModal from '../../../../shared/components/ShowModal';
import ConfirmLinkModal from '../../../../license/ConfirmLicenseModal';
import { A2BioFertilizersSchema } from '../../../../../shared/validation/insepection-reports-schema';
import { theme } from '../../../../theme/core';
import OLMSFButton from '../../../../shared/components/OLMSFButton';

interface StaffBioFertilizersEquipmentFormProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

const StaffBioFertilizersEquipmentForm: React.FC<StaffBioFertilizersEquipmentFormProps> = ({
    applicationData,
    onNext,
    onPrevious,
}) => {
    const equipData = (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport;

    const defaultValues: Partial<FertilizerFandA2InspectionReport> = {
        equipmentInspectionReport: {
            equipBioFertlizersReport: {
                hotAirOven: {
                    specification: equipData?.equipBioFertlizersReport?.hotAirOven?.specification ?? 'Chamber size 24"x24"x24"',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.hotAirOven?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.hotAirOven?.workingCondition ?? undefined,
                },
                autoClave: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.autoClave?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.autoClave?.workingCondition ?? undefined,
                },
                bodIncubator: {
                    specification: equipData?.equipBioFertlizersReport?.bodIncubator?.specification ?? 'Min 9cft, 5°C-50°C',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.bodIncubator?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.bodIncubator?.workingCondition ?? undefined,
                },
                phMeter: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.phMeter?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.phMeter?.workingCondition ?? undefined,
                },
                laminarAirflow: {
                    specification: equipData?.equipBioFertlizersReport?.laminarAirflow?.specification ?? 'Min 3x2x2 ft',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.laminarAirflow?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.laminarAirflow?.workingCondition ?? undefined,
                },
                incubatorShaker: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.incubatorShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.incubatorShaker?.workingCondition ?? undefined,
                },
                countingDevice: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.countingDevice?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.countingDevice?.workingCondition ?? undefined,
                },
                waterBath: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.waterBath?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.waterBath?.workingCondition ?? undefined,
                },
                electronicBlance: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.electronicBlance?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.electronicBlance?.workingCondition ?? undefined,
                },
                distillationUnit: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.distillationUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.distillationUnit?.workingCondition ?? undefined,
                },
                digestionUnit: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.digestionUnit?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.digestionUnit?.workingCondition ?? undefined,
                },
                distillationAssembly: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.distillationAssembly?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.distillationAssembly?.workingCondition ?? undefined,
                },
                standardIsSieve: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.standardIsSieve?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.standardIsSieve?.workingCondition ?? undefined,
                },
                spectrophotometer: {
                    specification: equipData?.equipBioFertlizersReport?.spectrophotometer?.specification ?? '360-960 nm',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.spectrophotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.spectrophotometer?.workingCondition ?? undefined,
                },
                microScope: {
                    specification: equipData?.equipBioFertlizersReport?.microScope?.specification ?? '40x 100X objective, preferable with phase contrast attachments having 10X, 40X, 100X',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.microScope?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.microScope?.workingCondition ?? undefined,
                },
                falmePhotometer: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.falmePhotometer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.falmePhotometer?.workingCondition ?? undefined,
                },
                rotaryShaker: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.rotaryShaker?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.rotaryShaker?.workingCondition ?? undefined,
                },
                vacuumDevice: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumDevice?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumDevice?.workingCondition ?? undefined,
                },
                vacuumPump: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumPump?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumPump?.workingCondition ?? undefined,
                },
                earthenPost: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.earthenPost?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.earthenPost?.workingCondition ?? undefined,
                },
                cabinetForSamples: {
                    specification: equipData?.equipBioFertlizersReport?.cabinetForSamples?.specification ?? '10-25°C',
                    numberOfEquip: equipData?.equipBioFertlizersReport?.cabinetForSamples?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.cabinetForSamples?.workingCondition ?? undefined,
                },
                vacuumDryer: {
                    numberOfEquip: equipData?.equipBioFertlizersReport?.vacuumDryer?.numberOfEquip ?? undefined,
                    workingCondition: equipData?.equipBioFertlizersReport?.vacuumDryer?.workingCondition ?? undefined,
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
        resolver: zodResolver(A2BioFertilizersSchema as any),
        defaultValues,
        mode: 'all',
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined);

    useEffect(() => {
        reset(defaultValues);
    }, [applicationData, reset]);

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        const bioReport = data.equipmentInspectionReport?.equipBioFertlizersReport;

        if (bioReport) {
            bioReport.hotAirOven.title = 'Hot air oven (up to 250°C)';
            bioReport.autoClave.title = 'Vertical autoclave';
            bioReport.bodIncubator.title = 'BOD Incubator';
            bioReport.phMeter.title = 'pH meter';
            bioReport.laminarAirflow.title = 'Laminar airflow';
            bioReport.incubatorShaker.title = 'Reciprocal/orbital incubator shaker';
            bioReport.countingDevice.title = 'Colony counter or mechanical counting device';
            bioReport.waterBath.title = 'Serological water bath';
            bioReport.electronicBlance.title = 'Electronic balance';
            bioReport.distillationUnit.title = 'Water distillation unit';
            bioReport.digestionUnit.title = 'Kjeldahl Digestion unit';
            bioReport.distillationAssembly.title = 'Kjeldahl distillation assembly';
            bioReport.standardIsSieve.title = 'Standard IS sieve';
            bioReport.spectrophotometer.title = 'Spectrophotometer';
            bioReport.microScope.title = 'Binocular research micro scope';
            bioReport.falmePhotometer.title = 'Flame photometer';
            bioReport.rotaryShaker.title = 'Rotary shaker';
            bioReport.vacuumDevice.title = 'Vacuum filtration device';
            bioReport.vacuumPump.title = 'Vacuum pump';
            bioReport.earthenPost.title = 'Earthen pots';
            bioReport.cabinetForSamples.title = 'Cooling storage cabinet for samples';
            bioReport.vacuumDryer.title = 'Rotary vacuum dryer';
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
                <Text style={styles.title}>Equipment Inspection Report for Bio Fertilizers</Text>
                <Text style={styles.subtitle}>
                    List Of The Equipment Required<Text style={styles.required}> *</Text>
                </Text>
            </View>

            <View style={styles.equipmentSection}>
                <Text style={styles.sectionTitle}>Equipments</Text>

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.hotAirOven"
                    title="Hot air oven (up to 250°C)"
                    showSpecification={true}
                    specification={'Chamber size 24"x24"x24"'}
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.hotAirOven?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.hotAirOven?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.autoClave"
                    title="Vertical autoclave"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.autoClave?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.autoClave?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.bodIncubator"
                    title="BOD Incubator"
                    showSpecification={true}
                    specification="Min 9cft, 5°C-50°C"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.bodIncubator?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.bodIncubator?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.phMeter"
                    title="pH meter"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.phMeter?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.phMeter?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.laminarAirflow"
                    title="Laminar airflow"
                    showSpecification={true}
                    specification="Min 3x2x2 ft"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.laminarAirflow?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.laminarAirflow?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.incubatorShaker"
                    title="Reciprocal/orbital incubator shaker"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.incubatorShaker?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.incubatorShaker?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.countingDevice"
                    title="Colony counter or mechanical counting device"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.countingDevice?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.countingDevice?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.waterBath"
                    title="Serological water bath"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.waterBath?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.waterBath?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.electronicBlance"
                    title="Electronic balance"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.electronicBlance?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.electronicBlance?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.distillationUnit"
                    title="Water distillation unit"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.distillationUnit?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.distillationUnit?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.digestionUnit"
                    title="Kjeldahl Digestion unit"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.digestionUnit?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.digestionUnit?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.distillationAssembly"
                    title="Kjeldahl distillation assembly"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.distillationAssembly?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.distillationAssembly?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.standardIsSieve"
                    title="Standard IS sieve"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.standardIsSieve?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.standardIsSieve?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.spectrophotometer"
                    title="Spectrophotometer"
                    showSpecification={true}
                    specification="360-960 nm"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.spectrophotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.spectrophotometer?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.microScope"
                    title="Binocular research micro scope"
                    showSpecification={true}
                    specification="40x 100X objective, preferable with phase contrast attachments having 10X, 40X, 100X"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.microScope?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.microScope?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.falmePhotometer"
                    title="Flame photometer"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.falmePhotometer?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.falmePhotometer?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.rotaryShaker"
                    title="Rotary shaker"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.rotaryShaker?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.rotaryShaker?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.vacuumDevice"
                    title="Vacuum filtration device"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumDevice?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumDevice?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.vacuumPump"
                    title="Vacuum pump"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumPump?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumPump?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.earthenPost"
                    title="Earthen pots"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.earthenPost?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.earthenPost?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.cabinetForSamples"
                    title="Cooling storage cabinet for samples"
                    showSpecification={true}
                    specification="10-25°C"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.cabinetForSamples?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.cabinetForSamples?.numberOfEquip?.message}
                />

                <EquipInline
                    control={control}
                    name="equipmentInspectionReport.equipBioFertlizersReport.vacuumDryer"
                    title="Rotary vacuum dryer"
                    errorMessage={errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumDryer?.workingCondition?.message || errors.equipmentInspectionReport?.equipBioFertlizersReport?.vacuumDryer?.numberOfEquip?.message}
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

export default StaffBioFertilizersEquipmentForm;
