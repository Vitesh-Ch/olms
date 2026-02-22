import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/typography";

interface Banner  {
  title: string;
  subtitle: string;
  subtitle2?: string;
  date: string;
};

interface BannersProps {
  banners: Banner[];
  currentIndex: number;
  onBannerClick: (index: number) => void;
}
export default function Banners({ banners, currentIndex, onBannerClick }: BannersProps) {
  return (
    <div className="relative w-full  h-[280px] rounded-lg shadow-lg sm:m-4">
    {banners.map((banner, index) => (
      <Card
        key={index}
        className={`absolute inset-0 flex items-center justify-between bg-gradient-to-r text-white transition-opacity duration-700 ${
          index === currentIndex ? "opacity-100" : "opacity-0"
        }`}
        style={{
          backgroundImage: `url('/api/image?name=bannerimage.jpg')`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "left",
        }}
      >
        <div className="w-1/4 h-full flex items-center justify-center"></div>
        <div className="w-full sm:w-1/2 p-4 sm:p-6 md:p-10 text-center sm:text-left">
          <Text className="text-sm sm:text-base lg:text-lg uppercase">
            {banner.title}
          </Text>
          <Text className="text-lg sm:text-2xl md:text-4xl font-bold">
            {banner.subtitle}
          </Text>
          <Text className="text-lg sm:text-2xl md:text-4xl font-bold">
            {banner.subtitle2}
          </Text>
          <Text className="mt-2 text-xs sm:text-sm font-semibold text-yellow-400">
            {banner.date}
          </Text>
        </div>
      </Card>
    ))}

    <div className="absolute bottom-2 sm:bottom-4 right-4 flex space-x-2">
      {banners.map((_, index) => (
        <div
          key={index}
          className={`h-2 w-2 sm:h-3 sm:w-3 rounded-full cursor-pointer transition-colors duration-300 ${
            index === currentIndex ? "bg-white" : "bg-gray-400"
          }`}
          onClick={() => onBannerClick(index)}
        />
      ))}
    </div>
  </div>
  );
}
