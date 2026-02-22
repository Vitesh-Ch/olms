"use client";

import React, { useEffect, useState } from "react";
import { redirect } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenuSearch } from "@/components/ui/dropdownmenu-search";
import { useForm, FormProvider } from "react-hook-form";
import Image from "next/image";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/typography";

interface CustomDialogProps {
  isOpen: boolean;
  onContinue: () => void;
  onClose: () => void;
}

interface FormData {
  typeOfTheApplicant: string;
  marketingOption?: string;
  manufacturingOption?: string;
  pco?: string;
}

const LegacyPesticidesTypeSelector: React.FC<CustomDialogProps> = ({
  isOpen,
  onContinue,
  onClose,
}) => {
  const methods = useForm<FormData>({
    defaultValues: {
      typeOfTheApplicant: "",
      marketingOption: "",
      manufacturingOption: "",
      pco: "",
    },
  });
  const { handleSubmit, setValue, watch, reset } = methods;
  const [loading, setLoading] = useState(false);
  const [dropdownError, setDropdownError] = useState("");
  const [radioError, setRadioError] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | undefined>();

  const selectedType = watch("typeOfTheApplicant");

  const roles = [
    { value: "manufacturing", label: "Manufacturing" },
    { value: "marketing", label: "Marketing" },
    {
      value: "pco",
      label: "Commercial PCO - Fumigation",
    },
    {
      value: "bioPesticides",
      label: "Bio - Pesticides",
    },
  ];

  const districtRoles = [
    { value: "pesticide-retail", label: "Insecticide License" },
    {
      value: "pesticide-household",
      label: "Commercial Pest Control Operations - Non Fumigation",
    },
  ];

  const marketingOptions = [
    { value: "own-products-ap", label: "Own Products within the AP" },
    { value: "own-products-other", label: "Own Products in other than AP" },
    { value: "own-and-comarketing", label: "Own & Co-Marketing Products" },
    {
      value: "own-products-marketing-by-others",
      label: "Own Products & Other Marketers",
    },
  ];

  const manufacturingOptions = [
    { value: "formulations", label: "Manufacturing Pesticide Formulations" },
    { value: "technicals", label: "Manufactuirng Pesticide Technicals" },
    {
      value: "formulations-and-technicals",
      label: "Both Formulations & Technicals",
    },
    { value: "leave-license", label: "Leave License" },
  ];

  const onSubmit = async (data: FormData) => {
    setDropdownError("");
    setRadioError("");
    if (!data.typeOfTheApplicant) {
      setDropdownError("Please select a license type.");
      return;
    }
    if (data.typeOfTheApplicant === "marketing" && !data.marketingOption) {
      setRadioError("Please select a marketing option.");
      return;
    }
    if (
      data.typeOfTheApplicant === "manufacturing" &&
      !data.manufacturingOption
    ) {
      setRadioError("Please select a manufacturing option.");
      return;
    }

    setLoading(true);

    const selectedType = data.typeOfTheApplicant;

    if (selectedType === "marketing") {
      redirect(
        `/legacy-data/legacy-pesticides?selectedType=${selectedType}&marketingOption=${data.marketingOption}`
      );
    } else if (selectedType === "manufacturing") {
      redirect(
        `/legacy-data/legacy-pesticides?selectedType=${selectedType}&manufacturingOption=${data.manufacturingOption}`
      );
    } else {
      redirect(`/legacy-data/legacy-pesticides?selectedType=${selectedType}`);
    }
  };

  useEffect(() => {
    if (isOpen) {
      reset({ typeOfTheApplicant: "", marketingOption: "" });
      setDropdownError("");
      setRadioError("");
      setLoading(false);
    }
  }, [isOpen, reset]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[100vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <Image
              src={`/api/image?name=pesticides_logo.svg`}
              alt="none"
              width={55}
              height={55}
            />
          </div>
          <DialogTitle className="h-[33px] text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
            Choose the Pesticide License Type
          </DialogTitle>
        </DialogHeader>
        <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
          <div className="flex justify-center gap-10 mb-4">
            <div
              onClick={() => {
                setSelectedOption("state");
                reset({
                  typeOfTheApplicant: "",
                  marketingOption: "",
                  manufacturingOption: "",
                });
              }}
              className="flex h-[50px] w-40 cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100"
            >
              <RadioGroupItem
                value="state"
                id="state"
                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
              />
              <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                State
              </Text>
            </div>
            <div
              onClick={() => setSelectedOption("district")}
              className="flex h-[50px] gap-6 items-center w-40 justify-center border border-[#008F83] hover:bg-green-100 rounded-[5px] cursor-pointer"
            >
              <RadioGroupItem
                value="district"
                id="district"
                className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
              />
              <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                District
              </Text>
            </div>
          </div>
        </RadioGroup>

        <div className="mb-4 px-12">
          <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
              {selectedOption === "state" && (
                <DropdownMenuSearch
                  name="typeOfTheApplicant"
                  label="Type of the application"
                  items={roles}
                  onChange={(value) => {
                    setValue("typeOfTheApplicant", value);
                    setDropdownError("");
                    setRadioError("");
                  }}
                />
              )}

              {selectedOption === "district" && (
                <DropdownMenuSearch
                  name="typeOfTheApplicant"
                  label="Type of the application"
                  items={districtRoles}
                  onChange={(value) => {
                    setValue("typeOfTheApplicant", value);
                    setDropdownError("");
                    setRadioError("");
                  }}
                />
              )}
              {dropdownError && (
                <p className="mt-2 text-sm text-red-500">{dropdownError}</p>
              )}

              {selectedOption === "state" && selectedType === "marketing" && (
                <div className="mt-4">
                  <Label className="text-sm font-medium">
                    Select Marketing Option
                  </Label>
                  <RadioGroup
                    name="marketingOption"
                    onValueChange={(value) => {
                      setValue("marketingOption", value);
                      setRadioError("");
                    }}
                    className="mt-2"
                  >
                    {marketingOptions.map((option) => (
                      <label
                        key={option.value}
                        className="flex p-4 w-full cursor-pointer items-center justify-start gap-6 rounded-[5px] border border-[#008F83] hover:bg-green-100"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={option.value}
                          className="cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                        />
                        <Label
                          className="cursor-pointer"
                          htmlFor={option.value}
                        >
                          {option.label}
                        </Label>
                      </label>
                    ))}
                  </RadioGroup>

                  {radioError && (
                    <p className="mt-2 text-sm text-red-500">{radioError}</p>
                  )}
                </div>
              )}
              {selectedOption === "state" &&
                selectedType === "manufacturing" && (
                  <div className="mt-4">
                    <Label className="text-sm font-medium">
                      Select Manufacturing Option
                    </Label>
                    <RadioGroup
                      name="manufacturingOption"
                      onValueChange={(value) => {
                        setValue("manufacturingOption", value);
                        setRadioError("");
                      }}
                      className="mt-2"
                    >
                      {manufacturingOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex p-4 w-full cursor-pointer items-center justify-start gap-6 rounded-[5px] border border-[#008F83] hover:bg-green-100"
                        >
                          <RadioGroupItem
                            value={option.value}
                            id={option.value}
                            className="cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                          />
                          <Label
                            className="cursor-pointer"
                            htmlFor={option.value}
                          >
                            {option.label}
                          </Label>
                        </label>
                      ))}
                    </RadioGroup>

                    {radioError && (
                      <p className="mt-2 text-sm text-red-500">{radioError}</p>
                    )}
                  </div>
                )}
            </form>
          </FormProvider>
        </div>

        <DialogFooter className="items-center justify-center">
          <Button
            onClick={handleSubmit(onSubmit)}
            className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
            style={{
              background:
                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
              opacity: 1,
            }}
            disabled={loading}
            loading={loading}
          >
            Apply Now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LegacyPesticidesTypeSelector;
