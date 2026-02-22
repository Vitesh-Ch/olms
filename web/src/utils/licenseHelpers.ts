
export function extractFirmName(licenseData: unknown) {
    const data = JSON.parse(JSON.stringify(licenseData));
    if (!data) return undefined;
    let firmName: string | undefined;

    if (data?.firmName) {
        firmName = data.firmName as string | undefined;
    } else if (data?.manufacturerName) {
        firmName = data.manufacturerName as string | undefined;
    } else if (data.businessDetails) {
        firmName = data.businessDetails.nameOfConcern;
    } else if (data.firmDetails) {
        firmName = data.firmDetails.firmName;
    } else if (data.mainManufactureUnitDetails) {
        firmName = data.mainManufactureUnitDetails.firmName;
    } else if (data.manufactureUnitDetail) {
        firmName = data.manufactureUnitDetail.firmName;
    } else if (data.mainManufacturingUnitWithinAp) {
        firmName = data.mainManufacturingUnitWithinAp.firmName;
    } else if (data.nonFumigationFirmDetails) {
        firmName = data.nonFumigationFirmDetails.firmName;
    } else if (data.fumigationFirmDetails) {
        firmName = data.fumigationFirmDetails.firmName;
    } else if (data.insecticideFirmDetails) {
        firmName = data.insecticideFirmDetails.firmName;
    }

    return firmName;
}
