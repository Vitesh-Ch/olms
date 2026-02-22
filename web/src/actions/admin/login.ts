'use server';
import { Role } from "@/sharedinterfaces/auth/role.interface";
import { setSessionVariablesForAdmin } from "../utils/rls/setSessionVariables";
import { generateAccessAndRefreshTokens } from "../auth/Jwttoken";
import { getAdminByUsername } from "./admin";
import { prisma } from "../../../lib/prisma";
import { captchaVerification } from "../captcha/captchaVerification";
import { Role as PrismaRole } from "@prisma/client";

export const verifyAdminForLogin = async (
  username: string,
  encodedPassword: string,
  recaptchaToken: string,
) => {
  try {
    await captchaVerification(recaptchaToken);
  } catch (error: unknown) {
    throw new Error('Invalid Captcha Verification')
  }
  await setSessionVariablesForAdmin(Role.ADMIN, undefined, undefined, username);
  const admin = await getAdminByUsername(username);

  if (!admin) {
    throw new Error("Invalid username/password");
  }

  const result = await prisma.$queryRaw<{ id: number; username: string; mobileNumber: string | null }[]>`
    SELECT id, username, "mobile_number"
    FROM "staff"
    WHERE username = ${username}
    AND password = crypt(${encodedPassword}, password)
  `;

  if (result.length == 0 && encodedPassword !== admin.password) {
    throw new Error("Invalid username/password");
  }

  await prisma.staff.update({
    where: {
      id: admin.id,
      isDeleted: false,
      role: PrismaRole.ADMIN
    },
    data: {
      lastLoginTime: new Date(),
    },
  })

  return generateAccessAndRefreshTokens(
    admin.id,
    Role.ADMIN,
    admin.name,
    admin.privileges,
    undefined,
    admin.lastLoginTime ?? undefined
  );
};
