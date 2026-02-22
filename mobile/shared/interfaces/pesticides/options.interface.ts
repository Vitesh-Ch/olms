export interface Options {
    isAvailable?: boolean;
    count: string;
}

export interface Solid {
    dp: Options;
    wg: Options;
    sp: Options;
}

export interface Liquid {
    ec: Options;
    ew: Options;
    sl: Options;
    sc: Options;
}

export interface WG {
    wgg: Options;
    wgr: Options;
}

export interface MachineryEquip {
    isRequired?: boolean;
    title?: string;
    solid?: Solid;
    wg?: WG;
    liquid?: Liquid;
}
