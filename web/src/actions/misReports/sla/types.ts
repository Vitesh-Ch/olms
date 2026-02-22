
import { DesignationName } from "@/shared/interfaces/staff/staff.interface";

export type SLAConfig = Partial<Record<DesignationName, number | number[]>>;

export interface SLAHandler {
  getSLALimit(designation: string, category: string, stepNumber?: number): number | null;
  determineCategory(app: any): string;
}
