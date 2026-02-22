import { useToast } from "@/hooks/use-toast";

export function useShowErrorToast() {
  const { toast } = useToast();
  
  const showErrorToast = (errorMessage: string) => {
    toast({
      variant: "destructive",
      title: "Oops! Something went wrong.",
      description: errorMessage,
    });
  };

  return { showErrorToast };
}

export function useShowSuccessToast() {
  const { toast } = useToast();

  const showSuccessToast = (message: string) => {
    toast({
      variant: "success",
      title: "Success!",
      description: message,
    });
  };

  return { showSuccessToast };
}

export function useShowMessageToast() {
  const { toast } = useToast();

  const showMessageToast = (message: string) => {
    toast({
      variant: "destructive",
      title: "Required",
      description: message,
    });
  };

  return { showMessageToast };
}