"use client";

import { useState, useEffect } from "react";
import SeedLicenseTypeSelector from "@/app/(client)/applicant/seeds/SeedLicenseTypeModal";
import { Card } from "@/components/ui/card";
import Image from "next/image";
import Banners from "./Banners";
import PesticidesLicenseTypeSelector from "../pesticides/PesticidesLicenseTypeSelector";
import FertilizerLicenseTypeSelector from "../fertilizers/FertilizerLicenceTypeModal";
 
const banners = [
  {
    title: "Seeds (State & District)",
    subtitle: "The Seeds Act, 1966 & Rules 1968",
    subtitle2: "Seeds(Control) Order, 1983",
    date: "",
  },
  {
    title: "AGRICULTURE REFORM",
    subtitle: "IMPROVING FARMER INCOME & MODERN TECH",
    date: "ACT, 1965",
  },
  {
    title: "NEW LAND POLICIES",
    subtitle: "EMPOWERING FARMERS WITH RESOURCES",
    date: "ACT, 2021",
  },
];

const cards = [
  {
    title: "SEEDS",
    image: "seedsImage.png",
  },
  {
    title: "FERTILIZER",
    image: "fertilizersImage.png",
  },
  {
    title: "PESTICIDES",
    image: "pesticidesImage.png",
  },
];

export default function HomeScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [IsSeedModelOpen, setIsSeedModelOpen] = useState(false);
  const [IsPesticidesModelOpen, setIsPesticidesModelOpen] = useState(false);
  const [IsFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);

  useEffect(() => {
    localStorage.removeItem("currentStep");
    const newTimer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000);

    return () => clearInterval(newTimer);
  }, [currentIndex]);

  const handleBannerClick = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <div className="container my-20">
      <div className="flex flex-col items-center  min-h-screen">
        <Banners
          banners={banners}
          currentIndex={currentIndex}
          onBannerClick={handleBannerClick}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6 sm:mt-8 mb-10">
          {cards.map((card, index) => (
            <Card
              key={index}
              className="relative rounded-[10px] shadow-lg text-center cursor-pointer h-[150px]  w-full transition-transform transform hover:scale-105 hover:shadow-[5px_14px_10px_rgba(0,0,0,0.3)] duration-300 ease-in-out"
              onClick={() => {
                if (card.title === "SEEDS") setIsSeedModelOpen(true);
                if (card.title === "PESTICIDES") setIsPesticidesModelOpen(true);
                if (card.title === "FERTILIZER") setIsFertilizerModelOpen(true);
              }}
              style={{
                background: `linear-gradient(to right, ${
                  index === 0
                    ? "#FEC94A, #D66D1D"
                    : index === 1
                      ? "#C44536, #862731"
                      : "#1F9A8C, #125D52"
                })`,
              }}
            >
              <Image
                // src={`/${card.image}`}
                src={`/api/image?name=${card.image}`}
                alt={card.title}
                width={400}
                height={100}
                className="w-full rounded-[10px] h-[150px]"
              />
            </Card>
          ))}
        </div>
        <SeedLicenseTypeSelector
          isOpen={IsSeedModelOpen}
          onClose={() => setIsSeedModelOpen(false)}
        />
        <PesticidesLicenseTypeSelector
          isOpen={IsPesticidesModelOpen}
          onClose={() => setIsPesticidesModelOpen(false)}
        />
        <FertilizerLicenseTypeSelector
          isOpen={IsFertilizerModelOpen}
          onClose={() => setIsFertilizerModelOpen(false)}
        />
      </div>
    </div>
  );
}
