import type { source } from "./types.js"
import {ZodType} from 'zod'
import {Request, Response, NextFunction} from 'express'
const validate = ( 
    schema :  ZodType,
    source : source = 'body'
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req[source])
        if(!result.success){
            res.status(400).json({
                success : false,
                message : "Validation Failed",
                errors : result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            })
            return 
        }
        res.locals.validated ??= {}
        res.locals.validated[source] = result.data
        next()
    }
}

export default validate