import { Group } from "@prisma/client";
import { prisma } from "../../db/client.ts";

export const createGroup = async (name: string): Promise<Group> => {
  try {
    const result = await prisma.group.create({
      data: {
        name: name,
      },
    });
    return result;
  } catch (err) {
    throw new Error("Failed to create group");
  }
}
export const getGroups = async() : Promise<Group[]>=> {
    try{
        const groups = await prisma.group.findMany()
        return groups
    }catch(err){
        throw new Error("Failed to get groups")
    }
}
