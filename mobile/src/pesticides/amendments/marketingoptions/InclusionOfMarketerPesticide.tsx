import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Path, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { theme } from '../../../theme/core';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
interface Step {
  application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfMarketerComponent: React.FC<Step> = ({ application, nextStep, prevStep }) =>{
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();

    const amendmentApplication = application?.amendmentData?.inclusionOfMarketer;

      const _defaultValues: Partial<MarketingAmendmentType> = {
        inclusionOfMarketer: {
          ownexisitingUnitData: amendmentApplication?.ownexisitingUnitData || [],
          otherexisitingUnitData: amendmentApplication?.otherexisitingUnitData || [],
          ownProposedMarketerPesticides:
          amendmentApplication?.ownProposedMarketerPesticides && amendmentApplication?.ownProposedMarketerPesticides.length > 0 
          ? amendmentApplication?.ownProposedMarketerPesticides :
          [{
            marketerName: '',
            pesticideName: '',
            tradeName: ''
          }],
          otherProposedMarketerPesticides:amendmentApplication?.otherProposedMarketerPesticides && amendmentApplication?.otherProposedMarketerPesticides.length > 0 
          ? amendmentApplication?.otherProposedMarketerPesticides :
          [{
            marketerName: '',
            pesticideName: '',
            tradeName: ''
          }]
        },
      };

    const {
      handleSubmit,
      control,
      reset,
      setValue,
      watch,
      formState: { errors },
      } = useForm({
        // resolver: zodResolver(InclusionOfMarketerSchema),
        mode: 'onChange',
        defaultValues: _defaultValues,
    });

    return (
      <View>

      </View>
    );
}
const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 5,
    paddingBottom: Platform.OS === 'ios' ? 80 : 60,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
    marginBottom: 15,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 20,
    marginBottom: 10,
  },
});


export default InclusionOfMarketerComponent