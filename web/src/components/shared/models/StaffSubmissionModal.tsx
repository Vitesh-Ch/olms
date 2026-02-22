"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";

interface LicenseSubmissionProp {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  filePath?: string;
  stopRoute?: boolean;
}

const StaffSubmissionModal: React.FC<LicenseSubmissionProp> = ({
  isOpen,
  onClose,
  applicationId,
  filePath,
  stopRoute,
}) => {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        handleClose();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);
 
  const handleClose = () => {
    onClose();
    if (stopRoute === true) {
      return
    }
    router.push(filePath ? `/${filePath}` : "/staff/dashboard");
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="p-4 sm:p-6 md:p-8 bg-white border border-[#008F83] rounded-md max-w-xs sm:max-w-sm md:max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="mt-4 sm:mt-6 text-center font-semibold text-xl sm:text-2xl md:text-3xl leading-tight text-[#0B5F72]">
            Submitted successfully!
          </DialogTitle>
          <div className="flex justify-center items-center h-32 sm:h-40 md:h-48 mt-4 sm:mt-6">
            <Image
              src="/api/image?name=applicationSubmitted.png"
              width={128}
              height={128}
              sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, 192px"
              alt="Approved"
              className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-lg object-contain"
              priority
            />
          </div>
          {/* {referenceId && (
            <div className="text-center mt-4 sm:mt-6">
              <Text className="w-full text-sm sm:text-base text-[#0B5F72] font-bold">
                Your application ID: <span className="text-[#FE6347]">{referenceId}</span>
              </Text>
            </div>
          )} */}
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export default StaffSubmissionModal;