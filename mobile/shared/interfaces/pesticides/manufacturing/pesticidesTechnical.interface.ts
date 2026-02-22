import { AppcbDetails } from "./appcbDeatils.interface";
import { ManPowerInfra } from "./manPowerInfra.interface";
import { PackingPlantEquipment } from "./packingPlant.interface";
import { PesticidesTechnicalInfra } from "./pesticideTechinicalInfra.interface";
import { QCLabEquipment } from "./qcLabEqipment.interface";

export interface PesticidesTechnical {
    manPowerInfra: ManPowerInfra;
    machineryEquipTech: PesticidesTechnicalInfra;
    qcLabEquipment: QCLabEquipment;
    packing: PackingPlantEquipment;
    appcbEstablishment: AppcbDetails
    otherInfo?: string;
}
