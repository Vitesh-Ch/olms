import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { InspectionRadioComponent } from '@/components/InspectionRadioComponent';

interface MinimumInfrastructureProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    infrastructureName: Path<T>;
    equipName: Path<T>;
    packagingName: Path<T>;
}

export function MinimumInfrastructure<T extends FieldValues>({ control, infrastructureName, equipName, packagingName }: MinimumInfrastructureProps<T>) {
    return (
        <>
            <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">
                                Minimum infrastructure with respect to machinery & equipment
                            </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.feedingChannelChute` as Path<T>} title='Feeding channel / Chute' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.jawCrusher` as Path<T>} title='Jaw Crusher' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.rawMaterialFeedTank` as Path<T>} title='Raw material feed tank' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.pulveriser` as Path<T>} title='Pulveriser' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.blender` as Path<T>} title='Blender' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.siever` as Path<T>} title='Siever' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.bagFilter` as Path<T>} title='Bag Filter' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.homogenizer` as Path<T>} title='Homogenizer' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.ballMill` as Path<T>} title='Ball mill' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.weighingMachine` as Path<T>} title='Weighing machine' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.platformBalance` as Path<T>} title='Platform balance' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.vesselWithStirrer` as Path<T>} title='Vessel with stirrer' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.drier` as Path<T>} title='Drier' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.coolingMachine` as Path<T>} title='Cooling machine' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.sprayer` as Path<T>} title='Sprayer' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.waterTankForLiquid` as Path<T>} title='Water tank for liquid' />
                            <InspectionRadioComponent control={control} name={`${infrastructureName}.filter` as Path<T>} title='Filter' />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>

            <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">
                                Equipment for quality control laboratory
                            </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            <InspectionRadioComponent control={control} name={`${equipName}.weighingBalance` as Path<T>} title='Analytical weighing balance' />
                            <InspectionRadioComponent control={control} name={`${equipName}.oven` as Path<T>} title='Hot air oven' />
                            <InspectionRadioComponent control={control} name={`${equipName}.refrigerator` as Path<T>} title='Refrigerator' />
                            <InspectionRadioComponent control={control} name={`${equipName}.phMeter` as Path<T>} title='pH meter' />
                            <InspectionRadioComponent control={control} name={`${equipName}.spcMeter` as Path<T>} title='Spectro photometer / Colourimeter' />
                            <InspectionRadioComponent control={control} name={`${equipName}.ghAnalyzer` as Path<T>} title='GLC / HPLC depending on the products analytical process as in the specification' />
                            <InspectionRadioComponent control={control} name={`${equipName}.hlpcAnalyzer` as Path<T>} title='HPLC depending on the products analytical process as in the specification' />
                            <InspectionRadioComponent control={control} name={`${equipName}.labSGCR` as Path<T>} title='Standard glassware, chemical and general requirements for laboratory' />
                            <InspectionRadioComponent control={control} name={`${equipName}.pestiRepo` as Path<T>} title='Pesticide Repository' />
                            <InspectionRadioComponent control={control} name={`${equipName}.bismForm` as Path<T>} title='Specification / BIS standard of the product to be manufactured / formulated' />
                            <InspectionRadioComponent control={control} name={`${equipName}.sieveshaker` as Path<T>} title='Sieve shaker' />
                            <InspectionRadioComponent control={control} name={`${equipName}.fumeHood` as Path<T>} title='Fume Hood' />
                            <InspectionRadioComponent control={control} name={`${equipName}.distilPure` as Path<T>} title='Distilled water still' />
                            <InspectionRadioComponent control={control} name={`${equipName}.fpApparatus` as Path<T>} title='Flash point apparatus' />
                            <InspectionRadioComponent control={control} name={`${equipName}.mpApparatus` as Path<T>} title='Melting Point Apparatus' />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>

            <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">
                                Packaging plant and equipment
                            </Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            <InspectionRadioComponent control={control} name={`${packagingName}.pMachinery` as Path<T>} title='Packaging machinery' />
                            <InspectionRadioComponent control={control} name={`${packagingName}.fMachine` as Path<T>} title='Filling machine (Automatic / Semi Automatic)' />
                            <InspectionRadioComponent control={control} name={`${packagingName}.wMachine` as Path<T>} title='Weighing machine' />
                            <InspectionRadioComponent control={control} name={`${packagingName}.bMachine` as Path<T>} title='Bagging machine' />
                            <InspectionRadioComponent control={control} name={`${packagingName}.sMachine` as Path<T>} title='Sealing machine' />
                            <InspectionRadioComponent control={control} name={`${packagingName}.lEquipment` as Path<T>} title='Labeling equipment' />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </>
    );
}
