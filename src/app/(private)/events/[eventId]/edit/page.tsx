import { EventForm } from "@/components/forms/EventForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { db } from "@/drizzle/db"
import { auth } from "@clerk/nextjs/server"
import { notFound } from "next/navigation"

export default async function EditNewEventPage({
    params,
}: {
    params: Promise<{ eventId: string }>
}) {
    const { eventId } = await params
    const { userId, redirectToSignIn } = await auth()

    if (userId == null) return redirectToSignIn()

    const event = await db.query.EventTable.findFirst({
        where: (table, { and, eq }) =>
            and(eq(table.clerkUserId, userId), eq(table.id, eventId)),
    })

    if (event == null) return notFound()

    return (
        <Card className="mx-auto max-w-md">
            <CardHeader className="font-bold">
                <CardTitle className="text-2xl">Edit Event</CardTitle>
            </CardHeader>
            <CardContent>
                <EventForm event={{ ...event, description: event.description ?? null }} />
            </CardContent>
        </Card>
    )
}