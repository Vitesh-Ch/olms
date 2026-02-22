import { PcoInspectionReportData, PesticidePcoInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';

import React, { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { AluminiumPhosphideEquipmentDetails } from './aluminimumEquipment';
import { MethylBromideEquipmentDetails } from './methylBromideEquipment';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import {
    aluminimumEquipmentSchema,
    methylBromideEquipmentSchema,
} from '@/sharedvalidation/insepection-reports-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { z } from 'zod';

const PcoFumigationStepTwo = ({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<PesticidePcoInspectionReport>) => void;
    onPrevious: () => void;
    applicationData: ApplicationStatus;
}) => {
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const inspectionSaleData = applicationData?.verificationData?.saleInspectionDetails as PcoInspectionReportData;
    const validationSchema = z.object({
        saleInspectionDetails: z
            .object({
                aluminiumPhosphideEquipment: aluminimumEquipmentSchema(selectedValues),
                methylBromideEquipment: methylBromideEquipmentSchema,
            })
            .passthrough(),
    });
    const form = useForm<Partial<PesticidePcoInspectionReport>>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        // defaultValues: {
        //     saleInspectionDetails: {
        //         aluminiumPhosphideEquipment: {
        //             fumigationCovers: {
        //                 specifications:
        //                     inspectionSaleData?.aluminiumPhosphideEquipment?.fumigationCovers
        //                         ?.specifications ?? '',
        //                 purpose:
        //                     inspectionSaleData?.aluminiumPhosphideEquipment?.fumigationCovers?.purpose ??
        //                     '',
        //             },
        //             sandSnakes: inspectionSaleData?.aluminiumPhosphideEquipment?.sandSnakes,
        //             hygrometer: inspectionSaleData?.aluminiumPhosphideEquipment?.hygrometer,
        //             toolBox: inspectionSaleData?.aluminiumPhosphideEquipment?.toolBox,
        //             adhesiveTape: inspectionSaleData?.aluminiumPhosphideEquipment?.adhesiveTape,
        //             metalProbeALPTablets:
        //                 inspectionSaleData?.aluminiumPhosphideEquipment?.metalProbeALPTablets,
        //             gasMask: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMask,
        //             canisterALP: inspectionSaleData?.aluminiumPhosphideEquipment?.canisterALP,
        //             dustMasks: inspectionSaleData?.aluminiumPhosphideEquipment?.dustMasks,
        //             portableOxgyenCylinder:
        //                 inspectionSaleData?.aluminiumPhosphideEquipment?.portableOxgyenCylinder,
        //             firstAidBox: inspectionSaleData?.aluminiumPhosphideEquipment?.firstAidBox,
        //             goggles: inspectionSaleData?.aluminiumPhosphideEquipment?.goggles,
        //             gloves: inspectionSaleData?.aluminiumPhosphideEquipment?.gloves,
        //             resusciator: inspectionSaleData?.aluminiumPhosphideEquipment?.resusciator,
        //             gumBoats: inspectionSaleData?.aluminiumPhosphideEquipment?.gumBoats,
        //             phosphineGas: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineGas,
        //             dragerType: inspectionSaleData?.aluminiumPhosphideEquipment?.dragerType,
        //             phosphineAlertnal: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineAlertnal,
        //             fireExtinguishers: inspectionSaleData?.aluminiumPhosphideEquipment?.fireExtinguishers,
        //             magnifier: inspectionSaleData?.aluminiumPhosphideEquipment?.magnifier,
        //             specimenTubes: inspectionSaleData?.aluminiumPhosphideEquipment?.specimenTubes,
        //             plasticSamplingBags:
        //                 inspectionSaleData?.aluminiumPhosphideEquipment?.plasticSamplingBags,
        //             gasMonitor: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMonitor,
        //             computerAndInternet:
        //                 inspectionSaleData?.aluminiumPhosphideEquipment?.computerAndInternet,
        //             digitalCameraPhotography:
        //                 inspectionSaleData?.aluminiumPhosphideEquipment?.digitalCameraPhotography,
        //         },

        //         methylBromideEquipment: {
        //             fumigationCovers: inspectionSaleData?.methylBromideEquipment?.fumigationCovers,
        //             gasLeakChecker: inspectionSaleData?.methylBromideEquipment?.gasLeakChecker,
        //             halideLeakDetector: inspectionSaleData?.methylBromideEquipment?.halideLeakDetector,
        //             vaporizerLPG: inspectionSaleData?.methylBromideEquipment?.vaporizerLPG,
        //             gasMonitor: inspectionSaleData?.methylBromideEquipment?.gasMonitor,
        //             stopWatch: inspectionSaleData?.methylBromideEquipment?.stopWatch,
        //             thermometer: inspectionSaleData?.methylBromideEquipment?.thermometer,
        //             axialFans: inspectionSaleData?.methylBromideEquipment?.axialFans,
        //             gasMask: inspectionSaleData?.methylBromideEquipment?.gasMask,
        //             selfContainedApparatus:
        //                 inspectionSaleData?.methylBromideEquipment?.selfContainedApparatus,
        //             MBCanApplicator: inspectionSaleData?.methylBromideEquipment?.MBCanApplicator,
        //             sandSnakes: inspectionSaleData?.methylBromideEquipment?.sandSnakes,
        //             calculator: inspectionSaleData?.methylBromideEquipment?.calculator,
        //             measuringTape: inspectionSaleData?.methylBromideEquipment?.measuringTape,
        //             gasDistributionPipes: inspectionSaleData?.methylBromideEquipment?.gasDistributionPipes,
        //             gasSamplingTube: inspectionSaleData?.methylBromideEquipment?.gasSamplingTube,
        //             yTConnection: inspectionSaleData?.methylBromideEquipment?.yTConnection,
        //             adhesiveTape: inspectionSaleData?.methylBromideEquipment?.adhesiveTape,
        //             gasDetector: inspectionSaleData?.methylBromideEquipment?.gasDetector,
        //             pumpGasDetectors: inspectionSaleData?.methylBromideEquipment?.pumpGasDetectors,
        //             gloves: inspectionSaleData?.methylBromideEquipment?.gloves,
        //             Resuscitator: inspectionSaleData?.methylBromideEquipment?.Resuscitator,
        //             toolBox: inspectionSaleData?.methylBromideEquipment?.toolBox,
        //             firstAidBox: inspectionSaleData?.methylBromideEquipment?.firstAidBox,
        //             plasticRopes: inspectionSaleData?.methylBromideEquipment?.plasticRopes,
        //             fireExtinguishers: inspectionSaleData?.methylBromideEquipment?.fireExtinguishers,
        //             ProtectiveApron: inspectionSaleData?.methylBromideEquipment?.ProtectiveApron,
        //         },
        //     },
        // },
    });
    const { handleSubmit, reset } = form;

    useEffect(() => {
        if (!inspectionSaleData) return;

        reset({
            saleInspectionDetails: {
                aluminiumPhosphideEquipment: {
                    fumigationCovers: inspectionSaleData?.aluminiumPhosphideEquipment?.fumigationCovers,
                    sandSnakes: inspectionSaleData?.aluminiumPhosphideEquipment?.sandSnakes,
                    hygrometer: inspectionSaleData?.aluminiumPhosphideEquipment?.hygrometer,
                    toolBox: inspectionSaleData?.aluminiumPhosphideEquipment?.toolBox,
                    adhesiveTape: inspectionSaleData?.aluminiumPhosphideEquipment?.adhesiveTape,
                    metalProbeALPTablets:
                        inspectionSaleData?.aluminiumPhosphideEquipment?.metalProbeALPTablets,
                    gasMask: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMask,
                    canisterALP: inspectionSaleData?.aluminiumPhosphideEquipment?.canisterALP,
                    dustMasks: inspectionSaleData?.aluminiumPhosphideEquipment?.dustMasks,
                    portableOxgyenCylinder:
                        inspectionSaleData?.aluminiumPhosphideEquipment?.portableOxgyenCylinder,
                    firstAidBox: inspectionSaleData?.aluminiumPhosphideEquipment?.firstAidBox,
                    goggles: inspectionSaleData?.aluminiumPhosphideEquipment?.goggles,
                    gloves: inspectionSaleData?.aluminiumPhosphideEquipment?.gloves,
                    resusciator: inspectionSaleData?.aluminiumPhosphideEquipment?.resusciator,
                    gumBoats: inspectionSaleData?.aluminiumPhosphideEquipment?.gumBoats,
                    phosphineGas: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineGas,
                    dragerType: inspectionSaleData?.aluminiumPhosphideEquipment?.dragerType,
                    phosphineAlertnal: inspectionSaleData?.aluminiumPhosphideEquipment?.phosphineAlertnal,
                    fireExtinguishers: inspectionSaleData?.aluminiumPhosphideEquipment?.fireExtinguishers,
                    magnifier: inspectionSaleData?.aluminiumPhosphideEquipment?.magnifier,
                    specimenTubes: inspectionSaleData?.aluminiumPhosphideEquipment?.specimenTubes,
                    plasticSamplingBags:
                        inspectionSaleData?.aluminiumPhosphideEquipment?.plasticSamplingBags,
                    gasMonitor: inspectionSaleData?.aluminiumPhosphideEquipment?.gasMonitor,
                    computerAndInternet:
                        inspectionSaleData?.aluminiumPhosphideEquipment?.computerAndInternet,
                    digitalCameraPhotography:
                        inspectionSaleData?.aluminiumPhosphideEquipment?.digitalCameraPhotography,
                },

                methylBromideEquipment: {
                    fumigationCovers: inspectionSaleData?.methylBromideEquipment?.fumigationCovers,
                    gasLeakChecker: inspectionSaleData?.methylBromideEquipment?.gasLeakChecker,
                    halideLeakDetector: inspectionSaleData?.methylBromideEquipment?.halideLeakDetector,
                    vaporizerLPG: inspectionSaleData?.methylBromideEquipment?.vaporizerLPG,
                    gasMonitor: inspectionSaleData?.methylBromideEquipment?.gasMonitor,
                    stopWatch: inspectionSaleData?.methylBromideEquipment?.stopWatch,
                    thermometer: inspectionSaleData?.methylBromideEquipment?.thermometer,
                    axialFans: inspectionSaleData?.methylBromideEquipment?.axialFans,
                    gasMask: inspectionSaleData?.methylBromideEquipment?.gasMask,
                    selfContainedApparatus:
                        inspectionSaleData?.methylBromideEquipment?.selfContainedApparatus,
                    MBCanApplicator: inspectionSaleData?.methylBromideEquipment?.MBCanApplicator,
                    sandSnakes: inspectionSaleData?.methylBromideEquipment?.sandSnakes,
                    calculator: inspectionSaleData?.methylBromideEquipment?.calculator,
                    measuringTape: inspectionSaleData?.methylBromideEquipment?.measuringTape,
                    gasDistributionPipes: inspectionSaleData?.methylBromideEquipment?.gasDistributionPipes,
                    gasSamplingTube: inspectionSaleData?.methylBromideEquipment?.gasSamplingTube,
                    yTConnection: inspectionSaleData?.methylBromideEquipment?.yTConnection,
                    adhesiveTape: inspectionSaleData?.methylBromideEquipment?.adhesiveTape,
                    gasDetector: inspectionSaleData?.methylBromideEquipment?.gasDetector,
                    pumpGasDetectors: inspectionSaleData?.methylBromideEquipment?.pumpGasDetectors,
                    gloves: inspectionSaleData?.methylBromideEquipment?.gloves,
                    Resuscitator: inspectionSaleData?.methylBromideEquipment?.Resuscitator,
                    toolBox: inspectionSaleData?.methylBromideEquipment?.toolBox,
                    firstAidBox: inspectionSaleData?.methylBromideEquipment?.firstAidBox,
                    plasticRopes: inspectionSaleData?.methylBromideEquipment?.plasticRopes,
                    fireExtinguishers: inspectionSaleData?.methylBromideEquipment?.fireExtinguishers,
                    ProtectiveApron: inspectionSaleData?.methylBromideEquipment?.ProtectiveApron,
                },
            },
        });
    }, [reset, inspectionSaleData]);


    const handlePreviousStep = () => {
        onPrevious();
    };

    const onSubmit = (data: Partial<PesticidePcoInspectionReport>) => {
        onNext(data);
    };

    const onerror = (errors: any) => {
        console.log(errors, 'errors');
    };

    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onerror)}>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                            List of essential equipment for Aluminium Phosphide
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <AluminiumPhosphideEquipmentDetails control={form.control} namePrefix="saleInspectionDetails.aluminiumPhosphideEquipment" onSelect={(values) => setSelectedValues(values)} />
                    </div>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                            List of Essential Equipments and Accessories for undertaking MB fumigation
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <MethylBromideEquipmentDetails namePrefix="saleInspectionDetails.methylBromideEquipment" />
                    </div>
                    <div className="flex flex-row items-center justify-between">
                        <Button
                            type="button"
                            onClick={handlePreviousStep}
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Previous</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default PcoFumigationStepTwo;
