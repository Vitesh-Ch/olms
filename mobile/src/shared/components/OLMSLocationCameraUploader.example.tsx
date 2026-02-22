/**
 * Example usage of OLMSLocationCameraUploader component
 * 
 * This component replaces OlmsFileUploader when you need:
 * - Camera-only capture (no gallery)
 * - Automatic location capture (latitude/longitude)
 * - Non-editable location once captured
 * - Location permission handling with settings redirect
 */

import { useForm } from 'react-hook-form';
import OLMSLocationCameraUploader from './OLMSLocationCameraUploader';

interface ExampleFormData {
  applicantDetails: {
    photo: {
      url: string;
      name: string;
      type?: string;
    };
    photoLatitude: number;
    photoLongitude: number;
  };
}

export const ExampleUsage = () => {
  const { control, setValue } = useForm<ExampleFormData>({
    defaultValues: {
      applicantDetails: {
        photo: {} as any,
        photoLatitude: undefined as any,
        photoLongitude: undefined as any,
      },
    },
  });

  const applicationId = 'your-application-id';

  return (
    <OLMSLocationCameraUploader
      title="Upload Applicant Photo"
      subTitle="Passport size photo is preferable"
      description="Supported formats: .jpeg, .jpg, .png"
      control={control}
      setValue={setValue}
      name="applicantDetails.photo"
      latitudeName="applicantDetails.photoLatitude"
      longitudeName="applicantDetails.photoLongitude"
      id={applicationId}
      label="photo"
      onRemove={(url) => {
        console.log('Image removed:', url);
      }}
      editable={true}
    />
  );
};

