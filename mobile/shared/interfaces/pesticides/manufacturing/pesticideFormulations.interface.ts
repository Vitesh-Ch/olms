import { AppcbConsentCapacity } from "./appcbConsentCapacity.interface";
import { MEquipment } from "./machineryQuipement.interface";
import { ManPowerInfra } from "./manPowerInfra.interface";
import { PackingPlantEquipment } from "./packingPlant.interface";
import { QCLabEquipment } from "./qcLabEqipment.interface";

export interface PesticideFormulations {
    manPowerInfra: ManPowerInfra;
    machineryEquip: MEquipment;
    qcLabEquipment: QCLabEquipment;
    packing: PackingPlantEquipment;
    appcbConsentCapacity?: AppcbConsentCapacity;
    otherInfo?: string;
}