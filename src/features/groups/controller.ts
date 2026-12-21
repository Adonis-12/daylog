import { RequestHandler } from "express";
import * as GroupService from "./service.ts"
import type { Group } from "@prisma/client";

export const createGroup: RequestHandler = async(req,res) => {
    const name = res.locals.validated.body
    const group = await GroupService.createGroup(name)
    return res.status(201).json({
        success : "ok",
        data : group
    })
}

export const getGroups:  RequestHandler = async(req,res) => {
    const groups = await GroupService.getGroups()
    return res.status(200).json({
        success : "ok",
        data : groups
    })
}