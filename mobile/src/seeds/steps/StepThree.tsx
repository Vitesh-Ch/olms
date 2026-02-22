import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Platform, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { FieldErrors, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { SeedsDistrictApplication } from '../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsDistrictFormData } from '../../../shared/interfaces/seeds/district/seedsDistrictFormData';
import {
  mobileNumberValidation,
  responsiblePersonValidation,
} from '../../../shared/validation/validation-schema';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import { ResponsiblePersonType } from '../../../shared/utilities/enum/responsiblePersonType';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { Person, SeedsPersonResponsible } from '../../../shared/interfaces/person/person.interface';
import document from '../../shared/assets/document.png';
import preview from '../../shared/assets/preview.png';
import { SeedsStateNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import ShowModal from '../../shared/components/ShowModal';
import ResponsiblePersonPreview from '../../shared/screens/preview/ResponsiblePersonPreview';
import { SeedsStateBothApplication } from '../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from '../../../shared/interfaces/seeds/state/both/seedsStateBothFormData.interface';
import { styles } from '../../theme/stylesheet';
import { formStyles } from './formstyles';
import OTPModal from '../../shared/modal/OTPModal';
import { showSuccessToast } from '../../shared/utilities/toasts';
import { Address } from '../../../shared/interfaces/address/address.interface';
import OLMSRadioGroup from '../../shared/components/OLMSRadioGroup';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import AadhaarInputField from '../../shared/components/AadhaarInputField';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
import NumberModal from '../../shared/modal/PhoneNumberModal';
import OLMSCheckbox from '../../shared/components/OLMSCheckbox';

interface Step {
  nextStep: (
    data: Partial<
      | SeedsDistrictFormData
      | SeedsStateNotifiedFormData
      | SeedsStateNonNotifiedFormData
      | SeedsStateBothFormData
    >,
  ) => void;
  seedsApplication:
  | SeedsDistrictApplication
  | SeedsStateNotifiedApplication
  | SeedsStateNonNotifiedApplication
  | SeedsStateBothApplication;
  prevStep: () => void;
}

const StepThree: React.FC<Step> = ({ seedsApplication, nextStep, prevStep }) => {
  const responsiblePersonData = seedsApplication?.formData?.responsiblePersons ?? [];
  const [legalPreviewVisible, setLegalPreviewVisible] = useState(false);
  const [dayToDayPreviewVisible, setDayToDayPreviewVisible] = useState(false);
  const [bothPreviewVisible, setBothPreviewVisible] = useState(false);
  const [selectedLegalPerson, setLegalResponsiblePerson] = useState<Person | null>(null);
  const [dayToDayPerson, setDayToDayResponsiblePerson] = useState<Person | null>(null);
  const [bothPerson, setBothResponsiblePerson] = useState<Person | null>(null);
  const [selectedOption, setSelectedOption] = useState<'legalAndDayToDay' | 'both'>();
  const [otpModal, setOtpModal] = useState(false);
  const [numberModal, setNumberModal] = useState(false);
  const [number, setNumber] = useState('');
  const [selectedResposnsiblePerson, setSelectedResposnsiblePerson] = useState<string | undefined>();
  const [index, setIndex] = useState<number | null>(null);
  const [isSameAddressMap, setIsSameAddressMap] = useState<Record<number, boolean>>({});
  const aadhaarValues = responsiblePersonData?.map(person => person?.aadharNumber || '') || [];
  const encryptedAadhaars = aadhaarValues.map(aadhaarValue => aadhaarValue ? encryptAadhaar(aadhaarValue) : '');
  const _defaultValues:
    | Partial<SeedsDistrictFormData>
    | Partial<SeedsStateNotifiedFormData>
    | Partial<SeedsStateNonNotifiedFormData>
    | Partial<SeedsStateBothFormData> = {

    responsiblePersons:
      responsiblePersonData.length > 0
        ? responsiblePersonData.map((person) => ({
          ...person,
          aadharNumber: person.aadharNumber ? decryptAadhaar(person.aadharNumber) || '' : '',
          emailID: person.emailID || '',
          residentialAddress: {
            ...person.residentialAddress,
            doorNo: person.residentialAddress?.doorNo || '',
            location: person.residentialAddress?.location || '',
            vtc: person.residentialAddress?.vtc || '',
            mmc: person.residentialAddress?.mmc || '',
            district: person.residentialAddress?.district || '',
            subDivision: person.residentialAddress?.subDivision || '',
            pinCode: person.residentialAddress?.pinCode || '',
            state: !person.residentialAddress?.isOutsideAp
              ? 'Andhra Pradesh'
              : person.residentialAddress?.state || '',
            isOutsideAp: person.residentialAddress?.isOutsideAp ?? false,
          },
          postalAddress: {
            ...person.postalAddress,
            doorNo: person.postalAddress?.doorNo || '',
            location: person.postalAddress?.location || '',
            vtc: person.postalAddress?.vtc || '',
            mmc: person.postalAddress?.mmc || '',
            district: person.postalAddress?.district || '',
            subDivision: person.postalAddress?.subDivision || '',
            pinCode: person.postalAddress?.pinCode || '',
            state: !person.postalAddress?.isOutsideAp
              ? 'Andhra Pradesh'
              : person.postalAddress?.state || '',
            isOutsideAp: person.postalAddress?.isOutsideAp ?? false,
          },
        }))
        : [
          {
            age: '',
            aadharNumber: '',
            designation: '',
            fatherName: '',
            mobileNumber: '',
            isMobileNumberVerified: false,
            name: '',
            postalAddress: {
              doorNo: '',
              location: '',
              mmc: '',
              pinCode: '',
              vtc: '',
              district: '',
              subDivision: '',
            } as Address,
            residentialAddress: {} as Address,
            responsibleFor: undefined,
          },
        ],
  };

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid },
    getValues,
    trigger
  } = useForm({
    resolver: zodResolver(responsiblePersonValidation),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  const responsiblePersons = useMemo(() => watch('responsiblePersons'), [watch]);

  const { fields } = useFieldArray({
    control,
    name: 'responsiblePersons',
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [responsiblePersonData, reset]);

  const personRoles = [
    { label: 'Legal matters', value: ResponsiblePersonType.LEGAL_MATTERS },
    { label: 'Day to Day activities', value: ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES },
    { label: 'Both', value: ResponsiblePersonType.BOTH },
  ];

  const handlePreviewPress = (type: ResponsiblePersonType) => {
    const persons = control._getWatch('responsiblePersons') as Person[];
    if (type === ResponsiblePersonType.LEGAL_MATTERS) {
      // Find the responsible person with LEGAL_MATTERS
      const legalPerson = persons?.find(
        (person) => person?.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS,
      );

      if (legalPerson) {
        setLegalResponsiblePerson(legalPerson);
        setLegalPreviewVisible(true);
      }
    }
    if (type === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES) {
      // Find the responsible person with LEGAL_MATTERS
      const dayToDayPerson = persons?.find(
        (person) => person?.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES,
      );

      if (dayToDayPerson) {
        setDayToDayResponsiblePerson(dayToDayPerson);
        setDayToDayPreviewVisible(true);
      }
    }
    if (type === ResponsiblePersonType.BOTH) {
      // Find the responsible person with LEGAL_MATTERS
      const bothPerson = persons?.find(
        (person) => person?.responsibleFor === ResponsiblePersonType.BOTH,
      );

      if (bothPerson) {
        setBothResponsiblePerson(bothPerson);
        setBothPreviewVisible(true);
      }
    }
  };

  const getAvailableOptions = (currentIndex: number) => {
    const selectedTypes = responsiblePersons
      ?.map((person, idx) => (idx !== currentIndex ? person?.responsibleFor : undefined))
      .filter((type): type is ResponsiblePersonType => type !== undefined);
    return personRoles.filter((option) => !(selectedTypes || []).includes(option.value));
  };

  const handleSelectOption = (option: 'legalAndDayToDay' | 'both') => {
    setSelectedOption(option);
  };

  const handleVerifyOtp = (index: number) => {
    const persons = watch('responsiblePersons') as SeedsPersonResponsible[];
    setNumber(persons[index].mobileNumber || "");
    setSelectedResposnsiblePerson(persons[index]?.name || "");
    setIndex(index);
    setNumberModal(true);
  };

  useEffect(() => {
    if (selectedOption) {
      const getDefaultValues = (type: ResponsiblePersonType) => {
        const existingPerson =
          responsiblePersons?.find((x) => x.responsibleFor === type) || ({} as SeedsPersonResponsible);
        return {
          age: existingPerson.age || '',
          aadharNumber: existingPerson.aadharNumber || '',
          designation: existingPerson.designation || '',
          fatherName: existingPerson.fatherName || '',
          mobileNumber: existingPerson.mobileNumber || '',
          isMobileNumberVerified: existingPerson.isMobileNumberVerified || false,
          name: existingPerson.name || '',
          emailID: existingPerson.emailID || '',
          postalAddress: {
            ...(existingPerson?.postalAddress ?? {}),
            doorNo: existingPerson?.postalAddress?.doorNo || '',
            location: existingPerson?.postalAddress?.location || '',
            vtc: existingPerson?.postalAddress?.vtc || '',
            mmc: existingPerson?.postalAddress?.mmc || '',
            district: existingPerson?.postalAddress?.district || '',
            subDivision: existingPerson?.postalAddress?.subDivision || '',
            pinCode: existingPerson?.postalAddress?.pinCode || '',
            state: !existingPerson?.postalAddress?.isOutsideAp
              ? 'Andhra Pradesh'
              : existingPerson?.postalAddress?.state || '',
            isOutsideAp: existingPerson?.postalAddress?.isOutsideAp ?? false,
          },
          residentialAddress: {
            ...(existingPerson?.residentialAddress ?? {}),
            doorNo: existingPerson?.residentialAddress?.doorNo || '',
            location: existingPerson?.residentialAddress?.location || '',
            vtc: existingPerson?.residentialAddress?.vtc || '',
            mmc: existingPerson?.residentialAddress?.mmc || '',
            district: existingPerson?.residentialAddress?.district || '',
            subDivision: existingPerson?.residentialAddress?.subDivision || '',
            pinCode: existingPerson?.residentialAddress?.pinCode || '',
            state: !existingPerson?.residentialAddress?.isOutsideAp
              ? 'Andhra Pradesh'
              : existingPerson?.residentialAddress?.state || '',
            isOutsideAp: existingPerson?.residentialAddress?.isOutsideAp ?? false,
          },
        };
      };

      const newValues =
        selectedOption === 'legalAndDayToDay'
          ? [
            {
              responsibleFor: ResponsiblePersonType.LEGAL_MATTERS,
              ...getDefaultValues(ResponsiblePersonType.LEGAL_MATTERS),
            },
            {
              responsibleFor: ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES,
              ...getDefaultValues(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES),
            },
          ]
          : [
            {
              responsibleFor: ResponsiblePersonType.BOTH,
              ...getDefaultValues(ResponsiblePersonType.BOTH),
            },
          ];

      reset({ responsiblePersons: newValues });
    }
  }, [selectedOption, JSON.stringify(responsiblePersons), reset]);

  useEffect(() => {
    const hasLegal = responsiblePersonData.some(
      (person) => person.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS,
    );
    const hasDayToDay = responsiblePersonData.some(
      (person) => person.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES,
    );
    const hasBoth = responsiblePersonData.some(
      (person) => person.responsibleFor === ResponsiblePersonType.BOTH,
    );

    if (hasLegal && hasDayToDay) {
      setSelectedOption('legalAndDayToDay');
    } else if (hasBoth) {
      setSelectedOption('both');
    }
  }, [responsiblePersonData]);

  const isMobileNumberVerified = useWatch({
    control,
    name: `responsiblePersons`,
  });

  const isValidMobileNumber = (mobileNumber: string) => {
    const regex = /^[6789]\d{9}$/;
    return regex.test(mobileNumber);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handleOpenOtpModal = (number: string) => {
    setNumberModal(false);
    setOtpModal(true);
    setNumber(number);
  };
  const getIsSameaddress = (index: number) => {
    return isSameAddressMap[index] ?? false;
  }
  const setSameAddress = (index: number, value: boolean) => {
    setIsSameAddressMap(prev => ({ ...prev, [index]: value }));
  }

  const renderPersons = () =>
    fields.map((field, index) => {
      const mobileNumber = watch(`responsiblePersons.${index}.mobileNumber`);
      const verified =
        isMobileNumberVerified && isMobileNumberVerified[index]?.isMobileNumberVerified;
      const addressKeys: (keyof Address)[] = [
        'district', 'doorNo', 'subDivision', 'pinCode', 'location', 'vtc', 'mmc'
      ];
      const resAddr = watch(`responsiblePersons.${index}.residentialAddress`);
      const isFilled = addressKeys.every(k =>
        !!resAddr?.[k]?.toString().trim()
      );

      let isCheckboxEnabled = false;
      //For legal
      if (field.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS) {
        const isResOutside = watch(`responsiblePersons.${index}.residentialAddress.isOutsideAp`);
        const isPostOutside = watch(`responsiblePersons.${index}.postalAddress.isOutsideAp`);
        const radiosMatch = isResOutside === isPostOutside;
        isCheckboxEnabled = radiosMatch && isFilled;
      }
      //For day to day
      else if (field.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES ||
        field.responsibleFor === ResponsiblePersonType.BOTH
      ) {
        isCheckboxEnabled = isFilled;
      }
      //reset checkbox if address mismatch
      if (!isCheckboxEnabled && getIsSameaddress(index)) {
        setSameAddress(index, false);
      }

      const handleCheckbox = (value: boolean) => {
        if (!isCheckboxEnabled) return;

        if (value) {
          const residentialAddress = getValues(`responsiblePersons.${index}.residentialAddress`);
          setValue(`responsiblePersons.${index}.postalAddress`, residentialAddress, { shouldValidate: true });
        } else {
          setValue(`responsiblePersons.${index}.postalAddress`, {
            doorNo: '',
            location: '',
            district: '',
            subDivision: '',
            mmc: '',
            vtc: '',
            pinCode: '',
            isOutsideAp: false,
          },
            { shouldValidate: true });
        }
        setSameAddress(index, value);
      }


      // Now require *both* to be “Inside AP” (i.e. `false`)


      return (
        <View key={field.id} style={style.personSection}>
          <View style={style.removeContainer}>
            <Text style={style.subHeadingText}>Responsible person</Text>
          </View>
          <OLMSSelectField
            label="Responsible person for"
            data={getAvailableOptions(index)}
            name={`responsiblePersons.${index}.responsibleFor`}
            isDisabled={true}
            control={control}
            errorMessage={errors.responsiblePersons?.[index]?.responsibleFor?.message}
          />
          <OLMSInputField
            label={Messages.DisplayMessages.person_name}
            control={control}
            name={`responsiblePersons.${index}.name`}
            errorMessage={errors.responsiblePersons?.[index]?.name?.message}
          />

          <OLMSInputField
            label={Messages.DisplayMessages.fathers_name}
            control={control}
            name={`responsiblePersons.${index}.fatherName`}
            errorMessage={errors.responsiblePersons?.[index]?.fatherName?.message}
          />

          <OLMSInputField
            label={Messages.DisplayMessages.age}
            control={control}
            name={`responsiblePersons.${index}.age`}
            errorMessage={errors.responsiblePersons?.[index]?.age?.message}
            keyboardType="number-pad"
          />

          <OLMSInputField
            label={Messages.DisplayMessages.designation}
            control={control}
            name={`responsiblePersons.${index}.designation`}
            errorMessage={errors.responsiblePersons?.[index]?.designation?.message}
          />
          <OLMSInputField
            label={Messages.DisplayMessages.email_id}
            control={control}
            name={`responsiblePersons.${index}.emailID`}
            errorMessage={errors.responsiblePersons?.[index]?.emailID?.message}
          />

          <AadhaarInputField
            label={Messages.DisplayMessages.aadhaar_number}
            control={control}
            name={`responsiblePersons.${index}.aadharNumber`}
            errorMessage={errors.responsiblePersons?.[index]?.aadharNumber?.message}
            editable={true}
          />
          <View style={{ width: '100%' }}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
              <View style={{ flex: 3 }}>
                <OLMSInputField
                  label={Messages.DisplayMessages.phone_number}
                  control={control}
                  maxlength={10}
                  name={`responsiblePersons.${index}.mobileNumber`}
                  errorMessage={errors.responsiblePersons?.[index]?.mobileNumber?.message || (!verified && mobileNumber && isValidMobileNumber(mobileNumber) ? "Mobile number not verified" : undefined)}
                  keyboardType="number-pad"
                  disabled={verified}
                />
              </View>
              <View style={{ flex: 1, height: 50, justifyContent: 'center', paddingTop: 10 }}>
                <OLMSButton
                  title={verified ? 'Verified' : 'Verify'}
                  onPress={() => {
                    handleVerifyOtp(index);
                  }}
                  disabled={verified || !mobileNumber || !isValidMobileNumber(mobileNumber)}
                  buttonSizeStyle={{ width: '100%' }}
                  buttonStyle={
                    verified ? style.addPreviewButton : style.verifyStyle
                  }
                />
              </View>
            </View>
          </View>

          <View >
            <Text style={style.addressSection}>Residential Address</Text>
          </View>

          {field.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS && (
            <OLMSRadioGroup
              control={control}
              name={`responsiblePersons.${index}.residentialAddress.isOutsideAp`}
              errorMessage={
                errors.responsiblePersons?.[index]?.residentialAddress?.isOutsideAp?.message
              }
              falseLabelText="Inside AP"
              trueLabelText="Outside AP"
            />
          )}
          <OLMSAddressField
            control={control}
            namePrefix={`responsiblePersons.${index}.residentialAddress`}
            errors={errors.responsiblePersons?.[index]?.residentialAddress}
            setValue={setValue}
            isState
          />

          <View>
            <Text style={style.addressSection}>Postal Address</Text>
          </View>
          {(
            field.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS ||
            field.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES ||
            field.responsibleFor === ResponsiblePersonType.BOTH
          ) && (
              <>
                <OLMSCheckbox
                  text="Same as Residential Address"
                  checked={isCheckboxEnabled && getIsSameaddress(index)}
                  disabled={!isCheckboxEnabled}
                  onChange={handleCheckbox}
                />

                {/* Only show the postal‐radio for LEGAL */}
                {field.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS && (
                  <OLMSRadioGroup
                    control={control}
                    name={`responsiblePersons.${index}.postalAddress.isOutsideAp`}
                    falseLabelText="Inside AP"
                    trueLabelText="Outside AP"
                  />
                )}
              </>
            )}
          <OLMSAddressField
            control={control}
            namePrefix={`responsiblePersons.${index}.postalAddress`}
            errors={errors.responsiblePersons?.[index]?.postalAddress}
            setValue={setValue}
            isState
          />
        </View>
      );
    });

  const renderDocumentBox = () => (
    <View>
      {selectedOption === 'legalAndDayToDay' ? (
        <>
          <View style={style.documentBox}>
            <Image source={document} />
            <Text style={style.textView}>{Messages.DisplayMessages.download_legal_matters}</Text>
            <TouchableOpacity
              onPress={() => handlePreviewPress(ResponsiblePersonType.LEGAL_MATTERS)}>
              <Image source={preview} style={style.previewIcon} />
            </TouchableOpacity>
          </View>

          <View style={style.documentBox}>
            <Image source={document} />
            <Text style={style.textView}>{Messages.DisplayMessages.download_d2d_activities}</Text>
            <TouchableOpacity
              onPress={() => handlePreviewPress(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES)}>
              <Image source={preview} style={style.previewIcon} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={style.documentBox}>
          <Image source={document} />
          <Text style={style.textView}>{Messages.DisplayMessages.download_both_activities}</Text>
          <TouchableOpacity onPress={() => handlePreviewPress(ResponsiblePersonType.BOTH)}>
            <Image source={preview} style={style.previewIcon} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepThree = (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => {
    // Encrypt Aadhaar numbers before sending
    const encryptedData = {
      ...data,
      responsiblePersons: Array.isArray(data.responsiblePersons)
        ? data.responsiblePersons.map(person => ({
          ...person,
          aadharNumber: person.aadharNumber ? encryptAadhaar(person.aadharNumber) || '' : '',
        }))
        : [],
    };
    nextStep(encryptedData);
  };
  const onValid = (data: Partial<SeedsDistrictFormData>
    | Partial<SeedsStateNotifiedFormData>
    | Partial<SeedsStateNonNotifiedFormData>
    | Partial<SeedsStateBothFormData>) => {
    const hasUnverified = data?.responsiblePersons?.some((_, index) =>{
      return !isMobileNumberVerified?.[index]?.isMobileNumberVerified ;
    })
    if(hasUnverified) return ;
    handleStepThree(data);
  };
  const onInvalid = async (errors: FieldErrors) => {
    await trigger(Object.keys(errors) as any);
    console.log('err :', errors)
  };

  const isNextButtonEnabled =
    isMobileNumberVerified?.every(
      (verified, index) =>
        verified &&
        mobileNumberValidation().safeParse(isMobileNumberVerified[index]?.mobileNumber).success,
    ) ?? false;

  return (
    <View style={style.container}>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.details_of_responsible_person}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.formDesciption}>
        {Messages.PageDescriptions.seed_district_license_step_three}
      </Text>

      {/* Controlled Radio Buttons */}
      <View style={style.radioButtonContainer}>
        <TouchableOpacity
          style={[
            style.radioButton,
            selectedOption === 'legalAndDayToDay' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => {
            handleSelectOption('legalAndDayToDay');
          }}>
          <View
            style={[
              styles.radioCircle,
              selectedOption === 'legalAndDayToDay'
                ? styles.selectedRadioCircle
                : styles.unSelectedRadioCircle,
            ]}>
            {selectedOption === 'legalAndDayToDay' && <View style={styles.innerCircle} />}
          </View>
          <Text
            style={[
              styles.radioText,
              selectedOption === 'legalAndDayToDay'
                ? styles.selectedRadioText
                : styles.unSelectedRadioText,
            ]}>
            Legal & Day To Day
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            style.radioButton,
            selectedOption === 'both' ? styles.selectedRadio : styles.unselectedRadio,
          ]}
          onPress={() => {
            handleSelectOption('both');
          }}>
          <View
            style={[
              styles.radioCircle,
              selectedOption === 'both' ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
            ]}>
            {selectedOption === 'both' && <View style={styles.innerCircle} />}
          </View>
          <Text
            style={[
              styles.radioText,
              selectedOption === 'both' ? styles.selectedRadioText : styles.unSelectedRadioText,
            ]}>
            If Both are Same
          </Text>
        </TouchableOpacity>
      </View>

      {selectedOption && renderPersons()}

      {isValid && (
        <>
          <View style={style.headerContainer}>
            <Text style={style.fieldsheader}>
              {Messages.DisplayMessages.must_download_documents}
              <Text style={{ color: 'red' }}> *</Text>
            </Text>
          </View>
          {renderDocumentBox()}
        </>
      )}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(onValid, onInvalid)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>

      <ShowModal visible={legalPreviewVisible} onClose={() => setLegalPreviewVisible(false)}>
        <ResponsiblePersonPreview
          person={selectedLegalPerson}
          firmName={seedsApplication.formData?.firmDetails?.firmName}
          handleClose={() => setLegalPreviewVisible(false)}
          address={seedsApplication?.formData?.saleAddress}
        />
      </ShowModal>

      <ShowModal visible={dayToDayPreviewVisible} onClose={() => setDayToDayPreviewVisible(false)}>
        <ResponsiblePersonPreview
          person={dayToDayPerson}
          firmName={seedsApplication.formData?.firmDetails?.firmName}
          handleClose={() => setDayToDayPreviewVisible(false)}
          address={seedsApplication?.formData?.saleAddress}
        />
      </ShowModal>

      <ShowModal visible={bothPreviewVisible} onClose={() => setBothPreviewVisible(false)}>
        <ResponsiblePersonPreview
          person={bothPerson}
          firmName={seedsApplication.formData?.firmDetails?.firmName}
          handleClose={() => setBothPreviewVisible(false)}
          address={seedsApplication?.formData?.saleAddress}
        />
      </ShowModal>
      <NumberModal
        onClose={() => setNumberModal(false)}
        onGetOtp={handleOpenOtpModal}
        ModalVisible={numberModal}
        mobileNumber={number}
        applicationId={seedsApplication.id || ''}
        subTitle="We will send a One-Time Password (OTP) to your registered phone number to sign the application"
      />
      <OTPModal
        otpModal={otpModal}
        onClose={() => setOtpModal(false)}
        onConfirmation={() => {
          setOtpModal(false);
          setTimeout(() => {
            if (index !== null) {
              setValue(`responsiblePersons.${index}.isMobileNumberVerified`, true);
              setIndex(null);
            }
            showSuccessToast('OTP confirmed successfully');
          }, 500);
        }}
        number={number}
        applicationId={seedsApplication.id || ''}
        isResponsiblePerson={true}
        responsiblePersonName={selectedResposnsiblePerson}
      />
    </View>
  );
};

const style = StyleSheet.create({
  addPreviewButton: {
    paddingHorizontal: 10,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  verifyStyle: {
    paddingHorizontal: 16,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  container: {
    padding: 30,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  formDesciption: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginBottom: 10,
    lineHeight: 25,
  },
  note: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 500,
    marginBottom: 15,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_light_white,
  },

  buttonContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  addressSection: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 10
  },
  personSection: {
    marginBottom: 10,
  },
  inputField: {
    marginBottom: 12,
  },
  input: {
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_medium,
  },
  buttonContainerInside: {
    width: '100%',
    marginTop: 20,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  buttonContainer1: {
    width: Platform.OS === 'android' ? 200 : 250,
    marginTop: 10,
  },
  container1: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingLeft: 170,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  removeButton: {
    backgroundColor: 'red',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    width: 'auto',
    height: 'auto',
  },

  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
    paddingTop: 10,
  },
  documentBox: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 15,
  },
  textView: {
    flex: 1,
    marginLeft: 10,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_normal,
  },
  previewIcon: {
    marginLeft: 5,
  },
  disabledBox: {
    opacity: 0.5,
    backgroundColor: theme.colors.olms_light_white,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
  },
  disabledText: {
    color: theme.colors.olms_light_gray_2,
  },
  disabledImage: {
    opacity: 0.5,
  },
  headerContainer: {
    flexDirection: 'row',
    alignContent: 'center',
    alignItems: 'flex-start',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
    overflow: 'hidden',
    gap: 12,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
    flex: 1,         // Add this
    minWidth: 0,     // Add this
  },
  buttonContainer2: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  gradientBackground: {
    borderRadius: 5,
    width: 100,
    height: Platform.OS === 'ios' ? 65 : 45,
    justifyContent: 'center',
  },

});

export default StepThree;
