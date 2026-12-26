import { Group } from "@prisma/client";
import { prisma } from "../../db/client.ts";

export const createGroup = async (name: string): Promise<Group> => {
  return prisma.group.create({ data: { name } });
};

export const getGroups = async (): Promise<Group[]> => {
  return prisma.group.findMany();
};
