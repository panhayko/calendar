"use server"

import { db } from "@/drizzle/db";
import { getValidTimesFromSchedule } from "@/lib/getValidTimesFromSchedule";
import { fromZonedTime } from "date-fns-tz";
import { redirect } from "next/navigation";
import z from "zod";
import { createCalendarEvent } from "../googleCalendar";
import {meetingActionSchema} from "@/schema/meeting"

export async function createMeeting(
    unsafeData: z.infer<typeof meetingActionSchema>
) {
    const { success, data } = meetingActionSchema.safeParse(unsafeData)

    if (!success) return { error: true }

    const event = await db.query.EventTable.findFirst({
        where: ({ clerkUserId, isActive, id }, { eq, and }) =>
            and(
                eq(isActive, true),
                eq(clerkUserId, data.clerkUserId),
                eq(id, data.eventId)
            ),
    })

    if (event == null) return { error: true }

    const startTimezone = fromZonedTime(data.startTime, data.timezone)

    const validTimes = await getValidTimesFromSchedule([startTimezone], event)
    if (validTimes.length === 0) return { error: true }

    await createCalendarEvent({
        ...data,
        startTime: startTimezone,
        durationInMinutes: event.durationInMinutes,
        eventName: event.name,
    })

    const startIso =
        data.startTime instanceof Date
            ? data.startTime.toISOString()
            : new Date(data.startTime).toISOString()

    redirect(
        `/book/${data.clerkUserId}/${data.eventId}/success?startTime=${encodeURIComponent(startIso)}`
    )
}