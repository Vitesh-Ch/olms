import React from "react";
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
import Image from "next/image";

interface LegacySuccessModalProps {
  isOpen: boolean;
  dialogMessage: string;
  licenseNumber?: string;
  onContinue: () => void;
  onClose: () => void;
  text: string;
}

const LegacySuccessModal: React.FC<LegacySuccessModalProps> = ({ isOpen, text, onContinue,  onClose, dialogMessage , licenseNumber }) => {
  const [loading, setLoading] = React.useState(false);

  const handleContinue = () => {
    setLoading(true);
    if (onContinue) {
      onContinue();
    }
  };
  return (
    <Dialog open={isOpen}  onOpenChange={onClose}>
      <DialogContent className="w-96">
        <DialogHeader>
          <DialogTitle className="h-[33px] mt-4 text-center font-semibold text-[24px] leading-[24px] text-[#0B5F72] opacity-100 ">
            {dialogMessage}
          </DialogTitle>
          <div className="flex justify-center mt-4">
            <Image
              src="/api/image?name=approved.png"
              alt="Success"
              width={80}
              height={80}
              className="object-contain"
            />
          </div>
          <DialogDescription className="h-[40px] mb-4 mt-4 text-center font-medium text-[16px] text-[#000000] opacity-100">
            {text}: { licenseNumber }
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="justify-center items-center">
          <Button
            onClick={handleContinue}
            loading={loading}
            className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
            style={{
              background:
                "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
              opacity: 1,
            }}
          >
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LegacySuccessModal;
