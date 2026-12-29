import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { ScheduleForm } from "@/components/forms/ScheduleForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { db } from "@/drizzle/db"

export default async function SchedulePage() {
    const { userId } = await auth()
    if (userId == null) redirect("/sign-in")

    const schedule = await db.query.ScheduleTable.findFirst({
        where: ({ clerkUserId }, { eq }) => eq(clerkUserId, userId),
        with: {
            availabilities: true
        },
    })

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader text-bold>
                <CardTitle className="font-bold text-2xl">Schedule</CardTitle>
            </CardHeader>
            <CardContent>
                <ScheduleForm
                    schedule={
                        schedule
                            ? {
                                timezone: schedule.timezome,
                                availabilities: schedule.availabilities,
                            }
                            : undefined
                    }
                />
            </CardContent>
        </Card>
    )
}