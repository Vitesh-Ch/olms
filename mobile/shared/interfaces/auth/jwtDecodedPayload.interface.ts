import { Role } from "./role.interface";

// Define the expected shape of the JWT payload
export interface JWTDecodedPayload {
    userId: string;
    role: Role;
    privelege?: string;
}