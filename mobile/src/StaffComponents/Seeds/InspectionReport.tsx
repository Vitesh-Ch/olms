import { Control, Path, FieldErrors } from "react-hook-form";
import { ApplicationStatus } from "../../../shared/interfaces/applicationStatus/applicationStatus.interface";
import { SeedsInspectionReport } from "../../../shared/interfaces/seeds/reports/seedsInspectionReport.interface";
import React, { FC, useEffect } from "react";
import { StyleSheet, Text, View, ScrollView } from "react-native";
import OLMSAddressField from "../../shared/components/OLMSAddressField";
import OLMSInputField from "../../shared/components/OLMSInputField";
import OLMSDatePicker from "../../shared/components/OLMSDatePicker";
import OlmsFileUploader from "../../shared/components/OLMSFileUploader";
import { theme } from "../../theme/core";
import { Level } from "../../../shared/utilities/enum/level";

interface InspectionBlockProps {
  namePrefix: Path<SeedsInspectionReport>;
  title: string;
  control: Control<Partial<SeedsInspectionReport>>;
  applicationData: ApplicationStatus;
  id?: string; // For file upload functionality
  errors: FieldErrors<Partial<SeedsInspectionReport>>;
}

const InspectionBlock: FC<InspectionBlockProps> = ({ 
  control, 
  namePrefix, 
  title, 
  applicationData,
  id,
  errors
}) => {


  // Helper function to handle file removal
  const handleFileRemove = (fieldName: Path<SeedsInspectionReport>, url: string) => {
    // Implementation for file removal - this would need to be connected to your file handling logic
    console.log('Remove file:', fieldName, url);
  };

  // Helper function to get error message for a field
  const getFieldError = (fieldName: string): string | undefined => {
    try {
      // Access nested errors properly using dot notation
      const fieldPath = `${namePrefix}.${fieldName}`;
      

      
      // Utility function to get nested object value by path
      const getNestedValue = (obj: any, path: string) => {
        return path.split('.').reduce((current, key) => {
          return current && typeof current === 'object' ? current[key] : undefined;
        }, obj);
      };
      
      // Try to get the error using the utility function
      const error = getNestedValue(errors, fieldPath);
     // console.log('Found error:', error);
      return error?.message;
    } catch (error) {
      console.error('Error accessing field error:', error);
      return undefined;
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>{title}</Text>
        
        {/* Address Field - Only show if not sameSaleStorageProcessingDetails */}
        {namePrefix !== 'sameSaleStorageProcessingDetails' && (
          <OLMSAddressField
            control={control}
            namePrefix={`${namePrefix}.siteAddress` as keyof SeedsInspectionReport} 
            isState={false}
            isGeo={true}
            editable={false}
            isDisable={true}
          />
        )}

        {/* Site Photo Upload */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Site Photo</Text>
          <Text style={styles.fieldSubLabel}>Upload a photograph of the premises.</Text>
          <OlmsFileUploader
            control={control}
            name={`${namePrefix}.sitePhoto` as Path<SeedsInspectionReport>}
            title="Site Photo"
            label="sitePhoto"
            id={id || ''}
            onRemove={(url) => handleFileRemove(`sitePhoto` as Path<SeedsInspectionReport>, url)}
            editable={true}
          />
        </View>

        {/* Premises Details Section */}
        <Text style={styles.sectionTitle}>Premises Details</Text>

        {/* Name Board Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether Name Board of Firm is Fixed Firmly (Banners Are Strictly Not Allowed)
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.nameBoard` as Path<SeedsInspectionReport>}
            label="Name Board Fixed"
            errorMessage={getFieldError('nameBoard')}
            //placeholder="Is name board fixed?"
            multiline={false}
          />
        </View>

        {/* Stock Board Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether Stock and Price Board Exhibited
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.stockBoard` as Path<SeedsInspectionReport>}
            label="Stock and Price Board Exhibited"
            errorMessage={getFieldError('stockBoard')}
            //placeholder="Is stock and price board exhibited?"
            multiline={false}
          />
        </View>

        {/* Used For Sale Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether premises is used for Sale/ Storage/Processing & Packing
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.usedForSale` as Path<SeedsInspectionReport>}
            label="Premises Usage"
            errorMessage={getFieldError('usedForSale')}
            //placeholder="Premises Usage"
            disabled={true}
            multiline={false}
          />
        </View>

        {/* Space Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Availability of Space for Sale/ Stock/ Processing & Packing
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.space` as Path<SeedsInspectionReport>}
            label="Space Details"
            errorMessage={getFieldError('space')}
           // placeholder="Space in Sq Ft or Capacity in MTs"
            multiline={false}
          />
        </View>

        {/* Ventilation Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Mention about ventilation, type of floor & roof of the premises
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.ventilation` as Path<SeedsInspectionReport>}
            label="Ventilation"
            errorMessage={getFieldError('ventilation')}
            //placeholder="Describe Ventilation"
            //multiline={true}
          />
        </View>

        {/* Processing Type Field - Conditional */}
        {(namePrefix.startsWith('processingInspectionDetails') || 
          (applicationData.application?.applicationForm?.level === Level.STATE && 
           (applicationData.verificationData as SeedsInspectionReport)?.processingInspectionDetails && 
           namePrefix.startsWith('sameSaleStorageProcessingDetails'))) && (
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>
              If Processing & Packing premises, mention whether Own/ Custom processing
            </Text>
            <OLMSInputField
              control={control}
              name={`${namePrefix}.ifProcessAndPacking` as Path<SeedsInspectionReport>}
              label="Processing Type"
              errorMessage={getFieldError('ifProcessAndPacking')}
              //placeholder="Own/Custom/None"
              //multiline={false}
            />
          </View>
        )}

        {/* Processing Machinery Field - Conditional */}
        {(namePrefix.startsWith('processingInspectionDetails') || 
          (applicationData.application?.applicationForm?.level === Level.STATE && 
           (applicationData.verificationData as SeedsInspectionReport)?.processingInspectionDetails && 
           namePrefix.startsWith('sameSaleStorageProcessingDetails'))) && (
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>
              Processing Machinery Available in the Premises
            </Text>
            <OLMSInputField
              control={control}
              name={`${namePrefix}.processingMachinery` as Path<SeedsInspectionReport>}
              label="List machinery available"
              errorMessage={getFieldError('processingMachinery')}
              //placeholder="List machinery available"
              //multiline={true}
            />
          </View>
        )}

        {/* APSSCA Registration Fields - Conditional */}
        {(namePrefix.startsWith('processingInspectionDetails') || 
          (applicationData.application?.applicationForm?.level === Level.STATE && 
           (applicationData.verificationData as SeedsInspectionReport)?.processingInspectionDetails && 
           namePrefix.startsWith('sameSaleStorageProcessingDetails'))) && (
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>
              Whether Registered with APSSCA, if registered Reg.No and date of validity
            </Text>
            <View style={styles.rowContainer}>
              <View style={styles.halfWidth}>
                <OLMSInputField
                  control={control}
                  name={`${namePrefix}.apsscaRegNo` as Path<SeedsInspectionReport>}
                  label="APSSCA Reg,No"
                  errorMessage={getFieldError('apsscaRegNo')}
                 // placeholder="Registration Number"
                  multiline={false}
                />
              </View>
              <View style={styles.halfWidth}>
                <OLMSDatePicker
                  control={control}
                  name={`${namePrefix}.apsscaValidity` as Path<SeedsInspectionReport>}
                  label="APSSCA Validity Date"
                  errorMessage={getFieldError('apsscaValidity')}
                />
              </View>
            </View>
          </View>
        )}

        {/* Stock Registers Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether Stock Registers Available (Including Processing Unit Registers)
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.stockRegisters` as Path<SeedsInspectionReport>}
            label="Are stock registers available?"
            errorMessage={getFieldError('stockRegisters')}
            //placeholder="Are stock registers available?"
            multiline={false}
          />
        </View>

        {/* Cash/Credit Memo Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether Cash / Credit Memorandum Books Are Available
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.cashOrCredit` as Path<SeedsInspectionReport>}
            label="Cash/Credit Memo Books Available"
            errorMessage={getFieldError('cashOrCredit')}
            //placeholder="Are cash/credit memo books available?"
            multiline={false}
          />
        </View>

        {/* Incompatible Materials Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether Sale/ Stock/ Processing Packing premises are utilized for any other incompatalbe materials like
            Fertilizers, pesticides etc.
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.packingPremises` as Path<SeedsInspectionReport>}
            label="Incompatible Materials"
            errorMessage={getFieldError('packingPremises')}
            //placeholder="Are incompatible materials used?"
            multiline={false}
          />
        </View>

        {/* Form-D Submission Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether the Firm is Submitting Its Form-Ds Regularly
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.formD` as Path<SeedsInspectionReport>}
            label="Form-D Submission"
            errorMessage={getFieldError('formD')}
            //placeholder="Is Form-D submitted regularly?"
            multiline={false}
          />
        </View>

        {/* License Suspension Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether his earlier license was under suspension/ Cancellation
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.underSuspension` as Path<SeedsInspectionReport>}
            label="License Suspension"
            errorMessage={getFieldError('underSuspension')}
            //placeholder="Is license under suspension?"
            multiline={false}
          />
        </View>

        {/* Pending Cases Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Whether any cases/ field complaints pending against the firm (6A Cases, Courtcases, Ht cases, IPC cases etc)
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.anyCases` as Path<SeedsInspectionReport>}
            label="Pending Cases"
            errorMessage={getFieldError('anyCases')}
            //placeholder="Details of any pending cases"
            //multiline={true}
          />
        </View>

        {/* Inspection History Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            History of Previous Inspections & Seed Samplings
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.history` as Path<SeedsInspectionReport>}
            label="Details of previous inspections"
            errorMessage={getFieldError('history')}
            //placeholder="Details of previous inspections"
            //multiline={true}
          />
        </View>

        {/* Specific Recommendations Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            Specific recommendations of the Seed Inspector on the application
          </Text>
          <OLMSInputField
            control={control}
            name={`${namePrefix}.specificRecommendations` as Path<SeedsInspectionReport>}
            label="Specific Recommendations"
            errorMessage={getFieldError('specificRecommendations')}
            //placeholder="Specific Recommendations"
            //multiline={true}
          />
        </View>
      </View>
    </ScrollView>
  );
}

export default InspectionBlock;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  content: {
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 2,
    borderColor: '#C1C1C1',
    borderRadius: 8,
    marginTop: 24,
    marginBottom: 64,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 16,
    marginTop: 8,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginBottom: 8,
  },
  fieldSubLabel: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_light_gray_2,
    marginBottom: 8,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
});