import Image from "next/image";
import { Eye } from "lucide-react";

export const PreviewModal = ({
  label,
  onPreview,
}: {
  label: string;
  onPreview: (label: string) => void;
}) => (
  <div className="mt-4 flex h-auto w-full items-center justify-between rounded-[8px] border-2 border-[#2F4859] bg-white p-4 opacity-100">
    <div className="flex items-center space-x-2 min-w-0 flex-1">
      <Image
        src="/api/image?name=formIcon.png"
        alt="Logo"
        width={25}
        height={25}
        priority
      />
      <span className="text-[20px] font-medium leading-[1.5] tracking-[0px] text-[#2F4859] opacity-100 break-words whitespace-normal truncate">
        {label}
      </span>
    </div>
    <div className="flex-shrink-0 pl-2">
    <Image
        src="/api/image?name=white-eye.svg"
        alt="Logo"
        width={24}
        height={24}
        priority
        onClick={() => onPreview(label)}
      />

      {/* <Eye
        size={24}
        className="text-green-600 hover:text-green-800"
        onClick={() => onPreview(label)}
      /> */}
    </div>
  </div>
);