
import fs from "fs";
import path from "path";

export type MappingRow = {
  section: string;
  type: string;
  category: string;
  sub_category: string;
  service_code: string;
  ddo: string;
  amount: string;
};

export function loadMappings(): MappingRow[] {
  const filePath = path.join(process.cwd(), '../mobile/shared/cfmscodes/mapping.json');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Mapping JSON file not found at: ${filePath}`);
  }

  const fileContent = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(fileContent) as MappingRow[];
}

