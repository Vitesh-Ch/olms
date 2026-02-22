export interface Certificate {
  certificates: {
      sno?: number;
      nameOfTheFirm: string;
      addressOfTheFirm?: string;
      seedLicenseNumber?: number;
      validUpTo: string;
      cropKind: string;
  }[];
}
