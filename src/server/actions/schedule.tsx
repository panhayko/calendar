"use server"

import { db } from "@/drizzle/db"
import { ScheduleAvailabilityTable, ScheduleTable } from "@/drizzle/schema"
import { scheduleFormSchema } from "@/schema/schedule"
import { auth } from "@clerk/nextjs/server"
import { eq } from "drizzle-orm"
import type { BatchItem } from "drizzle-orm/batch"
import { revalidatePath } from "next/cache"
import { z } from "zod"

export async function saveSchedule(
    unsafeData: z.infer<typeof scheduleFormSchema>
) {
    const { userId } = await auth()
    const parsed = scheduleFormSchema.safeParse(unsafeData)

    if (!parsed.success || userId == null) {
        return { error: true }
    }

    const { availabilities, timezone } = parsed.data

    const [{ id: scheduleId }] = await db
        .insert(ScheduleTable)
        .values({ clerkUserId: userId, timezome: timezone })
        .onConflictDoUpdate({
            target: ScheduleTable.clerkUserId,
            set: { timezome: timezone },
        })
        .returning({ id: ScheduleTable.id })

    const statements: BatchItem<"pg">[] = [
        db
            .delete(ScheduleAvailabilityTable)
            .where(eq(ScheduleAvailabilityTable.scheduleId, scheduleId)),
    ]

    if (availabilities.length > 0) {
        statements.push(
            db.insert(ScheduleAvailabilityTable).values(
                availabilities.map((availability) => ({
                    ...availability,
                    scheduleId,
                }))
            )
        )
    }

    await db.batch(statements as [BatchItem<"pg">, ...BatchItem<"pg">[]])

    revalidatePath("/schedule")
    return { error: false }
}