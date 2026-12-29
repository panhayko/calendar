import { Suspense } from "react"
import Link from "next/link"
import { CalendarPlus, CalendarRange } from "lucide-react"
import { Button, buttonVariants, LinkButton } from "@/components/ui/button"
import { db } from "@/drizzle/db"
import { auth } from "@clerk/nextjs/server"
import { cn } from "@/lib/utils"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { formatEventDescription } from "@/lib/formatter"
import { CopyEventButton } from "@/components/CopyEventButton"

export default function EventsPage() {
    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-6">
            <div className="mb-6 flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold tracking-tight">Events</h1>
                <Button size="lg" className="gap-2 whitespace-nowrap px-6 text-base">
                    <Button size="lg" className="px-6">
                        <LinkButton href="/events/new" className="inline-flex items-center gap-2 whitespace-nowrap">
                            <CalendarPlus className="size-5 shrink-0" />
                            <span>New Event</span>
                        </LinkButton>
                    </Button>
                </Button>
            </div>

            <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
                <EventsList />
            </Suspense>
        </div >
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                    <EventCard key={event.id} {...event} />
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-14 text-center">
            <CalendarRange className="mb-4 size-14 text-muted-foreground" />
            <p className="mb-5 max-w-md text-sm text-muted-foreground">
                You do not have any events yet. Create your first event to get started!
            </p>
            <Button size="lg" >
                <Link href="/events/new">
                    <CalendarPlus className="size-5" />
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
        <Card className={cn("flex flex-col", !isActive && "border-secondary/50")}>
            <CardHeader className={cn(!isActive && "opacity-50")}>
                <CardTitle>{name}</CardTitle>
                <CardDescription>
                    {formatEventDescription(durationInMinutes)}
                </CardDescription>
            </CardHeader>
            {description != null && <CardContent className={cn(!isActive && "opacity-50")}>
                {description}</CardContent>}
            <CardFooter className="flex justify-end gap-2 mt-auto">
                {isActive && (
                    <CopyEventButton variant="outline"
                        eventId={id}
                        clerkUserId={clerkUserId}
                    />
                )}
                <Button >
                    <LinkButton href={`/events/${id}/edit`}
                    >Edit</LinkButton>
                </Button>
            </CardFooter>
        </Card>
    )
}