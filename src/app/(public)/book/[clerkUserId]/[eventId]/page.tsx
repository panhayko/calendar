import { db } from "@/drizzle/db"
import { clerkClient } from "@clerk/nextjs/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { addMonths, endOfDay, roundToNearestMinutes } from "date-fns"

export default async function BookEventPage({
    params,
}: {
    params: Promise<{ clerkUserId: string; eventId: string }>
}) {
    const { clerkUserId, eventId } = await params

    const event = await db.query.EventTable.findFirst({
        where: (
            { clerkUserId: userIdCol, id, isActive },
            { eq, and }
        ) =>
            and(
                eq(userIdCol, clerkUserId),
                eq(id, eventId),
                eq(isActive, true)
            ),
    })

    if (event == null) return notFound()

    const client = await clerkClient()
    const calendarUser = await client.users.getUser(clerkUserId)
    const startDate = roundToNearestMinutes(new Date(), {
        nearestTo: 15,
        roundingMethod: "ceil"
    })
    const endDate = endOfDay(addMonths(startDate, 2))

    const validTimes = await getValidTimesFromSchedule(endMinutesOfInterval({ start: startDate, end: endDate }, {
        step: 15
    }),
        event
    )

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>{event.name}</CardTitle>
                <CardDescription>
                    {calendarUser.fullName}
                    {event.description ? ` — ${event.description}` : null}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {/* TODO: Add validTimes calculation + MeetingForm */}
            </CardContent>
        </Card>
    )
}

function endMinutesOfInterval(arg0: { start: Date; end: Date} , p0: { step: number }): any {
    throw new Error("Function not implemented.")
}
