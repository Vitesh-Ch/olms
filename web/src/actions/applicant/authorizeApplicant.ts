import { verifyJwt } from "../auth/Jwttoken";
import { getApplicantById } from "./applicant";
import { Role } from "../../../../mobile/shared/interfaces/auth/role.interface"
import { setSessionVariables } from "../utils/rls/setSessionVariables";

export const preAuthorizeApplicant = async (token: string) => {
    const jwtDecodedApplicant = await verifyJwt(token)
    if (jwtDecodedApplicant.role != Role.APPLICANT) {
        throw new Error(`Access denied for ${jwtDecodedApplicant.role}. Only 'Applicant' role is allowed.`);
    }
    await setSessionVariables(Role.APPLICANT, jwtDecodedApplicant.userId, undefined);
    const applicant = await getApplicantById(jwtDecodedApplicant.userId);
    if (!applicant) {
        throw new Error('User not found. Access denied.');
    }
    await setSessionVariables(Role.APPLICANT, applicant.id, applicant.mobileNumber);
    return applicant;
};