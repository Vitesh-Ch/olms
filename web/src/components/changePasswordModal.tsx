import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { OlmsFormInput } from "@/components/olmsInputField";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    useForm,
    FormProvider,
} from "react-hook-form";
import { Button } from '@/components/ui/button';
import { passwordSchema } from "@/shared/validation/schemas";
import { changePassword } from "@/actions/password/password";
import { useSession } from "next-auth/react";
import { useApiSuccessHandler } from "./utils/error-handles";
import { useApiErrorHandler } from '@/components/utils/error-handles';

type PasswordFormData = z.infer<typeof passwordSchema>;

interface ChangePasswordModalProps {
    open: boolean;
    onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
    open,
    onClose,
}) => {
    const { data: session } = useSession();
    const showSuccessToast = useApiSuccessHandler();
     const handleApiError = useApiErrorHandler();
    const userId = session?.user?.id ?? "";
    const accessToken = session?.accessToken ?? "";
    const form = useForm<PasswordFormData>({
        resolver: zodResolver(passwordSchema),
        mode: 'all',
    });

    const { control, reset } = form;

    const onSubmit = async (data: PasswordFormData) => {
        try {
            await changePassword(userId, data.oldPassword, data.newPassword, accessToken);
            showSuccessToast("Password changed successfully");
            reset();
            onClose();
        } catch (error: any) {
           handleApiError(error);
        }
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-center">Change Password</DialogTitle>
                </DialogHeader>
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <OlmsFormInput
                            control={control}
                            name="oldPassword"
                            label="Old Password"
                            placeholder="Enter old password"
                            type="password"
                            autocomplete="off"
                        />

                        <OlmsFormInput
                            control={control}
                            name="newPassword"
                            label="New Password"
                            placeholder="Enter new password"
                            type="password"
                            autocomplete="off"
                        />

                        <OlmsFormInput
                            control={control}
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Re-enter new password"
                            type="password"
                            autocomplete="off"
                        />

                        <Button
                            type="submit"
                            className="w-full h-12 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Sumbit</span>
                        </Button>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};

export default ChangePasswordModal;
