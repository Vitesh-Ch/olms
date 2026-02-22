"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm, FormProvider } from "react-hook-form";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { z } from "zod";
import { nameValidation } from "@/sharedvalidation/validation-schema";
import { zodResolver } from "@hookform/resolvers/zod";

interface CustomDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onProceed: (selectedType: string) => void; // Add onProceed prop
}

const licenseSchema = z.object({
  licenseType: nameValidation("licenseType"),
});

const LegacyTypeSelector: React.FC<CustomDialogProps> = ({
  isOpen,
  onClose,
  onProceed, // Receive onProceed prop
}) => {
  const methods = useForm({
    resolver: zodResolver(licenseSchema),
  });
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const dropDownItems = [
    { value: "Seeds", label: "Seeds" },
    { value: "Fertilisers", label: "Fertilisers" },
    { value: "Pesticides", label: "Pesticides" },
  ];

  const handleSubmit = async () => {
    const licenseType = methods.getValues("licenseType");
    if (!licenseType) {
      setErrorMessage("Please select a license type before proceeding.");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    console.log("Selected License Type:", licenseType);
    onProceed(licenseType); // Pass selected type to parent
    onClose(); // Close current modal
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      methods.reset();
      setErrorMessage("");
    }
  }, [isOpen]);

  return (
    <FormProvider {...methods}>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="min-h-[300px]">
          <DialogHeader>
            <DialogTitle className="text-center font-semibold text-[24px] text-[#0B5F72]">
              Choose the License Type
            </DialogTitle>
          </DialogHeader>
          <div>
            <OlmsDropdownField
              control={methods.control}
              name="licenseType"
              label="License Type"
              items={dropDownItems}
            />
            {errorMessage && (
              <p className="text-red-500 text-sm mt-2">{errorMessage}</p>
            )}
          </div>
          <DialogFooter className="justify-center">
            <Button
              onClick={handleSubmit}
              className="w-[252px] h-[50px] text-white rounded-[5px] bg-gradient-to-r from-[#4BBA5C] to-[#008F83] hover:opacity-90"
              loading={loading}
            >
              Proceed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export default LegacyTypeSelector;
