import { useShowErrorToast } from "../shared/toasts";
import { useShowSuccessToast } from "../shared/toasts";

export const useApiErrorHandler = () => {
  const { showErrorToast } = useShowErrorToast();

  return (error: unknown) => {
    const err = error as { response?: { data?: { error?: string } } };

    const errorMessage =
      error instanceof Error
        ? error.message
        : err.response?.data?.error ?? error;

    showErrorToast(errorMessage as string);
  };
};

export const useApiSuccessHandler = () => {
  const { showSuccessToast } = useShowSuccessToast();

  return (response: unknown) => {
    let successMessage: string;

    if (typeof response === 'string') {
      successMessage = response;
    } else {
      const res = response as { data?: { message?: string } };
      successMessage = res.data?.message ?? "Successfully done!";
    }

    showSuccessToast(successMessage);
  };
};