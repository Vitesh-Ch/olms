import { useState, useCallback, useEffect, RefObject } from 'react';
import { ApplicationStatus } from '../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport } from '../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import {
  findApplicationStatusById,
  updateApplicationStatusById,
  submitFertilizerInspectionReport,
  submitEquipmentReport,
  submitGodownReport
} from '../api/staff/staffInspections';
import { Type, SubCategory } from '../../shared/utilities/enum/type';

// Import equipment report map from config
// Import our direct mapping function
import { getEquipmentComponent } from '../StaffComponents/fertilizers/manufacturing/equipment-forms/categoryToComponentMap';
import { FertilizersManufacturingLicenseAmendments } from '../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';

export const useFertilizerInspection = (modalTriggerRef?: RefObject<(() => void) | null>) => {
  const [applicationData, setApplicationData] = useState<ApplicationStatus | undefined>();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [equipmentIndex, setEquipmentIndex] = useState(0);
  const [equipmentCategories, setEquipmentCategories] = useState<string[]>([]);
  const [initialStepSet, setInitialStepSet] = useState(false); // Flag to track if initial step has been set

  // EXACT WEB LOGIC: Determine initial step based on API data
  const determineInitialStep = useCallback((data: ApplicationStatus): number => {
    const verificationData = data.verificationData as Partial<FertilizerFandA2InspectionReport>;


    // EXACT WEB LOGIC: PRIORITY 1 - Amendment with "Addition of Fertilizers" → Step 3
    if (
      verificationData &&
      data.application?.amendmentData &&
      (data.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
          'Addition of Fertilizers'
      )
    ) {
      return 3; // SKIP STEPS 1 & 2!
    }

    // EXACT WEB LOGIC: PRIORITY 2 - Godown details exist but NO address → Step 4
    if (
      verificationData?.godownInspectionDetails &&
      verificationData.godownInspectionDetails.length > 0 &&
      !verificationData?.address
    ) {
      return 4; // SKIP STEPS 1, 2 & 3!
    }

    // EXACT WEB LOGIC: DEFAULT - Start at step 1 for all other cases
    return 1;
  }, []);

  // EXACT WEB LOGIC: Extract equipment categories based on license data
  const extractEquipmentCategories = useCallback((data: ApplicationStatus): string[] => {
    const categories: string[] = [];

    // Check for F License subcategories
    // EXACT WEB LOGIC: Access item.name from each subcategory (matching web version exactly)
    const fLicenseSubCategories = (data.application?.formData as any)?.fLicenseSubCategories?.map((item: any) => item.name) || [];

    // Check for A2 License subcategories
    // EXACT WEB LOGIC: Access item.name from each subcategory (matching web version exactly)
    const a2LicenseSubCategories = (data.application?.formData as any)?.a2LicenseSubCategories?.map((item: any) => item.name) || [];

    // Check for renewal F License subcategories
    // EXACT WEB LOGIC: Access item.name from each subcategory (matching web version exactly)
    const renewalFSubCategories = (data.application?.renewalData as any)?.renewalFormData?.fLicenseSubCategories?.map((item: any) => item.name) || [];

    // Check for amendment data
    const amendmentData = data.application?.amendmentData as any;
    // EXACT WEB LOGIC: Access item.name from each fertilizer type (matching web version exactly)
    const amendmentFertilizers = amendmentData?.additionOfFertilizers?.fertilizersType?.map((item: any) => item.name) || [];

    // EXACT WEB LOGIC: Extract product details for grade filtering
    const productDetails: any[] = (data.application?.formData as any)?.productDetails || [];
    const allChosenGrades: string[] = productDetails.flatMap((item) => item.chooseGrades || []);

    // EXACT WEB LOGIC: Check for special phosphate grades (required for STRAIGHT_PHOSPHOROUS_FERTILIZERS)
    const hasSpecialPhosphate =
      allChosenGrades.includes('Single Super Phosphate (16% P2O5 Granulated) | AP::16%') ||
      allChosenGrades.includes('Single Super Phosphate (16% P2O5 Powdered) | AP::16%');

    // Determine which categories to use based on application type and data
    let rawSubcategories: string[] = [];

    if (data.application?.applicationForm?.type === Type.RENEWAL && renewalFSubCategories.length > 0) {
      rawSubcategories = renewalFSubCategories;
    } else if (amendmentData?.firmType?.includes('Addition of Fertilizers')) {
      rawSubcategories = amendmentFertilizers;
    } else {
      rawSubcategories = fLicenseSubCategories.length > 0 ? fLicenseSubCategories : a2LicenseSubCategories;
    }

    // EXACT WEB LOGIC: No mapping needed - we now get human-readable names directly from API (matching web version exactly)

    // EXACT WEB LOGIC: Process subcategories following web app logic
    const validCategories: string[] = [];

    
    rawSubcategories.forEach((sub) => {
      // Exclude "Other State mixtures of micronutrients" from equipment categories (handled via special branch)
      if (sub === 'Other State mixtures of micronutrients') {
        return;
      }
      // EXACT WEB LOGIC: Handle STRAIGHT_PHOSPHOROUS_FERTILIZERS specially (requires specific phosphate grades)
      if (sub === 'Straight Phosphorus Fertilizers') {
        // Only include if special phosphate grades exist
        if (hasSpecialPhosphate) {
          validCategories.push(sub);
        }
        return;
      }

      // EXACT WEB LOGIC: Handle biostimulant categories - expand to specific grades
      const biostimulantCategories = [
        'Humic Acid & Fulvic Acid & their derivatives - Bio Stimulants',
        'Sea weed extract - Bio Stimulants',
        'Botanical Extract - Bio Stimulants',
        'Mixed Formulations of Bio Stimulants',
        'Protein Hydrolysates & Amino Acids - Bio Stimulants',
        'Cell free Microbial Products- Bio Stimulants',
        'Live Microorganisms - Bio Stimulants',
        'Bio chemicals- Bio Stimulants',
      ];

      if (biostimulantCategories.includes(sub)) {
        // EXACT WEB LOGIC: Expand biostimulant categories to specific grades based on application type
        let grades: string[] = [];
        const type = data.application?.applicationForm?.type;

        if (type === Type.NEW) {
          // For NEW applications, get grades from formData.productDetails
          const productGrades = productDetails.find((item: any) => item.nameOfProduct === sub)?.chooseGrades;
          if (productGrades) grades = productGrades;
        } else if (type === Type.AMMENDMENT) {
          // For AMENDMENT applications, get grades from amendmentData.additionOfA2Products.productDetails
          const amendmentProductDetails = amendmentData?.additionOfA2Products?.productDetails || [];
          const productGrades = amendmentProductDetails.find((item: any) => item.nameOfProduct === sub)?.chooseGrades;
          if (productGrades) grades = productGrades;
        } else if (type === Type.RENEWAL) {
          // For RENEWAL applications, get grades from renewalData.renewalFormData.praposedData.productA2Details
          const renewalProductDetails = (data.application?.renewalData as any)?.renewalFormData?.praposedData?.productA2Details || [];
          const productGrades = renewalProductDetails.find((item: any) => item.nameOfProduct === sub)?.chooseGrades;
          if (productGrades) grades = productGrades;
        }

        // Only add grades that have valid equipment components (match web intent)
        grades.forEach((grade) => {
          if (grade && typeof grade === 'string') {
            const hasComponent = getEquipmentComponent(grade);
            if (hasComponent) {
              validCategories.push(grade);
            } 
          }
        });
      } else {
        // For regular categories, validate they have equipment components before adding
        if (sub && typeof sub === 'string') {
          const hasComponent = getEquipmentComponent(sub);
          if (hasComponent) {
            validCategories.push(sub);
          }
        }
      }
    });

    //Test
    // if(validCategories.length === 0) {
    //   validCategories.push('2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)');
    // }
    return validCategories;
  }, []);

  const fetchApplicationData = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const data = await findApplicationStatusById(id);
      
      // EXACT WEB LOGIC: Set application data with reset logic
      setApplicationData((prevData) => {
        const verificationData = data.verificationData as Partial<FertilizerFandA2InspectionReport>;
        
        // EXACT WEB LOGIC: Reset logic for step 4 (matches web exactly)
        if (prevData && prevData.verificationData && 
            !(prevData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails && 
            currentStep === 4) {
          // Reset step if condition no longer holds
          setCurrentStep(1);
        }
        
        return data;
      });

      // Extract equipment categories first (needed for initial step parity)
      const categories = extractEquipmentCategories(data);
      setEquipmentCategories(categories);

      // EXACT WEB LOGIC: Set initial step based on data (only once)
      if (!initialStepSet) {
        const verificationData = data.verificationData as Partial<FertilizerFandA2InspectionReport>;
        let initialStep = determineInitialStep(data);

        // Parity: if manufacturing address exists (step 1 captured) and we have equipment forms, start at step 3
        // unless godown-without-address rule already forced step 4 or amendment rule forced step 3.
        if (initialStep === 1 && verificationData?.address && categories.length > 0) {
          initialStep = 3;
        }
        setCurrentStep(initialStep);
        setInitialStepSet(true);
      }

      // Reset equipment index when categories change
      setEquipmentIndex(0);

    } catch (error) {
      console.error('Error fetching application data:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [determineInitialStep, extractEquipmentCategories, initialStepSet]);

  // EXACT WEB LOGIC: Address comparison (strict, includes coordinates)
  const areAddressesEqual = useCallback((addr1: any, addr2: any): boolean => {
    if (!addr1 && !addr2) return true;
    if (!addr1 || !addr2) return false;

    const addressKeys = [
      'doorNo',
      'location',
      'vtc',
      'mmc',
      'subDivision',
      'district',
      'state',
      'pinCode',
      'coordinates',
    ];

    return addressKeys.every((key) => addr1[key] === addr2[key]);
  }, []);


  // EXACT WEB LOGIC: Check if step 3 should be skipped when equipment categories are empty
  useEffect(() => {
    if (currentStep === 3 && applicationData) {
      if (equipmentCategories.length === 0) {
        setCurrentStep(4);
        return;
      }
    }
  }, [currentStep, equipmentCategories, applicationData, setCurrentStep]);

  // EXACT WEB LOGIC: getNextValidStep function (matches web exactly)
  const getNextValidStep = useCallback((currentStep: number): number => {
    // EXACT WEB LOGIC: Special skip from step 3 to step 5 (OTP modal) - matches web exactly
    const reportData = applicationData?.verificationData as Partial<FertilizerFandA2InspectionReport>;
    
    if (currentStep === 3 && reportData?.address && !reportData?.godownInspectionDetails) {
      return 5; // Skip to step 5 (OTP modal) - matches web exactly
    }
    
    const nextStep = Math.min(currentStep + 1, 5); // Max step is 5 (OTP modal) - matches web exactly
    return nextStep;
  }, [applicationData]);



  // EXACT WEB LOGIC: Handle next step with proper route-based API calls
  const handleNextStep = useCallback(async (
    data: Partial<FertilizerFandA2InspectionReport>,
    options?: { type?: 'manufacturing' | 'equipment' | 'godown' | 'final' }
  ) => {
    if (!applicationData) return;

    try {

      // Create updated data object (don't update state yet - follow web's pessimistic pattern)
      const prevVer = (applicationData.verificationData as FertilizerFandA2InspectionReport) || ({} as FertilizerFandA2InspectionReport);
      const mergedVer: FertilizerFandA2InspectionReport = {
        ...prevVer,
        ...(data as Partial<FertilizerFandA2InspectionReport>),
      } as FertilizerFandA2InspectionReport;

      // Protect critical fields from being overwritten with undefined
      mergedVer.address = (data as Partial<FertilizerFandA2InspectionReport>)?.address ?? prevVer?.address;
      mergedVer.godownInspectionDetails = (data as Partial<FertilizerFandA2InspectionReport>)?.godownInspectionDetails ?? prevVer?.godownInspectionDetails;
      mergedVer.saleInspectionDetails = {
        ...(prevVer?.saleInspectionDetails || {}),
        ...((data as Partial<FertilizerFandA2InspectionReport>)?.saleInspectionDetails || {}),
      } as any;
      mergedVer.equipmentInspectionReport = {
        ...(prevVer?.equipmentInspectionReport || {}),
        ...((data as Partial<FertilizerFandA2InspectionReport>)?.equipmentInspectionReport || {}),
      } as any;

      const updatedData: ApplicationStatus = {
        ...applicationData,
        verificationData: mergedVer,
      };

      let response: any;

      // EXACT WEB LOGIC: Route-based API calls based on step type
      if (options?.type === 'manufacturing') {
        // Step 1 & 2: Use manufacturing route (FertilizersFandA2InspectionReport)
        response = await submitFertilizerInspectionReport(updatedData);

        const treatedSuccess = response?.isSigned === true || response?.success === true || response === true;
        if (treatedSuccess) {
          // EXACT WEB LOGIC: Handle step progression after successful manufacturing submission
          const nextStep = getNextValidStep(currentStep);

          // EXACT WEB LOGIC: Check for special case - "Other State mixtures of micronutrients"
          const formData = applicationData?.application?.formData as any;
          const renewalData = applicationData?.application?.renewalData as any;
          if (applicationData.application?.applicationForm?.type === Type.RENEWAL && renewalData?.renewalFormData?.fLicenseSubCategories) {
            const renewalFSubCategories = renewalData.renewalFormData.fLicenseSubCategories;

            // EXACT WEB LOGIC: If only 1 subcategory and it's "Other State mixtures of micronutrients"
            if (renewalFSubCategories.length === 1 &&
              renewalFSubCategories.some((item: any) => item.name === 'Other State mixtures of micronutrients')) {


              if (currentStep === 2) {
                // Check if addresses are equal for step 2 completion
                const manufacturingAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.address;
                const godownAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.[0]?.address;

                const addressesEqual = areAddressesEqual(manufacturingAddress, godownAddress);
                if (addressesEqual ||
                  !(updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails ||
                  (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 0) {

                  // Addresses are equal or no godown needed - show OTP modal directly
                  if (modalTriggerRef?.current) {
                    modalTriggerRef.current();
                  }
                  setApplicationData(updatedData);
                  return;
                } else {
                  // Addresses are different - skip to godown step (step 4)
                  setCurrentStep(4);
                  setApplicationData(updatedData);
                  return;
                }
              }
            }
          }

          // EXACT WEB LOGIC: General F-license micronutrients special-case (applies to all types)
          if (formData?.fLicenseSubCategories &&
              formData.fLicenseSubCategories.length === 1 &&
              formData.fLicenseSubCategories.some((item: any) => item.name === 'Other State mixtures of micronutrients')) {
            const manufacturingAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.address;
            const godownAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.[0]?.address;
            const addressesEqual = areAddressesEqual(manufacturingAddress, godownAddress);

            if (addressesEqual ||
                !(updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails ||
                (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 0) {
              if (modalTriggerRef?.current) {
                modalTriggerRef.current();
              }
              setApplicationData(updatedData);
              return;
            } else {
              setCurrentStep(4);
              setApplicationData(updatedData);
              return;
            }
          }

          // EXACT WEB LOGIC: Normal step progression (matching web exactly)
          const nextStepForManufacturing = getNextValidStep(currentStep);
          
          // EXACT WEB LOGIC: Handle step 5 (OTP modal) in mobile architecture
          if (nextStepForManufacturing === 5) {
            if (modalTriggerRef?.current) {
              modalTriggerRef.current();
            }
            setApplicationData(updatedData);
            return;
          }
          
          // EXACT WEB LOGIC: NEW application type logic (matching web exactly)
          if ((applicationData.application?.applicationForm?.type as any) === Type.NEW) {
            
            // EXACT WEB LOGIC: Check address equality for NEW applications - use only verificationData addresses
            const verDataRef = updatedData.verificationData as FertilizerFandA2InspectionReport;
            const manufacturingAddress = verDataRef?.address;
            const godownAddress = verDataRef?.godownInspectionDetails?.[0]?.address;
            
            const addressesEqual = areAddressesEqual(manufacturingAddress, godownAddress);

            if ((addressesEqual && equipmentCategories.length === 0) ||
                !(updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails ||
                (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 0) {
              if (modalTriggerRef?.current) {
                modalTriggerRef.current();
                return;
              }
            }
            
            setCurrentStep(nextStepForManufacturing + 1);
          } else {
            setCurrentStep(nextStepForManufacturing);
          }
          // Update local state ONLY after successful API response
          setApplicationData(updatedData);
        }
        return; // Exit early, don't fall through to fallback

      } else if (options?.type === 'equipment') {
        // Step 3: Use equipment route (equipmentReports)
        // Send human-readable category directly to match web backend expectation
        const currentCategory = equipmentCategories[equipmentIndex];
        
        response = await submitEquipmentReport(updatedData, currentCategory);

        const treatedSuccess = response?.isSigned === true || response?.success === true || response === true;
        if (treatedSuccess) {
          // EXACT WEB LOGIC: Handle sub-step logic (matches web exactly)
          const subLen = equipmentCategories.length;
          const isSubStep = true; // Mobile always uses sub-steps for equipment
          
          if (isSubStep && subLen > 0) {
            // EXACT WEB LOGIC: Check if this is the LAST equipment form
            const isLastEquipmentForm = equipmentIndex === subLen - 1;
            
            if (isLastEquipmentForm) {
              
              // EXACT WEB LOGIC: Check for amendment case - show OTP modal directly
              if (applicationData.application?.amendmentData && 
                  (applicationData.application?.amendmentData as any)?.firmType?.includes('Addition of Fertilizers')) {
                if (modalTriggerRef?.current) {
                  modalTriggerRef.current();
                }
                setApplicationData(updatedData);
                return;
              }
              
              // EXACT WEB LOGIC: Check address equality - if addresses are same or no godown details, show OTP modal
              const manufacturingAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.address;
              const godownAddress = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.[0]?.address;
              
              const addressesEqual = areAddressesEqual(manufacturingAddress, godownAddress);
              if (addressesEqual ||
                  !(updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails ||
                  (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 0) {
                if (modalTriggerRef?.current) {
                  modalTriggerRef.current();
                }
                setApplicationData(updatedData);
        return;
      }

              // EXACT WEB LOGIC: Addresses are different - go to godown step

              const nextStep = getNextValidStep(currentStep);
              
              // EXACT WEB LOGIC: Handle step 5 (OTP modal) in mobile architecture
              if (nextStep === 5) {
                if (modalTriggerRef?.current) {
                  modalTriggerRef.current();
                }
                setApplicationData(updatedData);
                return;
              }
              
              setCurrentStep(nextStep);
              setApplicationData(updatedData);
            } else {
              // EXACT WEB LOGIC: Not the last equipment form - move to next equipment form
              setEquipmentIndex(equipmentIndex + 1);
              setApplicationData(updatedData);
            }
          } else {
            // EXACT WEB LOGIC: Fallback for non-sub-step case
            const nextStep = getNextValidStep(currentStep);
            setCurrentStep(nextStep);
            setApplicationData(updatedData);
          }
        } else {
          console.error('fertilizerInspection: Equipment submission did not return isSigned === true');
          return;
        }
        return; // Exit early, don't fall through to fallback

      } else if (options?.type === 'godown') {
        // Step 4: Use godown route (godownReports)

        const godownDetails = (updatedData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails;
        if (!updatedData.id || !godownDetails) return;

        response = await submitGodownReport(updatedData.id, godownDetails);

        if (response?.isSigned === true) {
          // EXACT WEB LOGIC: Handle godown completion - show OTP modal directly
         
          
          // Update local state ONLY after successful API response
          setApplicationData(updatedData);
          
          // Show OTP modal directly - exactly like web!
          if (modalTriggerRef?.current) {
            modalTriggerRef.current();
          }
        }
        return; // Exit early, don't fall through to fallback

      } else {
        // FALLBACK MECHANISM: Only use updateApplicationStatusById when no specific route matches
        // This matches the web's fallback pattern exactly
        response = await updateApplicationStatusById(updatedData.id ?? '', updatedData);

        if (response) {
          // Update local state ONLY after successful API response
          setApplicationData(response as ApplicationStatus);

          // Handle step progression for fallback case
          const nextStep = getNextValidStep(currentStep);
          
          // EXACT WEB LOGIC: Handle step 5 (OTP modal) in mobile architecture
          if (nextStep === 5) {
           
            if (modalTriggerRef?.current) {
              modalTriggerRef.current();
            }
            return;
          }
          
        setCurrentStep(nextStep);
      }
      }
    } catch (error) {
      throw error;
    }
  }, [applicationData, currentStep, setCurrentStep, setApplicationData, getNextValidStep, modalTriggerRef, areAddressesEqual]);


  const handlePreviousStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleEquipmentPrevious = useCallback(() => {
    if (equipmentIndex > 0) {
      setEquipmentIndex(equipmentIndex - 1);
    } else {
      // Move to previous step
      setCurrentStep(currentStep - 1);
    }
  }, [equipmentIndex, currentStep]);

  // EXACT WEB LOGIC: Handle equipment form completion
  const handleEquipmentNext = useCallback(async (data: Partial<FertilizerFandA2InspectionReport>) => {
    await handleNextStep(data, { type: 'equipment' });
  }, [handleNextStep]);

  // EXACT WEB LOGIC: Handle godown form completion
  const handleGodownComplete = useCallback(async (data: Partial<FertilizerFandA2InspectionReport>) => {
    await handleNextStep(data, { type: 'godown' });
  }, [handleNextStep]);

  // EXACT WEB LOGIC: Handle step two completion (manufacturing step)
  const handleStepTwoComplete = useCallback(async (data: Partial<FertilizerFandA2InspectionReport>) => {
    await handleNextStep(data, { type: 'manufacturing' });
  }, [handleNextStep]);

  return {
    applicationData,
    loading,
    currentStep,
    equipmentIndex,
    equipmentCategories,
    fetchApplicationData,
    handleNextStep,
    handlePreviousStep,
    handleEquipmentPrevious,
    getNextValidStep,
    setCurrentStep,
    areAddressesEqual,
    handleEquipmentNext,
    handleGodownComplete,
    handleStepTwoComplete,
  };
};
