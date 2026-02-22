import React, { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PesticidesManufacturingAmendmentFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Text } from "@/components/ui/typography";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { CibrcDetails } from "@/sharedinterfaces/pesticides/cibrcDeatils.interface";
import { Button } from "@/components/ui/button";
import { useLoading } from "@/hooks/use-loading";
import { SubCategory } from "@/sharedutilities/enum/type";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { Application } from "@/sharedinterfaces/application/Application.interface";
import { updateApplication } from "@/actions/application/application";

export const ManufacuringContent = ({ formData, application, id }: { formData: PesticidesManufacturingAmendmentFormDataType, application: Application, id?: string }) => {

    const [initialFormData, setFormData] = useState(formData);
    const [pesticide, setPesticide] = useState<CibrcDetails | null>(null);

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const handleCheckboxChange = (index: number, checked: boolean) => {
        setFormData((prev) => ({
            ...prev,
            cibrcDetails: prev.cibrcDetails.map((detail, i) =>
                i === index ? { ...detail, isStaffRejectedProduct: checked } : detail
            ),
        }));
    };

    const formatValidityDate = (validity: string | Date | undefined): string => {
        if (!validity) return "N/A"; // Handle null or undefined
        if (validity instanceof Date) return new Date(validity).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
        if (typeof validity === "string") {
            const date = new Date(validity);
            return date instanceof Date ? date.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            }) : "Invalid date";
        }
        return "Invalid date"; // Fallback for other types
    };

    const handleSave = async () => {
        try {
            showLoading();
            if (!id) return;
            const updatedFormData: Partial<Application> = {
                ...application,
                formData: {
                    ...application.formData,
                    ...initialFormData,
                },
            };
            await updateApplication(id, JSON.parse(JSON.stringify(updatedFormData)));
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    return (
        <div className="w-[100%] flex flex-row mt-4 justify-between">
            <div className="w-[60%] rounded-lg bg-white p-3 border border-[#EAEAEA]">
                <Accordion type="single" collapsible className="rounded-lg border border-[#C1C1C1] pl-3 pr-3">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>
                            <Text className="text-md font-semibold text-[#0B5F72]">CIBRC Details</Text>
                        </AccordionTrigger>
                        <AccordionContent>
                            {initialFormData.cibrcDetails.map((cibrcDetail, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "flex flex-row items-center justify-between p-1",
                                        pesticide && pesticide.name === cibrcDetail.name ? "bg-[#0B5F72] text-white" : "cursor-pointer hover:bg-gray-100"
                                    )}
                                    onClick={() => setPesticide(cibrcDetail)}
                                >
                                    <div>
                                        <Text>{cibrcDetail.name}</Text>
                                    </div>
                                    <div className="items-center flex flex-row gap-2 mr-2">
                                        {cibrcDetail.isStaffRejectedProduct && <Text className="text-sm">Delete</Text>}
                                        <Checkbox
                                            className={cn('data-[state=checked]:bg-red-400 data-[state=checked]:ring-[#0B5F72]')}
                                            checked={cibrcDetail.isStaffRejectedProduct || false}
                                            onCheckedChange={(checked: boolean) => handleCheckboxChange(index, checked)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                <div className="flex flex-row items-center justify-start">
                    <Button
                        type="button"
                        className="w-40 h-10 bg-olms-linear-gradient mt-7 text-white text-md py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                        style={{
                            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                        }}
                        onClick={handleSave}
                    >
                        <span className="flex-grow text-center">Save</span>
                    </Button>
                </div>
            </div>
            {pesticide && (
                <div className="w-[38%] rounded-lg bg-white p-3 border border-[#EAEAEA]">
                    <Text className="text-xl font-semibold text-[#0B5F72]">{pesticide.name}</Text>

                    <div className="mt-4">
                        <Text className="text-sm text-[#0B5F72]">CIB & RC Registration No</Text>
                        <Text className="text-sm font-semibold text-[#0B5F72]">{pesticide.registrationNo}</Text>
                    </div>
                    <div className="mt-4">
                        <Text className="text-sm text-[#0B5F72]">Validity till</Text>
                        <Text className="text-sm font-semibold text-[#0B5F72]">{formatValidityDate(pesticide.validity)}</Text>
                    </div>
                </div>
            )}
        </div>
    );
};
