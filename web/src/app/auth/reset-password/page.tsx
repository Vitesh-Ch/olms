'use client';

import React from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { OlmsFormInput } from "@/components/olmsInputField";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useShowErrorToast, useShowSuccessToast } from "@/components/shared/toasts";
import { passwordValidation } from "@/sharedvalidation/validation-schema";
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { resetPassword } from "@/actions/password/password";

const resetPasswordSchema = z
  .object({
    password: passwordValidation(),
    confirmPassword: passwordValidation(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get("username");
  const loginRole = searchParams.get("loginRole");
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const { showErrorToast } = useShowErrorToast();
  const { showSuccessToast } = useShowSuccessToast();
  const methods = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "all",
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const { handleSubmit, control, formState } = methods;

  const onSubmit = async (data: { password: string; confirmPassword: string }) => {
    if (!username) {
      showErrorToast("Username is missing");
      return;
    }
    try {
      showLoading();
      if (loginRole !== Role.ADMIN && loginRole !== Role.STAFF) {
        showErrorToast("Invalid login role");
        return;
      }
      await resetPassword(username, data.password, loginRole as Role);
      showSuccessToast("Password reset successfully");
      router.push("/auth/login");
    } catch (error) {
      handleApiError(error);
    } finally {
      hideLoading();
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="w-full max-w-md">
        <Heading className="text-2xl lg:text-3xl font-bold text-[#2F4859] mb-4 mt-14 text-center">
          Reset Password
        </Heading>
        <Text className="text-center mb-6">
          Enter your new password for {username}
        </Text>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <OlmsFormInput
            control={control}
            name="password"
            label="New Password"
            placeholder="Enter new password"
            type="password"
            autocomplete="off"
          />
          <OlmsFormInput
            control={control}
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm new password"
            type="password"
            autocomplete="off"
          />
          <Button
            type="submit"
            disabled={!formState.isValid}
            className={`w-full h-[40px] text-white rounded-md focus:outline-none ${formState.isValid
              ? "bg-gradient-to-r from-[#4BBA5C] to-[#008F83]"
              : "bg-[#B0BEC5]"
              }`}
          >
            Reset Password
          </Button>
          <Text
            className="text-sm underline cursor-pointer text-center"
            onClick={() => router.push("/auth/login")}
          >
            Back to Login
          </Text>
        </form>
      </div>
    </FormProvider>
  );
}