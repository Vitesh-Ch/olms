"use client";
import {useEffect,useState} from 'react'
import { Text } from "@/components/ui/typography";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Department } from "@/sharedutilities/enum/department";
import { Level } from "@/sharedutilities/enum/level";
import { Category } from "@/sharedutilities/enum/category";
import { SubCategory } from "@/sharedutilities/enum/type";
import FormDReports from "./seeds/formD/page";
import ProductionReports from "./seeds/production/page";
import MarketPlanReports from "./seeds/market-plan/page";
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import {findLicenseByID} from '@/actions/license/license'

export default function Reports() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [applicationForm, setApplicationForm] = useState<ApplicationForm>();
  const router = useRouter();

  useEffect(() => {
    if (!id) return;

    const fetchApplication = async () => {
      try {
        const application: any = await findLicenseByID(id);
        const application_form = application.applications[0].applicationForm;
        setApplicationForm(application_form);
      } catch (error) {
        console.error("Error fetching application:", error);
      }
    };

    fetchApplication();
  }, [id]);


  const handleBack = () => {
    router.push("/applicant/my-licence");
  };

  return (
    <div className="container my-10">
      <div className="flex items-center space-x-2">
        <ArrowLeft
          className="w-6 h-6 cursor-pointer text-[#008F83] hover:text-[#008F83]"
          onClick={handleBack}
        />
        <Text className="text-l font-bold text-[#008F83]">Back</Text>
      </div>
      <Text className="text-xl font-bold text-[#0B5F72] mt-6">My Reports</Text>

      <Tabs defaultValue="formD" className="mt-6">
        <TabsList className="grid w-full grid-cols-3 bg-transparent">
          <TabsTrigger
            value="formD"
            className="font-bold text-[16px] text-center data-[state=active]:text-[#4BBA5C] data-[state=inactive]:text-gray-400 data-[state=active]:border-b-2 data-[state=active]:border-[#4BBA5C]"
          >
            Form-D
          </TabsTrigger>
          {applicationForm?.level === Level.STATE && (
            <>
              <TabsTrigger
                value="production"
                className="font-bold text-[16px] text-center data-[state=active]:text-[#4BBA5C] data-[state=inactive]:text-gray-400 data-[state=active]:border-b-2 data-[state=active]:border-[#4BBA5C]"
              >
                Production
              </TabsTrigger>
              <TabsTrigger
                value="marketPlan"
                className="font-bold text-[16px] text-center data-[state=active]:text-[#4BBA5C] data-[state=inactive]:text-gray-400 data-[state=active]:border-b-2 data-[state=active]:border-[#4BBA5C]"
              >
                MarketPlan
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="formD" className="mt-4">
          <FormDReports
            id={id || ""}
            level={applicationForm?.level as Level}
            category={applicationForm?.category as Category}
            subCategory={applicationForm?.subCategory as SubCategory}
            department={applicationForm?.department as Department}
          />
        </TabsContent>

        <TabsContent value="production" className="mt-4">
          <ProductionReports
            id={id || ""}
            level={applicationForm?.level as Level}
            category={applicationForm?.category as Category}
            subCategory={applicationForm?.subCategory as SubCategory}
            department={applicationForm?.department as Department}
          />
        </TabsContent>

        <TabsContent value="marketPlan" className="mt-4">
          <MarketPlanReports
            id={id || ""}
            level={applicationForm?.level as Level}
            category={applicationForm?.category as Category}
            subCategory={applicationForm?.subCategory as SubCategory}
            department={applicationForm?.department as Department}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
