"use client";

import React, { useEffect, useState, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import OtpScreen from "@/components/shared/otp-screen";
import { useRouter, useSearchParams } from "next/navigation";
import { OlmsFormInput } from "@/components/olmsInputField";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import {
  mobileNumberValidation,
  passwordValidation,
} from "@/sharedvalidation/validation-schema";
import { useLoading } from "@/hooks/use-loading";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import Dialog from "@/app/auth/success-modal";
import { signIn } from "next-auth/react";
import { useShowErrorToast } from "@/components/shared/toasts";
import { checkStaffAndSendOtp } from "@/actions/staff/login";
import { checkApplicantAndSendOtp } from "@/actions/applicant/login";
import ReCAPTCHA from "react-google-recaptcha";
import { captchaVerification } from "@/actions/captcha/captchaVerification";
import { checkUserByUsernameAndSendOtp } from "@/actions/password/password";

const phoneNumberSchema = z.object({
  mobileNumber: mobileNumberValidation(),
  recaptcha: z.string().min(1, "Please complete the reCAPTCHA"),
});

const adminSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: passwordValidation(),
  recaptcha: z.string().min(1, "Please complete the reCAPTCHA"),
});

const forgotPasswordSchema = z.object({
  username: z.string().min(1, "Username is required"),
  recaptcha: z.string().min(1, "Please complete the reCAPTCHA"),
});

export default function Login() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [forgotPassword, setForgotPassword] = useState(false);
  const handleApiError = useApiErrorHandler();
  const [dialogMessage, setDialogMessage] = useState(false);
  const { showLoading, hideLoading } = useLoading();
  const [showLoginTypeDropdown, setShowLoginTypeDropdown] = useState(false);
  const [loginRole, setLoginRole] = useState<Role>(Role.APPLICANT);
  const [selectedRole, setSelectedRole] = useState<"admin" | "staff" | null>("staff");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [staffLoginWithUsername, setStaffLoginWithUsername] = useState(false);
  const { showErrorToast } = useShowErrorToast();
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [loading, setLoading] = useState(false);


  const methods = useForm<any>({
    resolver: zodResolver(
      forgotPassword
        ? forgotPasswordSchema
        : loginRole === "admin"
          ? adminSchema
          : loginRole === "staff" && staffLoginWithUsername
            ? adminSchema
            : phoneNumberSchema
    ),
    mode: "all",
    shouldFocusError: true,
    defaultValues: {
      mobileNumber: "",
      username: "",
      password: "",
      loginRole: Role.STAFF,
      recaptcha: "",
    },
  });

  const { handleSubmit, control, formState, reset, setValue } = methods;

  const requestOtpOrLogin = async (data: any) => {
    try {
      showLoading();
      setLoading(true);
      const recaptchaToken = data.recaptcha;
      setRecaptchaToken(recaptchaToken);
      if (!recaptchaToken) {
        showErrorToast("Please complete the reCAPTCHA");
        return;
      }

      if (forgotPassword) {
        const admin = await checkUserByUsernameAndSendOtp(data.username, recaptchaToken);
        setPhoneNumber(admin.mobileNumber || "");
        setShowOtpScreen(true);
        setDialogMessage(true);
        setLoading(true);
      } else if (loginRole === "admin") {
        const result = await signIn("admin-credentials", {
          redirect: false,
          username: data.username,
          password: data.password,
          recaptchaToken: recaptchaToken,
          // modifiedCallbackUrl, // Pass callbackUrl to signIn
        });
        if (result?.error) {
          showErrorToast(result.error);
        } else {
          setIsModalOpen(true);
          setDialogMessage(true);
          // localStorage.removeItem("callbackUrl"); // Clean up
          // Redirect to callbackUrl after successful login
          // router.push(modifiedCallbackUrl);
        }
      } else if (loginRole === "staff") {
        if (staffLoginWithUsername) {
          const result = await signIn("staff-username-credentials", {
            redirect: false,
            username: data.username,
            password: data.password,
            recaptchaToken: recaptchaToken,
            // modifiedCallbackUrl, // Pass callbackUrl to signIn
          });
          if (result?.error) {
            showErrorToast(result.error);
          } else {
            setIsModalOpen(true);
            setDialogMessage(true);
            // localStorage.removeItem("callbackUrl"); // Clean up
            // Redirect to callbackUrl after successful login
            // router.push(modifiedCallbackUrl);
          }
        } else {
          setPhoneNumber(data.mobileNumber);
          await checkStaffAndSendOtp(data.mobileNumber, recaptchaToken);
          setDialogMessage(true);
          setShowOtpScreen(true);
          setLoading(true);
        }
      } else {
        setPhoneNumber(data.mobileNumber);
        await checkApplicantAndSendOtp(data.mobileNumber, recaptchaToken);
        setShowOtpScreen(true);
        setDialogMessage(true);
        setLoading(true);
      }
    } catch (error) {
      handleApiError(error);
      recaptchaRef.current?.reset();
      setValue('recaptcha', '', { shouldValidate: true });
    } finally {
      hideLoading();
      setLoading(false);
    }
  };

  const handleGoBack = () => {
    setShowOtpScreen(false);
    setForgotPassword(false);
    reset({ username: "", mobileNumber: "", password: "", loginRole, recaptcha: "" });
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  const handleBackToApplicant = () => {
    setLoginRole(Role.APPLICANT);
    setSelectedRole(null);
    setShowLoginTypeDropdown(false);
    setStaffLoginWithUsername(false);
    setForgotPassword(false);
    reset({ mobileNumber: "", username: "", password: "", loginRole: Role.APPLICANT, recaptcha: "" });
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  const handleBackToLogin = () => {
    setForgotPassword(false);
    reset({ username: "", mobileNumber: "", password: "", loginRole, recaptcha: "" });
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  useEffect(() => {
    localStorage.removeItem("lastActivityTime");
  }, []);

  const renderFields = () => {
    if (forgotPassword) {
      return (
        <OlmsFormInput
          control={control}
          name="username"
          label="Username"
          placeholder={`Enter ${loginRole === Role.ADMIN ? "admin" : "staff"} username`}
          type="text"
        />
      );
    } else if (loginRole === "admin") {
      return (
        <>
          <OlmsFormInput
            control={control}
            name="username"
            label="Username"
            placeholder="Enter admin username"
            type="text"
            autocomplete="off"
          />
          <OlmsFormInput
            control={control}
            name="password"
            label="Password"
            placeholder="Enter password"
            type="password"
            autocomplete="off"
          />
          <Text className="text-sm mt-2 text-red-500">
            <span
              className="font-bold underline cursor-pointer"
              onClick={() => {
                setForgotPassword(true);
                reset({ username: "", password: "", loginRole, recaptcha: "" });
              }}
            >
              Forgot Password?
            </span>
          </Text>
        </>
      );
    } else if (loginRole === "staff") {
      if (staffLoginWithUsername) {
        return (
          <>
            <OlmsFormInput
              control={control}
              name="username"
              label="Username"
              placeholder="Enter staff username"
              type="text"
              autocomplete="off"
            />
            <OlmsFormInput
              control={control}
              name="password"
              label="Password"
              placeholder="Enter password"
              type="password"
              autocomplete="off"
            />
            <Text className="text-sm mt-2 text-red-500">
              <span
                className="font-bold underline cursor-pointer"
                onClick={() => {
                  setForgotPassword(true);
                  reset({ username: "", password: "", loginRole, recaptcha: "" });
                }}
              >
                Forgot Password?
              </span>
            </Text>
          </>
        );
      } else {
        return (
          <OlmsFormInput
            control={control}
            name="mobileNumber"
            label="Mobile Number"
            placeholder="Enter departmental mobile number"
            type="tel"
            maxLength={10}
          />
        );
      }
    } else if (loginRole === "applicant" && !showLoginTypeDropdown) {
      return (
        <OlmsFormInput
          control={control}
          name="mobileNumber"
          label="Mobile Number"
          placeholder="Enter Aadhar-linked mobile number"
          type="tel"
          maxLength={10}
        />
      );
    }
    return null;
  };

  const Roles = [
    { label: "Admin", value: Role.ADMIN },
    { label: "Staff", value: Role.STAFF },
  ];

  const handleCaptchaVerify = async (token?: string) => {
    setValue("recaptcha", token || "", { shouldValidate: true });
  };

  return (
    <FormProvider {...methods}>
      <div>
        {showOtpScreen && (loginRole !== "admin" || forgotPassword) ? (
          <OtpScreen
            phoneNumber={phoneNumber}
            onGoBack={handleGoBack}
            isLogin={true}
            dialogMessage={dialogMessage}
            loginRole={loginRole}
            isForgotPassword={forgotPassword}
            username={methods.getValues("username")}
            recaptchaToken={recaptchaToken}
          />
        ) : (
          <>
            <Heading className="text-2xl lg:text-3xl font-bold text-[#2F4859] mb-4 mt-10 text-center z-10">
              {forgotPassword
                ? `Forgot Password - ${loginRole === Role.ADMIN ? "Admin" : "Staff"}`
                : loginRole === "staff"
                  ? "Staff Login"
                  : loginRole === "admin"
                    ? "Admin Login"
                    : showLoginTypeDropdown
                      ? "Login"
                      : "Your License Login"}
            </Heading>

            <form
              className="w-full max-w-md space-y-6 z-10 relative"
              onSubmit={handleSubmit(requestOtpOrLogin)}
            >
              {showLoginTypeDropdown && !forgotPassword && (
                <div>
                  <OlmsDropdownField
                    control={control}
                    name={"loginRole"}
                    label="Login Role"
                    items={Roles}
                    placeholder="Select Login Role"
                    onChange={(e) => {
                      const selected = e.target.value as Role.ADMIN | Role.STAFF;
                      setLoginRole(selected);
                      setSelectedRole(selected);
                      setStaffLoginWithUsername(false);
                      setForgotPassword(false);
                      reset({
                        mobileNumber: "",
                        username: "",
                        password: "",
                        loginRole: selected,
                        recaptcha: "",
                      });
                    }}
                  />
                </div>
              )}

              {renderFields()}

              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                onChange={(token) => handleCaptchaVerify(token || "")}
              />

              {loginRole === "applicant" && !showLoginTypeDropdown && (
                <Text className="text-sm">
                  Don’t have an account?{" "}
                  <span
                    className="font-bold underline cursor-pointer"
                    onClick={() => router.push("/auth/register")}
                  >
                    Register
                  </span>
                </Text>
              )}

              {showLoginTypeDropdown && !forgotPassword && (
                <>
                  <Text className="text-sm">
                    <span
                      className="font-bold underline cursor-pointer"
                      onClick={handleBackToApplicant}
                    >
                      Back to applicant login!
                    </span>
                  </Text>

                  {loginRole === "staff" && (
                    <Text className="text-sm mt-2">
                      <span
                        className="font-bold underline cursor-pointer"
                        onClick={() => {
                          setStaffLoginWithUsername((prev) => !prev);
                          setForgotPassword(false);
                          reset({
                            mobileNumber: "",
                            username: "",
                            password: "",
                            loginRole,
                            recaptcha: "",
                          });
                        }}
                      >
                        {staffLoginWithUsername
                          ? "Login with Mobile Number?"
                          : "Login with Username?"}
                      </span>
                    </Text>
                  )}
                </>
              )}

              {!showLoginTypeDropdown && !forgotPassword && (
                <Text
                  className="text-sm underline cursor-pointer"
                  onClick={() => {
                    setShowLoginTypeDropdown(true);
                    setValue('loginRole', Role.STAFF);
                    setLoginRole(Role.STAFF);
                    if (recaptchaRef.current) {
                      recaptchaRef.current.reset();
                    }
                  }}
                >
                  Login as Staff or Admin?
                </Text>
              )}

              <Button
                type="submit"
                disabled={!formState.isValid}
                loading={loading}
                className={`w-full h-[40px] text-white rounded-md focus:outline-none ${formState.isValid
                  ? "bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
                  : "bg-[#B0BEC5]"
                  }`}
              >
                {forgotPassword
                  ? "Send OTP"
                  : loginRole === "admin" || (loginRole === "staff" && staffLoginWithUsername)
                    ? "Login"
                    : showLoginTypeDropdown
                      ? "Login"
                      : "Get OTP"}
              </Button>

              {forgotPassword && (
                <Button
                  type="button"
                  onClick={handleBackToLogin}
                  className="w-full h-[40px] text-[#2F4859] bg-transparent border border-[#2F4859] rounded-md focus:outline-none mt-4"
                >
                  Back to Login
                </Button>
              )}

              <Text className="text-sm text-center mt-4">
                Need help?{" "}
                <a
                  href="https://drive.google.com/drive/folders/1ITb3gi-jJG1_0UKRk2zDV0ZiZpLX5Nv2?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline cursor-pointer text-[#008F83]"
                >
                  Watch Tutorial Videos
                </a>
              </Text>
            </form>
          </>
        )}
      </div>
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isDialogMessage={dialogMessage}
        loginRole={loginRole}
      />
    </FormProvider>
  );
}