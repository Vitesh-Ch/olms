import React from "react";
import { redirect, useRouter } from "next/navigation";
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
import { useSession } from "next-auth/react";
import { Text } from "@/components/ui/typography";

interface CustomDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isDialogMessage: boolean;
  callbackUrl?: string; // Add callbackUrl prop
  loginRole?: string;
}

const CustomDialog: React.FC<CustomDialogProps> = ({ isOpen, onClose, isDialogMessage, callbackUrl, loginRole }) => {
  const [loading, setLoading] = React.useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  const lastLogin = session?.lastLoginTime;
  // Format lastLogin date to a readable string
  const formattedLastLogin = lastLogin
    ? new Date(lastLogin).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    })
    : "N/A";
  localStorage.setItem("last-login-date", formattedLastLogin)
  const handleContinue = () => {
    setLoading(true);
    if(loginRole === 'staff'){
      router.push('/staff/dashboard');
      return;
    } else if( loginRole === 'admin') {  
      router.push('/admin/dashboard');
      return;
    } else {
      router.push(callbackUrl ?? "");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-96">
        <DialogHeader>
          <DialogTitle className="h-[33px] mt-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
            {isDialogMessage ? "Login successfully" : "Registered successfully"}
          </DialogTitle>
          <div className="flex justify-center mt-4">
            <Image
              src="/api/image?name=grassflowerlogo.png"
              alt="Success"
              width={80}
              height={80}
              className="object-contain"
            />
          </div>
          <DialogDescription className="h-[40px] mb-4 mt-4 text-center font-medium text-[16px] text-[#000000] opacity-100">
            {isDialogMessage ? 'Successfully logged-In' : 'Congratulations, your account has been successfully created'}
          </DialogDescription>
            {lastLogin && (
              <div className=" text-center font-medium text-[16px] text-[#000000] opacity-100">
                Last Login: {formattedLastLogin}
              </div>
            )}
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
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CustomDialog;
