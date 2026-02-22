import { Qcdetails } from "./manPowerDetails.interface";

export interface PackingPlantEquipment {
    pMachinery: Qcdetails;
    fMachine: Qcdetails;
    wMachine: Qcdetails;
    bMachine: Qcdetails;
    sMachine: Qcdetails;
    lEquipment: Qcdetails;
}