import { ManPowerDetails } from "./manPowerDetails.interface";

export interface ManPowerInfra {
    productionManager: ManPowerDetails;
    supervisor: ManPowerDetails;
    manualControl: ManPowerDetails;
    autoControl: ManPowerDetails;
    maintenance: ManPowerDetails;
    plantAndUtilities?: ManPowerDetails;
    storKeeper: ManPowerDetails;
    qc: ManPowerDetails;
    security: ManPowerDetails;
}