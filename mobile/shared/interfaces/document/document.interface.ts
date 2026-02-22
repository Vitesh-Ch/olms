import { Action } from '../applicationForm/applicationForm.interface';
export interface Document {
  id?: string;
  name: string;
  base64Url?: string;
  url: string;
  type?: string;
  label?: string;
  group?: string;
  actions?: Action;
  remarks?: string;
  key?: string;
  remarksList?:RemarksInterface[];
}
export interface Upload {
  [key: string]: {
    name: string;
    base64: string;
    text?: string;
  }[];
}
export interface DocumentUpload {
  [key: string]: Document[];
}

export interface RemarksInterface{
  id:string;
  staffName:string;
  remarks:string;
  desgination:string;
  mandal?:string;
  district?:string;
  division?: string;
}
