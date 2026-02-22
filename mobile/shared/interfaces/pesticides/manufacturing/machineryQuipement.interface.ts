import { MachineryEquip, Options } from "../options.interface";

export interface MEquipment {
    fChannel: MachineryEquip;
    jCrusher: MachineryEquip;
    rawMaterial: MachineryEquip;
    pulveriser: MachineryEquip;
    blender: MachineryEquip;
    siever: MachineryEquip;
    bFilter: MachineryEquip;
    homogenizer: MachineryEquip;
    bMill: MachineryEquip;
    wMachine: Options;
    platformBalance: Options;
    vessel: MachineryEquip;
    drier: MachineryEquip;
    cMachine: MachineryEquip;
    sprayer: MachineryEquip;
    waterTank: MachineryEquip;
    filter: MachineryEquip;
}