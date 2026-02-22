import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Alert, Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import Pdf from 'react-native-pdf';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import RNFS from 'react-native-fs';
import { usePreview } from '../../../../composable/Pdf';

interface UploadedPdfPreviewProps<TApp = unknown, TNext = unknown> {
  application: TApp;
  formType: 'Form-A1' | 'Form-D'
  onNext: (data: TNext) => void;
  onPrevious: () => void;
  getPdfUrl?: (application: TApp) => string | undefined;
  buildNextPayload?: (application: TApp) => TNext;
  title?: string;
  subtitle?: string;
  nextButtonText?: string;
  prevButtonText?: string;
  fileName?: string; // file name to store in cache
}

// Displays the already uploaded, signed Form A1 PDF (like web) using the files endpoint
const UploadedFormA1Preview = <TApp, TNext,>({
  application,
  formType,
  onNext,
  onPrevious,
  getPdfUrl,
  buildNextPayload,
  title,
  subtitle,
  nextButtonText,
  prevButtonText,
  fileName,
}: UploadedPdfPreviewProps<TApp, TNext>) => {
  const pdfRef = useRef<Pdf | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>();
  const [storagePath, setStoragePath] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getPDF } = usePreview();

  // Memoize the PDF URL to prevent infinite re-renders
  const pdfUrl = useCallback(() => {
    return getPdfUrl? getPdfUrl(application) : undefined;
  }, [getPdfUrl, application]);

  const savePdfToFile = async (base64Data: string, fileName: string) => {
    try {
      const cleanBase64 = base64Data.replace(/^data:application\/pdf;base64,/, '');
      const timestamp = Date.now();
      const uniqueFileName = `${timestamp}_${fileName}`;
      const path = `${RNFS.CachesDirectoryPath}${uniqueFileName}`;
      await RNFS.writeFile(path, cleanBase64, 'base64');
      const exists = await RNFS.exists(path);
      if (exists) {
        setStoragePath(`file://${path}`);
        setPdfBase64(`data:application/pdf;base64,${cleanBase64}`);
      } else {
        throw new Error('Failed to save PDF file');
      }
    } catch (error) {
      const cleanBase64 = base64Data.replace(/^data:application\/pdf;base64,/, '');
      setPdfBase64(`data:application/pdf;base64,${cleanBase64}`);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadUploadedForm = async () => {
      try {
        showLoading();
        setPdfLoading(true);
        setPdfError(null);

        // Resolve the PDF url using provided resolver or fallback to known path
        const url = pdfUrl();
        if ( !url) {
          setPdfError('No uploaded Form found');
          throw new Error('Missing uploaded Form  URL');
        }
        if (isMounted) {
        const result = await getPDF(url);
        if (result?.base64 && result.base64.length >= 100) {
          await savePdfToFile(result.base64, fileName || formType  === 'Form-A1'? '/formA1-uploaded.pdf' : '/formD-uploaded.pdf');
          setPdfLoading(false);
        } else {
          setPdfError('Invalid or empty PDF data');
          throw new Error('Invalid or empty PDF data');
        }
        }
      } catch (error) {
        console.error('Error loading uploaded Form :', error);
        setPdfError(error instanceof Error ? error.message : 'Unknown error');
        Alert.alert(
          'PDF Loading Error',
          'Failed to load the uploaded Form . Please try again or contact support.',
          [{ text: 'OK' }]
        );
      } finally {
        if (isMounted) {
          hideLoading();
        }
      }
    };

    loadUploadedForm();

    return () => {
      isMounted = false;
    };
  }, [pdfUrl, fileName]);

  return (
    <View style={styles.container}>
      <View style={{ justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center' }}>
        <Text style={styles.headerText}>{formType === 'Form-A1' ? 'Form A1 Preview' : 'Form D Preview'}</Text>
      </View>
      <Text style={styles.helperText}>{formType === 'Form-A1' ? 'Uploaded signed Form A1' : 'Uploaded signed Form D'}</Text>
      <View style={styles.pdfContainer}>
        {pdfError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error loading PDF: {pdfError}</Text>
          </View>
        ) : pdfLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading PDF...</Text>
          </View>
        ) : (pdfBase64 || storagePath) ? (
          <Pdf
            ref={pdfRef}
            source={{ uri: storagePath || pdfBase64, cache: true }}
            onLoadComplete={() => hideLoading()}
            onError={() => setPdfError('Failed to display PDF')}
            style={styles.pdf}
          />
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>No PDF data available</Text>
          </View>
        )}
      </View>
      <View style={styles.buttonRow}>
        <OLMSButton
          title={prevButtonText || 'Prev'}
          onPress={onPrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={nextButtonText || 'Next'}
          onPress={() => onNext(buildNextPayload ? buildNextPayload(application) : (undefined as unknown as TNext))}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.nextButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30 },
  headerText: {
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_large,
  },
  helperText: {
    color: theme.colors.olms_error_red,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  pdfContainer: {
    width: '100%',
    height: Dimensions.get('window').height,
    marginTop: 10,
    overflow: 'hidden',
  },
  pdf: { width: '100%', height: '100%' },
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
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 10,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButton: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
});

export default UploadedFormA1Preview;


