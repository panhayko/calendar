import Link from "next/link"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { db } from "@/drizzle/db"
import { formatEventDescription } from "@/lib/formatter"
import { clerkClient } from "@clerk/nextjs/server"
import { notFound } from "next/navigation"

export default async function BookingPage({
    params,
}: {
    params: Promise<{ clerkUserId: string }>
}) {
    const { clerkUserId } = await params

    const events = await db.query.EventTable.findMany({
        where: ({ clerkUserId: userIdCol, isActive }, { eq, and }) =>
            and(eq(userIdCol, clerkUserId), eq(isActive, true)),
        orderBy: ({ name }, { asc, sql }) => asc(sql`lower(${name})`),
    })

    if (events.length === 0) return notFound()

    const client = await clerkClient()
    const { fullName } = await client.users.getUser(clerkUserId)

    return (
        <div className="max-w-5xl mx-auto">
            <div className="text-4xl md:text-5xl font-semibold mb-4 text-center">
                {fullName}
            </div>
            <div className="text-muted-foreground mb-6 max-w-sm mx-auto text-center">
                Welcome to my scheduling page. Please follow the instructions to add an event to my calendar.
            </div>
            <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(400px,1fr))]">
                {events.map(event => (
                    <EventCard key={event.id} {...event} />
                ))}
            </div>
        </div>
    )
}

type EventCardProps = {
    id: string
    name: string
    description: string | null
    durationInMinutes: number
    clerkUserId: string
}

function EventCard({
    id,
    name,
    description,
    durationInMinutes,
    clerkUserId,
}: EventCardProps) {
    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle>{name}</CardTitle>
                <CardDescription>
                    {formatEventDescription(durationInMinutes)}
                </CardDescription>
            </CardHeader>
            {description != null && (
                <CardContent>
                    {description}
                </CardContent>
            )}
            <CardFooter className="flex justify-end gap-2 mt-auto">
                <Link
                    href={`/book/${clerkUserId}/${id}`}
                    style={{ backgroundColor: "#0f172a", color: "#ffffff" }}
                    className="inline-flex h-9 items-center justify-center rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap"
                >
                    Select
                </Link>
            </CardFooter>
        </Card>
    )
}
