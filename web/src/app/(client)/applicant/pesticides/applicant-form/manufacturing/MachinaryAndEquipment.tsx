
import React from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsYesOrNoField } from "@/components/olmsYesOrNoField";
import { Text } from "@/components/ui/typography";
import { OlmsNestedMultiselect, NestedItem } from "@/components/OLMSNestedMultiSelectDropDown";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { machineryEquipmentFields } from "../../fieldNames";
import { MachineryEquip } from "@/sharedinterfaces/pesticides/options.interface";
import { Options } from "@/sharedinterfaces/pesticides/options.interface";

const equipmentDetails: NestedItem[] = [
  {
    label: "Solid",
    value: "solid",
    children: [
      { value: "dp", label: "DP" },
      { value: "wg", label: "WG" },
      { value: "sp", label: "SP" },
    ],
  },
  {
    label: "Liquid",
    value: "liquid",
    children: [
      { value: "ec", label: "EC" },
      { value: "ew", label: "EW" },
      { value: "sl", label: "SL" },
      { value: "sc", label: "SC" },
    ],
  },
  {
    label: "WG",
    value: "wg",
    children: [
      { value: "wgg", label: "WG/G" },
      { value: "wgr", label: "WG/R" },
    ],
  },
];


export function MachinaryAndEquipment({ namePrefix }: { namePrefix: string }) {
  const { control, watch } = useFormContext();

  console.log('nameprefix', namePrefix);

  return (
    <div className="mt-8">
      <div className="rounded-lg border border-[#2F4859] bg-white">
        {/* Main Accordion - Only one level */}
        <Accordion type="single" collapsible defaultValue="machinery-equipment">
          <AccordionItem value="machinery-equipment">
            <AccordionTrigger className="px-6 py-5 hover:no-underline">
              <Text className="text-xl font-bold text-[#0B5F72]">
                Minimum Infrastructure with Respect to Machinery & Equipment
              </Text>
            </AccordionTrigger>

            <AccordionContent className="px-6 pb-8 pt-4">
              <div className="space-y-8">
                {machineryEquipmentFields.map((field) => {
                  const isSimpleEquipment = field.key === "wMachine" || field.key === "platformBalance";

                  // For simple equipment: always show fields (no "isRequired" gate)
                  // For complex equipment: only show if isRequired === true
                  const shouldShowDetails = isSimpleEquipment || watch(`${namePrefix}.${field.key}.isRequired`);

                  // For complex equipment only
                  const isRequired = !isSimpleEquipment && watch(`${namePrefix}.${field.key}.isRequired`);

                  const selectedData = watch(`${namePrefix}.${field.key}`) as Partial<MachineryEquip> | undefined;

                  return (
                    <div
                      key={field.key}
                      className="rounded-xl border border-[#C1C1C1] bg-gradient-to-b from-[#FAFAFA] to-white p-6 shadow-sm"
                    >
                      <h3 className="mb-6 text-lg font-bold text-[#0B5F72]">{field.title}</h3>

                      {/* Only show "Is Required?" for NON-simple equipment */}
                      {!isSimpleEquipment && (
                        <div className="mb-8 rounded-lg bg-blue-50 p-3">
                          <div className="grid grid-cols-12 items-center gap-6">
                            <Text className="col-span-5 font-semibold text-gray-800">
                              Is this equipment required in your unit?
                              <span className="ml-1 text-red-600">*</span>
                            </Text>
                            <div className="col-span-7">
                              <OlmsYesOrNoField
                                control={control}
                                name={`${namePrefix}.${field.key}.isRequired`}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Show main content: always for simple, conditionally for complex */}
                      {shouldShowDetails && (
                        <div className="space-y-8">
                          {isSimpleEquipment ? (
                            /* Simple: Weighing Machine & Platform Balance */
                            <div className="space-y-6">
                              <div className="grid grid-cols-12 items-center gap-6">
                                <Text className="col-span-5 font-medium text-gray-700">
                                  Availability <span className="ml-1 text-red-600">*</span>
                                </Text>
                                <div className="col-span-7">
                                  <OlmsYesOrNoField
                                    control={control}
                                    name={`${namePrefix}.${field.key}.isAvailable`}
                                  />
                                </div>
                              </div>

                              {watch(`${namePrefix}.${field.key}.isAvailable`) && (
                                <div className="grid grid-cols-12 items-center gap-6">
                                  <Text className="col-span-5 font-medium text-gray-700">
                                    Number of Units <span className="ml-1 text-red-600">*</span>
                                  </Text>
                                  <div className="col-span-4">
                                    <OlmsFormInput
                                      control={control}
                                      name={`${namePrefix}.${field.key}.count`}
                                      placeholder="e.g. 3"
                                      type="number"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Complex: All other machinery with formulation types */
                            <>
                              <div>
                                <Text className="mb-3 font-semibold text-gray-800">
                                  Select formulation types this equipment is used for
                                  <span className="ml-1 text-red-600">*</span>
                                </Text>
                                <OlmsNestedMultiselect
                                  control={control}
                                  name={`${namePrefix}.${field.key}`}
                                  items={equipmentDetails}
                                  placeholder="Choose Solid, Liquid, WG..."
                                />
                              </div>

                              {selectedData && Object.entries(selectedData).length > 1 && (
                                <div className="space-y-10 border-l-4 border-[#0B5F72] pl-7">
                                  {(["solid", "liquid", "wg"] as const).map((category) => {
                                    const categoryData = selectedData[category];
                                    if (!categoryData || typeof categoryData !== "object") return null;

                                    const categoryLabel =
                                      category === "solid" ? "Solid" :
                                        category === "liquid" ? "Liquid" : "WG";

                                    return (
                                      <div key={category}>
                                        <Text className="mb-5 text-lg font-bold text-[#0B5F72]">
                                          {categoryLabel}
                                        </Text>

                                        <div className="space-y-6">
                                          {Object.entries(categoryData).map(([code, option]) => {
                                            if (!option || typeof option !== "object") return null;

                                            const label =
                                              equipmentDetails
                                                .find((g) => g.value === category)
                                                ?.children?.find((c) => c.value === code)?.label ||
                                              code.toUpperCase();

                                            const { isAvailable } = option as Options;

                                            return (
                                              <div
                                                key={code}
                                                className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-all"
                                              >
                                                <Text className="mb-4 text-base font-semibold text-gray-800">
                                                  {label}
                                                </Text>

                                                <div className="mb-5 grid grid-cols-12 items-center gap-6">
                                                  <Text className="col-span-5 font-medium text-gray-700">
                                                    Availability
                                                  </Text>
                                                  <div className="col-span-7">
                                                    <OlmsYesOrNoField
                                                      control={control}
                                                      name={`${namePrefix}.${field.key}.${category}.${code}.isAvailable`}
                                                    />
                                                  </div>
                                                </div>

                                                {isAvailable && (
                                                  <div className="grid grid-cols-12 items-center gap-6">
                                                    <Text className="col-span-5 font-medium text-gray-700">
                                                      Number of Units
                                                    </Text>
                                                    <div className="col-span-4">
                                                      <OlmsFormInput
                                                        control={control}
                                                        name={`${namePrefix}.${field.key}.${category}.${code}.count`}
                                                        placeholder="e.g. 3"
                                                        type="number"
                                                      />
                                                    </div>
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {/* Only show "Not Required" message for complex equipment */}
                      {!isSimpleEquipment && isRequired === false && (
                        <div className="rounded-lg bg-gray-100 p-4">
                          <Text className="text-sm italic text-gray-600">
                            This equipment is marked as <strong>not required</strong> in your unit.
                          </Text>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
