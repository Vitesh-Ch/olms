import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, Platform, Text } from 'react-native';
import Pdf from 'react-native-pdf';


import base64 from 'react-native-base64';

import { ScrollView } from 'react-native-gesture-handler';

import { Messages } from '../../../../../shared/utilities/messages';
import { formStyles } from '../../../../seeds/steps/formstyles';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import ChecklistModal, { LicenseType } from '../../../../home/ChecklistModal';
import { PesticidesRenewalApplication } from '../../../../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import { usePreview } from '../../../../composable/Pdf';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { downloadPDF } from '../../../../shared/utilities/pdf-download';

interface Step {
  Application?: PesticidesRenewalApplication;
  path?: string;
  nextStep: () => void;
  prevStep: () => void;
  isRenewal?: boolean;
  licenseType?: LicenseType;
}

const RenewalPreview: React.FC<Step> = ({
  Application,
  path,
  nextStep,
  prevStep,
  isRenewal,
  licenseType,
}) => {
  const pdfRef = useRef<Pdf | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>();
  const [checklistVisible, setChecklistVisible] = useState(false);

  const { seedsPdfPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // useEffect(() => {
  //   const fetchData = async () => {
  //     // try {
  //     //   showLoading();
  //     //   if (seedsApplication?.id  && path) {
  //     //     const result = await seedsPdfPreview(seedsApplication.id, path);
  //     //     if (result.data?.pdf) {
  //     //       try {
  //     //         const base64String = base64.encode(
  //     //           String.fromCharCode(...(Object.values(result.data?.pdf) as unknown as number[])),
  //     //         );

  //     //         setPdfBase64(`data:application/pdf;base64,${base64String}`);
  //     //       } catch (error) {
  //     //         console.error('Error converting PDF bytes to Base64:', error);
  //     //       }
  //     //     }
  //     //   }
  //     // } catch (error: unknown) {
  //     //   console.error('error coming: ', error);
  //     // } finally {
  //     //   hideLoading();
  //     // }
  //   };
  //   fetchData();
  // }, [seedsApplication]);

  const handlePrevious = () => {
    prevStep();
  };

  const handleDownload = async () => {
    try {
      showLoading();
      if (pdfBase64) {
        await downloadPDF(pdfBase64, 'FORM-A');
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
      <View style={{  alignItems: 'center' }}>
        <Text style={styles.formAText}>Download and sign then scan the form C, and upload it in the checklist.</Text>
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
      <View style={styles.pdfContainer}>
        {/* <Pdf
          ref={pdfRef}
          source={{ uri: pdfBase64, cache: true }}
          style={styles.pdf}
          onError={(error) => console.log('PDF error:', error)}
        /> */}
      </View>
      <OLMSButton
        title="Download"
        onPress={handleDownload}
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

export default RenewalPreview;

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
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
  },
  formAHelpText: {
    color: theme.colors.olms_error_red,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  downloadButtonSize: { width: 150, marginTop: 20 },
  checklistBtn: { width: 150 },
});





