import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants";
import { timeToInt } from "@/lib/utils";
import { z } from "zod";

export const scheduleFormSchema = z.object({
    timezone: z.string().min(1, "Required"),

    availabilities: z.array(
        z.object({
            dayOfWeek: z.enum(DAYS_OF_WEEK_IN_ORDER),

            startTime: z
                .string()
                .regex(
                    /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
                    "Time must be in the format HH:MM"
                ),

            endTime: z
                .string()
                .regex(
                    /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
                    "Time must be in the format HH:MM"
                ),
        })
    ).superRefine((availabilities, ctx) => {
        availabilities.forEach((availability, index) => {
            if (availability.startTime >= availability.endTime) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "End time must be after start time",
                    path: [index, "endTime"],
                })
            }
            const overlaps = availabilities.some((a, i) => {
                return (
                    i !== index &&
                    a.dayOfWeek === availability.dayOfWeek &&
                    availability.startTime < a.endTime &&
                    availability.endTime > a.startTime
                )
            })

            if (overlaps) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "This time overlaps with another availability",
                    path: [index],
                })
            }
            if (
                timeToInt(availability.startTime) >= timeToInt
                    (availability.endTime)
            ) {
                ctx.addIssue({
                    code: "custom",
                    message: "End time must be after start Time",
                    path: [index],
                })
            }
        })
    }),
})
