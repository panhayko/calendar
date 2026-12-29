"use client"

import { useTransition } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { eventFormSchema } from "@/schema/events"
import { createEvent, deleteEvent, updateEvent } from "@/server/actions/events"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "../ui/form"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { Switch } from "../ui/switch"
import { Button } from "../ui/button"

type EventFormInput = z.input<typeof eventFormSchema>
type EventFormOutput = z.output<typeof eventFormSchema>

type EventFormProps = {
    event?: {
        id: string
        name: string
        description?: string | null
        durationInMinutes: number
        isActive: boolean
    }
}

export function EventForm({ event }: EventFormProps) {
    const [isDeletePending, startDeleteTransition] = useTransition()

    const form = useForm<EventFormInput, unknown, EventFormOutput>({
        resolver: zodResolver(eventFormSchema),
        defaultValues: event
            ? {
                name: event.name,
                description: event.description ?? "",
                durationInMinutes: event.durationInMinutes,
                isActive: event.isActive,
            }
            : {
                name: "",
                description: "",
                durationInMinutes: 30,
                isActive: true,
            },
    })

    async function onSubmit(values: EventFormOutput) {
        form.clearErrors("root")

        const parsed = eventFormSchema.safeParse(values)
        if (!parsed.success) {
            return
        }
        const action = event ? updateEvent.bind(null, event.id) : createEvent
        const data = await action(parsed.data)
        if (data?.error) {
            form.setError("root", { message: data.message })
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                {form.formState.errors.root?.message && (
                    <p className="text-sm font-medium text-red-600">
                        {form.formState.errors.root.message}
                    </p>
                )}

                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Event Name</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} />
                            </FormControl>
                            <FormDescription>
                                The name users will see when booking
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="durationInMinutes"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Duration</FormLabel>
                            <FormControl>
                                <Input
                                    type="number"
                                    min={1}
                                    step={1}
                                    name={field.name}
                                    ref={field.ref}
                                    onBlur={field.onBlur}
                                    value={
                                        typeof field.value === "number" || typeof field.value === "string"
                                            ? field.value
                                            : ""
                                    }
                                    onChange={(e) => {
                                        const val = e.target.value
                                        if (val === "") {
                                            field.onChange(undefined)
                                            return
                                        }
                                        const num = e.target.valueAsNumber
                                        field.onChange(Number.isNaN(num) ? undefined : num)
                                    }}
                                />
                            </FormControl>
                            <FormDescription>In minutes</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                                <Textarea
                                    className="h-32 w-full resize-none"
                                    name={field.name}
                                    ref={field.ref}
                                    onBlur={field.onBlur}
                                    onChange={field.onChange}
                                    value={typeof field.value === "string" ? field.value : ""}
                                />
                            </FormControl>
                            <FormDescription>
                                Optional description of the event
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center gap-2">
                                <FormControl>
                                    <Switch
                                        isSelected={Boolean(field.value)}
                                        onChange={field.onChange}
                                        name={field.name}
                                        onBlur={field.onBlur}
                                    />
                                </FormControl>
                                <FormLabel>Active</FormLabel>
                            </div>
                            <FormDescription>
                                Inactive events will not be visible for users to book
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex justify-end gap-2 pt-2">
                    {event && (
                        <Button
                            type="button"
                            variant="destructive"
                            isDisabled={isDeletePending || form.formState.isSubmitting}
                            onClick={() => {
                                startDeleteTransition(async () => {
                                    const data = await deleteEvent(event.id)
                                    if (data?.error) {
                                        form.setError("root", { message: data.message })
                                    }
                                })
                            }}
                        >
                            Delete
                        </Button>
                    )}

                    <Link
                        href="/events"
                        className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                    >
                        Cancel
                    </Link>

                    <Button
                        type="submit"
                        isDisabled={isDeletePending || form.formState.isSubmitting}
                    >
                        {form.formState.isSubmitting ? "Saving..." : "Save"}
                    </Button>
                </div>
            </form>
        </Form>
    )
}