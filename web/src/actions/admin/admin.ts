import { Role } from "@prisma/client";
import { prisma } from "../../../lib/prisma";

export const getAdminById = async (id: string) => {
  const admin = await prisma.staff.findUnique({
    where: {
      id,
      role: Role.ADMIN,
      isDeleted: false,
    },
  });
  return admin;
};

export const getAdminByUsername = async (username: string) => {
  const admin = await prisma.staff.findUnique({
    where: {
      username: username,
      role: Role.ADMIN,
      isDeleted: false,
    },
  });
  return admin;
};

export const getUserByUsername = async (username: string) => {
  const admin = await prisma.staff.findUnique({
    where: {
      username: username,
      isDeleted: false,
    },
  });
  return admin;
};
