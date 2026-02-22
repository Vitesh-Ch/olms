import React from "react";
import { Text } from "@/components/ui/typography";
import { ResponsiblePersonType } from "@/sharedutilities/enum/responsiblePersonType";
import { PreviewModal } from "@/components/shared/models/PreviewModal";

interface DownloadDocumentsSectionProps {
  getLegalAndDay: boolean;
  getBoth: boolean;
  onPreview: (label: ResponsiblePersonType) => void;
}

export default function DownloadDocumentsSection({ getLegalAndDay, getBoth, onPreview }: DownloadDocumentsSectionProps) {
    
  return (
    <div>
      <Text className="mb-6 mt-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
        Must download document(s) <span className="text-olms-secondary-red">*</span>
      </Text>
      <div className="mr-96 mt-6">
        {getLegalAndDay && !getBoth && (
          <>
            <PreviewModal label="Download legal matters doc." onPreview={() => onPreview(ResponsiblePersonType.LEGAL_MATTERS)} />
            <PreviewModal label="Download day-to-day activities doc." onPreview={() => onPreview(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES)} />
          </>
        )}
        {!getLegalAndDay && getBoth && (
          <PreviewModal label="Download for both legal & day to day activities doc." onPreview={() => onPreview(ResponsiblePersonType.BOTH)} />
        )}
      </div>
    </div>
  );
}