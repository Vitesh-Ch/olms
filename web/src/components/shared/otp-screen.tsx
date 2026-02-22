'use client';

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { signIn } from "next-auth/react";
import { checkApplicantAndSendOtp } from "@/actions/applicant/login";
import { Heading, Text } from "@/components/ui/typography";
import { useShowErrorToast } from "../shared/toasts";
import Dialog from "@/app/auth/success-modal";
import { useLoading } from "@/hooks/use-loading";
import { useRouter } from "next/navigation";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { verifyUserForResetPassword } from "@/actions/password/password";
import { decryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import { authenticateUser } from "@/actions/aadhaar/actions";
import { createApplicantAfterVerification, registerApplicant } from "@/actions/applicant/register";
import { Applicant } from "@/sharedinterfaces/applicant/Applicant.interface";
import ReCAPTCHA from 'react-google-recaptcha';

interface OTPScreenProps {
  phoneNumber?: string;
  onGoBack: () => void;
  dialogMessage?: boolean;
  loginRole?: Role;
  isLogin?: boolean;
  isForgotPassword?: boolean;
  username?: string;
  callbackUrl?: string;
  recaptchaToken?: string;
  txn?: string;
  aadhaarNumber?: string;
  applicantData?: Applicant;
}

const OTPScreen: React.FC<OTPScreenProps> = ({
  loginRole,
  phoneNumber,
  onGoBack,
  dialogMessage = false,
  isForgotPassword = false,
  username,
  isLogin,
  recaptchaToken,
  callbackUrl = "/applicant/home",
  txn,
  aadhaarNumber,
  applicantData,
}) => {
  const [otp, setOtp] = useState("");
  const { showErrorToast } = useShowErrorToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showRecaptcha, setShowRecaptcha] = useState(false);
  const [timer, setTimer] = useState(600);
  const [isDisabled, setIsDisabled] = useState(true);
  const [newRecaptcha, setRecaptchaToken] = useState(recaptchaToken ?? "");
  const intervalId = useRef<NodeJS.Timeout | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const { showLoading, hideLoading } = useLoading();
  const router = useRouter();
  const [txnNumber, setTxn] = useState<string>(txn ?? "");

  const requestOtp = async (isResend: boolean = false, recaptcha?: string) => {
    try {
      setOtp("");
      showLoading();

      if (intervalId.current) {
        clearInterval(intervalId.current);
        intervalId.current = null;
      }
      if (isLogin) {
        await checkApplicantAndSendOtp(phoneNumber ?? "", recaptchaToken ?? "", isResend);
      } else {
        if (!recaptchaToken && isResend) {
          throw new Error("reCAPTCHA verification required");
        }
        const response = await registerApplicant(applicantData as Applicant, recaptcha ?? "");
        if (response.status === 'otp_pending') {
          setTxn(response.txn);
        }
      }
      setIsDisabled(true);
      setTimer(600);
      setShowRecaptcha(false);
    } catch (error) {
      setIsDisabled(false);
      setOtp("");
      setTimer(0);
      showErrorToast(error instanceof Error ? error.message : "There was a problem with the API!");
    } finally {
      hideLoading();
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
      }
      setRecaptchaToken('');
    }
  };

  const handleOtpChange = (value: string) => {
    setOtp(value);
  };

  const verifyUser = async () => {
    try {
      showLoading();
      if (isForgotPassword && (loginRole === Role.ADMIN || loginRole === Role.STAFF)) {
        await verifyUserForResetPassword(phoneNumber ?? "", otp);
        if (username) {
          router.push(`/auth/reset-password?username=${encodeURIComponent(username)}&loginRole=${loginRole}`);
        }
      } else {
        let response;
        if (loginRole === Role.STAFF) {
          response = await signIn("staff-credentials", {
            phoneNumber,
            otp,
            redirect: false,
            callbackUrl, // Pass callbackUrl to signIn
          });
        } else {
          if (!isLogin) {
            const aadhaarNo: string = decryptAadhaar(aadhaarNumber ?? '') ?? '';
            const isOtpVerified = await authenticateUser(aadhaarNo, otp ?? '', txnNumber ?? '');

            if (!isOtpVerified || isOtpVerified.ret !== 'y') {
              throw new Error('Invalid or expired OTP');
            }
          }
          if (applicantData) {
            const createResponse = await createApplicantAfterVerification(applicantData);
            if (createResponse.status !== 'success') {
              throw new Error('Applicant creation failed');
            }
          }
          const isLoginStr = isLogin ? 'true' : 'false';
          response = await signIn("credentials", {
            phoneNumber,
            otp,
            redirect: false,
            callbackUrl,
            isLoginStr
          });
        }

        if (response?.error) {
          showErrorToast(response.error);
          setOtp("");
        } else {
          setIsModalOpen(true);
        }
      }
    } catch (error) {
      showErrorToast("Failed to verify OTP.");
      setOtp("");
      // setTimer(0);
    } finally {
      hideLoading();
    }
  };

  const handleResendOtp = () => {
    if (!isDisabled) {
      if (!isLogin) {
        setShowRecaptcha(true);
      } else {
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        requestOtp(true);
        setTimer(600);
        setIsDisabled(true);
      }
    }
  };

  const handleRecaptchaChange = (token: string | null) => {
    if (token) {
      setRecaptchaToken(token);
      requestOtp(true, token);
      setTimer(600);
      setIsDisabled(true);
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
      if (intervalId.current) clearInterval(intervalId.current);
    };
  }, [timer]);

  const otpSlotClasses =
    "w-10 h-10 bg-white border border-[#4BBA5C] rounded-sm opacity-100";
  const buttonClasses =
    "w-full h-[40px] text-white py-2 px-4 rounded-md hover:opacity-90 focus:outline-none";

  return (
    <div>
      <Heading size="lg" className="text-[#2F4859] my-6 text-center z-10">
        Enter OTP
      </Heading>
      <Text size="md" className="text-[#2F4859] mb-4 text-center max-w-md z-10">
        Sending OTP to ({phoneNumber}).{" "}
        <span
          className="font-bold underline cursor-pointer text-[#48B85C]"
          onClick={() => onGoBack()}
        >
          Wrong number?
        </span>
      </Text>
      <form
        className="w-full max-w-md space-y-6 z-10 relative"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="flex flex-col space-y-4 justify-center items-center">
          <InputOTP
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
            value={otp}
            onChange={handleOtpChange}
          >
            <InputOTPGroup className="flex sm:gap-[10px] md:gap-[40px]">
              {[...Array(6)].map((_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className={otpSlotClasses}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          onClick={verifyUser}
          className={buttonClasses}
          style={{
            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
            backgroundRepeat: "no-repeat",
            backgroundAttachment: "padding-box",
          }}
          disabled={!isDisabled}
        >
          Verify
        </Button>

        <div className="relative flex justify-between items-center w-full text-gray-700">
          <span className="text-sm font-medium text-[#FE6347]">
            {`${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`}
          </span>


          <div className="flex flex-col items-end space-y-2">
            {!isLogin && showRecaptcha && (
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                onChange={handleRecaptchaChange}
              />
            )}
            <Text
              className={`font-bold underline cursor-pointer ${isDisabled ? "text-[#A7A7A7] cursor-not-allowed" : "text-black-500"}`}
              onClick={handleResendOtp}
            >
              Resend the OTP
            </Text>
          </div>
        </div>
      </form>
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDialogMessage={dialogMessage}
        callbackUrl={callbackUrl}
      />
    </div>
  );
};

export default OTPScreen;