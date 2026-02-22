"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Text } from "@/components/ui/typography";
import { FormProvider, useForm } from "react-hook-form";
import { mobileNumberValidation } from "@/sharedvalidation/validation-schema";
import { z } from "zod";
import { OlmsFormInput } from "@/components/olmsInputField";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { signWithOtp, signWithOtpForStaff } from "@/actions/sign/signWithOtp";
import LicenseSubmissionConfirmation from "@/components/shared/models/licenseSucessModel";
import { useParams } from "next/navigation";
import { SeedsReportType } from "@/sharedinterfaces/seeds/reports/SeedsReportsData";
import StaffSubmissionModal from "./StaffSubmissionModal";
import { Document } from "@/sharedinterfaces/document/document.interface";

interface LicenseSubmissionProp {
  isOpen: boolean;
  onClose: () => void;
  mobileNumber?: string;
  applicationId?: string;
  accessToken?: string;
  isReports?: boolean;
  selectedType?: string;
  isResponsiblePersonVerification?: boolean;
  onOtpSubmit?: (otp: string) => void;
  filePath?: string;
  stopRoute?: boolean;
  document?: Document;
  remarks?: string;
  onSafeClose?: () => void;
}

const phoneNumberSchema = z.object({
  mobileNumber: mobileNumberValidation(),
});

const StaffConfirmOptModal: React.FC<LicenseSubmissionProp> = ({
  isOpen,
  onClose,
  mobileNumber,
  applicationId,
  accessToken,
  isReports = false,
  selectedType= '',
  isResponsiblePersonVerification = false,
  onOtpSubmit,
  filePath,
  stopRoute = false,
  document,
  remarks,
  onSafeClose,
}) => {
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [isDisabled, setIsDisabled] = useState(true);
  const intervalId = useRef<NodeJS.Timeout | null>(null);
  const handleApiError = useApiErrorHandler();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);

  const methods = useForm<z.infer<typeof phoneNumberSchema>>({
    resolver: zodResolver(phoneNumberSchema),
    mode: "all",
    shouldFocusError: true,
    defaultValues: {
      mobileNumber: mobileNumber || "",
    },
  });

  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const { handleSubmit, control, formState, reset, watch } = methods;

  const phoneNumber = watch('mobileNumber');

  useEffect(() => {
    reset({ mobileNumber: mobileNumber || "" });
  }, [mobileNumber, reset]);

  const requestOtp = async () => {
    try {
      setLoading(true);
      if (phoneNumber && applicationId && accessToken) {
        const isResponsible = isResponsiblePersonVerification ? true : false;
        const res = await signWithOtpForStaff(
          phoneNumber,
          applicationId,
          accessToken,
        );

        if (res === true) {
          setStep("otp");
          setIsDisabled(true);
          setTimer(60);
        }
      }
    } catch (error) {
      handleApiError(error);
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      if (phoneNumber && applicationId && accessToken) {
        let res;

          res = await signWithOtpForStaff(
            phoneNumber,
            applicationId,
            accessToken,
            otp,
            document,
            remarks,
            true,
          );
       

        if (res === true) {
          setIsPopupOpen(true);
        }
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleSubmitButtonClick = () => {
    if (isResponsiblePersonVerification && onOtpSubmit) {
      onOtpSubmit(otp);
    } else {
      console.log("otp", otp, selectedType);
      handleVerifyOtp();
    }
  };

  useEffect(() => {
    if (timer > 0) {
      intervalId.current = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setIsDisabled(false);
    }
    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
        intervalId.current = null;
      }
    };
  }, [timer]);

  const handleResendOtp = () => {
    if (!isDisabled) {
      setTimer(60);
      setIsDisabled(true);
      requestOtp();
    }
  };

  useEffect(() => {
    if (isOpen) {
      setStep("mobile");
      setOtp("");
      setTimer(60);
      setIsDisabled(true);
      setIsPopupOpen(false);
    }

    if (isReports === true) {
      requestOtp();
    }
  }, [isOpen]);

  return (
    <FormProvider {...methods}>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open && stopRoute == false) {
            setStep("mobile");
            setOtp("");
            setTimer(60);
            setIsDisabled(true);
            onClose();
          }
          if (stopRoute == true && onSafeClose) {
            onSafeClose();
          }
        }}
      >
        <DialogContent className="w-96">
          <DialogHeader>
            <DialogTitle className="text-center font-bold text-[22px] text-[#0B5F72]">
               Enter Confirmation OTP
            </DialogTitle>
            {step === "mobile" && (
              <Text className="text-[12px] text-[#2F4859] font-semibold text-center mt-4">
                We will send you a One-Time Password (OTP) to your registered phone number to sign the report. 
              </Text>
            )}
            {step === "otp" && (
              <Text className="text-[13px] text-[#2F4859] font-semibold text-center mt-5">
                You will receive an OTP via SMS to ({phoneNumber}).
              </Text>
            )}
          </DialogHeader>
          <div className="flex justify-center items-start h-40">
            {step === "mobile" ? (
              <form className="w-full max-w-md space-y-6">
                <OlmsFormInput
                  control={control}
                  name="mobileNumber"
                  label="Mobile Number"
                  placeholder="Enter Aadhar-linked mobile number"
                  type="tel"
                  disable={mobileNumber ? true : false}
                  maxLength={10}
                />
                <Button
                  onClick={handleSubmit(requestOtp)}
                  type="button"
                  disabled={!formState.isValid}
                  loading={loading === true}
                  className="w-full h-[40px] text-white rounded-md focus:outline-none bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
                >
                  Get OTP
                </Button>
              </form>
            ) : (
              <div className="flex flex-col space-y-4 items-center w-full max-w-xs">
                <InputOTP
                  maxLength={6}
                  pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                  value={otp}
                  onChange={(value) => {
                    if (/^\d*$/.test(value)) {
                      setOtp(value);
                    }
                  }}
                >
                  <InputOTPGroup className="flex justify-center gap-4 w-full">
                    {[...Array(6)].map((_, index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="w-10 h-10 border border-[#4BBA5C] rounded-sm"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                <Button
                  type="button"
                  className="w-full h-[40px] text-white py-2 px-4 rounded-md bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
                  onClick={handleSubmitButtonClick}
                  disabled={otp.length !== 6}
                >
                  Submit
                </Button>
                <StaffSubmissionModal
                  isOpen={isPopupOpen} 
                  onClose={() => {
                    setIsPopupOpen(false)
                    if (stopRoute === true) {
                      onClose();
                    }
                  }}
                  applicationId={applicationId ?? ""}
                  filePath={filePath}
                  stopRoute={stopRoute}
                />
                <div className="flex justify-between w-full text-gray-700">
                  <span className="text-sm font-medium text-[#FE6347]">
                    {`00:${timer < 10 ? `0${timer}` : timer}`}
                  </span>
                  <Text
                    className={`font-bold underline cursor-pointer ${
                      isDisabled
                        ? "text-[#A7A7A7] cursor-not-allowed"
                        : "text-black-500"
                    }`}
                    onClick={handleResendOtp}
                  >
                    Resend the OTP
                  </Text>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export default StaffConfirmOptModal;
