export interface license {
  state: string;
  licenseNo: string;
  address: string;
}

export interface OtherStateLicense {
  hasLicense: boolean;
  licenses: license[];
}