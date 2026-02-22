import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { InspectionRadioComponent } from '@/components/InspectionRadioComponent';

interface FormulationEquipPlantProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
}

export function FormulationEquipPlantComponent<T extends FieldValues>({ control, name }: FormulationEquipPlantProps<T>) {
    return (
        <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>
                        <Text className="text-md font-semibold text-[#0B5F72]">
                            Formulation plant
                        </Text>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                                Feeding channel / Chute
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.feedingChannelChute.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.feedingChannelChute.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.feedingChannelChute.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Jaw Crusher
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.jawCrusher.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.jawCrusher.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.jawCrusher.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Raw material feed tank
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.rawMaterialFeedTank.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.rawMaterialFeedTank.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.rawMaterialFeedTank.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Pulveriser
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.pulveriser.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.pulveriser.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.pulveriser.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Blender
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.blender.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.blender.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.blender.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Siever
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.siever.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.siever.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.siever.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Bag Filter
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.bagFilter.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.bagFilter.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.bagFilter.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Homogenizer
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.homogenizer.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.homogenizer.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.homogenizer.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Ball mill
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.ballMill.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.ballMill.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.ballMill.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Weighing machine
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.weighingMachine.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.weighingMachine.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.weighingMachine.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Platform balance
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.platformBalance.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.platformBalance.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.platformBalance.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Vessel with stirrer
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.vesselWithStirrer.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.vesselWithStirrer.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.vesselWithStirrer.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Drier
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.drier.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.drier.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.drier.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Cooling machine
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.coolingMachine.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.coolingMachine.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.coolingMachine.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Sprayer
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.sprayer.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.sprayer.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.sprayer.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Water tank for liquid
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.waterTankForLiquid.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.waterTankForLiquid.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.waterTankForLiquid.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                        <div className='p-4 bg-[#F5F5F5] mb-4'>
                            <Text className="text-md font-semibold text-[#000000]">
                            Filter
                            </Text>
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.filter.solid` as Path<T>} title='Solid, DP, WG, SP, etc' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.filter.wgOrG` as Path<T>} title='WG/G' trueLabel='R' falseLabel='NR' />
                            <InspectionRadioComponent control={control} name={`${name}.formulationPlant.filter.liquid` as Path<T>} title='Liquid (EC, EW, SL)' trueLabel='R' falseLabel='NR' />
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
