import { Button } from "@/components/ui/button";
import React, { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { z } from "zod";
import { Text } from "@/components/ui/typography";
import { notifiedkindFormSchema } from "@/sharedvalidation/schemas";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { SeedsStateNotifiedApplication } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface";
import { Kind } from "@/sharedinterfaces/additionalInterfaces/notifiedKind.interface";
import { NotifiedKinds } from "./NotifiedKinds";
 
export function StepFormFourStateNotified({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsStateNotifiedFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsStateNotifiedApplication;
}) {
  const validationSchema = z.object({
    notifiedKinds: z.array(notifiedkindFormSchema),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: "all",
    defaultValues: {
      notifiedKinds: [] as Kind[],
    },
  });

  const { handleSubmit, formState, reset } = form;

  useEffect(() => {
    if (applicationData?.formData?.notifiedKinds) {
      const kindsArray: Kind[] = Array.isArray(
        applicationData.formData.notifiedKinds
      )
        ? applicationData.formData.notifiedKinds
        : (Object.values(applicationData.formData.notifiedKinds) as Kind[]);

      const processedNotifiedKinds = kindsArray.map((kind) => ({
        ...(kind as Kind),
        billDate: kind.billDate ? new Date(kind.billDate) : null,
        quantity:
          typeof kind.quantity === "number"
            ? kind.quantity
            : Number(kind.quantity),
      }));

      reset({
        notifiedKinds: processedNotifiedKinds,
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<SeedsStateNotifiedFormData>) => {
    onNext(data);
  };

  return (
    <FormProvider {...form}>
      <div>
        <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
          Details of seeds to be handled{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="w-full bg-white rounded-lg border-2 border-[#C1C1C1] p-6">
          <Text className="text-md text-left font-semibold text-black">
            Notified Kind
          </Text>
          <NotifiedKinds namePrefix="notifiedKinds" form={form} />
        </div>

        <div className="flex justify-end mb-52 items-center">
          <Button
            type="button"
            onClick={onPrevious}
            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
          >
            <ChevronLeft style={{ width: "30px", height: "30px" }} />
            <span className="flex-grow text-center">Prev</span>
          </Button>

          <Button
            type="submit"
            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
            style={{
              background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
            }}
          >
            <span className="flex-grow text-center">Next</span>
            <ChevronRight style={{ width: "30px", height: "30px" }} />
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
