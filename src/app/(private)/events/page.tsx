import { Suspense } from "react"
import Link from "next/link"
import { CalendarPlus, CalendarRange } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { db } from "@/drizzle/db"
import { auth } from "@clerk/nextjs/server"
import { cn } from "cn"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatEventDescription } from "@/lib/formatter"

export default function EventsPage() {
    return (
        <>
            <div className="flex gap-4 items-baseline">
                <h1 className="text-3xl lg:text-4xl xl:text-5xl font-semibold mb-6">
                    Events
                </h1>
                <Link
                    href="/events/new"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                    <CalendarPlus className="size-4 text-white" />
                    New Event
                </Link>
            </div>

            <Suspense fallback={<p>Loading...</p>}>
                <EventsList />
            </Suspense>
        </>
    )
}

async function EventsList() {
    const { userId, redirectToSignIn } = await auth()
    if (userId == null) return redirectToSignIn()

    const events = await db.query.EventTable.findMany({
        where: ({ clerkUserId }, { eq }) => eq(clerkUserId, userId),
        orderBy: ({ createdAt }, { desc }) => desc(createdAt),
    })

    if (events.length > 0) {
        return (
            <div className="grid gap-4">
                {events.map(event => (
                    <EventCard key={event.id}{...event} />
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center gap-4">
            <CalendarRange className="size-16 mx-auto" />
            <p>
                You do not have any events yet. Create your first event to get
                started!
            </p>
            <Button size="lg" className="text-lg">
                <Link
                    href="/events/new"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-lg font-medium text-primary-foreground hover:bg-primary/90"
                >
                    <CalendarPlus className="size-6" />
                    New Event
                </Link>
            </Button>
        </div>
    )
}

type EventCardProps = {
    id: string
    isActive: boolean
    name: string
    description: string | null
    durationInMinutes: number
    clerkUserId: string
}

function EventCard({
    id,
    isActive,
    name,
    description,
    durationInMinutes,
    clerkUserId,
}: EventCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{name}</CardTitle>
                <CardDescription>
                    {formatEventDescription(durationInMinutes)} ({durationInMinutes} min)
                </CardDescription>
            </CardHeader>
        </Card>
    )
}