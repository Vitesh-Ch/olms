"use client";

import React, { useEffect, useRef, useState } from "react";
import { redirect, useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenuSearch } from "@/components/ui/dropdownmenu-search";
import { useForm, FormProvider } from "react-hook-form";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { createApplication, deleteApplicationByID } from "@/actions/application/application";
import { Department } from "@/sharedutilities/enum/department";
import { Level } from "@/sharedutilities/enum/level";
import { Category } from "@/sharedutilities/enum/category";
import { SubCategory, Type } from "@/sharedutilities/enum/type";
import { useApiErrorHandler, useApiSuccessHandler } from "@/components/utils/error-handles";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/typography";
import { ApplicationFormSearchParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { Card, CardFooter } from "@/components/ui/card";
import { CardContent, CardHeader } from "@mui/material";
import { getFertilizersDraftLicenses } from "@/actions/license/license";

interface CustomDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormData {
  typeOfTheApplicant: string;
  marketingOption?: string;
  manufacturingOption?: string;
  pco?: string;
}

const PesticidesLicenseTypeSelector: React.FC<CustomDialogProps> = ({
  isOpen,
  onClose,
}) => {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const methods = useForm<FormData>({
    defaultValues: {
      typeOfTheApplicant: "",
      marketingOption: "",
      manufacturingOption: "",
      pco: "",
    },
  });

  const { handleSubmit, setValue, watch, reset } = methods;
  const [loading, setLoading] = useState(false);
  const [dropdownError, setDropdownError] = useState("");
  const [radioError, setRadioError] = useState("");
  const handleApiError = useApiErrorHandler();
  const successToast = useApiSuccessHandler();
  const [selectedOption, setSelectedOption] = useState<string | undefined>();
  const [isDraftOpen, setDraftOpen] = useState(false);
  const [draftData, setDraftData] = useState<ApplicationFormSearchParams[]>([]);

  const selectedType = watch("typeOfTheApplicant");
  const router = useRouter();
  const roles = [
    { value: "manufacturing", label: "Manufacturing" },
    { value: "marketing", label: "Marketing" },
    {
      value: "pco",
      label: "Commercial PCO - Fumigation",
    },
    {
      value: "bioPesticides",
      label: "Bio - Pesticides",
    },
  ];

  const districtRoles = [
    { value: "commercial-pco-non-fumigation-license", label: "Commercial PCO - Non Fumigation License" },
    { value: "insecticide-license", label: "Insecticide License" },
  ];

  const marketingOptions = [
    { value: "own-products-ap", label: "Own Products within the AP" },
    { value: "own-products-other", label: "Own Products other than AP" },
    { value: "own-and-comarketing", label: "Own and Co-Marketing Products" },
    {
      value: "own-products-marketing-by-others",
      label: "Own Products - Other Marketers",
    },
  ];

  const manufacturingOptions = [
    { value: "formulations", label: "Manufacturing Pesticide Formulations" },
    { value: "technicals", label: "Manufactuirng Pesticide Technicals" },
    {
      value: "formulations-and-technicals",
      label: "Both Formulations & Technicals",
    },
    { value: "leave-license", label: "Leave License", disabled: true },
    { value: "noc", label: "NOC - Form B" },
  ];
  const submittingRef = useRef(false);

  const onSubmit = async (data: FormData) => {
    if(submittingRef.current) return;
    submittingRef.current = true;
    setDropdownError("");
    setRadioError("");
    if (!data.typeOfTheApplicant) {
      setDropdownError("Please select a license type.");
      return;
    }
    if (data.typeOfTheApplicant === "marketing" && !data.marketingOption) {
      setRadioError("Please select a marketing option.");
      return;
    }
    if (
      data.typeOfTheApplicant === "manufacturing" &&
      !data.manufacturingOption
    ) {
      setRadioError("Please select a manufacturing option.");
      return;
    }

    setLoading(true);

    const applicantId = session?.user.id || "";
    const selectedType = data.typeOfTheApplicant;
    console.log("selectedType====***********===", selectedType);
    let searchParams;
    let subCategory;
    switch (selectedType) {
      case "manufacturing":
        switch (data.manufacturingOption) {
          case "formulations":
            subCategory = SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS;
            break;
          case "technicals":
            subCategory = SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS;
            break;
          case "formulations-and-technicals":
            subCategory = SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS;
            break;
          case "leave-license":
            subCategory = SubCategory.LEAVE_LICENSE;
            break;
          case "noc":
            subCategory = SubCategory.NOC_FORM_B;
            break;
          default:
            setRadioError("Invalid manufacturing option selected.");
            setLoading(false);
            return;
        }
        searchParams = {
          department: Department.PESTICIDES,
          category: Category.MANUFACTURING,
          level: Level.STATE,
          type: Type.NEW,
          applicantId: applicantId,
          subCategory: subCategory,
        };
        break;
      case "marketing":
        switch (data.marketingOption) {
          case "own-products-ap":
            subCategory = SubCategory.OWN_PRODUCTS_WITH_IN_AP;
            break;
          case "own-products-other":
            subCategory = SubCategory.OWN_PRODUCTS_OTHER_THAN_AP;
            break;
          case "own-and-comarketing":
            subCategory = SubCategory.OWN_PRODUCTS_AND_CO_MARKETING;
            break;
          case "own-products-marketing-by-others":
            subCategory = SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS;
            break;
          default:
            setRadioError("Invalid marketing option selected.");
            setLoading(false);
            return;
        }
        searchParams = {
          department: Department.PESTICIDES,
          level: Level.STATE,
          category: Category.MARKETING,
          type: Type.NEW,
          applicantId,
          subCategory,
        };
        break;
      case "bioPesticides":
        searchParams = {
          department: Department.PESTICIDES,
          level: Level.STATE,
          category: Category.BIO_PESTICIDES,
          type: Type.NEW,
          applicantId,
        };
        break;

      case "pco":
        searchParams = {
          department: Department.PESTICIDES,
          level: Level.STATE,
          category: Category.PCO,
          type: Type.NEW,
          applicantId,
        };
        break;
      case "insecticide-license":
        searchParams = {
          department: Department.PESTICIDES,
          level: Level.DISTRICT,
          category: Category.INSECTICIDE_LICENSE,
          type: Type.NEW,
          applicantId,
        };
        break;
      case "commercial-pco-non-fumigation-license":
        searchParams = {
          department: Department.PESTICIDES,
          level: Level.DISTRICT,
          category: Category.COMMERCIAL_PCO_NON_FUMIGATION,
          type: Type.NEW,
          applicantId,
        };
        break;
      default:
        setDropdownError("Invalid license type selected.");
        setLoading(false);
        return;
    }
    try {
      const res = await getFertilizersDraftLicenses(searchParams, accessToken);
      if (res.length > 0) {
        setDraftData(res);
        setDraftOpen(true);
        setLoading(false);
        return;
      }
      const response = await createApplication(searchParams, accessToken);
      if ("id" in response) {
        console.log("response.id ====== ", response?.id)
        if (selectedType === "marketing") {
          router.push(
            `/applicant/pesticides/applicant-form/${selectedType}/${data.marketingOption}/${response.id}`
          );
        } else if (selectedType === "manufacturing") {
          router.push(
            `/applicant/pesticides/applicant-form/${selectedType}/${data.manufacturingOption}/${response.id}`
          );
        } else {
          router.push(
            `/applicant/pesticides/applicant-form/${selectedType}/${response.id}`
          );
        }
      } else {
        handleApiError("Failed to create application. Please try again.");
      }
      setLoading(false);
    } catch (error) {
      handleApiError("Failed to create application. Please try again.");
    } finally {
      setLoading(false);
      submittingRef.current = false
    }
  };

  useEffect(() => {
    if (isOpen) {
      reset({ typeOfTheApplicant: "", marketingOption: "" });
      setDropdownError("");
      setRadioError("");
      setLoading(false);
    }
  }, [isOpen, reset]);

  const getStatusColor = (status?: string): string => {
    switch (status) {
      case 'APPROVED':
        return '#4CAF50'; // Green - Success/positive
      case 'REJECTED':
        return '#F44336';
      case 'RETURNED':
        return '#F44336'; // Red - Negative/error
      case 'SUBMITTED':
        return '#000000'; // Purple - In process
      case 'IN_PROGRESS':
        return '#FFC107'; // Orange - Active/ongoing
      // case 'COMPLETED':
      //     return '#009688'; // Teal - Finished/success
      default:
        return '#000000'; // Black - Default
    }
  };

  const handleRouteNavigation = (draft: ApplicationFormSearchParams, id: string) => {
    if (draft.level === Level.STATE) {
      switch (draft.category) {
        case Category.MANUFACTURING:
          switch (draft.subCategory) {
            case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
              router.push(`/applicant/pesticides/applicant-form/manufacturing/formulations/${id}`);
              break;
            case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
              router.push(`/applicant/pesticides/applicant-form/manufacturing/technicals/${id}`);
              break;
            case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
              router.push(`/applicant/pesticides/applicant-form/manufacturing/formulations-and-technicals/${id}`);
              break;
            case SubCategory.LEAVE_LICENSE:
              router.push(`/applicant/pesticides/applicant-form/manufacturing/leave-license/${id}`);
              break
            case SubCategory.NOC_FORM_B:
              router.push(`/applicant/pesticides/applicant-form/manufacturing/noc/${id}`);
              break;
          }
          break;
        case Category.MARKETING:
          switch (draft.subCategory) {
            case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
              router.push(`/applicant/pesticides/applicant-form/marketing/own-products-ap/${id}`);
              break;
            case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
              router.push(`/applicant/pesticides/applicant-form/marketing/own-products-other/${id}`);
              break;
            case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
              router.push(`/applicant/pesticides/applicant-form/marketing/own-and-comarketing/${id}`);
              break;
            case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
              router.push(`/applicant/pesticides/applicant-form/marketing/own-products-marketing-by-others/${id}`);
              break;
          }
          break;
        case Category.PCO:
          router.push(`/applicant/pesticides/applicant-form/pco/${id}`);
          break;
        case Category.BIO_PESTICIDES:
          router.push(`/applicant/pesticides/applicant-form/bioPesticides/${id}`);
          break;
      }
    } else if (draft.level === Level.DISTRICT) {
      if (draft.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
        router.push(`/applicant/pesticides/applicant-form/commercial-pco-non-fumigation-license/${id}`)
      } else if (draft.category === Category.INSECTICIDE_LICENSE) {
        router.push(`/applicant/pesticides/applicant-form/insecticide-license/${id}`)
      }
    }
  }

  const handleDelete = async (draft: ApplicationFormSearchParams) => {
    setLoading(true);
    try {
      const response = await deleteApplicationByID(draft?.id || "", accessToken);
      if (response?.isDeleted) {
        const newDrafts = draftData.filter((d) => d.id !== draft.id);
        setDraftData(newDrafts);
        successToast?.("Draft deleted successfully")
        if (newDrafts.length === 0) {
          setDraftOpen(false);
        }
      } else {
        handleApiError("Failed to delete draft");
      }
    } catch (error) {
      handleApiError("Failed to delete draft");
    } finally {
      setLoading(false);
    }
  };

  const startAndNavigate = async (draft: ApplicationFormSearchParams) => {
    setLoading(true);
    const draftParams = {
      department: draft.department,
      category: draft.category,
      level: draft.level,
      type: Type.NEW,
      applicantId: draft.applicantId,
      subCategory: draft.subCategory,
    }
    try {
      const newApp = await createApplication(draftParams, accessToken);
      if ('id' in newApp) {
        handleRouteNavigation(draft, newApp.id)
      } else {
        handleApiError('Failed to create application. Please try again.');
      }
    } catch (error) {
      handleApiError('Failed to create application. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const handleContinue = (draft: ApplicationFormSearchParams) => {
    if (!draft || !draft.id) return;
    handleRouteNavigation(draft, draft.id)
  }


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-h-[100vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <Image
                src={`/api/image?name=pesticides_logo.svg`}
                alt="none"
                width={55}
                height={55}
              />
            </div>
            <DialogTitle className="h-[33px] text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
              Choose the Pesticide License Type
            </DialogTitle>
            <DialogDescription className="h-[60px] text-center font-medium text-[14px] text-[#000000] opacity-100">
              Apply for your pesticide license to ensure compliance with
              regulations, seeking approval for safe handling, application and
              environmental responsibility.
            </DialogDescription>
          </DialogHeader>
          <RadioGroup value={selectedOption} onValueChange={setSelectedOption}>
            <div className="flex justify-center gap-10 mb-4">
              <div
                onClick={() => {
                  setSelectedOption("state");
                  reset({
                    typeOfTheApplicant: "",
                    marketingOption: "",
                    manufacturingOption: "",
                  });
                }}
                className="flex h-[50px] w-40 cursor-pointer items-center justify-center gap-8 rounded-[5px] border border-[#008F83] hover:bg-green-100"
              >
                <RadioGroupItem
                  value="state"
                  id="state"
                  className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                />
                <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                  State
                </Text>
              </div>
              <div
                onClick={() => setSelectedOption("district")}
                className="flex h-[50px] gap-6 items-center w-40 justify-center border border-[#008F83] hover:bg-green-100 rounded-[5px] cursor-pointer"
              >
                <RadioGroupItem
                  value="district"
                  id="district"
                  className="hover:bg-green-100 cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                />
                <Text className="text-left text-[20px] font-bold leading-[20px] text-[#0B5F72] opacity-100">
                  District
                </Text>
              </div>
            </div>
          </RadioGroup>

          <div className="mb-4 px-12">
            <FormProvider {...methods}>
              <form onSubmit={handleSubmit(onSubmit)}>
                {selectedOption === "state" && (
                  <DropdownMenuSearch
                    name="typeOfTheApplicant"
                    label="Type of the application"
                    items={roles}
                    onChange={(value) => {
                      setValue("typeOfTheApplicant", value);
                      setDropdownError("");
                      setRadioError("");
                    }}
                  />
                )}

                {selectedOption === "district" && (
                  <DropdownMenuSearch
                    name="typeOfTheApplicant"
                    label="Type of the application"
                    items={districtRoles}
                    onChange={(value) => {
                      setValue("typeOfTheApplicant", value);
                      setDropdownError("");
                      setRadioError("");
                    }}
                  />
                )}
                {dropdownError && (
                  <p className="mt-2 text-sm text-red-500">{dropdownError}</p>
                )}

                {selectedOption === "state" && selectedType === "marketing" && (
                  <div className="mt-4">
                    <Label className="text-sm font-medium">
                      Select Marketing Option
                    </Label>
                    <RadioGroup
                      name="marketingOption"
                      onValueChange={(value) => {
                        setValue("marketingOption", value);
                        setRadioError("");
                      }}
                      className="mt-2"
                    >
                      {marketingOptions.map((option) => (
                        <label
                          key={option.value}
                          className="flex p-4 w-full cursor-pointer items-center justify-start gap-6 rounded-[5px] border border-[#008F83] hover:bg-green-100"
                        >
                          <RadioGroupItem
                            value={option.value}
                            id={option.value}
                            className="cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                          />
                          <Label
                            className="cursor-pointer"
                            htmlFor={option.value}
                          >
                            {option.label}
                          </Label>
                        </label>
                      ))}
                    </RadioGroup>

                    {radioError && (
                      <p className="mt-2 text-sm text-red-500">{radioError}</p>
                    )}
                  </div>
                )}
                {selectedOption === "state" &&
                  selectedType === "manufacturing" && (
                    <div className="mt-4">
                      <Label className="text-sm font-medium">
                        Select Manufacturing Option
                      </Label>
                      <RadioGroup
                        name="manufacturingOption"
                        onValueChange={(value) => {
                          setValue("manufacturingOption", value);
                          setRadioError("");
                        }}
                        className="mt-2"
                      >
                        {manufacturingOptions.map((option) => {
                          const isDisabled = option.disabled;

                          return (
                            <label
                              key={option.value}
                              className={`flex p-4 w-full items-center justify-start gap-6 rounded-[5px] border
        ${isDisabled
                                  ? "border-gray-300 bg-gray-100 opacity-60 cursor-not-allowed pointer-events-none"
                                  : "border-[#008F83] hover:bg-green-100 cursor-pointer"
                                }
      `}
                            >
                              <RadioGroupItem
                                value={option.value}
                                id={option.value}
                                disabled={isDisabled}
                                className="relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                              />

                              <Label
                                htmlFor={option.value}
                                className={isDisabled ? "cursor-not-allowed" : "cursor-pointer"}
                              >
                                {option.label}
                              </Label>
                            </label>
                          );
                        })}

                      </RadioGroup>

                      {radioError && (
                        <p className="mt-2 text-sm text-red-500">{radioError}</p>
                      )}
                    </div>
                  )}
              </form>
            </FormProvider>
          </div>

          <DialogFooter className="items-center justify-center">
            <Button
              onClick={handleSubmit(onSubmit)}
              className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
              style={{
                background:
                  "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
                opacity: 1,
              }}
              disabled={loading}
              loading={loading}
            >
              Apply Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isDraftOpen} onOpenChange={() => setDraftOpen(false)}>
        <DialogContent className="w-[80vw] max-w-[600px] h-[50vh] max-h-[90vh] overflow-y-auto" >
          <DialogHeader>
            <DialogTitle className="text-center">Existing Draft Applications</DialogTitle>
            <DialogDescription className="text-center">
              You have existing drafts for this license type. Please choose to continue or delete them.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {draftData.map((draft) => (
              <Card key={draft.id} className="shadow-sm border border-gray-200">
                <CardHeader className="pb-2">
                  <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] mb-2">
                    Last update:{' '}
                    {draft.lasteUpdate ? new Date(draft.lasteUpdate).toLocaleDateString() : ''}
                  </Text>
                </CardHeader>
                <CardContent className="pb-4 space-y-2">
                  <Text className="grid grid-cols-2">
                    <span className="font-bold text-12px leading-[24px] text-black opacity-100">Company Name:</span>
                    <span className="text-[#0B5F72] font-medium">{draft.companyName || 'N/A'}</span>
                  </Text>

                  <Text className="grid grid-cols-2">
                    <span className="font-bold text-12px leading-[24px] text-black opacity-100">Category:</span>
                    <span className="text-gray-700 min-w-0 max-w-full whitespace-normal break-words">{draft.category}</span>
                  </Text>

                  {draft.subCategory && (
                    <Text className="grid grid-cols-2">
                      <span className="font-bold text-12px leading-[24px] text-black opacity-100">SubCategory:</span>
                      <span className="text-gray-700">{draft.subCategory}</span>
                    </Text>
                  )}
                  <Text className="grid grid-cols-2">
                    <span className="font-bold text-12px leading-[24px] text-black opacity-100">Status:</span>{' '}
                    <span style={{ color: getStatusColor(draft.status), fontWeight: '600' }} >
                      {(draft?.status === "IN_PROGRESS") ? "IN PROGRESS" : draft?.status || 'Unknown Category'}
                    </span>
                  </Text>
                </CardContent>
                <CardFooter className="flex justify-between pt-4">
                  <Button
                    variant="outline"
                    className="text-red-500 border-red-500 hover:bg-red-50"
                    onClick={() => handleDelete(draft)}
                  >
                    Delete
                  </Button>
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white"
                    onClick={() => startAndNavigate(draft)}
                  >
                    Start New
                  </Button>
                  <Button
                    className="bg-green-500 hover:bg-green-600 text-white"
                    onClick={() => handleContinue(draft)}
                  >
                    Okay and Continue
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

        </DialogContent>
      </Dialog>
    </>
  );
};

export default PesticidesLicenseTypeSelector;
