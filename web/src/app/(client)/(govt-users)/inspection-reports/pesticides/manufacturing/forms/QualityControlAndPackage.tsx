import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { InspectionRadioComponent } from '@/components/InspectionRadioComponent';

interface QualityControlAndPackageProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    qualityControlName: Path<T>;
    packageName: Path<T>;
}

export function QualityControlAndPackageComponent<T extends FieldValues>({ control, qualityControlName, packageName }: QualityControlAndPackageProps<T>) {
    return (
        <>
            <Text className="text-md font-semibold text-[#000000]">Equipment for quality control laboratory</Text>
            <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">
                                Technical & Formulation plant
                            </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.analyticalWeighingBalance` as Path<T>} title='Analytical weighing balance' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.hotAirOven` as Path<T>} title='Hot air over' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.refrigerator` as Path<T>} title='Refrigerator' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.pHmeter` as Path<T>} title='pH meter' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.spectroPhotometerOrColourimeter` as Path<T>} title='Spectro photometer / Colourimeter' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.glc` as Path<T>} title='GLC depending on the products analytical process as in the specification' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.hplc` as Path<T>} title='HPLC depending on the products analytical process as in the specification' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.standardGlasswareChemicalRequirements` as Path<T>} title='Standard glassware, chemical and general requirements for laboratory' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.pesticideRepository` as Path<T>} title='Pesticide Repository' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.specificationOrBISStandard` as Path<T>} title='Specification / BIS standard of the product to be manufactured / formulated' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.sieveShaker` as Path<T>} title='Sieve shaker' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.fumeHood` as Path<T>} title='Fume Hood' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.distilledWaterStill` as Path<T>} title='Distilled water still' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.flashPointApparatus` as Path<T>} title='Flash point apparatus' />
                            <InspectionRadioComponent control={control} name={`${qualityControlName}.meltingPointApparatus` as Path<T>} title='Melting point apparaturs' />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>

            <Text className="text-md font-semibold text-[#000000]">Packaging plant and equipment</Text>
            <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">
                                Technical & Formulation plant
                            </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            <InspectionRadioComponent control={control} name={`${packageName}.packagingMachinery` as Path<T>} title='Packaging machinery' />
                            <InspectionRadioComponent control={control} name={`${packageName}.fillingMachineAutomaticOrSemiAutomatic` as Path<T>} title='Filling machine (automatic / semi automatic)' />
                            <InspectionRadioComponent control={control} name={`${packageName}.weighingMachine` as Path<T>} title='Weighing machine' />
                            <InspectionRadioComponent control={control} name={`${packageName}.baggingMachine` as Path<T>} title='Bagging machine' />
                            <InspectionRadioComponent control={control} name={`${packageName}.sealingMachine` as Path<T>} title='Sealing machine' />
                            <InspectionRadioComponent control={control} name={`${packageName}.labellingEquipment` as Path<T>} title='Labelling equipment' />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </>
    );
}
