
import { Department } from "@prisma/client";
import { SLAHandler } from "./types";
import { FertilizerSLAHandler } from "./fertilizers";
import { PesticidesSLAHandler } from "./pesticides";
import { SeedsSLAHandler } from "./seeds";

export class SLAFactory {
  static getHandler(department: Department): SLAHandler {
    switch (department) {
      case "FERTILIZERS":
        return new FertilizerSLAHandler();
      case "PESTICIDES":
        return new PesticidesSLAHandler();
      case "SEEDS":
        return new SeedsSLAHandler();
      default:
        // Default (Null object-ish) to avoid crashes
        return new FertilizerSLAHandler(); 
    }
  }
}
