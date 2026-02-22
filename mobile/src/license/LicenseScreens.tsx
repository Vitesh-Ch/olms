import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MyLicense from '../license/MyLicense';
import { LicenceStackParamList } from '../routes/RootStackParam';
import DistrictLicenseForm from '../seeds/district/DistrictLicenseForm';
import NotifiedLicenseForm from '../seeds/state/notified/NotifiedLicenseForm';
import NonNotifiedLicenseForm from '../seeds/state/non-notified/NonNotifiedLicenseForm';
import BothLicenceForm from '../seeds/state/both/BothLicenceForm';
import StateAmendmentLicenseForm from '../seeds/amendments/state/StateAmendmentLicenseForm';
import DistrictAmendmentLicenseForm from '../seeds/amendments/district/DistrictAmendmentLicenseForm';
import PesticidesMarketingOwnWithinAPForm from '../pesticides/marketing/withInAp/OwnWithinAPForm';
import PesticidesMarketingOwnOtherThanAPForm from '../pesticides/marketing/otherAp/OwnOtherThanAPForm';
import PesticidesOwnAndCoMarketingForm from '../pesticides/marketing/coMarketing/OwnAndCoMarketingForm';
import ManufacturingAmendmentsForm from '../pesticides/amendments/manufacturing/ManufacturingAmendmentsForm';
import FormAScreen from '../seeds/PreviewScreens/FormAScreen';
import FormulationsLicenseForm from '../pesticides/manufacturing/formulations/FormulationsLicenseForm';
import TechnicalLicenseForm from '../pesticides/manufacturing/technical/TechnicalLicenseForm';
import ManufacturingBothLicenseForm from '../pesticides/manufacturing/both/BothLicenseForm';
import LicenseHistory from './history/LicenseHistory';
import NocLicenseForm from '../pesticides/manufacturing/noc/LicenseForm';
import SeedsDistrictRenewalForm from './renewal/seeds/district/SeedsDistrictRenewalForm';
import SeedsStateRenewalForm from './renewal/seeds/state/SeedsStateRenewalForm';
import Reports from './reports/Reports';
import AddSeedFormDReport from './reports/seeds/addReports/AddSeedFormDReport';
import LeaveLicenseForm from '../pesticides/manufacturing/leaveLicense/LicenseForm';
import OwnPreviewScreen from '../pesticides/marketing/PreviewScreens/OwnPreviewScreen';
import PesticidesMarketingByOthersForm from '../pesticides/marketing/marketedByOthers/OwnAndOtherMarketingForm';
import PCOLicenseForm from '../pesticides/pco/PCOLicenseForm';
import PesticidesHouseholdForm from '../pesticides/Household/PesticidesHouseholdForm';
import MarketingAmendmentsForm from '../pesticides/amendments/marketing/MarketingAmendmentsForm';
import PesticidePreviewScreen from '../pesticides/steps/Pestisidepreview';
import AllPreviewComponent from '../pesticides/PreviewScreens/AllPreviewComponent';
import PesticidesRetailForm from '../pesticides/retail/PesticidesRetailForm';
import BioPesticideAmendmentsForm from '../pesticides/amendments/Biopesticide/BiopesticideAmendmentForm';
import ManufacturingLicenseForm from '../pesticides/manufacturing/ManufacturingLicenseForm';
import FertilizersManufacturingFForm from '../fertilizers/manufacturing/ManufacturingFLicenseForm';
import FormAScreenPreview from '../../src/license/Preview/SeedsPreview';
import FertilizersWholesaleMarketingForm from '../fertilizers/wholesalemarketing/WholesaleMarketingForm';
import FertilizersRetailMarketingForm from '../fertilizers/retailmarketing/RetailMarketingLicenseForm';
import PesticidesRetailerAmendments from '../pesticides/amendments/District/Retailer/RetailerAmendments';
import BIOLienceseForm from '../pesticides/BioPesticides/BIOLicenseForm';
import AddSeedProductionReport from '../license/reports/seeds/addReports/AddSeedProductionReport';
import PesticidesRenewalForm from './renewal/Pesticides/PesticidesRenewalForm';
import RenewalPreviewComponent from '../pesticides/PreviewScreens/RenewalPreviewComponent';
import LicensePreviewComponent from '../pesticides/PreviewScreens/LicensePreviewComponent';
import AddSeedMarketPlanReport from './reports/seeds/addReports/AddSeedMarketPlanReport';
import FertilizersManufacturingA2License from '../fertilizers/manufacturing/FertilizersManufacturingA2License';
import FertilizersWholesaleLicense from '../fertilizers/wholesalemarketing/WholesaleMarketingForm';
import FertilizersWholesaleLicenseReneal from '../license/renewal/Fertilizers/Wholesale/FertilizersWholesaleRenewalForm';
import FertilizerA2RenewalForm from './renewal/Fertilizers/A2License/FertilizerA2RenewalForm';
import ManufacturingFLicenseRenewalForm from './renewal/Fertilizers/F-License/FRenewalForm';
import FertilizersRetailLicenseRenewalForm from './renewal/Fertilizers/RetailLicense/RetailRenewalForm';
import WholesaleAmandment from '../fertilizers/amandment/Wholesale/wholeSaleAmandment';
import A2Amendment from '../fertilizers/amandment/A2/A2Amendment';

import FertilizersRetailAmandmentForm from '../fertilizers/amandment/Marketing Retailer/marketingRetailerAmandments';

import FlicenseAmendmentsForm from '../fertilizers/amendments/FlicenseAmendmentForm/FlicenseAmendmentForm';
import Commercial_PCOAmendments from '../pesticides/amendments/PCO/Comercial_PCOAmendments';
import PesticideReports from './reports/PesticideReports';
import AddPesticideBReport from './reports/pesticides/addReports/AddPesticideBReport';
import NonFumigationAmendments from '../pesticides/amendments/NonFumigation/NonFumigationAmendments';
import ManufacturingFLicenseLegacy from '../fertilizers/legacy-mapping/manufacturing/FLegacyForm';
import FertilizerRetailLegacyForm from '../fertilizers/legacy-mapping/retail/FRetailForm';
import FertilizerWholesaleLegacyForm from '../fertilizers/legacy-mapping/wholesale/WholesaleLegacy';
import ManufacturingA2LicenseLegacy from '../fertilizers/legacy-mapping/manufacturing/A2/A2LegacyForm';




const LicenceStack = createStackNavigator<LicenceStackParamList>();

const LicenceScreens: React.FC = () => {
  return (
    <LicenceStack.Navigator initialRouteName="MyLicense">
      <LicenceStack.Screen
        name="MyLicense"
        component={MyLicense}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="DistrictLicenseForm"
        component={DistrictLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="NotifiedLicenseForm"
        component={NotifiedLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNotifiedPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNotifiedPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNotifiedPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateBothPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateBothPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateBothPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="DistrictPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="RenewalPreviewScreen"
        component={RenewalPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="DistrictPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="DistrictPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNonNotifiedPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNonNotifiedPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateNonNotifiedPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="NonNotifiedLicenseForm"
        component={NonNotifiedLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="BothLicenceForm"
        component={BothLicenceForm}
        options={{ headerShown: false }}
      />

      {/* Pesticides marketing */}
      <LicenceStack.Screen
        name="PesticidesMarketingOwnWithinAPForm"
        component={PesticidesMarketingOwnWithinAPForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnWithInApPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnWithInApPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnWithInApPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="PesticidesMarketingOwnOtherThanAPForm"
        component={PesticidesMarketingOwnOtherThanAPForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnOtherWithInApPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnOtherWithInApPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnOtherWithInApPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesOwnAndCoMarketingForm"
        component={PesticidesOwnAndCoMarketingForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="CoMarketingPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="CoMarketingPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="CoMarketingPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesMarketingByOthersForm"
        component={PesticidesMarketingByOthersForm}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="DistrictAmendmentLicenseForm"
        component={DistrictAmendmentLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="StateAmendmentLicenseForm"
        component={StateAmendmentLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesManufacturingAmendmentLicenseForm"
        component={ManufacturingAmendmentsForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesMarketingingAmendmentLicenseForm"
        component={MarketingAmendmentsForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesBioPesticidesAmendmentLicenseForm"
        component={BioPesticideAmendmentsForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FormAScreen"
        component={FormAScreen}
        options={{ headerShown: false }}
      />

      {/* Pesticides  ----> Manufacturing */}
      <LicenceStack.Screen
        name="ManufacturingFormualtionsLicenseForm"
        component={FormulationsLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesRetailAmendmentLicenseForm"
        component={PesticidesRetailerAmendments}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="ManufacturingPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="ManufacturingPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="ManufacturingPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingTechnicalLicenseForm"
        component={TechnicalLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingTechnicalPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingTechnicalPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingTechnicalPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingBothLicenseForm"
        component={ManufacturingBothLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingBothTechnicalAndFormulationPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingBothTechnicalAndFormulationPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingBothTechnicalAndFormulationPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingNocLicenseofrm"
        component={NocLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingNOCPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingNOCPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingNOCPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingLeaveLicensePreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingLeaveLicensePreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingLeaveLicensePreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="OwnMarketingPreviewScreen"
        component={OwnPreviewScreen}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingLeaveLicenseofrm"
        component={LeaveLicenseForm}
        options={{ headerShown: false }}
      />

      {/*Pesticides ----> PCO */}
      <LicenceStack.Screen
        name="PesticidesPCOLicenseForm"
        component={PCOLicenseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PCOPesticidesPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PCOPesticidesPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PCOPesticidesPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      {/* Pesticides ----> BioPesticides */}
      <LicenceStack.Screen
        name="PesticidesBioPesticidesForm"
        component={BIOLienceseForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="BioPesticidesPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="BioPesticidesPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="BioPesticidesPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      {/* Pesticides ----> District Retail */}
      <LicenceStack.Screen
        name="PesticidesRetailForm"
        component={PesticidesRetailForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="RetailPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="RetailPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="RetailPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      {/* License history */}
      <LicenceStack.Screen
        name="LicenseHistory"
        component={LicenseHistory}
        options={{ headerShown: false }}
      />

      {/* Renewal */}
      <LicenceStack.Screen
        name="SeedsDistrictRenewalForm"
        component={SeedsDistrictRenewalForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="SeedsStateRenewalForm"
        component={SeedsStateRenewalForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidesRenewalForm"
        component={PesticidesRenewalForm}
        options={{ headerShown: false }}
      />

      {/* Reports */}
      <LicenceStack.Screen name="Reports" component={Reports} options={{ headerShown: false }} />
      <LicenceStack.Screen name="PesticideReports" component={PesticideReports} options={{ headerShown: false }} />
      <LicenceStack.Screen
        name="AddSeedFormDReport"
        component={AddSeedFormDReport}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="AddSeedProductionReport"
        component={AddSeedProductionReport}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="AddSeedMarketPlanReport"
        component={AddSeedMarketPlanReport}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="AddPesticideBReport"
        component={AddPesticideBReport}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="PesticidesHouseholdForm"
        component={PesticidesHouseholdForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="PesticidePreviewScreen"
        component={PesticidePreviewScreen}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="HouseholdPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="HouseholdPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="HouseholdPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="MarketedbyothersPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="MarketedbyothersPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="MarketedbyothersPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersManufacturingA2License"
        component={FertilizersManufacturingA2License}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingFLicenseForm"
        component={FertilizersManufacturingFForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersWholesaleMarketingForm"
        component={FertilizersWholesaleMarketingForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersRetailMarketingForm"
        component={FertilizersRetailMarketingForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FormAScreenPreview"
        component={FormAScreenPreview}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="marketPlan"
        component={AddSeedMarketPlanReport}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizerFLicensePreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersWholesaleLicense"
        component={FertilizersWholesaleLicense}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizersWholesaleLicensePreview"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizerRetailMarketingPreviewScreen"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizersWholesaleRenewalForm"
        component={FertilizersWholesaleLicenseReneal}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersRetailRenewalForm"
        component={FertilizersRetailLicenseRenewalForm}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizersManufacturingA2LicensePreview"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizersManufacturingA2RenewalPreview"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizerA2RenewalForm"
        component={FertilizerA2RenewalForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="ManufacturingFLicenseRenewalForm"
        component={ManufacturingFLicenseRenewalForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersWholesaleAmandmentForm"
        component={WholesaleAmandment}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersManufacturingA2AmendmentLicenseForm"
        component={A2Amendment}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name='FertilizersRetailAmandmentForm'
        component={FertilizersRetailAmandmentForm}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizerFLicenseAmendmentLicenseForm"
        component={FlicenseAmendmentsForm}
        options={{ headerShown: false }}
      />
       <LicenceStack.Screen
        name="FertilizerFLicenseLegacyForm"
        component={ManufacturingFLicenseLegacy}
        options={{ headerShown: false }}
      />
       <LicenceStack.Screen
        name="FertilizerA2LicenseLegacyForm"
        component={ManufacturingA2LicenseLegacy}
        options={{ headerShown: false }}
    />
      <LicenceStack.Screen
        name="FertilizerRetailLegacyForm"
        component={FertilizerRetailLegacyForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizerWholesaleLegacyForm"
        component={FertilizerWholesaleLegacyForm}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersRetailRenewalPreview"
        component={AllPreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name='PesticidesPestControlAmendmentLicenseForm'
        component={Commercial_PCOAmendments}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizerFLicensePreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizerFLicensePreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersManufacturingA2LicensePreviewL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersManufacturingA2LicensePreviewLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name="FertilizersWholesaleLicensePreviewL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizersWholesaleLicensePreviewLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizerRetailMarketingPreviewScreenL"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />
      <LicenceStack.Screen
        name="FertilizerRetailMarketingPreviewScreenLC"
        component={LicensePreviewComponent}
        options={{ headerShown: false }}
      />

      <LicenceStack.Screen
        name='PesticideNonFumigationAmendmentForm'
        component={NonFumigationAmendments}
        options={{ headerShown: false }}
      />


    </LicenceStack.Navigator>
  );
};

export default LicenceScreens;
