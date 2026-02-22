export interface Jurisdiction {
  id?: string;
  stateCode?: string;
  districtCode?: string;
  divisionCode?: string;
  mandalCode?: string;
  villageCodes?: string[];
  createdTimeStamp?: Date;
  updatedTimeStamp?: Date;
}
