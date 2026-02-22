import React, { useState } from "react";
import LegacySeedsTypeSelector from "./legacy-seeds/LegacySeedsTypeSelector";
import LegacyTypeSelector from "./legacy-typeSelector-modal";
import LegacyPesticidesTypeSelector from "./legacy-pesticides/LegacyPesticidesTypeSelector";

const AllModals = () => {
  const [isLicenseTypeModalOpen, setIsLicenseTypeModalOpen] = useState(true);
  const [isSeedModalOpen, setIsSeedModalOpen] = useState(false);
  const [isPesticideModalOpen, setIsPesticideModalOpen] = useState(false);

  const handleProceed = (selectedType: string) => {
    if (selectedType === "Seeds") {
      setIsSeedModalOpen(true);
    } else if (selectedType === "Pesticides") {
      setIsPesticideModalOpen(true);
    }
    // Handle Fertilizers if needed
  };

  return (
    <>
      <LegacyTypeSelector
        isOpen={isLicenseTypeModalOpen}
        onClose={() => setIsLicenseTypeModalOpen(false)}
        onProceed={handleProceed}
      />
      <LegacySeedsTypeSelector
        isOpen={isSeedModalOpen}
        onClose={() => setIsSeedModalOpen(false)}
      />
      <LegacyPesticidesTypeSelector
        isOpen={isPesticideModalOpen}
        onClose={() => setIsPesticideModalOpen(false)}
      />
    </>
  );
};

export default AllModals;
