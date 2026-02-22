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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { DropdownMenuSearch } from "@/components/ui/dropdownmenu-search";
import { useForm, FormProvider } from "react-hook-form";
import Image from "next/image";
import { useSession } from "next-auth/react";

interface CustomDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const LegacySeedsTypeSelector: React.FC<CustomDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const [selectedOption, setSelectedOption] = useState<string | undefined>("");
  const methods = useForm();
  const [selectedValue, setSelectedValue] = useState<string | number>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const roles = [
    { value: "notified", label: "Notified" },
    { value: "nonNotofied", label: "Non-notified" },
    { value: "both", label: "Both" },
  ];
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async () => {
    if (selectedOption === "state" && !selectedValue) {
      setErrorMessage("Please select an option before proceeding.");
      return;
    }
    setLoading(true);
    setErrorMessage("");

    if (selectedOption === "district") {
      redirect(`/legacy-data/legacy-seeds/legacy-seeds-district`);
    }
    if (selectedOption === "state") {
      if (selectedValue === "notified") {
        redirect(
          `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-notified`
        );
      } else if (selectedValue === "nonNotofied") {
        redirect(
          `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-non-notified`
        );
      } else {
        redirect(
          `/legacy-data/legacy-seeds/legacy-seeds-state/legacy-seeds-state-both`
        );
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedValue("");
      setErrorMessage("");
      setLoading(false);
      methods.reset();
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <div className="flex justify-center">
            <Image
              src={`/api/image?name=seedsLogo.png`}
              alt={"none"}
              width={75}
              height={75}
            />
          </div>

          <DialogTitle className="h-[33px] my-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
            Choose the Seed Legacy License Type
          </DialogTitle>
          <DialogDescription className="h-[60px] text-center font-medium text-[14px] text-[#000000] opacity-100">
            Seamlessly enter Seed Legacy data License wise to ensure continuity
            in upcoming AP-OLMS Portal
          </DialogDescription>
        </DialogHeader>

        <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
          <div className="flex justify-center gap-10 mb-4">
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

            <div
              onClick={() => setSelectedOption("state")}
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
          </div>
        </RadioGroup>

        {selectedOption === "state" && (
          <div className="mb-4 pl-12 pr-12">
            <FormProvider {...methods}>
              <DropdownMenuSearch
                name="typeOfTheApplicant"
                label="Type of the application"
                items={roles}
                onChange={(value) => {
                  setSelectedValue(value);
                  setErrorMessage("");
                }}
              />
            </FormProvider>
            {errorMessage && (
              <p className="mt-2 text-sm text-red-500">{errorMessage}</p>
            )}
          </div>
        )}

        <DialogFooter className="items-center justify-center">
          <Button
            onClick={handleSubmit}
            className="w-[252px] h-[50px]  text-white rounded-[5px] shadow-md hover:opacity-90"
            style={{
              background:
                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
              opacity: 1,
            }}
            loading={loading}
          >
            Click here!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LegacySeedsTypeSelector;
