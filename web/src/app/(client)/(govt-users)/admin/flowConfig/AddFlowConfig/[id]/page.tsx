"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller, FormProvider } from "react-hook-form";
import { z } from "zod";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import {
  Action,
  ApplicationForm,
  Step,
  WorkFlow,
} from "@/sharedinterfaces/applicationForm/applicationForm.interface";
import { useParams, useRouter } from "next/navigation";
import {
  findApplicationFormById,
  updateApplicationFormById,
} from "@/actions/applicationForm/applicationForm";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { useSession } from "next-auth/react";
import { DesignationName } from "@/sharedinterfaces/staff/staff.interface";
import { getDesignationsByDepartment } from "@/actions/staff/designation";
import { Department } from "@/sharedutilities/enum/department";
import { formatTitleCase, toTitleCase } from "@/components/utils/helpers";

export const Actions = [
  { label: "Forward", value: Action.FORWARD },
  { label: "Return", value: Action.RETURN },
  { label: "Approve", value: Action.APPROVE },
  { label: "Reject", value: Action.REJECT },
  { label: "Inspect", value: Action.INSPECT },
  { label: "Verify", value: Action.VERIFY },
  { label: "Return to MAO", value: Action.RETURN_TO_MAO },
  { label: "Return to Applicant", value: Action.RETURN_TO_APPLICANT },
  { label: "Approve Premises", value: Action.APPROVE_PREMISES },
  { label: "Approve Varieties", value: Action.APPROVE_VARIETIES },
  { label: "License Preview", value: Action.PREVIEW},
];

export const DocumentOptions = [
  { label: "All", value: "ALL" },
];

const formSchema = z.object({
  name: z.string().min(1, "Workflow name is required"),
  steps: z
    .array(
      z.object({
        stepNumber: z.string().min(1, "Step number must be at least 1"),
        designation: z.string().min(1, "Designation is required"),
        timeline: z.string().min(1, "Timeline is required"),
        actions: z
          .array(z.string().min(1, "Actions is required"))
          .min(1, "At least one action is required"),
        documents: z
          .array(z.string())
          .min(1, "At least one document is required")
          .refine(
            (docs) =>
              docs.every((doc) =>
                DocumentOptions.map((opt) => opt.value).includes(doc)
              ),
            "Invalid document selected"
          ),
      })
    )
    .min(1, "At least one step is required"),
});

export default function WorkFlowForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [designations, setDesignations] = useState<
    { label: string; value: string }[]
  >([]);
  const [department, setDepartment] = useState<Department | null>(null);
  const [applicationForm, setApplicationForm] = useState<ApplicationForm | null>(null);
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const methods = useForm<WorkFlow>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      steps: [],
    },
  });

  const { control, handleSubmit, setValue, watch, reset, formState: { errors } } = methods;

  // Fetch application form and set department
  useEffect(() => {
    if (id) {
      const fetchFlowConfig = async () => {
        try {
          setLoading(true);
          const applicationFormData: ApplicationForm =
            await findApplicationFormById(id);
          setApplicationForm(applicationFormData)
          console.log("Fetched application form:", applicationForm);
          if (applicationFormData?.flowConfig?.steps?.length) {
            const flowConfig: WorkFlow = applicationFormData.flowConfig;
            const validatedSteps = flowConfig.steps.map((step) => ({
              ...step,
              documents: step.documents.filter((doc) =>
                DocumentOptions.map((opt) => opt.value).includes(doc)
              ),
            }));
            reset({
              name: flowConfig.name || "New Workflow",
              steps: validatedSteps,
            });
          } else {
            console.warn("No flow configuration found, using default step");
            reset({ name: "", steps: [] });
          }
          setDepartment(applicationFormData.department || null); // Fallback to PESTICIDES if department is null
        } catch (err) {
          console.error("Failed to fetch flow configuration:", err);
          setError("Failed to fetch flow configuration. Using default form.");
          reset({ name: "", steps: [] });
          setDepartment(null); // Fallback department
        } finally {
          setLoading(false);
        }
      };
      fetchFlowConfig();
    } else {
      setDepartment(null); // Fallback for create mode
    }
  }, [id, reset]);

  // Fetch designations based on department
  useEffect(() => {
    if (department) {
      const fetchDesignations = async () => {
        try {
          setLoading(true);
          const designationNames = await getDesignationsByDepartment(department);
          designationNames.filter((name: string) => name != "SRASST_PP" && name != "SUPDT_PP");
          const formattedDesignations = designationNames.map((name: string) => ({
            label: name,
            value: name,
          }));
          setDesignations(formattedDesignations);
        } catch (err) {
          console.error("Failed to fetch designations:", err);
          setError("Failed to fetch designations.");
        } finally {
          setLoading(false);
        }
      };
      fetchDesignations();
    }
  }, [department]);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Validation Errors:", errors);
    }
  }, [errors]);

  const addStep = () => {
    const currentSteps = watch("steps") || [];
    const currentStepNumber = currentSteps.length + 1;

    const newStep: Step = {
      stepNumber: currentStepNumber.toString(),
      designation: "" as DesignationName,
      timeline: 0,
      actions: [],
      documents: [],
    };
    setValue("steps", [...currentSteps, newStep]);
  };

  const removeStep = (index: number) => {
    const currentSteps = watch("steps") || [];
    const newSteps = currentSteps.filter((_, i) => i !== index);
    if (newSteps.length === 0) {
      setValue("steps", []);
    } else {
      setValue(
        "steps",
        newSteps.map((step, i) => ({ ...step, stepNumber: (i + 1).toString() }))
      );
    }
  };

  const onSubmit = async (data: WorkFlow) => {
    try {
      setError(null);
      setLoading(true);
      console.log("Submitting workflow data:", data);
      const response = await updateApplicationFormById(
        id,
        data,
        session?.accessToken || ""
      );

      if (response) {
        router.push(`/admin/flowConfig?department=${department}`);
      }
    } catch (error) {
      console.error("Error saving workflow:", error);
      setError("An unexpected error occurred while saving.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500">
        {error}
        <Button
          type="button"
          onClick={() => {
            setError(null);
            reset({ name: "New Workflow", steps: [] });
            setDepartment(null); // Reset to fallback department
          }}
          className="ml-4 bg-[#0B5F72] text-white"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-[#0B5F72] hover:text-[#094d5c] transition-colors"
          aria-label="Go back to previous page"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <Text className="text-[#0B5F72] font-bold text-2xl">
          {id
            ? `Edit ${toTitleCase(applicationForm?.department ?? "")} ${toTitleCase(applicationForm?.category ?? "")} ${applicationForm?.subCategory ? `(${toTitleCase(formatTitleCase(applicationForm.subCategory))})` : ""} ${toTitleCase(applicationForm?.type ?? "")} Approval Flow`
            : "Create Flow Config"}
        </Text>
      </div>
      <div className="p-4 bg-white border border-[#EAEAEA] rounded-[10px]">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div>
              <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                Workflow Name
              </label>
              <OlmsFormInput
                control={control}
                name="name"
                placeholder="Enter Workflow Name"
              />
            </div>

            {(watch("steps") || []).map((step, index) => (
              <Card
                key={index}
                className="p-6 border rounded-[5px] shadow-[0px_3px_6px_#0000000D]"
              >
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                    <div>
                      <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                        Step Number
                      </label>
                      <OlmsFormInput
                        control={control}
                        name={`steps.${index}.stepNumber`}
                        placeholder="Step Number"
                        type="number"
                        disable={true}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                        Designation
                      </label>
                      <Controller
                        name={`steps.${index}.designation`}
                        control={control}
                        render={({ field }) => (
                          <OlmsDropdownField
                            control={control}
                            name={field.name}
                            label="Designation"
                            placeholder="Select Designation"
                            items={designations}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                        Timeline (in days)
                      </label>
                      <OlmsFormInput
                        control={control}
                        name={`steps.${index}.timeline`}
                        placeholder="Timeline"
                        type="number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                      Actions
                    </label>
                    <div className="flex flex-wrap gap-4">
                      {Actions.map((action) => (
                        <label
                          key={action.value}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={watch(`steps.${index}.actions`)?.includes(
                              action.value
                            )}
                            onChange={(e) => {
                              const currentActions =
                                watch(`steps.${index}.actions`) || [];
                              let newActions = e.target.checked
                                ? [...currentActions, action.value]
                                : currentActions.filter(
                                  (a) => a !== action.value
                                );
                              
                              if (action.value === Action.APPROVE_PREMISES) {
                                if (e.target.checked) {
                                  if (!newActions.includes(Action.REJECT_PREMISES)) {
                                    newActions.push(Action.REJECT_PREMISES);
                                  }
                                } else {
                                  newActions = newActions.filter((a) => a !== Action.REJECT_PREMISES);
                                }
                              } else if (action.value === Action.APPROVE_VARIETIES) {
                                if (e.target.checked) {
                                  if (!newActions.includes(Action.REJECT_VARIETIES)) {
                                    newActions.push(Action.REJECT_VARIETIES);
                                  }
                                } else {
                                  newActions = newActions.filter((a) => a !== Action.REJECT_VARIETIES);
                                }
                              }
                              
                              setValue(`steps.${index}.actions`, newActions);
                            }}
                          />
                          <span className="text-sm text-[#0B5F72]">
                            {action.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 text-sm font-poppins text-[#0B5F72]">
                      Documents
                    </label>
                    <OLMSMultiSelectDropdown
                      control={control}
                      name={`steps.${index}.documents`}
                      label="Proposed Districts for conducting Sales"
                      items={DocumentOptions}
                      placeholder="Proposed Districts for conducting Sales"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => removeStep(index)}
                    className="w-[140px] h-[43px] bg-[#FE6347] rounded-[5px] text-white"
                  >
                    Remove Step
                  </Button>
                </div>
              </Card>
            ))}
            <div className="flex items-center justify-end gap-8">
              <Button
                type="button"
                onClick={addStep}
                className="w-[140px] h-[43px] bg-[#0B5F72] rounded-[5px] text-white"
              >
                Add Step
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="w-[140px] h-[43px] bg-[linear-gradient(238deg,_#4BBA5C_0%,_#008F83_100%)] rounded-[5px] text-white"
              >
                {loading ? "Saving..." : "Save Flow"}
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
