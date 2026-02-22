// "use client";

// import { useParams } from "next/navigation";
// import { useState, useEffect } from "react";
// import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
// import { getLegacyPesticidesById } from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
// import { useApiErrorHandler } from "@/components/utils/error-handles";
// import { useLoading } from "@/hooks/use-loading";
// import { useSession } from "next-auth/react";
// import { Text } from "@/components/ui/typography";
// import { SubCategory } from "@/sharedutilities/enum/type";
// import { CoMarketingLegacy } from "@/app/(client)/applicant/legacy/pesticides/legacy-screens/marketing-coMarketing/CoMarketingLegacy";

// export default function ManufacturingLegacyPage() {
//   const { id } = useParams();
//   const [legacy, setLegacy] = useState<LegacyPesticidesDetails>();
//   const { showLoading, hideLoading } = useLoading();
//   const handleApiError = useApiErrorHandler();
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const { data: session } = useSession();
//   const accessToken = session?.accessToken ?? "";

//   useEffect(() => {
//     let isMounted = true;
//     const fetchApplicationData = async () => {
//       try {
//         showLoading();
//         if (id) {
//           const response = await getLegacyPesticidesById(
//             id as string,
//             accessToken
//           );
//           if (
//             isMounted &&
//             JSON.stringify(legacy) !== JSON.stringify(response)
//           ) {
//             setLegacy(response);
//           }
//         }
//       } catch (error) {
//         handleApiError(error);
//       } finally {
//         if (isMounted) {
//           hideLoading();
//         }
//       }
//     };

//     fetchApplicationData();
//     return () => {
//       isMounted = false;
//     };
//   }, [id, legacy]);

//   return legacy ? (
//     <>
//       <CoMarketingLegacy
//         legacyApplication={legacy}
//         id={id as string}
//         openModal={() => setIsModalOpen(true)}
//       />
//     </>
//   ) : (
//     <div>Loading...</div>
//   );
// }

"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { LegacyPesticidesDetails } from "@/sharedinterfaces/legacy/legacy.interface";
import { getLegacyPesticidesById } from "@/actions/legacy/pesticides/pesticidesLegacyApplication";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import { Text } from "@/components/ui/typography";
import { useSearchParams } from "next/navigation";
import { MarketingOtherThanAPLegacy } from "../../../../../../../applicant/legacy/pesticides/legacy-screens/marketing-otherAp/MarketingOtherThanAP";
import LegacySuccessModal from "@/app/(client)/(govt-users)/legacy-data/LegacySuccessModal";

export default function MarketingWithInApLegacyPage() {
  const { id } = useParams();
  const [legacy, setLegacy] = useState<LegacyPesticidesDetails>();
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const isSubmit = searchParams.get("isSubmit");
  const accessToken = session?.accessToken ?? "";
  const [disable, setDisable] = useState(false);
  const router = useRouter();
  const privileges = session?.user.privileges ?? [];
  const role = session?.user.role;
  const licenceNumber = searchParams.get("licenceNumber");

  useEffect(() => {
    let isMounted = true;
    const fetchApplicationData = async () => {
      try {
        showLoading();
        if (id) {
          const response = await getLegacyPesticidesById(
            id as string,
            accessToken
          );
          if (isMounted) {
            setLegacy(response);
            setDisable(true);
          }
        }
      } catch (error) {
        handleApiError(error);
      } finally {
        if (isMounted) {
          hideLoading();
        }
      }
    };

    fetchApplicationData();
    return () => {
      isMounted = false;
    };
  }, [id, accessToken]);

  const handleContinue = () => {
    router.push(`/legacy-data`);
  };

  return legacy ? (
    <div className="relative">
      <div className="flex items-center space-x-1 p-4">
        <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72]">
          Back
        </Text>
      </div>

      <MarketingOtherThanAPLegacy
        legacyApplication={legacy}
        id={id as string}
        openModal={() => setIsModalOpen(true)}
        isSubmit={isSubmit ?? ""}
        disabled={disable}
        isView={false}
      />

      <LegacySuccessModal
        isOpen={isModalOpen}
        onContinue={handleContinue}
        onClose={handleContinue}
        licenseNumber={licenceNumber ?? ""}
        text="License Number"
        dialogMessage={
          role === "admin" || "staff"
            ? "License basic details submitted successfully"
            : "License updated successfully"
        }
      />
    </div>
  ) : (
    <div className="flex justify-center items-center h-screen">
      <Text>Loading...</Text>
    </div>
  );
}
