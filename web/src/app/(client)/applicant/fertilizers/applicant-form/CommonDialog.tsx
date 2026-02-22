import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  titleTop: string;
  titleBottom?: string;
  imageSrc: string;
  imageAlt: string;
  buttonText: string;
  onButtonClick: () => void;
}

export const CommonDialog = ({
  open,
  onClose,
  titleTop,
  titleBottom,
  imageSrc,
  imageAlt,
  buttonText,
  onButtonClick,
}: CommonDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[400px] p-6 rounded-lg bg-white shadow-lg text-center">
        <DialogHeader>
          <div className="flex flex-col items-center justify-center text-center">
            <DialogTitle className="text-xl font-semibold text-[#0B5F72]">
              {titleTop}
            </DialogTitle>
            {titleBottom && (
              <DialogTitle className="text-xl font-semibold text-[#008F83]">
                {titleBottom}
              </DialogTitle>
            )}
          </div>
        </DialogHeader>

        <div className="flex justify-center mt-4">
          <Image src={imageSrc} alt={imageAlt} width={100} height={100} priority />
        </div>

        <div className="flex justify-center mt-2 gap-4">
          <Button
            className="w-48 h-10 mt-3 text-white text-xl py-2 px-2 rounded-md hover:opacity-70 focus:outline-none"
            onClick={onButtonClick}
            style={{
              background: "linear-gradient(to left, #4BBA5C, #008F83)",
            }}
          >
            <span className="flex-grow text-center">{buttonText}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
