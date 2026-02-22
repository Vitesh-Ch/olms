"use client";

import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface License {
  id: string;
  text: string;
  key: string;
}

interface ChecklistProps {
  open: boolean;
  onClose: () => void;
  docList: License[];
}

export default function Checklist({ open, onClose, docList }: ChecklistProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-h-[100vh] w-[90vw] max-w-[600px] p-6 rounded-lg bg-white shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-[30px] text-center text-[#0B5F72]">
          Required Documents List
          </DialogTitle>
          <DialogDescription className="text-center text-[#000000] text-[21px]">
            Make sure with all documents before applying license
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[calc(100vh-150px)] overflow-y-auto w-full">
          {docList.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 border-b border-gray-300 w-full"
            >
              <Image
                src="/api/image?name=documentImage.png"
                alt="Document"
                width={32}
                height={28}
              />
              <div className="flex-1">
                <p className="text-base font-medium text-gray-900">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
