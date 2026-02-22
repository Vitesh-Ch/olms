import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { sanitizeFilePath } from '@/components/utils/helpers';

interface Point {
  x: number;
  y: number;
  district: string;
}

interface RejectionDataItem {
  district: string;
  rejectedCount: number;
}

interface ImagePointSelectorProps {
  width?: number;
  height?: number;
  alt?: string;
  rejectionData: RejectionDataItem[];
  selectedDistrict: string;
  onDistrictClick: (district: string) => void;
}

// Define imageMap
const imageMap: Record<string, string> = {
  apMap: "ap-map.png",
};

// District points aligned with districtCenters from RejectedCountAnalysis
const districtPoints: Point[] = [
  { x: 367, y: 31, district: "Srikakulam" },
  { x: 337, y: 42, district: "Vizianagaram" },
  { x: 325, y: 60, district: "Vishakapattanam" },
  { x: 244, y: 100, district: "East Godavari" },
  { x: 241, y: 123, district: "West Godavari" },
  { x: 213, y: 139, district: "Krishna District" },
  { x: 188, y: 130, district: "Guntur District" },
  { x: 169, y: 154, district: "Bapatla" },
  { x: 155, y: 125, district: "Palnadu" },
  { x: 124, y: 160, district: "Prakasam" },
  { x: 263, y: 120, district: "Konaseema" },
  { x: 346, y: 14, district: "Manyam" },
  { x: 304, y: 72, district: "Anakapalli" },
  { x: 263, y: 69, district: "ASR" },
  { x: 278, y: 93, district: "Kakinada" },
  { x: 216, y: 102, district: "Eluru" },
  { x: 182, y: 110, district: "NTR" },
  { x: 147, y: 200, district: "Nellore" },
  { x: 146, y: 251, district: "Tirupathi" },
  { x: 113, y: 276, district: "Chittor" },
  { x: 95, y: 248, district: "Annamayya" },
  { x: 89, y: 207, district: "YSR" },
  { x: 84, y: 163, district: "Nandyal" },
  { x: 37, y: 155, district: "Kurnool" },
  { x: 35, y: 186, district: "Ananthapuram" },
  { x: 53, y: 226, district: "Sri Sathya Sai" },
];

const ImagePointSelector: React.FC<ImagePointSelectorProps> = ({
  width = 400,
  height = 300,
  alt = 'Selectable Image',
  rejectionData,
  selectedDistrict,
  onDistrictClick,
}) => {
  const [hoveredDistrict, setHoveredDistrict] = useState<Point | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Validate the image path using sanitizeFilePath
  const validatedImage = Object.fromEntries(
    Object.entries(imageMap).map(([key, value]) => [
      key,
      sanitizeFilePath(value) ? value : "default.png",
    ])
  );

  // Get actual image dimensions to handle scaling
  useEffect(() => {
    if (imageRef.current) {
      const img = imageRef.current;
      const updateDimensions = () => {
        setImageDimensions({ width: img.width, height: img.height });
        console.log('Image dimensions:', {
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          displayedWidth: img.width,
          displayedHeight: img.height,
        });
      };
      img.onload = updateDimensions;
      if (img.complete) updateDimensions();
    }
  }, []);

  // Log rejectionData for debugging
  useEffect(() => {
    console.log('Rejection data in ImagePointSelector:', rejectionData);
  }, [rejectionData]);

  const getRejectionCount = (district: string) => {
    const districtData = rejectionData.find((d) => d.district === district);
    console.log('Looking for district:', district, 'Found:', districtData); // Debug log
    return districtData ? districtData.rejectedCount : 0;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (containerRef.current && imageRef.current) {
      const img = imageRef.current;
      const rect = img.getBoundingClientRect();
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      const displayedWidth = rect.width;
      const displayedHeight = rect.height;

      // Scale coordinates to match the image's natural dimensions
      const scaleX = naturalWidth / displayedWidth;
      const scaleY = naturalHeight / displayedHeight;
      const x = Math.round((e.clientX - rect.left) * scaleX);
      const y = Math.round((e.clientY - rect.top) * scaleY);

      // Check if mouse is near any district point (within 15 pixels)
      const nearbyPoint = districtPoints.find(
        (point) => Math.abs(point.x - x) < 15 && Math.abs(point.y - y) < 15
      );

      if (nearbyPoint) {
        setHoveredDistrict(nearbyPoint);
        console.log('Hovering near:', {
          x,
          y,
          district: nearbyPoint.district,
          rejectionCount: getRejectionCount(nearbyPoint.district),
        });
      } else {
        setHoveredDistrict(null);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative inline-block cursor-crosshair"
    >
      <Image
        ref={imageRef}
        src={`/api/image?name=${validatedImage.apMap}`}
        width={width}
        height={height}
        alt={alt}
        priority
        className="relative object-contain"
      />
      {/* Render district points as markers */}
      {districtPoints.map((point, index) => {
        // Scale marker positions to displayed image size
        const scaleX = imageDimensions.width ? width / imageDimensions.width : 1;
        const scaleY = imageDimensions.height ? height / imageDimensions.height : 1;
        return (
          <div
            key={index}
            className={`absolute w-2 h-2 rounded-full hover:bg-blue-500 transition-all ${
              selectedDistrict === point.district ? 'bg-green-600' : 'bg-red-500'
            }`}
            style={{
              left: `${point.x * scaleX}px`,
              top: `${point.y * scaleY}px`,
              transform: 'translate(-50%, -50%)',
            }}
            onClick={() => {
              onDistrictClick(point.district);
              console.log('Clicked district:', point.district);
            }}
          />
        );
      })}
      {/* Tooltip for district name and rejection count, positioned above the point */}
      {hoveredDistrict && (
        <div
          className="absolute bg-black/90 text-white text-sm px-3 py-1.5 rounded shadow-lg whitespace-nowrap"
          style={{
            left: `${hoveredDistrict.x * (imageDimensions.width ? width / imageDimensions.width : 1)}px`,
            top: `${hoveredDistrict.y * (imageDimensions.height ? height / imageDimensions.height : 1) - 30}px`,
            transform: 'translate(-50%, -100%)',
            zIndex: 10,
          }}
        >
          <p className="font-semibold">{hoveredDistrict.district}</p>
          <p>{getRejectionCount(hoveredDistrict.district)} rejections</p>
        </div>
      )}
    </div>
  );
};

export default ImagePointSelector;