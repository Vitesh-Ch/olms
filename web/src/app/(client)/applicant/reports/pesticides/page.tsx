"use client";
import {useEffect,useState} from 'react'
import { Text } from "@/components/ui/typography";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApplicationForm } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import {findLicenseByID} from '@/actions/license/license'
import AppendixReports from './appendix/page';

export default function PesticidesReports() {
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
           Appendix B
          </TabsTrigger>
        </TabsList>

        <TabsContent value="formD" className="mt-4">
          <AppendixReports
            id={id || ""}
            applicationForm={applicationForm}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
