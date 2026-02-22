import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { StaffStackParamList } from './StaffStackParam';
import InspectionDashboard from '../StaffComponents/InspectionDashboard';
import SeedInspectionReport from '../StaffComponents/Seeds/SeedsInspectionReport';
import ManufacturingInspectionReport from '../StaffComponents/Pesticide/Manufacturing/ManufacturingInspectionReport';
import BioPesticideInspectionReport from '../StaffComponents/Pesticide/BioPesticide/BioPesticideInspectionReport';
import PcoInspectionReport from '../StaffComponents/Pesticide/PCO/PcoInspectionReport';
import InsecticideInspectionReport from '../StaffComponents/Pesticide/Insecticide/InsecticideInspectionReport';
import RetailInspectionFlow from '../StaffComponents/fertilizers/retail/RetailInspectionFlow';
import WholesaleInspectionFlow from '../StaffComponents/fertilizers/wholesale/WholesaleInspectionFlow';
import FertilizerInspectionFlow from '../StaffComponents/fertilizers/manufacturing/FertilizerInspectionFlow';
import FertilizersSeasonal from '../StaffComponents/seasonal-fertilizers/fertilizersSeasonal';
import WholesaleRetailSeasonal from '../StaffComponents/seasonal-fertilizers/WholesaleRetailSeasonal';
import SeasonalSeedDealerInspection from '../StaffComponents/Seeds/SeasonalSeedDistrictInspection';
import SeasonalSeedStateInspection from '../StaffComponents/Seeds/SeasonalSeedStateInspection';
import HouseHoldInspectionReport from '../StaffComponents/Pesticide/NON-Fumigation/HouseHoldInspection';
import ViewInspectionReport from '../StaffComponents/ViewInspectionReport';
import InsecticideDealerInspection from '../StaffComponents/Pesticide/Insecticide/InsecticideDealerInspection';

const StaffStack = createStackNavigator<StaffStackParamList>();

export const StaffStackFlow = () => {
  console.log('StaffStackFlow rendering');
  return (
    <StaffStack.Navigator initialRouteName="InspectionDashboard">
      <StaffStack.Screen
        name="InspectionDashboard"
        component={InspectionDashboard}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="SeedInspection"
        component={SeedInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="PesticidesInspection"
        component={ManufacturingInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="BioPesticidesInspection"
        component={BioPesticideInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="PcoInspection"
        component={PcoInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="InsecticideInspection"
        component={InsecticideInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="InsecticideDealerInspection"
        component={InsecticideDealerInspection}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="HouseholdInspection"
        component={HouseHoldInspectionReport}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="FertilizerInspection"
        component={FertilizerInspectionFlow}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="RetailInspection"
        component={RetailInspectionFlow}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="WholesaleInspection"
        component={WholesaleInspectionFlow}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="FertilizersSeasonal"
        component={FertilizersSeasonal}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="SeasonalSeedDealerInspection"
        component={SeasonalSeedDealerInspection}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="SeasonalSeedStateInspection"
        component={SeasonalSeedStateInspection}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="WholesaleRetailSeasonal"
        component={WholesaleRetailSeasonal}
        options={{ headerShown: false }}
      />
      <StaffStack.Screen
        name="ViewInspectionReport"
        component={ViewInspectionReport}
        options={{ headerShown: false }}
      />
    </StaffStack.Navigator>
  );
};
