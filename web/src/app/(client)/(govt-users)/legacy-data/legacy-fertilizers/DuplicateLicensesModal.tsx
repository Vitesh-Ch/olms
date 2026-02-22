import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type DuplicateLicense = {
  licenseNumber: string;
};

type DuplicatesMap = {
  [oldLicenseNumber: string]: DuplicateLicense[];
};

interface DuplicateLicensesModalProps {
  isOpen: boolean;
  onClose: () => void;
  duplicateLicenses: DuplicatesMap;
}

const DuplicateLicensesModal: React.FC<DuplicateLicensesModalProps> = ({
  isOpen,
  onClose,
  duplicateLicenses,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="h-[33px] mt-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
            Duplicate Licenses
          </DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          {Object.entries(duplicateLicenses).map(
            ([oldLicenseNumber, licenses]) => (
              <Card key={oldLicenseNumber}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    Old License: {oldLicenseNumber}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {licenses.map((license, index) => (
                      <li
                        key={license.licenseNumber}
                        className="flex justify-start items-center gap-x-2 text-sm"
                      >
                        <span className="font-medium">
                          Duplicate {index + 1}:
                        </span>
                        <span>{license.licenseNumber}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          )}
        </div>
        <DialogFooter className="justify-center items-center">
          <Button
            onClick={onClose}
            className="bg-[#0B5F72] text-white hover:bg-[#0B5F72] hover:opacity-80 justify-center items-center"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DuplicateLicensesModal;
