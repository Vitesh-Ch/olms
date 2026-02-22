'use server';
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { generateAccessToken, verifyJwt } from "../auth/Jwttoken";
import { getApplicantById } from "../applicant/applicant";
import { setSessionVariables } from "../utils/rls/setSessionVariables";
import { fetchStaffById } from "../staff/staff";
import { getAdminById } from "../admin/admin";

// Helper function to fetch user by role
const getUserByRole = async (userId: string, role: Role) => {
    await setSessionVariables(role, userId)
    try {
        switch (role) {
            case Role.APPLICANT:
                return await getApplicantById(userId);
            case Role.STAFF:
                return await fetchStaffById(userId);
            case Role.ADMIN:
                return await getAdminById(userId);
            default:
                return null;
        }
    } catch (error) {
        throw error
    }
};

export const refreshAccessToken = async (refreshToken: string) => {
    try {
        const decoded = await verifyJwt(refreshToken);

        if (!decoded.userId || !decoded.role) {
            throw new Error('Invalid refresh token payload');
        }

        const user = await getUserByRole(decoded.userId, decoded.role);
        if (!user) {
            throw new Error('Invalid refresh token');
        }

        return generateAccessToken(decoded.userId, decoded.role);
    } catch (err) {
        console.error("JWT verification failed:", err);
        throw new Error(err instanceof Error ? err.message : 'Invalid refresh token');
    }
};