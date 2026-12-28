"use server"

import { auth } from "@clerk/nextjs/server"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { db } from "@/drizzle/db"
import { EventTable } from "@/drizzle/schema"
import { eventFormSchema } from "@/schema/events"

export async function createEvent(unsafeData: z.input<typeof eventFormSchema>) {
    const { userId } = await auth()
    if (!userId) {
        return { error: true, message: "Unauthorized" }
    }

    const parsed = eventFormSchema.safeParse(unsafeData)
    if (!parsed.success) {
        return { error: true, message: "Invalid event data" }
    }

    await db.insert(EventTable).values({
        ...parsed.data,
        clerkUserId: userId,
    })

    revalidatePath("/events")
    redirect("/events")
}

export async function updateEvent(
    id: string,
    unsafeData: z.input<typeof eventFormSchema>
) {
    const { userId } = await auth()
    if (!userId) {
        return { error: true, message: "Unauthorized" }
    }

    const parsed = eventFormSchema.safeParse(unsafeData)
    if (!parsed.success) {
        return { error: true, message: "Invalid event data" }
    }

    const { rowCount } = await db
        .update(EventTable)
        .set({ ...parsed.data })
        .where(and(eq(EventTable.id, id), eq(EventTable.clerkUserId, userId)))

    if (rowCount === 0) {
        return { error: true, message: "Event not found" }
    }

    revalidatePath("/events")
    redirect("/events")
}

export async function deleteEvent(id: string) {
    const { userId } = await auth()
    if (!userId) {
        return { error: true, message: "Unauthorized" }
    }

    const { rowCount } = await db
        .delete(EventTable)
        .where(and(eq(EventTable.id, id), eq(EventTable.clerkUserId, userId)))

    if (rowCount === 0) {
        return { error: true, message: "Event not found" }
    }

    revalidatePath("/events")
    redirect("/events")
}