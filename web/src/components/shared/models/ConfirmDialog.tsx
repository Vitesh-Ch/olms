import React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title = "Confirm Action",
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
}) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white rounded-2xl shadow-lg p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#0B5F72] font-bold text-xl text-center w-full">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription />
        </AlertDialogHeader>

        <p className="text-center text-gray-700 font-medium mt-2">{message}</p>

        <AlertDialogFooter className="flex justify-between">
          <AlertDialogCancel
            className="text-white px-4 py-2 rounded-lg"
            style={{
              background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
            }}
            onClick={onCancel}
          >
            {cancelText}
          </AlertDialogCancel>

          <AlertDialogAction
            className="border border-red-500 text-red-500 px-4 py-2 rounded-lg"
            onClick={onConfirm}
          >
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};