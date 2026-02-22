import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { InspectionRadioComponent } from '@/components/InspectionRadioComponent';

interface ManPowerProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
}

export function ManPowerComponent<T extends FieldValues>({ control, name }: ManPowerProps<T>) {
    return (
        <div className="w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>
                        <Text className="text-md font-semibold text-[#0B5F72]">
                            The minimum infrastructure with respect to manpower shall be as under
                        </Text>
                    </AccordionTrigger>
                    <AccordionContent>
                        <Text className="text-md font-semibold text-[#000000]">
                            Production Manager
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.productionManager.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.productionManager.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Supervisor
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.supervisor.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.supervisor.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Instrument and process control personnel
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.instrumentAndProcessControl.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.instrumentAndProcessControl.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Maintenance Personnel (Plant and utilities)
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.maintenance.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.maintenance.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Store Keeper (Raw material and finished products)
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.storeKeeper.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.storeKeeper.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Quality Control Chemist
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.qualityControlChemist.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.qualityControlChemist.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                        <Text className="text-md font-semibold text-[#000000]">
                            Security personnel
                        </Text>
                        <InspectionRadioComponent control={control} name={`${name}.securityPersonnel.technicalPlant` as Path<T>} title='For Technical plant' trueLabel='R' falseLabel='NR' />
                        <InspectionRadioComponent control={control} name={`${name}.securityPersonnel.formulationPlant` as Path<T>} title='For formulation plant' trueLabel='R' falseLabel='NR' />
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
