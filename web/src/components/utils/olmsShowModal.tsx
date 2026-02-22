"use client";
import React from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";

interface OlmsShowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  base64url: string | null;
}

export default function OlmsShowModal({
  open,
  onOpenChange,
  base64url,
}: OlmsShowModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 
                   max-w-3xl w-full max-h-[90vh] 
                   px-6 py-8 sm:px-12 sm:py-10 bg-white shadow-lg rounded-lg"
      >
        <button
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700 focus:outline-none"
          onClick={() => onOpenChange(false)}
          aria-label="Close preview"
        >
          <X />
        </button>

        {base64url ? (
          <iframe
            src={`${base64url}#toolbar=0&navpanes=0&statusbar=0`}
            className="w-full h-[75vh] sm:h-[80vh]"
            title="Application PDF"
          />
        ) : (
          <p className="text-center">Loading PDF...</p>
        )}

        <DialogTitle></DialogTitle>
      </DialogContent>
    </Dialog>
  );
}
