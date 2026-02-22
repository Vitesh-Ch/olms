
import React, { useCallback, useState } from 'react';
import { generateMarketingRequestLetter } from '@/actions/pdf-forms/pesticides/marketing/marketingRequestletter';
import { generateAffidavit } from '@/actions/pdf-forms/pesticides/marketing/marketingAffidavit';
import { generateResolutionForAuthorization } from '@/actions/pdf-forms/pesticides/marketing/marketingResolution';
import { generateOfficeAndDepotDetails } from '@/actions/pdf-forms/pesticides/marketing/marketingOfficeAddress';
import { generateNonConvictionCertificate } from '@/actions/pdf-forms/pesticides/marketing/marketingNonConvictionCert';
import { generateDirectorsOrPartners } from '@/actions/pdf-forms/pesticides/marketing/marketingDirectorOrPartners';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { PreviewModal } from '@/components/shared/models/PreviewModal';

// Define the Document interface
export interface Document {
  key: string;
  label: string;
}

interface DocumentPreviewProps {
    onPreview?: (label: string) => void;
    className?: string;
  }

// Define the type for PDF generator functions
type PdfGenerator = () => Promise<any> | any;

// Map of document labels to their generator functions
const DOCUMENT_GENERATORS: Record<string, PdfGenerator> = {
  "Download Request Letter": generateMarketingRequestLetter,
  "Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S Worth of 20/-": generateAffidavit,
  "Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm.": generateDirectorsOrPartners,
  "Addresses of office and sale depot in A.P with details of person in charges of sale depot along with Mobile and Email ID.": generateOfficeAndDepotDetails,
  "PC Signature Authorization Resolution Document.": generateResolutionForAuthorization,
  "Non-Conviction Certificate.": generateNonConvictionCertificate,
};

// Document list
const documents: Document[] = [
  { key: "1", label: "Download Request Letter" },
  { key: "2", label: "Affidavit from the person responsible for quality control (Chemist), as recorded in the manufacturing license unit wise on N.J.S Worth of 20/-" },
  { key: "3", label: "Copy of resolution of the Board of Directors or Partners as the case may be in case of limited company or Partnership authorizing a person to represent on the behalf of firm." },
  { key: "4", label: "Addresses of office and sale depot in A.P with details of person in charges of sale depot along with Mobile and Email ID." },
  { key: "5", label: "PC Signature Authorization Resolution Document." },
  { key: "6", label: "Non-Conviction Certificate." },
];

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ 
  onPreview,
  className 
}) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  const handlePreview = useCallback((label: string): void => {
    const doc = documents.find((d) => d.label === label);
    if (doc) {
      setSelectedDocument(doc);
      setShowModal(true);
    }
  }, []);

  const generatePdf = useCallback((): any => {
    if (!selectedDocument) {
      throw new Error("No document selected");
    }

    const generator = DOCUMENT_GENERATORS[selectedDocument.label];
    if (!generator) {
      throw new Error("No PDF generation function found for the selected document");
    }

    return generator();
  }, [selectedDocument]);

  const handleClick = (label: string) => {
    if (onPreview) {
      onPreview(label);
    } else {
      handlePreview(label);
    }
  };

  const truncateFileName = (label: string, maxLength: number = 40): string => {
    if (label.length <= maxLength) return label;
    return `${label.substring(0, maxLength - 3)}...`; // Truncate and add ellipsis
  };

  return (
    <div className={className}>
      <div className="space-y-2">
        {documents.map((doc) => (
          <PreviewModal
                    key={doc.key}
                    label={doc.label}
                    onPreview={handleClick}
                  />
        ))}
      </div>
      
      {showModal && selectedDocument && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={generatePdf}
          fileName={truncateFileName(selectedDocument.label) || 'document'}
        />
      )}
    </div>
  );
};

export default DocumentPreview;