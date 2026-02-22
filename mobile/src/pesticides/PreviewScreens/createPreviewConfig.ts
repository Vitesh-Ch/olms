import { LicenceStackParamList, UserTabsParamList } from "../../routes/RootStackParam";
import { fetchDataById } from "./api";

type PreviewConfigParams<T> = {
    fetchFormEndpoint: string;
    fetchSnapshotEndpoint: string;
    extractDocuments: (data: any) => any;
    getDefaultApplication: (data: { formData: T }) => T;
    navigateToScreen: keyof LicenceStackParamList;
  };
  
export const createPreviewConfig = <T>(
    {
      fetchFormEndpoint,
      fetchSnapshotEndpoint,
      extractDocuments,
      getDefaultApplication,
      navigateToScreen,
    }: PreviewConfigParams<T>
  ) => ({
    fetchForm: (id: string) => fetchDataById<{ formData: T }>(fetchFormEndpoint, id),
    fetchSnapshot: (id: string) => fetchDataById<Uint8Array>(fetchSnapshotEndpoint, id),
    extractDocuments,
    defaultApplication: getDefaultApplication,
    onEdit: (
      navigation: {
        navigate: (
          screen: keyof UserTabsParamList,
          params: { screen: keyof LicenceStackParamList; params: { id: string } },
        ) => void;
      },
      id: string
    ) => {
      navigation.navigate('Licence', {
        screen: navigateToScreen,
        params: { id },
      });
    },
  });
  