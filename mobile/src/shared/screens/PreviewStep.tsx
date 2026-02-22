import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, Platform, Text, Alert } from 'react-native';
import Pdf from 'react-native-pdf';
import { theme } from '../../theme/core';
import {
  PesticidesApplication,
  RenewalApplicationType,
  SeedsApplicationType,
} from '../../../shared/interfaces/seeds/seedsTypes';
import OLMSButton from '../../shared/components/OLMSButton';
import { Messages } from '../../../shared/utilities/messages';
import { usePreview } from '../../composable/Pdf';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { downloadPDF } from '../../shared/utilities/pdf-download';
import { formStyles } from '../../seeds/steps/formstyles';
import { ScrollView } from 'react-native-gesture-handler';
import ChecklistModal, { LicenseType } from '../../home/ChecklistModal';
import { License } from '../../../shared/interfaces/checkList/checkListType';
import RNFS from 'react-native-fs';
import { FertilizerManufacturingA2LicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { Level } from '../../../shared/utilities/enum/level';
import { FertilizersWholesaleApplication } from '../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizerRetailApplication } from '../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';

interface Step {
  seedsApplication: SeedsApplicationType | RenewalApplicationType | PesticidesApplication | FertilizerManufacturingA2LicenseApplication | FertilizersWholesaleApplication | FertilizerRetailApplication| FertilizersManufacturingFLicenseApplication;
  path?: string;
  nextStep: () => void;
  prevStep: () => void;
  isRenewal?: boolean;
  licenseType?: LicenseType;
  form: 'FORM-A' | 'FORM-A1' | 'FORM-C' | 'FORM-III' | 'FORM-D';
  license?: License | undefined;
  url?: string;
  level?: Level;
}

const PreviewStep: React.FC<Step> = ({
  seedsApplication,
  path,
  nextStep,
  prevStep,
  isRenewal,
  licenseType,
  form,
  license,
  url,
  level,
}) => {

  const pdfRef = useRef<Pdf | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>();
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [checklistVisible, setChecklistVisible] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState<string | null>(null);

  //console.log("Renewal",seedsApplication)
  const { seedsPdfPreview, seedsFormCPreview,renewalPdfPreview, fertilizersA2FormA1Preview, fertilizersFFormDPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const savePdfToFile = async (pdfData: string | Uint8Array, fileName: string) => {
    try {
      let cleanBase64: string;
      
      // Handle different input types
      if (typeof pdfData === 'string') {
        // Handle base64 string input
        cleanBase64 = pdfData.replace(/^data:application\/pdf;base64,/, '');
      } else if (pdfData instanceof Uint8Array) {
        // Convert Uint8Array to base64 string
        const binaryString = Array.from(pdfData, byte => String.fromCharCode(byte)).join('');
        cleanBase64 = btoa(binaryString);
      } else {
        throw new Error('Invalid PDF data type. Expected string or Uint8Array.');
      }
      
      // Create a unique filename to avoid conflicts
      const timestamp = Date.now();
      const uniqueFileName = `${timestamp}_${fileName}`;
      const path = `${RNFS.CachesDirectoryPath}${uniqueFileName}`;
      
     
      
      await RNFS.writeFile(path, cleanBase64, 'base64');
     
      // Verify file exists
      const exists = await RNFS.exists(path);
      if (exists) {
        
        setStoragePath(`file://${path}`);
        // Also set pdfBase64 for consistency
        setPdfBase64(`data:application/pdf;base64,${cleanBase64}`);
      } else {
       
        throw new Error('Failed to save PDF file');
      }
    } catch (error) {
      
      // If file saving fails, still try to display using base64
      let cleanBase64: string;
      if (typeof pdfData === 'string') {
        cleanBase64 = pdfData.replace(/^data:application\/pdf;base64,/, '');
      } else if (pdfData instanceof Uint8Array) {
        const binaryString = Array.from(pdfData, byte => String.fromCharCode(byte)).join('');
        cleanBase64 = btoa(binaryString);
      } else {
        throw new Error('Invalid PDF data type in error handling.');
      }
      setPdfBase64(`data:application/pdf;base64,${cleanBase64}`);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        showLoading();
        setPdfLoading(true);
        setPdfError(null);
       
       
        if (form === 'FORM-A') {
          if (seedsApplication?.id && path) {
           
            const result = await seedsPdfPreview(seedsApplication.id, path);
            
            
            if (result?.data?.base64) {
              
              
              // Validate base64 data
              if (result.data.base64.length < 100) {
                
                setPdfError('Invalid PDF data received');
                throw new Error('Invalid PDF data received');
              }
              
              await savePdfToFile(result.data.base64, '/formA.pdf');
              setPdfLoading(false);
            } else {
             
              setPdfError('No PDF data received from server');
              throw new Error('No PDF data received from server');
            }
          } else {
           
            setPdfError('Application ID is required');
            throw new Error('Application ID or path is required');
          }
        } else if (form === 'FORM-A1') {
          if (seedsApplication?.id) {
            const result = await fertilizersA2FormA1Preview(String(seedsApplication.id), 'NEW', 'A2');
            if (result?.base64 && result.base64.length >= 100) {
              await savePdfToFile(result.base64, '/formA1.pdf');
              setPdfLoading(false);
            } else {
              setPdfError('No PDF data received for Form A1');
              throw new Error('No PDF data received for Form A1');
            }
          } else {
            setPdfError('Application ID is required for Form A1');
            throw new Error('Application ID is required for Form A1');
          }
        } else if (form === 'FORM-C') {
          if (license?.id && seedsApplication?.id) {
              const result = await seedsFormCPreview(license.id, level as Level, seedsApplication.id);
             
            if (result) {
              await savePdfToFile(result, '/formC.pdf');
              setPdfLoading(false);
            } else {
              setPdfError('No PDF data received for FORM-C');
              throw new Error('No PDF data received for FORM-C');
            }
          } else {
            setPdfError('License ID is required for FORM-C');
            throw new Error('License ID is required for FORM-C');
          }
        } else if (form === 'FORM-III') {
          if (url) {
           
            const result = await renewalPdfPreview(url);
            if (result?.data?.base64) {
              setPdfBase64(`data:application/pdf;base64,${result.data.base64}`);
              setPdfLoading(false);
            } else {
              setPdfError('No PDF data received for FORM-III');
              throw new Error('No PDF data received for FORM-III');
            }
          } else {
            setPdfError('URL is required for FORM-III');
            throw new Error('URL is required for FORM-III');
          }
        } else if (form === 'FORM-D') {
          if (seedsApplication?.id) {
            const result = await fertilizersFFormDPreview(String(seedsApplication.id), isRenewal ? 'RENEWAL' : 'NEW', 'F');
            if (result?.base64 && result.base64.length >= 100) {
              await savePdfToFile(result.base64, '/formD.pdf');
              setPdfLoading(false);
            } else {
              setPdfError('No PDF data received for Form D');
              throw new Error('No PDF data received for Form D');
            }
          } else {
            setPdfError('Application ID is required for Form D');
            throw new Error('Application ID is required for Form D');
          }
        }
      } catch (error: unknown) {
        console.error('Error fetching PDF:', error);
        setPdfError(error instanceof Error ? error.message : 'Unknown error occurred');
        // Show user-friendly error message
        Alert.alert(
          'PDF Loading Error',
          'Failed to load the PDF. Please try again or contact support if the issue persists.',
          [{ text: 'OK' }]
        );
      } finally {
        hideLoading();
      }
    };
    
    fetchData();
  }, [seedsApplication?.id, license?.id, url, form, path]);

  const handlePrevious = () => {
    prevStep();
  };

  const handleDownload = async () => {
    try {
      showLoading();
      if (pdfBase64) {
        await downloadPDF(pdfBase64, form);
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
    } finally {
      hideLoading();
    }
  };

  const openCheckList = () => {
    setChecklistVisible(true);
  };

  const handleNext = () => {
    nextStep();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={{ justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center' }}>
        <Text style={styles.formAText}>{form}</Text>
        {isRenewal && (
          <View>
            <OLMSButton
              title="Required Documents"
              onPress={openCheckList}
              buttonSizeStyle={styles.checklistBtn}
              buttonStyle={formStyles.PreviewButton}
            />
          </View>
        )}
      </View>
      <Text
        style={
          styles.formAHelpText
        }>{`Download ${form}, sign it manually, and re-upload it in the next step.`}</Text>
      <View style={styles.pdfContainer}>
        {pdfError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error loading PDF: {pdfError}</Text>
            <OLMSButton
              title="Retry"
              onPress={() => {
                setPdfError(null);
                setPdfLoading(true);
                // Trigger the useEffect again by updating a dependency
                setPdfBase64(undefined);
                setStoragePath(null);
              }}
              buttonSizeStyle={styles.retryButtonSize}
              buttonStyle={formStyles.PreviewButton}
            />
          </View>
        ) : pdfLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading PDF...</Text>
          </View>
        ) : (pdfBase64 || storagePath) ? (
          <Pdf
            ref={pdfRef}
            source={{
              uri: form === 'FORM-III' ? pdfBase64 : (storagePath || pdfBase64),
              cache: true,
            }}
            onLoadComplete={(numberOfPages, filePath) => {
              hideLoading();
            }}
            onLoadProgress={(percent) => {
              console.log('PDF loading progress:', percent);
            }}
            onError={(error) => {
              hideLoading();
              
              // If file path failed, try base64 directly
              if (storagePath && pdfBase64 && storagePath !== pdfBase64) {
                setStoragePath(null); // Force using base64
              } else {
                setPdfError('Failed to display PDF');
                Alert.alert(
                  'PDF Display Error',
                  'Failed to display the PDF. Please try again.',
                  [{ text: 'OK' }]
                );
              }
            }}
            onPageChanged={(page, numberOfPages) => {
              console.log('PDF page changed:', page, 'of', numberOfPages);
            }}
            style={styles.pdf}
          />
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No PDF data available</Text>
          </View>
        )}
      </View>
      <OLMSButton
        title="Download"
        onPress={handleDownload}
        disabled={!(pdfBase64 || storagePath)}
        buttonSizeStyle={styles.downloadButtonSize}
        buttonStyle={formStyles.PreviewButton}
      />
      <View style={formStyles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev={true}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleNext}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
      {isRenewal && (
        <ChecklistModal
          onClose={() => setChecklistVisible(false)}
          visible={checklistVisible}
          licenseType={licenseType || LicenseType.SEED_DISTRICT_RENEWAL}
        />
      )}
    </ScrollView>
  );
};

export default PreviewStep;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
  },
  pdfContainer: {
    width: '100%',
    height: Dimensions.get('window').height,
    marginTop: 10,
    overflow: 'hidden',
  },

  pdf: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    width: 100,
    marginRight: 250,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '500',
  },
  horizontalLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '100%',
    marginTop: Platform.OS === 'android' ? 10 : 5,
  },
  formAText: {
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_large,
  },
  formAHelpText: {
    color: theme.colors.olms_error_red,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  downloadButtonSize: { width: 150, marginTop: 20 },
  checklistBtn: { width: 150 },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.olms_light_gray,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_medium,
    textAlign: 'center',
    marginBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.olms_light_gray,
  },
  loadingText: {
    color: theme.colors.olms_dark_teal,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
  },
  retryButtonSize: { width: 150 },
});
 
