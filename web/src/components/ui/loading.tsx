import { useLoading } from "@/hooks/use-loading";
import Spinner from "./spinner";
import { Text } from "./typography";

const Loading = () => {

  const { isLoading } = useLoading()

  if(!isLoading)
    return null

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white bg-opacity-50 z-50">
      <Spinner className="w-12 h-12 text-blac" />
      <Text className="mt-4 text-black text-lg font-semibold">Loading...</Text>
    </div>
  );
};

export default Loading;