import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { InspectionRadioComponent } from '@/components/InspectionRadioComponent';

interface TechnicalEquipPlantProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
}

export function TechnicalEquipPlantComponent<T extends FieldValues>({ control, name }: TechnicalEquipPlantProps<T>) {
    return (
        <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>
                        <Text className="text-md font-semibold text-[#0B5F72]">
                            Technical plant
                        </Text>
                    </AccordionTrigger>
                    <AccordionContent>
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.controlConsole` as Path<T>} title='Control console' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.feedTankForRawMaterial` as Path<T>} title='Feed tank for raw material' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.reactors` as Path<T>} title='Reactors' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.distillationTowers` as Path<T>} title='Distillation towers' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.evaporators` as Path<T>} title='Evaporators' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.condenserBoilerPlantSystem` as Path<T>} title='Condenser / heat exchanger / boiler/ extinguisher plant / chilling system / steam plant' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.crystallizer` as Path<T>} title='Crystallizer' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.centrifuge` as Path<T>} title='Centrifuge' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.drier` as Path<T>} title='Drier' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.phaseSeparator` as Path<T>} title='Phase separator' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.extractor` as Path<T>} title='Extractor' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.storageTank` as Path<T>} title='Storage tank' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.processWaterTank` as Path<T>} title='Process water tank' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.pipelinesWithColourCode` as Path<T>} title='Pipelines with conventional colour code' />
                        <InspectionRadioComponent control={control} name={`${name}.technicalPlant.gasPlant` as Path<T>} title='Gas plant' />
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
